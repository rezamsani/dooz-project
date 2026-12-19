import { isPlatformBrowser } from '@angular/common';
import { Injectable, InjectionToken, PLATFORM_ID, inject, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';

export type StorageFileGroup = 'profile' | 'wins' | 'economy' | 'settings' | 'logs';

export const FILE_PATH_BY_GROUP: Record<StorageFileGroup, string> = {
  profile: 'dooz/profile.json',
  wins: 'dooz/wins-stats.json',
  economy: 'dooz/economy.json',
  settings: 'dooz/settings.json',
  logs: 'dooz/logs.json',
};

const GROUP_KEYS: Record<StorageFileGroup, readonly string[]> = {
  profile: [
    'dooz_profile_v1',
    'dooz_custom_avatar_v1',
    'dooz_online_session_v1',
    'dooz_online_account_v1',
    'dooz_online_last_username_v1',
    'dooz_online_room_v1',
  ],
  wins: ['dooz_player_stats_v1', 'dooz_journey_v1', 'dooz_saved_match_v1'],
  economy: ['dooz_coin_wallet_v2', 'dooz_store_progress_v2'],
  logs: ['dooz_recent_rounds_v1', 'dooz_event_logs_v1'],
  settings: [
    'dooz_language_v1',
    'dooz_board_theme_v1',
    'dooz_color_mode_v1',
    'dooz_interface_theme_v1',
    'dooz_environment_theme_v1',
    'dooz_piece_style_v1',
    'dooz_view_mode_v1',
    'dooz_custom_x_color_v1',
    'dooz_custom_o_color_v1',
    'dooz_custom_board_color_v1',
    'dooz_sound_muted',
    'dooz_sound_style_v1',
    'dooz_music_track_v1',
    'dooz_ai_starter_v1',
    'dooz_play_timer_v1',
    'dooz_skip_hint_warning_v1',
    'dooz_skip_undo_warning_v1',
  ],
};

const KEY_TO_GROUP = new Map<string, StorageFileGroup>(
  (Object.entries(GROUP_KEYS) as [StorageFileGroup, readonly string[]][]).flatMap(([group, keys]) =>
    keys.map((key) => [key, group] as const),
  ),
);

const GROUPS: readonly StorageFileGroup[] = ['profile', 'wins', 'economy', 'settings', 'logs'];
const MAX_EVENT_LOGS = 200;

export interface AppLogEntry {
  readonly at: string;
  readonly category: string;
  readonly message: string;
  readonly details?: Record<string, unknown>;
}

export type FileStoragePlugin = Pick<typeof Filesystem, 'readFile' | 'writeFile'>;
type NativePreferences = Pick<typeof Preferences, 'get' | 'set' | 'remove'>;

export const NATIVE_STORAGE = new InjectionToken<boolean>('native player storage', {
  providedIn: 'root',
  factory: () => Capacitor.isNativePlatform(),
});

export const USE_FILE_BACKEND = new InjectionToken<boolean>('use file backend', {
  providedIn: 'root',
  factory: () => Capacitor.isNativePlatform() || typeof indexedDB !== 'undefined',
});

export const FILE_STORAGE = new InjectionToken<FileStoragePlugin>('file storage', {
  providedIn: 'root',
  factory: () => ({
    readFile: (options) => Filesystem.readFile(options),
    writeFile: (options) => Filesystem.writeFile(options),
  }),
});

export const NATIVE_PREFERENCES = new InjectionToken<NativePreferences>('native preferences', {
  providedIn: 'root',
  factory: () => ({
    get: (options) => Preferences.get(options),
    set: (options) => Preferences.set(options),
    remove: (options) => Preferences.remove(options),
  }),
});

function isMissingFileError(error: unknown): boolean {
  const err = error as { message?: unknown; code?: unknown } | null;
  const msg = String(err?.message ?? error ?? '').toLowerCase();
  const code = String(err?.code ?? '').toLowerCase();
  return (
    msg.includes('does not exist') ||
    msg.includes('not exist') ||
    msg.includes('not found') ||
    msg.includes('enoent') ||
    msg.includes('no such file') ||
    code.includes('not_found') ||
    code.includes('enoent') ||
    code === 'os-plug-flys-0008'
  );
}

@Injectable({ providedIn: 'root' })
export class DeviceStorage {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly filesystem = inject(FILE_STORAGE);
  private readonly preferences = inject(NATIVE_PREFERENCES);
  readonly native = inject(NATIVE_STORAGE);
  private readonly useFiles = inject(USE_FILE_BACKEND);
  readonly issue = signal<'load' | 'write' | null>(null);
  readonly pending = signal(0);

  private readonly cache = new Map<string, string>();
  private readonly dirtyGroups = new Map<StorageFileGroup, string>();
  private readonly unread = new Set<string>();
  private queue = Promise.resolve();

  // The app initializer awaits this before constructing stats/profile/store services.
  async load(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !this.useFiles) return;

    await Promise.all(
      GROUPS.map(async (group) => {
        const path = FILE_PATH_BY_GROUP[group];
        try {
          const result = await this.filesystem.readFile({
            path,
            directory: Directory.Data,
            encoding: Encoding.UTF8,
          });
          const text = typeof result.data === 'string' ? result.data : await result.data.text();
          const parsed = JSON.parse(text) as { entries?: Record<string, unknown> } | Record<string, unknown>;
          const entries =
            parsed && typeof parsed === 'object' && 'entries' in parsed && parsed.entries && typeof parsed.entries === 'object'
              ? (parsed.entries as Record<string, unknown>)
              : (parsed as Record<string, unknown>);
          for (const key of this.keysForGroup(group)) {
            this.unread.delete(key);
          }
          if (entries && typeof entries === 'object') {
            for (const [k, v] of Object.entries(entries)) {
              if (typeof v === 'string') {
                this.cache.set(k, v);
              }
            }
          }
        } catch (error) {
          if (isMissingFileError(error)) {
            await this.migrateGroupToFile(group);
          } else {
            for (const key of this.keysForGroup(group)) {
              this.unread.add(key);
            }
            this.issue.set('load');
          }
        }
      }),
    );

    if (!this.unread.size && !this.dirtyGroups.size) {
      this.issue.set(null);
    }
  }

  getItem(key: string): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    return this.cache.get(key) ?? null;
  }

  canReadStats(): boolean {
    return !this.unread.has('dooz_player_stats_v1');
  }

  setItem(key: string, value: string): void {
    this.write(key, value);
  }

  removeItem(key: string): void {
    this.write(key, null);
  }

  appendLog(category: string, message: string, details?: Record<string, unknown>): void {
    const existing = this.getEventLogs();
    const entry: AppLogEntry = {
      at: new Date().toISOString(),
      category,
      message,
      ...(details ? { details } : {}),
    };
    this.setItem('dooz_event_logs_v1', JSON.stringify([entry, ...existing].slice(0, MAX_EVENT_LOGS)));
  }

  getEventLogs(): AppLogEntry[] {
    const raw = this.getItem('dooz_event_logs_v1');
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as AppLogEntry[]) : [];
    } catch {
      return [];
    }
  }

  async flush(): Promise<void> {
    await this.queue;
  }

  retry(): void {
    for (const [group, payload] of this.dirtyGroups) {
      this.enqueueGroupWrite(group, payload);
    }
  }

  private keysForGroup(group: StorageFileGroup): string[] {
    const keys = new Set(GROUP_KEYS[group]);
    for (const key of this.cache.keys()) {
      if (this.groupForKey(key) === group) keys.add(key);
    }
    return [...keys];
  }

  private groupForKey(key: string): StorageFileGroup {
    return KEY_TO_GROUP.get(key) ?? 'settings';
  }

  private serializeGroup(group: StorageFileGroup): string {
    const entries: Record<string, string> = {};
    for (const [key, value] of this.cache.entries()) {
      if (this.groupForKey(key) === group) {
        entries[key] = value;
      }
    }
    return JSON.stringify({ version: 1, entries }, null, 2);
  }

  private async migrateGroupToFile(group: StorageFileGroup): Promise<void> {
    let migratedAny = false;
    let prefReadFailed = false;
    for (const key of GROUP_KEYS[group]) {
      let legacy: string | null = null;
      if (this.native) {
        try {
          const res = await this.preferences.get({ key });
          legacy = res.value;
        } catch {
          this.unread.add(key);
          prefReadFailed = true;
          continue;
        }
      }
      if (legacy === null) {
        try {
          legacy = window.localStorage?.getItem(key) ?? null;
          if (legacy !== null) {
            window.localStorage.removeItem(key);
          }
        } catch {
          // Ignore environments where localStorage is disabled
        }
      }
      if (legacy !== null) {
        this.cache.set(key, legacy);
        migratedAny = true;
      }
    }

    if (prefReadFailed) {
      this.issue.set('load');
      return;
    }

    if (migratedAny) {
      const payload = this.serializeGroup(group);
      this.enqueueGroupWrite(group, payload);
      await this.queue;
    }
  }

  private write(key: string, value: string | null): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.unread.has(key)) return; // Never overwrite a record whose file failed to load.

    if (value === null) {
      this.cache.delete(key);
    } else {
      this.cache.set(key, value);
    }

    if (!this.useFiles) return;

    const group = this.groupForKey(key);
    const payload = this.serializeGroup(group);
    this.enqueueGroupWrite(group, payload);
  }

  private enqueueGroupWrite(group: StorageFileGroup, payload: string): void {
    this.dirtyGroups.set(group, payload);
    this.pending.update((n) => n + 1);
    const path = FILE_PATH_BY_GROUP[group];
    // Serialize file writes so an earlier update cannot overwrite a newer one.
    this.queue = this.queue.then(async () => {
      try {
        await this.filesystem.writeFile({
          path,
          data: payload,
          directory: Directory.Data,
          encoding: Encoding.UTF8,
          recursive: true,
        });
        if (this.dirtyGroups.get(group) === payload) {
          this.dirtyGroups.delete(group);
        }
        if (!this.unread.size && !this.dirtyGroups.size) {
          this.issue.set(null);
        }
      } catch {
        this.issue.set('write');
      } finally {
        this.pending.update((n) => n - 1);
      }
    });
  }
}
