import { TestBed } from '@angular/core/testing';
import { DeviceStorage } from './device-storage';
import { PLAY_TIMER_CONFIG } from './play-timer.config';
import { PlayTimerNotifier } from './play-timer-notifier';
import { PlayTimerService, SavedMatchSnapshot, TIMER_CLOCK, TimerClockAdapter } from './play-timer.service';

class MemoryStorage {
  private readonly map = new Map<string, string>();
  readonly issue = () => null;
  canReadStats = () => true;
  getItem = (k: string) => this.map.get(k) ?? null;
  setItem = (k: string, v: string) => {
    this.map.set(k, v);
  };
  removeItem = (k: string) => {
    this.map.delete(k);
  };
  seed(k: string, v: string): void {
    this.map.set(k, v);
  }
}

class FakeNotifier {
  permissionCalls = 0;
  scheduledCalls: { delayMs: number; title: string; body: string }[] = [];
  cancelCalls = 0;
  webImmediateCalls: { title: string; body: string }[] = [];
  vibrateCalls = 0;

  async requestPermissionIfNeeded(): Promise<void> {
    this.permissionCalls += 1;
  }

  async scheduleBackgroundFinish(delayMs: number, title: string, body: string): Promise<void> {
    this.scheduledCalls.push({ delayMs, title, body });
  }

  async cancelScheduled(): Promise<void> {
    this.cancelCalls += 1;
  }

  notifyImmediateWeb(title: string, body: string): void {
    this.webImmediateCalls.push({ title, body });
  }

  vibrateSoft(): void {
    this.vibrateCalls += 1;
  }
}

describe('PlayTimerService', () => {
  let monoMs: number;
  let wallMs: number;
  let storage: MemoryStorage;
  let notifier: FakeNotifier;
  let service: PlayTimerService;

  function createClock(): TimerClockAdapter {
    return {
      monoNow: () => monoMs,
      wallNow: () => wallMs,
    };
  }

  function setup(preseed = false): void {
    if (!preseed) {
      monoMs = 10_000;
      wallMs = Date.UTC(2026, 4, 10, 12, 0, 0);
      storage = new MemoryStorage();
    }
    notifier = new FakeNotifier();
    TestBed.configureTestingModule({
      providers: [
        PlayTimerService,
        { provide: DeviceStorage, useValue: storage },
        { provide: PlayTimerNotifier, useValue: notifier },
        { provide: TIMER_CLOCK, useFactory: createClock },
      ],
    });
    service = TestBed.inject(PlayTimerService);
  }

  beforeEach(() => {
    setup(false);
  });

  it('starts armed and only begins counting after markFirstMove()', () => {
    service.updateSettings({ enabled: true, durationMinutes: 5 });
    service.armForMatch();

    expect(service.status()).toBe('ARMED');
    expect(service.remainingSeconds()).toBe(300);

    monoMs += 20_000;
    service.tick();
    expect(service.status()).toBe('ARMED');
    expect(service.remainingSeconds()).toBe(300);

    service.markFirstMove();
    expect(service.status()).toBe('RUNNING');

    monoMs += 45_000;
    service.tick();
    expect(service.remainingSeconds()).toBe(255);
  });

  it('stays accurate even if system wall clock jumps forward or backward (monotonic protection)', () => {
    service.updateSettings({ enabled: true, durationMinutes: 10 });
    service.armForMatch();
    service.markFirstMove();

    // User changes phone clock forward +3 hours while only 12s elapsed in reality
    wallMs += 3 * 3600 * 1000;
    monoMs += 12_000;
    service.tick();
    expect(service.remainingSeconds()).toBe(588);

    // User changes phone clock backward -2 days while another 8s pass monotonically
    wallMs -= 48 * 3600 * 1000;
    monoMs += 8_000;
    service.tick();
    expect(service.remainingSeconds()).toBe(580);
  });

  it('transitions ring color smoothly green -> yellow -> orange without flashing', () => {
    service.updateSettings({ enabled: true, durationMinutes: 10 });
    service.armForMatch();
    service.markFirstMove();
    expect(service.ringPhase()).toBe('green');

    // Move to 40% remaining (yellow zone)
    monoMs += 360_000;
    service.tick();
    expect(service.ringPhase()).toBe('yellow');

    // Move to 15% remaining (orange zone)
    monoMs += 150_000;
    service.tick();
    expect(service.ringPhase()).toBe('orange');
  });

  it('pauses during store/ad/coin overlays and resumes seamlessly', () => {
    service.updateSettings({ enabled: true, durationMinutes: 5 });
    service.armForMatch();
    service.markFirstMove();

    monoMs += 30_000;
    service.tick();
    expect(service.remainingSeconds()).toBe(270);

    service.pauseFor('store');
    service.pauseFor('ad');
    expect(service.status()).toBe('PAUSED');

    monoMs += 120_000; // 2 minutes spent in store & ad must NOT drain timer
    service.tick();
    expect(service.remainingSeconds()).toBe(270);

    service.resumeFrom('store');
    expect(service.status()).toBe('PAUSED'); // still paused by 'ad'

    service.resumeFrom('ad');
    expect(service.status()).toBe('RUNNING');

    monoMs += 10_000;
    service.tick();
    expect(service.remainingSeconds()).toBe(260);
  });

  it('handles background PAUSE vs CONTINUE modes and local notification scheduling', () => {
    // 1) PAUSE mode
    service.updateSettings({ enabled: true, durationMinutes: 5, backgroundBehavior: 'PAUSE' });
    service.armForMatch();
    service.markFirstMove();

    service.handleAppStateChange(false);
    expect(service.status()).toBe('PAUSED');
    expect(notifier.scheduledCalls.length).toBe(0);

    monoMs += 90_000;
    service.handleAppStateChange(true);
    expect(service.status()).toBe('RUNNING');
    expect(service.remainingSeconds()).toBe(300);

    // 2) CONTINUE mode schedules AlarmManager notification & advances elapsed time
    service.updateSettings({ backgroundBehavior: 'CONTINUE' });
    service.handleAppStateChange(false);
    expect(notifier.scheduledCalls.length).toBe(1);
    expect(notifier.scheduledCalls[0].delayMs).toBe(300_000);

    monoMs += 60_000;
    service.handleAppStateChange(true);
    expect(notifier.cancelCalls).toBeGreaterThan(0);
    expect(service.remainingSeconds()).toBe(240);
  });

  it('fires onWarning events at 60s, 30s, countdown 10..1s and 30m eye care', () => {
    const warnings: { remainingSeconds: number; message: string }[] = [];
    service.onWarning((remainingSeconds, message) => warnings.push({ remainingSeconds, message }));

    service.updateSettings({ enabled: true, durationMinutes: 2, hapticAndSound: true });
    service.armForMatch();
    service.markFirstMove();

    // Jump to 60s remaining
    monoMs += 60_000;
    service.tick();
    expect(warnings.some((w) => w.remainingSeconds === 60)).toBe(true);

    // Jump to 30s remaining
    monoMs += 30_000;
    service.tick();
    expect(warnings.some((w) => w.remainingSeconds === 30)).toBe(true);

    // Step through 10..1s
    monoMs += 20_000;
    service.tick();
    monoMs += 9_000;
    service.tick();
    expect(warnings.some((w) => w.remainingSeconds === 10)).toBe(true);
    expect(warnings.some((w) => w.remainingSeconds === 1)).toBe(true);
    expect(notifier.vibrateCalls).toBeGreaterThan(0);

    // Eye care after 30 minutes continuous play
    service.stopSession();
    service.updateSettings({ durationMinutes: 45, eyeCareReminder: true });
    service.armForMatch();
    service.markFirstMove();
    monoMs += PLAY_TIMER_CONFIG.eyeCareIntervalSeconds * 1000;
    service.tick();
    expect(service.bannerTone()).toBe('eye');
    expect(PLAY_TIMER_CONFIG.messages.eyeCare).toContain(service.bannerMessage() ?? '');
  });

  it('extends session mid-game and re-arms warning thresholds cleanly', () => {
    service.updateSettings({ enabled: true, durationMinutes: 1 });
    service.armForMatch();
    service.markFirstMove();

    monoMs += 35_000; // 25s remaining -> 30s warning fired
    service.tick();
    expect(service.remainingSeconds()).toBe(25);

    service.extendMinutes(5); // now 325s remaining
    expect(service.remainingSeconds()).toBe(325);
    expect(service.summaryOpen()).toBe(false);
    expect(service.status()).toBe('RUNNING');
  });

  it('supports all three finish behaviors: FINISH_CURRENT_ROUND, SAVE_AND_PAUSE, REMINDER_ONLY', () => {
    let finishCount = 0;
    service.onFinish(() => {
      finishCount += 1;
    });

    // 1) FINISH_CURRENT_ROUND (default): waits until round concludes, opens summary, increments disciplined
    service.updateSettings({ enabled: true, durationMinutes: 1, endBehavior: 'FINISH_CURRENT_ROUND' });
    service.armForMatch();
    service.markFirstMove();
    monoMs += 60_000;
    service.tick();

    expect(service.status()).toBe('WAITING_ROUND_END');
    expect(service.summaryOpen()).toBe(false);

    service.recordRoundStats('WIN', 15, true);
    expect(service.status()).toBe('FINISHED');
    expect(service.summaryOpen()).toBe(true);
    expect(service.sessionStats().coinsEarned).toBe(15);
    expect(service.sessionStats().threeStarsCount).toBe(1);
    expect(service.disciplinedCount()).toBe(1);

    // 2) SAVE_AND_PAUSE: emits saveAndExitSignal immediately on expiry & persists match assists
    service.updateSettings({ enabled: true, durationMinutes: 1, endBehavior: 'SAVE_AND_PAUSE' });
    service.armForMatch();
    service.markFirstMove();
    const beforeSig = service.saveAndExitSignal();
    monoMs += 60_000;
    service.tick();
    expect(service.saveAndExitSignal()).toBe(beforeSig + 1);

    const mockSaved: SavedMatchSnapshot = {
      savedAt: wallMs,
      variant: 'THREE',
      gameMode: 'AI',
      boardRule: 'CLASSIC',
      allowFlying: true,
      botId: 'baran',
      humanSymbol: 'X',
      startingPlayer: 'X',
      threeBoard: ['X', 'O', null, null, 'X', null, null, null, null],
      xQueue: [0, 4],
      oQueue: [1],
      currentTurn: 'O',
      moveCount: 3,
      lastMoveIndex: 4,
      morrisState: null,
      assistedRound: true,
      assistsCount: 2,
    };
    service.saveMatch(mockSaved);
    expect(service.savedMatch()?.assistsCount).toBe(2);

    // 3) REMINDER_ONLY: finishes timer smoothly without forcing modal exit
    service.updateSettings({ enabled: true, durationMinutes: 1, endBehavior: 'REMINDER_ONLY' });
    service.armForMatch();
    service.markFirstMove();
    monoMs += 60_000;
    service.tick();
    expect(service.summaryOpen()).toBe(false);
    expect(finishCount).toBe(3);
  });

  it('awards disciplined milestone signal after 5 compliant sessions and protects settings via Parent PIN', () => {
    expect(service.setParentPin('1234')).toBe(true);
    expect(service.hasParentPin()).toBe(true);

    // Locked without PIN
    expect(service.updateSettings({ durationMinutes: 20 })).toBe(false);
    expect(service.settings().durationMinutes).toBe(PLAY_TIMER_CONFIG.defaultMinutes);

    // Allowed with right PIN (including Persian digits)
    expect(service.updateSettings({ durationMinutes: 20 }, '۱۲۳۴')).toBe(true);
    expect(service.settings().durationMinutes).toBe(20);

    // Unlock fails on wrong PIN
    expect(service.clearParentPin('0000')).toBe(false);
    expect(service.clearParentPin('1234')).toBe(true);

    service.updateSettings({ enabled: true, durationMinutes: 1, endBehavior: 'REMINDER_ONLY' });
    for (let i = 0; i < 5; i++) {
      service.armForMatch();
      service.markFirstMove();
      monoMs += 60_000;
      service.tick();
    }
    expect(service.disciplinedCount()).toBe(5);
    expect(service.disciplinedAchievedSignal()).toBe(1);
    expect(service.weeklySeries().length).toBe(7);
  });

  it('restores last settings and saved match across service recreation', () => {
    service.updateSettings({ enabled: true, durationMinutes: 25, dailyCapEnabled: true, dailyCapMinutes: 60 });
    service.armForMatch();
    service.markFirstMove();
    monoMs += 15_000;
    service.tick();

    TestBed.resetTestingModule();
    setup(true);

    expect(service.settings().enabled).toBe(true);
    expect(service.settings().durationMinutes).toBe(25);
    expect(service.settings().dailyCapEnabled).toBe(true);
    expect(service.settings().dailyCapMinutes).toBe(60);
    expect(service.remainingSeconds()).toBe(25 * 60 - 15);
  });

  it('applies the new duration to the current match and protects extending or changing the end behavior', () => {
    service.updateSettings({ enabled: true, durationMinutes: 5, endBehavior: 'SAVE_AND_PAUSE' });
    service.armForMatch();
    service.markFirstMove();
    monoMs += 30_000;
    expect(service.setParentPin('1234')).toBe(true);
    expect(service.updateSettings({ endBehavior: 'REMINDER_ONLY' })).toBe(false);
    expect(service.updateSettings({ backgroundBehavior: 'CONTINUE' })).toBe(false);
    expect(service.extendMinutes(5)).toBe(false);
    expect(service.updateSettings({ durationMinutes: 1 }, '۱۲۳۴')).toBe(true);
    expect(service.remainingSeconds()).toBe(30);

    monoMs += 30_000;
    service.tick();
    expect(service.sessionLocked()).toBe(true);
    service.closeSummaryAndExit();
    TestBed.resetTestingModule();
    setup(true);
    expect(service.sessionLocked()).toBe(true);
    service.armForMatch();
    expect(service.status()).toBe('FINISHED');
    expect(service.extendMinutes(5, '۱۲۳۴')).toBe(true);
    expect(service.sessionLocked()).toBe(false);
    expect(service.remainingSeconds()).toBe(300);
  });

  it('enforces the daily limit on its own and resets availability on the next Tehran day', () => {
    service.updateSettings({ dailyCapEnabled: true, dailyCapMinutes: 15, endBehavior: 'REMINDER_ONLY' });
    service.armForMatch();
    service.markFirstMove();
    expect(service.remainingSeconds()).toBe(900);
    monoMs += 900_000;
    service.tick();
    expect(service.saveAndExitSignal()).toBe(1);
    expect(service.dailyCapReached()).toBe(true);
    service.closeSummaryAndExit();
    TestBed.resetTestingModule();
    setup(true);
    expect(service.dailyCapReached()).toBe(true);
    service.armForMatch();
    expect(service.status()).toBe('IDLE');
    wallMs += 86_400_000;
    service.armForMatch();
    expect(service.status()).toBe('ARMED');
    expect(service.remainingSeconds()).toBe(900);
  });
});
