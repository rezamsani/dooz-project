import { TestBed } from '@angular/core/testing';
import type { PreferencesPlugin } from '@capacitor/preferences';
import {
  DeviceStorage,
  FILE_PATH_BY_GROUP,
  FILE_STORAGE,
  FileStoragePlugin,
  NATIVE_PREFERENCES,
  NATIVE_STORAGE,
  USE_FILE_BACKEND,
} from './device-storage';
import { PlayerStats } from './player-stats';

function createMemoryFs(initialFiles: Record<string, string> = {}) {
  const files = new Map<string, string>(Object.entries(initialFiles));
  const fs: FileStoragePlugin = {
    readFile: vi.fn(async ({ path }) => {
      const value = files.get(path);
      if (value === undefined) throw Error('File does not exist.');
      return { data: value };
    }),
    writeFile: vi.fn(async ({ path, data }) => {
      files.set(path, typeof data === 'string' ? data : await data.text());
      return { uri: `file:///data/${path}` };
    }),
  };
  return { fs, files };
}

const Preferences = {
  get: vi.fn<PreferencesPlugin['get']>(),
  set: vi.fn<PreferencesPlugin['set']>(),
  remove: vi.fn<PreferencesPlugin['remove']>(),
};

describe('file-based player storage', () => {
  let memFs: ReturnType<typeof createMemoryFs>;

  beforeEach(() => {
    memFs = createMemoryFs();
    TestBed.configureTestingModule({
      providers: [
        { provide: NATIVE_STORAGE, useValue: true },
        { provide: USE_FILE_BACKEND, useValue: true },
        { provide: FILE_STORAGE, useValue: memFs.fs },
        { provide: NATIVE_PREFERENCES, useValue: Preferences },
      ],
    });
    vi.mocked(Preferences.get).mockImplementation(async () => ({ value: null }));
    vi.mocked(Preferences.set).mockResolvedValue();
    vi.mocked(Preferences.remove).mockResolvedValue();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('loads stats from JSON files without touching localStorage', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw Error('unavailable');
    });
    memFs.files.set(
      FILE_PATH_BY_GROUP.wins,
      JSON.stringify({
        version: 1,
        entries: {
          dooz_player_stats_v1: JSON.stringify({ elo: 1310, wins: 8, losses: 3, draws: 2 }),
        },
      }),
    );

    const storage = TestBed.inject(DeviceStorage);
    await storage.load();
    const stats = TestBed.inject(PlayerStats);
    expect(stats.stats().coins).toBe(13);
    expect(stats.totalGames()).toBe(13);
    expect(storage.issue()).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('migrates legacy stats once to file and clears localStorage without overwriting existing files', async () => {
    const legacy = JSON.stringify({ elo: 1290, wins: 4 });
    localStorage.setItem('dooz_player_stats_v1', legacy);

    const storage = TestBed.inject(DeviceStorage);
    await storage.load();
    expect(localStorage.getItem('dooz_player_stats_v1')).toBeNull();
    expect(memFs.files.get(FILE_PATH_BY_GROUP.wins)).toContain('"wins\\":4');

    memFs.files.set(
      FILE_PATH_BY_GROUP.wins,
      JSON.stringify({
        version: 1,
        entries: {
          dooz_player_stats_v1: JSON.stringify({ elo: 1400, wins: 10 }),
        },
      }),
    );
    await storage.load();
    expect(storage.getItem('dooz_player_stats_v1')).toContain('1400');
  });

  it('serializes rapid writes and keeps the latest snapshot in the target file', async () => {
    const storage = TestBed.inject(DeviceStorage);
    await storage.load();
    vi.mocked(memFs.fs.writeFile).mockClear();

    let release!: () => void;
    vi.mocked(memFs.fs.writeFile).mockImplementationOnce(
      () => new Promise((resolve) => { release = () => resolve({ uri: 'file:///ok' }); }),
    );

    storage.setItem('dooz_player_stats_v1', 'first');
    storage.setItem('dooz_player_stats_v1', 'second');
    await Promise.resolve();
    expect(memFs.fs.writeFile).toHaveBeenCalledTimes(1);

    release();
    await storage.flush();
    expect(memFs.files.get(FILE_PATH_BY_GROUP.wins)).toContain('second');
    expect(storage.pending()).toBe(0);
    expect(localStorage.length).toBe(0);
  });

  it('reports write failures and retries unsaved file updates', async () => {
    const storage = TestBed.inject(DeviceStorage);
    await storage.load();
    vi.mocked(memFs.fs.writeFile).mockRejectedValueOnce(Error('disk full'));

    storage.setItem('dooz_player_stats_v1', 'latest');
    await storage.flush();
    expect(storage.issue()).toBe('write');

    storage.retry();
    await storage.flush();
    expect(storage.issue()).toBeNull();
    expect(memFs.files.get(FILE_PATH_BY_GROUP.wins)).toContain('latest');
  });

  it('protects unreadable files from being overwritten after a read failure', async () => {
    vi.mocked(memFs.fs.readFile).mockRejectedValue(Error('read failed'));
    const storage = TestBed.inject(DeviceStorage);
    await storage.load();

    storage.setItem('dooz_player_stats_v1', 'new defaults');
    await storage.flush();
    expect(storage.issue()).toBe('load');
    expect(storage.canReadStats()).toBe(false);
    expect(memFs.fs.writeFile).not.toHaveBeenCalled();
  });

  it('persists event logs to dooz/logs.json cleanly', async () => {
    const storage = TestBed.inject(DeviceStorage);
    await storage.load();

    storage.appendLog('match', 'THREE:AI:X', { moves: 5 });
    await storage.flush();

    expect(storage.getEventLogs()[0]).toMatchObject({
      category: 'match',
      message: 'THREE:AI:X',
      details: { moves: 5 },
    });
    expect(memFs.files.get(FILE_PATH_BY_GROUP.logs)).toContain('THREE:AI:X');
  });
});
