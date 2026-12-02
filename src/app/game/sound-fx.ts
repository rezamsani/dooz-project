import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { PIECE_SOUNDS, PieceSound, renderImpact } from './audio-materials';
import { DeviceStorage } from './device-storage';

const STYLE_KEY = 'dooz_sound_style_v1';
const MUTE_KEY = 'dooz_sound_muted';
const MUSIC_KEY = 'dooz_music_track_v1';
const MUSIC_PATHS = {
  courtyard: '/audio/courtyard.wav',
  'night-garden': '/audio/night-garden.wav',
} as const;
type MusicTrack = keyof typeof MUSIC_PATHS;
type Note = readonly [frequency: number, at: number, level: number];

@Injectable({ providedIn: 'root' })
export class SoundFx {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storage = inject(DeviceStorage);
  private readonly destroyRef = inject(DestroyRef);
  private audioCtx: AudioContext | null = null;
  private master: GainNode | null = null;
  private resumePending = false;
  private appActive = true;
  private variation = 0;
  private readonly samples = new Map<string, AudioBuffer>();
  private readonly tracks = new Map<MusicTrack, Promise<AudioBuffer>>();
  private musicSource: AudioBufferSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private musicRequest = 0;
  private musicPending = false;
  private musicOffset = 0;
  private musicStartedAt = 0;

  readonly muted = signal(false);
  readonly style = signal<PieceSound>('wood');
  readonly music = signal<MusicTrack | 'off'>('off');

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.muted.set(this.storage.getItem(MUTE_KEY) === 'true');
    const style = this.storage.getItem(STYLE_KEY);
    if (style && Object.hasOwn(PIECE_SOUNDS, style)) this.style.set(style as PieceSound);
    const music = this.storage.getItem(MUSIC_KEY);
    if (music && Object.hasOwn(MUSIC_PATHS, music)) this.music.set(music as MusicTrack);
    this.destroyRef.onDestroy(() => {
      this.stopMusic();
      if (this.audioCtx) void this.audioCtx.close().catch(() => undefined);
    });
  }

  toggleMute(): void {
    const next = !this.muted();
    this.muted.set(next);
    this.storage.setItem(MUTE_KEY, String(next));
    this.updateMasterGain();
    if (next) this.stopMusic();
    else this.playClick();
  }

  setStyle(value: string): void {
    if (!Object.hasOwn(PIECE_SOUNDS, value)) return;
    this.style.set(value as PieceSound);
    this.storage.setItem(STYLE_KEY, value);
    this.playMoveX();
  }

  setMusic(value: string): void {
    if (value !== 'off' && !Object.hasOwn(MUSIC_PATHS, value)) return;
    if (this.music() !== value) {
      this.stopMusic();
      this.musicOffset = 0;
      this.music.set(value as MusicTrack | 'off');
      this.storage.setItem(MUSIC_KEY, value);
    }
    this.unlockMusic();
  }

  unlockMusic(): void {
    if (this.music() !== 'off') this.getContext();
  }

  setAppActive(active: boolean): void {
    this.appActive = active;
    this.updateMasterGain();
    if (!active || document.hidden) this.stopMusic();
    else if (this.audioCtx) this.unlockMusic();
  }

  private isAudible(): boolean {
    return this.appActive && !this.muted() && !document.hidden;
  }

  private updateMasterGain(): void {
    if (!this.master || !this.audioCtx) return;
    this.master.gain.setTargetAtTime(this.isAudible() ? .85 : 0, this.audioCtx.currentTime, .02);
  }

  private getContext(): AudioContext | null {
    if (!isPlatformBrowser(this.platformId) || !this.isAudible()) return null;
    if (!this.audioCtx) {
      const Context = window.AudioContext
        || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return null;
      const context = new Context();
      const master = context.createGain();
      const compressor = context.createDynamicsCompressor();
      master.gain.value = .85;
      compressor.threshold.value = -12;
      compressor.ratio.value = 6;
      compressor.attack.value = .003;
      compressor.release.value = .14;
      master.connect(compressor).connect(context.destination);
      this.audioCtx = context;
      this.master = master;
    }
    if (this.audioCtx.state === 'running') {
      this.startMusic(this.audioCtx);
    } else if (this.audioCtx.state !== 'closed' && !this.resumePending) {
      this.resumePending = true;
      const context = this.audioCtx;
      void context.resume().then(() => this.startMusic(context))
        .catch(() => undefined).finally(() => { this.resumePending = false; });
    }
    return this.audioCtx;
  }

  private startMusic(context: AudioContext): void {
    const track = this.music();
    if (track === 'off' || this.musicPending || this.musicSource || !this.isAudible() || context.state !== 'running') return;
    this.musicPending = true;
    const request = ++this.musicRequest;
    let loading = this.tracks.get(track);
    if (!loading) {
      loading = fetch(MUSIC_PATHS[track]).then(response => {
        if (!response.ok) throw new Error('Music could not be loaded');
        return response.arrayBuffer();
      }).then(data => context.decodeAudioData(data));
      this.tracks.set(track, loading);
    }
    void loading.then(buffer => {
      if (request !== this.musicRequest || !this.isAudible() || context.state !== 'running') return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      const at = context.currentTime;
      source.buffer = buffer;
      source.loop = true;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(.14, at + .45);
      source.connect(gain).connect(this.master!);
      source.start(at, this.musicOffset % buffer.duration);
      this.musicSource = source;
      this.musicGain = gain;
      this.musicStartedAt = at;
    }).catch(() => {
      this.tracks.delete(track);
    }).finally(() => {
      if (request === this.musicRequest) this.musicPending = false;
    });
  }

  private stopMusic(): void {
    this.musicRequest++;
    this.musicPending = false;
    const source = this.musicSource;
    const context = this.audioCtx;
    if (!source || !context) return;
    const at = context.currentTime;
    this.musicOffset += Math.max(0, at - this.musicStartedAt);
    const gain = this.musicGain;
    gain?.gain.setTargetAtTime(0, at, .02);
    source.onended = () => { source.disconnect(); gain?.disconnect(); };
    source.stop(at + .09);
    this.musicSource = null;
    this.musicGain = null;
  }

  private strike(style: PieceSound, rate: number, volume: number, delay = 0, variation = 1): void {
    const context = this.getContext();
    if (!context || !this.master) return;
    const key = style + ':' + variation;
    let sample = this.samples.get(key);
    if (!sample) {
      sample = renderImpact(context, style, variation);
      this.samples.set(key, sample);
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    const at = context.currentTime + delay;
    source.buffer = sample;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain).connect(this.master);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(at);
  }

  private playMove(rate: number): void {
    const variation = this.variation++ % 3;
    this.strike(this.style(), rate, .32 + .035 * variation, 0, variation);
  }

  private motif(notes: readonly Note[], material: PieceSound = 'santur'): void {
    for (const [frequency, delay, level] of notes) this.strike(material, frequency / 220, level, delay);
  }

  playMoveX(): void { this.playMove(1.05); }
  playMoveO(): void { this.playMove(.88); }

  playMill(): void {
    this.strike(this.style(), 1.04, .31);
    this.motif([[330, .045, .18], [440, .13, .2]]);
  }

  playCapture(): void {
    this.strike(this.style(), .78, .35, 0, 0);
    this.strike('soft', .8, .14, .025);
  }

  playWin(): void { this.motif([[330, 0, .22], [392, .115, .23], [440, .24, .26], [660, .38, .20]]); }
  playDraw(): void { this.motif([[330, 0, .17], [294, .115, .15]]); }
  playUndo(): void { this.strike('wood', .76, .13); this.strike('soft', .7, .09, .052); }
  playClick(): void { this.strike('bone', 1.12, .10); }
  playTick(): void { this.strike('bone', 1.48, .14); }
  playTimerChime(): void { this.motif([[440, 0, .22], [587, .18, .24], [440, .38, .18]]); }
  playHint(): void { this.motif([[392, 0, .15], [523, .074, .16]]); }

  playCoinReward(): void {
    this.strike('metal', 1.53, .16);
    this.strike('metal', 1.78, .12, .073);
    this.strike('metal', 2.03, .10, .135);
  }

  playUnlock(): void { this.motif([[294, 0, .17], [392, .105, .21], [523, .235, .24]]); }
}
