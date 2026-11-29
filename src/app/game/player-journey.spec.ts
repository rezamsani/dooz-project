import { TestBed } from '@angular/core/testing';
import { PlayerJourney } from './player-journey';
import { DeviceStorage } from './device-storage';
import { CoinService } from './coin.service';
import { PlayerStats } from './player-stats';

describe('earned journey', () => {
  let values: Map<string, string>;

  beforeEach(() => {
    values = new Map();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DeviceStorage,
          useValue: {
            canReadStats: () => true,
            getItem: (k: string) => values.get(k) ?? null,
            setItem: (k: string, v: string) => values.set(k, v),
            removeItem: (k: string) => values.delete(k),
          },
        },
      ],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('unlocks 3x3 bots linearly on wins, awards first-win coins, and prevents repeat coin farming', () => {
    const j = TestBed.inject(PlayerJourney);
    const coins = TestBed.inject(CoinService);
    const stats = TestBed.inject(PlayerStats);

    expect(j.selectBot('simin', 'THREE')).toBe(false);

    // Losing does NOT unlock next bot or grant coins
    stats.recordMatchOutcome('LOSS', '1');
    j.recordMatch('1', 'LOSS', 'baran', 'THREE', false);
    expect(j.isUnlocked('simin', 'THREE')).toBe(false);
    expect(coins.balance()).toBe(0);

    // First win on baran in 3x3 (with 1 assist -> 2 stars -> round(20*0.3*0.7)=4 coins) unlocks simin
    j.recordMatch('2', 'WIN', 'baran', 'THREE', true, false, 1);
    expect(j.isUnlocked('simin', 'THREE')).toBe(true);
    expect(j.state().badges['clean_win']).toBeUndefined();
    expect(coins.balance()).toBe(4);

    // Duplicate match id ignored
    expect(j.recordMatch('2', 'WIN', 'baran', 'THREE', false)).toEqual([]);
    expect(j.state().wins.baran).toBe(1);

    // Repeat win on baran with same/more assists gives 0 extra coins
    j.recordMatch('2b', 'WIN', 'baran', 'THREE', true, false, 2);
    expect(coins.balance()).toBe(4);

    // Winning simin in 9-piece cleanly (0 assists -> 3 stars -> 30 coins + 15 clean_win achievement)
    expect(j.selectBot('simin', 'NINE')).toBe(true);
    j.recordMatch('3', 'WIN', 'simin', 'NINE', false, false, 0);
    expect(j.state().badges['beat_simin']).toBeTruthy();
    expect(coins.balance()).toBe(4 + 30 + 15);

    const copy = TestBed.runInInjectionContext(() => new PlayerJourney());
    expect(copy.state()).toEqual(j.state());
  });

  it('counts actual attempts and archives cannot backfill daily streaks', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-26T12:00:00Z'));
    const j = TestBed.inject(PlayerJourney);
    j.startAttempt('2026-11-26');
    j.startAttempt('2026-11-26');
    j.solve('2026-11-26', 2);
    expect(j.state().solved[0].attempts).toBe(2);
    j.solve('2026-11-26', 1);
    expect(j.state().solved).toHaveLength(1);
    j.solve('2026-11-25', 2);
    expect(j.streak()).toBe(1);
    vi.setSystemTime(new Date('2026-11-27T12:00:00Z'));
    j.solve('2026-11-27', 2);
    vi.setSystemTime(new Date('2026-11-28T12:00:00Z'));
    j.solve('2026-11-28', 2);
    expect(j.streak()).toBe(3);
    expect(j.state().badges['daily_3']).toBeTruthy();
  });
});
