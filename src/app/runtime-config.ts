import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';

export function serverOrigin(value: unknown, requireHttps = false): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw new Error('Server URL must be a string');
  const url = new URL(value);
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    (requireHttps && url.protocol !== 'https:') ||
    url.username || url.password || url.search || url.hash || url.pathname !== '/'
  ) {
    throw new Error('Use a server origin such as https://play.example.com');
  }
  return url.origin;
}

export function onlineSocketUrl(server: string | null, pageOrigin: string, native: boolean): string | null {
  if (!server && native) return null;
  const url = new URL('/api/ws', server ?? pageOrigin);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.href;
}

@Injectable({ providedIn: 'root' })
export class RuntimeConfig {
  private readonly platformId = inject(PLATFORM_ID);
  readonly isNative = Capacitor.isNativePlatform();
  private onlineServer: string | null = null;
  private publicWeb: string | null = null;
  phpOnlineUrl: string | null = null;

  async load(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => timeoutController.abort(), 5000);
    try {
      const response = await fetch('/runtime-config.json', { cache: 'no-store', signal: timeoutController.signal });
      if (!response.ok) throw new Error('Runtime configuration unavailable');
      const config = await response.json() as { onlineServerUrl?: unknown; publicWebUrl?: unknown; phpServerUrl?: unknown };
      const onlineServer = serverOrigin(config.onlineServerUrl, this.isNative);
      const publicWeb = serverOrigin(config.publicWebUrl, this.isNative);
      const phpServer = serverOrigin(config.phpServerUrl, this.isNative);
      this.onlineServer = onlineServer;
      this.publicWeb = publicWeb;
      this.phpOnlineUrl = phpServer ? new URL('/dooz-online/index.php', phpServer).href : null;
    } catch (error) {
      // Local play stays available even if online configuration cannot be loaded.
      console.warn('Online configuration unavailable', error);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  get socketUrl(): string | null {
    return onlineSocketUrl(this.onlineServer, window.location.origin, this.isNative);
  }

  get hasConfiguredOnlineServer(): boolean {
    return Boolean(this.phpOnlineUrl || this.onlineServer);
  }

  inviteLink(code: string, local = false): string | null {
    const phpInvite = this.phpOnlineUrl && new URL('invite.php', this.phpOnlineUrl);
    if (phpInvite && (local || !this.publicWeb)) {
      if (local) phpInvite.hash = new URLSearchParams({ wifi: code }).toString();
      else phpInvite.searchParams.set('room', code);
      return phpInvite.href;
    }
    const origin = this.publicWeb ?? (this.isNative ? null : window.location.origin);
    if (!origin || local) return null;
    const url = new URL('/', origin);
    url.searchParams.set('room', code);
    return url.href;
  }

  challengeLink(date:string):string|null{
    const origin=this.publicWeb??(this.isNative?null:window.location.origin);
    if(!origin)return null;
    const url=new URL('/',origin);url.searchParams.set('puzzle',date);return url.href;
  }
}
