import { TestBed } from '@angular/core/testing';
import {
  DeviceStorage,
  FILE_STORAGE,
  FileStoragePlugin,
  USE_FILE_BACKEND,
} from './device-storage';
import { restoreRecord } from './player-score';
import { PlayerStats } from './player-stats';

function createSharedMemFs(): FileStoragePlugin {
  const files = new Map<string, string>();
  return {
    readFile: async ({ path }) => {
      const value = files.get(path);
      if (value === undefined) throw Error('File does not exist.');
      return { data: value };
    },
    writeFile: async ({ path, data }) => {
      files.set(path, typeof data === 'string' ? data : await data.text());
      return { uri: `file:///data/${path}` };
    },
  };
}

describe('match stats and round records', () => {
  let sharedFs: FileStoragePlugin;

  const setupWithSharedFs = async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: USE_FILE_BACKEND, useValue: true },
        { provide: FILE_STORAGE, useValue: sharedFs },
      ],
    });
    await TestBed.inject(DeviceStorage).load();
    return TestBed.inject(PlayerStats);
  };

  beforeEach(() => {
    sharedFs = createSharedMemFs();
  });

  it('counts each match once, including after restarting the service', async () => {
    let stats = await setupWithSharedFs();
    stats.recordMatchOutcome('WIN', 'same-match');
    const first = { ...stats.stats() };
    expect(first.wins).toBe(1);
    expect(stats.recordMatchOutcome('WIN', 'same-match')).toBe(false);
    expect(stats.stats()).toEqual(first);

    await TestBed.inject(DeviceStorage).flush();
    stats = await setupWithSharedFs();
    expect(stats.recordMatchOutcome('WIN', 'same-match')).toBe(false);
    expect(stats.stats()).toEqual(first);
  });

  it('tracks wins, draws, losses and streaks without counting draws as wins', async () => {
    const stats = await setupWithSharedFs();
    (['WIN', 'WIN', 'DRAW', 'LOSS'] as const).forEach((outcome, i) =>
      stats.recordMatchOutcome(outcome, `match-${i}`),
    );
    expect(stats.totalGames()).toBe(4);
    expect(stats.winRate()).toBe(50);
    expect(stats.stats()).toMatchObject({ wins: 2, draws: 1, losses: 1, currentStreak: 0, bestStreak: 2 });
    expect(stats.stats().recentResults).toHaveLength(4);
  });

  it('does not record a finished online game for a player who never participated', async () => {
    let stats = await setupWithSharedFs();
    expect(stats.recordMatchOutcome('WIN', 'online-round', 'ONLINE')).toBe(false);
    stats.beginOnlineMatch('online-round');
    await TestBed.inject(DeviceStorage).flush();

    stats = await setupWithSharedFs();
    expect(stats.recordMatchOutcome('WIN', 'online-round', 'ONLINE')).toBe(true);
    expect(stats.stats().pendingOnlineMatches).toEqual([]);
    expect(stats.recordMatchOutcome('WIN', 'online-round', 'ONLINE')).toBe(false);
  });

  it('sanitizes legacy data into finite integer counters and consistent streaks', () => {
    const legacy = restoreRecord({
      elo: 1450,
      wins: 2.9,
      draws: -1,
      losses: NaN,
      currentStreak: 8,
      bestStreak: 1,
      recentResults: [{ id: 'legacy', outcome: 'WIN', mode: 'AI', rating: 1450, delta: 12, at: 1 }],
    });
    expect(legacy).toMatchObject({ wins: 2, draws: 0, losses: 0, coins: 2, currentStreak: 2, bestStreak: 2 });
    expect(legacy).not.toHaveProperty('elo');
    expect(legacy.recentResults).toEqual([{ id: 'legacy', outcome: 'WIN', mode: 'AI', at: 1 }]);
    expect(restoreRecord({ wins: 2, coins: 5 }).coins).toBe(5);
    expect(restoreRecord(null).coins).toBe(0);
  });
});
