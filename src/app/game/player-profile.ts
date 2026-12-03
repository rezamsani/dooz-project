import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { DeviceStorage } from './device-storage';
import { CoinService } from './coin.service';
import { CartoonAvatar, PlayerAvatar, hashGravatarEmail, isSafeCustomAvatarDataUrl, normalizeAvatar } from './avatar';

const PROFILE_KEY = 'dooz_profile_v1';
const CUSTOM_AVATAR_KEY = 'dooz_custom_avatar_v1';
@Injectable({ providedIn: 'root' })
export class PlayerProfile {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storage = inject(DeviceStorage);
  private readonly coins = inject(CoinService);
  readonly name = signal('');
  readonly avatar = signal<PlayerAvatar>({ cartoon: 'mint', gravatarHash: null });
  readonly customPhoto = signal<string | null>(null);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const raw = JSON.parse(this.storage.getItem(PROFILE_KEY) ?? '{}');
      this.name.set(typeof raw?.name === 'string' ? raw.name.trim().slice(0,18) : '');
      this.avatar.set(normalizeAvatar(raw?.avatar));
    } catch { /* A missing or damaged profile uses the local cartoon. */ }
    const savedCustom = this.storage.getItem(CUSTOM_AVATAR_KEY);
    if (isSafeCustomAvatarDataUrl(savedCustom)) {
      this.customPhoto.set(savedCustom);
    }
    let saved: { name: string; avatar: PlayerAvatar; photo: string | null } | undefined;
    this.coins.registerSandboxParticipant(
      () => { saved = { name: this.name(), avatar: this.avatar(), photo: this.customPhoto() }; },
      () => {
        if (!saved) return;
        this.name.set(saved.name);
        this.avatar.set(saved.avatar);
        this.customPhoto.set(saved.photo);
        saved = undefined;
      },
    );
  }

  setName(name: string): void { this.name.set(name.trim().replace(/\s+/g,' ').slice(0,18)); this.save(); }
  useCartoon(cartoon: CartoonAvatar): void {
    this.clearCustomPhoto();
    this.avatar.set(normalizeAvatar({cartoon}));
    this.save();
  }
  useGravatar(email: string): void {
    this.clearCustomPhoto();
    this.avatar.update(a => ({...a, gravatarHash: hashGravatarEmail(email)}));
    this.save();
  }
  useCustomPhoto(dataUrl: string): boolean {
    if (!isSafeCustomAvatarDataUrl(dataUrl)) return false;
    this.customPhoto.set(dataUrl);
    if (isPlatformBrowser(this.platformId) && !this.coins.sandboxActive()) {
      try {
        this.storage.setItem(CUSTOM_AVATAR_KEY, dataUrl);
      } catch {
        // Keep in memory if device storage quota rejects the photo.
      }
    }
    return true;
  }
  clearCustomPhoto(): void {
    if (this.customPhoto() === null) return;
    this.customPhoto.set(null);
    if (isPlatformBrowser(this.platformId) && !this.coins.sandboxActive()) {
      this.storage.removeItem(CUSTOM_AVATAR_KEY);
    }
  }
  private save(): void {
    if (!isPlatformBrowser(this.platformId) || this.coins.sandboxActive()) return;
    try { this.storage.setItem(PROFILE_KEY, JSON.stringify({name:this.name(),avatar:this.avatar()})); }
    catch { /* The profile still works in memory when storage is unavailable. */ }
  }
}
