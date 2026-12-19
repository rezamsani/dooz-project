import {TestBed} from '@angular/core/testing';
import { signal } from '@angular/core';
import {App} from './app';
import { DeviceStorage } from './game/device-storage';
import { OnlineClient } from './game/online-client';
import { TIMER_CLOCK } from './game/play-timer.service';
import { RoomSnapshotDto } from './game/online.types';
import { TwelveBilling, TwelveStoreStatus } from './game/twelve-billing';
import { AdiveryAds, RewardedAdStatus } from './game/adivery-ads';
import { StorePanel } from './game/store-panel';

describe('App', () => {
  it('lets the current player choose any of their three pieces before moving in Infinite Dooz', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameVariant('THREE');
    app.setGameMode('LOCAL_2P');
    app.setBoardRule('INFINITE');
    app.playerStats.setViewMode('2d');
    app.startGame();
    for (const cell of [0, 3, 1, 6, 4, 8]) app.onCellSelected(cell);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const cells = root.querySelectorAll<HTMLButtonElement>('app-dooz-board [role="gridcell"]');
    expect(cells[3].disabled).toBe(true);
    expect(cells[2].disabled).toBe(true);
    app.onCellSelected(2);
    expect(app.moveCount()).toBe(6);
    cells[4].click();
    fixture.detectChanges();
    expect(cells[4].getAttribute('aria-selected')).toBe('true');
    expect(cells[2].disabled).toBe(false);
    cells[2].click();

    expect(app.board()).toEqual(['X', 'X', 'X', 'O', null, null, 'O', null, 'O']);
    expect(app.xQueue()).toEqual([0, 1, 2]);
    expect(app.winResult()?.winner).toBe('X');
  }, 15000);

  it('opens the same coin history from the profile and from regular and fullscreen headers', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    for (let index = 0; index < 3; index++) app.coinService.credit(1, 'سکهٔ آزمایشی', `preview:${index}`);
    app.storeService.recordBotWin('baran', 'NINE', 2);
    app.coinService.spend(1, 'خرید آزمایشی');
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const dialog = root.querySelector<HTMLDialogElement>('.coin-history-dialog')!;
    Object.assign(dialog, {
      showModal: () => { dialog.open = true; },
      close: () => {
        dialog.open = false;
        dialog.dispatchEvent(new Event('close'));
      },
    });
    root.querySelector<HTMLButtonElement>('.header-coin-balance')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(dialog.open).toBe(true);
    const history = dialog.querySelector('app-coin-history')?.textContent;
    expect(history).toContain('اولین برد مرحله');
    expect(history).toContain('مرحلهٔ ۱');
    expect(history).toContain('دوز ۹ مهره‌ای');
    expect(history).toContain('۲ ستاره');

    app.onNativeBack();
    expect(dialog.open).toBe(false);
    app.openHomeTab('stats');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const earnings = root.querySelector('app-player-dashboard app-coin-history')!;
    expect(earnings.textContent).toContain('مرحلهٔ ۱');
    expect(earnings.textContent).not.toContain('خرید آزمایشی');
    expect(earnings.querySelectorAll('li')).toHaveLength(3);
    earnings.querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();
    expect(earnings.querySelectorAll('li')).toHaveLength(4);
    expect(dialog.open).toBe(false);

    root.querySelector<HTMLButtonElement>('.coin-card button')!.click();
    expect(dialog.open).toBe(true);

    dialog.close();
    app.setGameMode('LOCAL_2P');
    app.startGame();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.mobile-header .header-coin-balance')!.click();
    expect(dialog.open).toBe(true);

    dialog.close();
    app.isFullscreen.set(true);
    fixture.detectChanges();
    expect(root.querySelector('.mobile-header')).toBeNull();
    root.querySelector<HTMLButtonElement>('.header-coin-balance')!.click();
    expect(dialog.open).toBe(true);
  });

  it('moves the turn highlight after each local move in regular and fullscreen play', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const root: HTMLElement = fixture.nativeElement;
    app.setGameVariant('THREE');
    app.setGameMode('LOCAL_2P');
    app.startGame();
    fixture.detectChanges();

    expect(root.querySelector('.match-players .match-turn-highlight')?.textContent).toContain(app.playerXLabel());
    app.onCellSelected(0);
    fixture.detectChanges();
    expect(root.querySelectorAll('.match-players .match-turn-highlight')).toHaveLength(1);
    expect(root.querySelector('.match-players .match-turn-highlight')?.textContent).toContain(app.playerOLabel());

    app.isFullscreen.set(true);
    fixture.detectChanges();
    expect(root.querySelector('.match-turn-score.match-turn-highlight')?.textContent).toContain(app.playerOLabel());
  });

  it('changes the pieces, board and theme without resetting the active match', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameVariant('THREE');
    app.setGameMode('LOCAL_2P');
    app.startGame();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    app.onCellSelected(0);
    app.onCellSelected(4);
    const board = app.board();
    const turn = app.currentTurn();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const dialog = root.querySelector<HTMLDialogElement>('dialog[aria-labelledby="match-appearance-title"]')!;
    Object.assign(dialog, {
      showModal: () => { dialog.open = true; },
      close: () => { dialog.open = false; },
    });
    const trigger = root.querySelector<HTMLButtonElement>('.match-toolbar [aria-haspopup="dialog"]')!;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    dialog.querySelector<HTMLButtonElement>('[data-item-id="piece:paper_sketch"] .btn-equip')!.click();
    expect(app.activePieceStyle()).toBe('paper_sketch');
    const tabs = dialog.querySelectorAll<HTMLButtonElement>('[aria-pressed]');
    tabs[1].click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    dialog.querySelector<HTMLButtonElement>('[data-item-id="board:paper_grid"] .btn-equip')!.click();
    expect(app.activeBoardTheme()).toBe('paper_grid');
    tabs[2].click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const colorMode = app.playerStats.colorMode() === 'dark' ? 'light' : 'dark';
    dialog.querySelectorAll<HTMLButtonElement>('.base-modes .mode')[colorMode === 'light' ? 0 : 1].click();
    expect(app.playerStats.colorMode()).toBe(colorMode);

    app.onNativeBack();
    expect(dialog.open).toBe(false);
    expect(app.gameState()).toBe('PLAYING');
    expect(app.board()).toBe(board);
    expect(app.currentTurn()).toBe(turn);
    expect(app.moveCount()).toBe(2);
  });

  it('applies the optional three-piece loss rule from Morris match setup', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.openMatchSetup('LOCAL_2P');
    app.setGameVariant('NINE');
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.rule-group button'));
    buttons.find(button => button.textContent?.includes('با ۳ مهره بباز'))!.click();
    fixture.detectChanges();
    expect(root.querySelector('.rules-summary-copy')?.textContent).toContain('با ۳ مهره بباز');
    app.startGame();
    expect(app.morrisState()).toMatchObject({ loseAtThree: true, allowFlying: false });
  });

  it('switches the offline board from the match and confirms before discarding moves', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameMode('LOCAL_2P');
    app.startGame();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const dialog = root.querySelector<HTMLDialogElement>('.match-variant-dialog')!;
    Object.assign(dialog, {
      showModal: () => { dialog.open = true; },
      close: () => { dialog.open = false; },
    });
    const trigger = root.querySelector<HTMLButtonElement>('.match-variant-trigger')!;
    trigger.click();
    fixture.detectChanges();
    expect(dialog.querySelector<HTMLButtonElement>('[data-variant="TWELVE"]')!.disabled).toBe(true);
    dialog.querySelector<HTMLButtonElement>('[data-variant="NINE"]')!.click();
    expect(app.gameVariant()).toBe('NINE');
    expect(app.gameMode()).toBe('LOCAL_2P');
    expect(app.gameState()).toBe('PLAYING');
    expect(dialog.open).toBe(false);

    app.onMorrisNodeSelected(0);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    dialog.querySelector<HTMLButtonElement>('[data-variant="THREE"]')!.click();
    fixture.detectChanges();
    expect(app.gameVariant()).toBe('NINE');
    expect(app.activeMoveCount()).toBe(1);
    dialog.querySelector<HTMLButtonElement>('.assist-cancel')!.click();
    expect(app.activeMoveCount()).toBe(1);

    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    dialog.querySelector<HTMLButtonElement>('[data-variant="THREE"]')!.click();
    fixture.detectChanges();
    dialog.querySelector<HTMLButtonElement>('.assist-confirm')!.click();
    expect(app.gameVariant()).toBe('THREE');
    expect(app.activeMoveCount()).toBe(0);
    expect(app.gameState()).toBe('PLAYING');
  });

  it('waits for one optional ad before starting the next offline round', async () => {
    let closeAd!: () => void;
    const showBetweenRounds = vi.fn(() => new Promise<void>(resolve => { closeAd = resolve; }));
    TestBed.overrideProvider(AdiveryAds, { useValue: {
      hasBanner: () => false, isShowingRewarded: () => false, showBetweenRounds,
    } });
    const app = TestBed.createComponent(App).componentInstance;
    app.setGameMode('LOCAL_2P');
    app.startGame();
    app.gameState.set('ROUND_SUMMARY');

    const transition = app.nextRound();
    await app.nextRound();
    expect(showBetweenRounds).toHaveBeenCalledTimes(1);
    expect(app.gameState()).toBe('ROUND_SUMMARY');
    closeAd();
    await transition;
    expect(app.gameState()).toBe('PLAYING');
  });

  it('uses the between-round ad before changing offline bots', async () => {
    let closeAd!: () => void;
    const showBetweenRounds = vi.fn(() => new Promise<void>(resolve => { closeAd = resolve; }));
    TestBed.overrideProvider(AdiveryAds, { useValue: {
      hasBanner: () => false, isShowingRewarded: () => false, showBetweenRounds,
    } });
    const app = TestBed.createComponent(App).componentInstance;
    app.setGameMode('AI');
    app.storeService.recordBotWin('baran', 'THREE', 0);
    app.startGame();
    app.gameState.set('ROUND_SUMMARY');

    app.selectBot('simin');
    app.selectBot('simin');
    expect(showBetweenRounds).toHaveBeenCalledTimes(1);
    expect(app.journey.bot().id).toBe('baran');
    expect(app.gameState()).toBe('ROUND_SUMMARY');

    closeAd();
    await Promise.resolve();
    expect(app.journey.bot().id).toBe('simin');
    expect(app.gameState()).toBe('PLAYING');
  });

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
    expect(app.gameVariant()).toBe('NINE');
  });

  it('only credits the round bonus after the ad provider confirms the reward', async () => {
    const showRewarded = vi.fn<() => Promise<RewardedAdStatus>>()
      .mockResolvedValueOnce('dismissed').mockResolvedValueOnce('rewarded');
    TestBed.overrideProvider(AdiveryAds, { useValue: {
      hasRewarded: () => true, hasBanner: () => false, isShowingRewarded: () => false, showRewarded,
      showBetweenRounds: () => undefined,
    } });
    vi.useFakeTimers();
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    try {
      const { componentInstance: app } = TestBed.createComponent(App);
      app.setGameVariant('THREE');
      app.startGame();
      for (const index of [0, 1, 2]) {
        app.onCellSelected(index);
        vi.advanceTimersByTime(1000);
      }
      const balance = app.coinService.balance();
      const roundCoins = app.roundCoins();
      expect(roundCoins).toBeGreaterThan(0);

      await app.doubleRoundCoinsViaAd();
      expect(app.coinService.balance()).toBe(balance);
      expect(app.adDoubledUsed()).toBe(false);

      await app.doubleRoundCoinsViaAd();
      await app.doubleRoundCoinsViaAd();
      expect(app.coinService.balance()).toBe(balance + roundCoins);
      expect(app.roundCoins()).toBe(2 * roundCoins);
      expect(showRewarded).toHaveBeenCalledTimes(2);
    } finally {
      random.mockRestore();
      vi.useRealTimers();
    }
  });

  it('only credits the store ad reward once per day after a completed ad', async () => {
    const showRewarded = vi.fn<() => Promise<RewardedAdStatus>>()
      .mockResolvedValueOnce('unavailable').mockResolvedValueOnce('rewarded');
    TestBed.overrideProvider(AdiveryAds, { useValue: {
      hasRewarded: () => true, isShowingRewarded: () => false, showRewarded,
    } });
    const { componentInstance: store } = TestBed.createComponent(StorePanel);
    const balance = store.coins.balance();

    await store.claimStoreAdBonus();
    expect(store.coins.balance()).toBe(balance);
    expect(store.storeAdClaimed()).toBe(false);

    await store.claimStoreAdBonus();
    await store.claimStoreAdBonus();
    expect(store.coins.balance()).toBe(balance + 25);
    expect(store.storeAdClaimed()).toBe(true);
    expect(showRewarded).toHaveBeenCalledTimes(2);
  });

  it('shows the online availability announcement and keeps the friend menu open', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.openHomeTab('friends');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const dialog = root.querySelector<HTMLDialogElement>('.online-info-dialog')!;
    Object.assign(dialog, {
      showModal: () => { dialog.open = true; },
      close: () => { dialog.open = false; },
    });
    root.querySelector<HTMLButtonElement>('.flow-options button[aria-haspopup="dialog"]')!.click();
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain('بازی با اینترنت فعلاً باز نیست');
    expect(dialog.textContent).toContain('دو گوشی با وای‌فای');
    expect(app.homeTab()).toBe('friends');
    app.onNativeBack();
    expect(dialog.open).toBe(false);
    expect(app.homeTab()).toBe('friends');
  });

  it('opens the online setup from the friend menu when a PHP server is configured', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.runtimeConfig.phpOnlineUrl = 'https://play.example.com/dooz-online/index.php';
    vi.spyOn(app.onlineClient, 'refreshAccount').mockImplementation(() => {});
    app.onlineClient.account.set({
      id: 1,
      username: 'Ali',
      avatar: { cartoon: 'mint', gravatarHash: null },
      wins: 0,
      draws: 0,
      losses: 0,
      points: 0,
      rankTitle: 'تازه‌کار',
    });
    app.openHomeTab('friends');
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const options = root.querySelectorAll<HTMLButtonElement>('.flow-options button');
    const internet = Array.from(options).find(button => button.textContent?.includes('بازی با اینترنت'));
    expect(internet?.textContent).not.toContain('فعلاً بسته است');
    internet!.click();
    fixture.detectChanges();
    expect(app.gameMode()).toBe('ONLINE');
    expect(app.homeTab()).toBe('connection');
    expect(root.querySelector('.flow-options')?.textContent).toContain('من بازی می‌سازم');
  });

  it('saves a timed match and requires parent authorization before play can resume', () => {
    let monoMs = 0;
    TestBed.overrideProvider(TIMER_CLOCK, { useValue: {
      monoNow: () => monoMs,
      wallNow: () => Date.UTC(2026, 11, 2, 10) + monoMs,
    } });
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.playTimer.updateSettings({ enabled: true, durationMinutes: 1, endBehavior: 'SAVE_AND_PAUSE' });
    app.playTimer.setParentPin('1234');
    app.setGameVariant('THREE');
    app.setGameMode('LOCAL_2P');
    app.startGame();
    app.onCellSelected(0);
    monoMs = 60_000;
    app.playTimer.tick();
    fixture.detectChanges();

    expect(app.gameState()).toBe('TITLE_MENU');
    expect(app.playTimer.savedMatch()?.threeBoard[0]).toBe('X');
    app.exitSessionSummary();
    app.startGame();
    expect(app.gameState()).toBe('TITLE_MENU');
    expect(app.playTimer.extendMinutes(5)).toBe(false);
    expect(app.playTimer.extendMinutes(5, '۱۲۳۴')).toBe(true);
    app.extendSessionFromSummary();
    expect(app.gameState()).toBe('PLAYING');
    expect(app.board()[0]).toBe('X');
    expect(app.playTimer.remainingSeconds()).toBe(300);
  });

  it('waits for confirmation before applying a rewarded-game assist and remembers confirmed opt-out', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameVariant('THREE');
    app.setAiStarterMode('HUMAN');
    app.startGame();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const dialog = root.querySelector<HTMLDialogElement>('.assist-dialog')!;
    Object.assign(dialog, {
      showModal: () => { dialog.open = true; },
      close: () => { dialog.open = false; },
    });
    const warningKey = 'dooz_skip_hint_warning_v1';
    const undoWarningKey = 'dooz_skip_undo_warning_v1';
    const storage = TestBed.inject(DeviceStorage);
    root.querySelector<HTMLButtonElement>('.match-assist-controls button[aria-label="راهنمایی"]')!.click();
    expect(dialog.open).toBe(true);
    expect(app.assistCoinChange()).toEqual({ before: 6, after: 4, reduction: 2 });
    fixture.detectChanges();
    expect(dialog.querySelector('#assist-dialog-description')?.textContent?.trim())
      .toBe('با تأیید، ۲ سکه از پاداش برد کم می‌شود. پاداش برد از ۶ به ۴ سکه می‌رسد.');
    expect(app.threeHintIndex()).toBeNull();
    app.skipAssistWarning.setValue(true);
    dialog.querySelector<HTMLButtonElement>('.assist-cancel')!.click();
    expect(dialog.open).toBe(false);
    expect(storage.getItem(warningKey)).toBeNull();
    expect(app.threeHintIndex()).toBeNull();

    app.requestSmartHint();
    expect(app.skipAssistWarning.value).toBe(false);
    dialog.querySelector<HTMLButtonElement>('.assist-confirm')!.click();
    expect(app.threeHintIndex()).not.toBeNull();
    app.requestSmartHint();
    expect(app.assistCoinChange()).toEqual({ before: 4, after: 4, reduction: 0 });
    app.skipAssistWarning.setValue(true);
    dialog.querySelector<HTMLButtonElement>('.assist-confirm')!.click();
    expect(storage.getItem(warningKey)).toBe('true');

    vi.useFakeTimers();
    try {
      app.onCellSelected(0);
      vi.advanceTimersByTime(1000);
      expect(app.moveCount()).toBe(2);
    } finally {
      vi.useRealTimers();
    }
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.match-assist-controls button[aria-label="برگشت"]')!.click();
    expect(app.pendingAssist()).toBe('undo');
    expect(dialog.open).toBe(true);
    expect(app.assistCoinChange()).toEqual({ before: 4, after: 2, reduction: 2 });
    expect(app.moveCount()).toBe(2);
    expect(storage.getItem(undoWarningKey)).toBeNull();
    app.skipAssistWarning.setValue(true);
    dialog.querySelector<HTMLButtonElement>('.assist-confirm')!.click();
    expect(app.moveCount()).toBe(0);
    expect(storage.getItem(undoWarningKey)).toBe('true');
    app.requestSmartHint();
    expect(dialog.open).toBe(false);
  });

  it('keeps 12-piece play behind the Android store purchase, including the history shortcut', () => {
    const canPlay = signal(false);
    const prepareOffer = vi.fn();
    const purchase = vi.fn(async () => { canPlay.set(true); });
    TestBed.overrideProvider(TwelveBilling, { useValue: {
      canPlay, ownsPurchase: canPlay, prepareOffer, purchase, restore: vi.fn(), busy: signal(null), storefrontRequired: () => false,
      message: signal(''), price: signal('۳۴۰٬۰۰۰ ریال'),
      status: signal<TwelveStoreStatus>({ store: 'bazaar', configured: true, owned: false }),
    } });
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.homeTab.set('history');
    app.quickLaunchVariant('TWELVE');
    fixture.detectChanges();
    expect(app.gameState()).toBe('TITLE_MENU');
    expect(prepareOffer).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.launch-button').disabled).toBe(true);
    const offer: HTMLElement = fixture.nativeElement.querySelector('[aria-label="بستهٔ دوز ۱۲تایی و تم‌ها"]');
    expect(offer.textContent).toContain('خرید بسته');
    expect(offer.textContent).toContain('۳۴۰٬۰۰۰ ریال');
    expect(offer.textContent).toContain('همهٔ تم‌های پولی برنامه');
    offer.querySelector('button')?.click();
    fixture.detectChanges();
    expect(purchase).toHaveBeenCalledOnce();
    app.startGame();
    expect(app.gameState()).toBe('PLAYING');
    expect(app.morrisState().variant).toBe('TWELVE');
  });

  it('shows the store requirement when 12-piece Dooz is selected on the web', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameVariant('TWELVE');
    app.startGame();
    fixture.detectChanges();
    expect(app.gameState()).toBe('TITLE_MENU');
    expect(fixture.nativeElement.querySelector('.launch-button').disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('از بازار نصب کن.');
    app.setGameVariant('NINE');
    app.startGame();
    expect(app.gameState()).toBe('PLAYING');
  });

  it('shows all 10 robots and unlocks the next robot linearly on 3x3 wins', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameVariant('THREE');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('.entry-options button')!.click();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.active-bot-card')!.click();
    fixture.detectChanges();
    const roster = root.querySelector('app-bot-roster')!;
    const cards = roster.querySelectorAll<HTMLButtonElement>('button');
    expect(cards).toHaveLength(10);
    expect(roster.querySelectorAll(':disabled')).toHaveLength(9);
    expect(cards[9].textContent).toContain('سطح ۱۰ از ۱۰');
    app.journey.recordMatch('win-baran-1', 'WIN', 'baran', 'THREE', false, false, 0);
    fixture.detectChanges();
    expect(cards[1].disabled).toBe(false);
    cards[1].click();
    fixture.detectChanges();
    expect(root.querySelector('app-bot-roster')).toBeNull();
    expect(fixture.nativeElement.querySelector('.launch-button').textContent).toContain('گردآفریدِ سپردار');
  });

  it('keeps the guest invitation separate from the Wi-Fi host rules', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    Object.defineProperty(app.onlineClient, 'localSupported', { value: true });
    const root: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    root.querySelectorAll<HTMLButtonElement>('.entry-options button')[1].click();
    fixture.detectChanges();
    root.querySelectorAll<HTMLButtonElement>('.flow-options button')[1].click();
    fixture.detectChanges();
    root.querySelectorAll<HTMLButtonElement>('.flow-options button')[1].click();
    fixture.detectChanges();
    expect(root.querySelector('.wifi-lobby form')).toBeTruthy();
    expect(root.querySelector('.variant-options')).toBeNull();
    expect(root.querySelector('.launch-button')).toBeNull();
    root.querySelector<HTMLButtonElement>('.back-nav-btn')!.click();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.flow-options button')!.click();
    fixture.detectChanges();
    expect(root.querySelector('.variant-options')).toBeTruthy();
    expect(root.querySelector('.wifi-lobby form')).toBeNull();
  });

  it('switches the language and board labels during a match without resetting it', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameVariant('THREE');
    app.setGameMode('LOCAL_2P');
    app.startGame();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    app.onCellSelected(0);

    await app.i18n.setLanguage('en');
    fixture.detectChanges();
    expect(document.documentElement.dir).toBe('ltr');
    expect(app.statusHeadline()).toBe('Player O’s turn');
    const firstCell = fixture.nativeElement.querySelector('[role="gridcell"]');
    expect(firstCell.getAttribute('aria-label')).toContain('Cell 1');

    await app.i18n.setLanguage('ar');
    fixture.detectChanges();
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(firstCell.getAttribute('aria-label')).toContain('الخانة ١');
    expect(app.board()[0]).toBe('X');
    expect(TestBed.inject(DeviceStorage).getItem('dooz_language_v1')).toBe('ar');
    expect(localStorage.length).toBe(0);

    await app.i18n.setLanguage('fa');
    fixture.detectChanges();
  });

  it('closes help before asking to leave an active match on Android back', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.setGameVariant('THREE');
    app.setGameMode('LOCAL_2P');
    app.startGame();
    app.onCellSelected(0);
    app.showHelp.set(true);
    app.onNativeBack();
    expect(app.showHelp()).toBe(false);
    expect(app.gameState()).toBe('PLAYING');
    expect(app.matchExitConfirmOpen()).toBe(false);
    app.onNativeBack();
    expect(app.matchExitConfirmOpen()).toBe(true);
    expect(app.gameState()).toBe('PLAYING');
    app.onNativeBack();
    expect(app.matchExitConfirmOpen()).toBe(false);
    expect(app.gameState()).toBe('PLAYING');
    app.onNativeBack();
    expect(app.matchExitConfirmOpen()).toBe(true);
    app.discardAndExitMatch();
    expect(app.matchExitConfirmOpen()).toBe(false);
    expect(app.gameState()).toBe('TITLE_MENU');
  });

  it.each(['THREE', 'NINE'] as const)('only confirms exit once the %s board has a move', variant => {
    const app = TestBed.createComponent(App).componentInstance;
    app.setGameMode('LOCAL_2P');
    app.setGameVariant(variant);
    app.startGame();
    app.requestMatchExit();
    expect(app.gameState()).toBe('TITLE_MENU');
    expect(app.matchExitConfirmOpen()).toBe(false);

    app.startGame();
    if (variant === 'THREE') app.onCellSelected(0);
    else app.onMorrisNodeSelected(0);
    expect(app.activeMoveCount()).toBe(1);
    app.requestMatchExit();
    expect(app.gameState()).toBe('PLAYING');
    expect(app.matchExitConfirmOpen()).toBe(true);
  });

  it('returns from appearance to play before minimizing on Android back', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.homeTab.set('appearance');
    app.onNativeBack();
    expect(app.homeTab()).toBe('play');
    expect(app.gameState()).toBe('TITLE_MENU');
  });

  it('applies every free environment image and gradient to the appearance preview', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.openHomeTab('appearance');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const preview = root.querySelector<HTMLElement>('.appearance-scene')!;
    const expectedStyle = root.ownerDocument.createElement('div').style;
    for (const [index, environment] of app.environmentThemes.entries()) {
      if (environment.tier) continue;
      expectedStyle.background = environment.fallbackGradient;
      const option = root.querySelectorAll<HTMLButtonElement>('.environment-grid button')[index];
      option.click();
      fixture.detectChanges();

      expect(app.playerStats.environment()).toBe(environment.id);
      expect(option.getAttribute('aria-pressed')).toBe('true');
      expect(preview.querySelector('img')?.getAttribute('src') ?? null).toBe(environment.imagePath);
      expect(preview.style.background).toBe(expectedStyle.background);
    }
  });

  it('opens the history of Dooz panel from help and returns on back', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.showHelp.set(true);
    app.openHistoryFromHelp();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(app.showHelp()).toBe(false);
    expect(app.homeTab()).toBe('history');
    expect(fixture.nativeElement.querySelector('app-dooz-history-panel')).toBeTruthy();
    app.onNativeBack();
    expect(app.homeTab()).toBe('play');
  });

  it('reveals a winning result once without scrolling again after replay', () => {
    const scrollIntoView = vi.fn();
    const originalScroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView');
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView });

    try {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      app.setGameVariant('THREE');
      app.setGameMode('LOCAL_2P');
      app.startGame();
      fixture.detectChanges();

      for (const index of [0, 3, 1, 4, 2]) app.onCellSelected(index);
      fixture.detectChanges();

      const result = fixture.nativeElement.querySelector('.round-result-card');
      expect(result.querySelector('h2').textContent).toContain('بازیکن X برنده شد!');
      expect(result.classList.contains('round-result-victory')).toBe(true);
      expect(result.classList.contains('round-result-arriving')).toBe(true);
      expect(scrollIntoView.mock.contexts).toContain(result);
      expect(scrollIntoView).toHaveBeenCalledTimes(1);

      app.startReplay();
      fixture.detectChanges();
      app.exitReplay();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.round-result-card')).toBeTruthy();
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
    } finally {
      if (originalScroll) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScroll);
      else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
    }
  });

  it('does not award coins for local 2-player rounds (coins come only from bots)', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setGameVariant('THREE');
    app.setGameMode('LOCAL_2P'); app.startGame();
    app.onCellSelected(5);
    app.restartCurrentRound();
    expect(app.coinService.balance()).toBe(0);
    for (const index of [0, 3, 1, 4, 2, 2]) app.onCellSelected(index);
    expect(app.scores()).toEqual({ X: 1, O: 0, draws: 0 });
    expect(app.playerStats.totalGames()).toBe(0);
    expect(app.coinService.balance()).toBe(0);
    expect(app.roundCoins()).toBe(0);
    app.nextRound();
    expect(app.roundCoins()).toBe(0);
  });

  it('awards first-win bot coins + stars, prevents repeat farming, and reveals coaching after a loss', async () => {
    vi.useFakeTimers(); const random = vi.spyOn(Math, 'random').mockReturnValue(.99);
    try {
      const fixture = TestBed.createComponent(App), app = fixture.componentInstance;
      app.setGameVariant('THREE');
      app.setGameMode('AI'); app.startGame();
      for (const index of [0, 1, 2]) { app.onCellSelected(index); vi.advanceTimersByTime(1000); }
      expect(app.gameState()).toBe('ROUND_SUMMARY');
      expect(app.journey.isUnlocked('simin', 'THREE')).toBe(true);
      expect(app.journey.state().badges['clean_win']).toBeTruthy();
      expect(app.journey.state().wins.baran).toBe(1);
      // 3x3 bot 1 = 20 * 0.3 = 6 coins (+ 15 clean_win achievement = 21)
      expect(app.roundCoins()).toBe(6);
      expect(app.coinService.balance()).toBe(21);

      // Repeat win against baran yields 0 coins and repeat message
      app.restartCurrentRound();
      for (const index of [0, 1, 2]) { app.onCellSelected(index); vi.advanceTimersByTime(1000); }
      expect(app.roundCoins()).toBe(0);
      expect(app.lastBotReward()?.feedbackMessage).toBe('این حریف را قبلاً شکست داده‌ای');
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('این حریف را قبلاً شکست داده‌ای');

      // Loss triggers coach review without granting coins
      app.restartCurrentRound();
      for (const index of [0, 1, 4]) { app.onCellSelected(index); vi.advanceTimersByTime(1000); }
      expect(app.gameState()).toBe('ROUND_SUMMARY'); expect(app.threeLesson()).toBeTruthy();
      expect(app.coinService.balance()).toBe(21);
      vi.useRealTimers();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('app-coach-review')).toBeTruthy();
    } finally { random.mockRestore(); vi.useRealTimers(); }
  });

  it('updates the live room timer and keeps it running while the host edits room settings', () => {
    vi.useFakeTimers();
    try {
      const client = TestBed.inject(OnlineClient);
      const registered = vi.spyOn(client, 'onRoomState');
      const update = vi.spyOn(client, 'updateRoomSettings').mockImplementation(() => {});
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      const listener = registered.mock.calls[0][0];
      const room: RoomSnapshotDto = {
        code: 'ABCDE', roundId: 'original', variant: 'THREE', boardRule: 'CLASSIC', allowFlying: false,
        turnTimeLimit: 15, status: 'PLAYING',
        players: { X: { name: 'Host', connected: true }, O: { name: 'Guest', connected: true } },
        scores: { X: 0, O: 0, draws: 0 }, rematchVotes: [], drawOfferFrom: null,
        threeBoard: Array(9).fill(null), threeXQueue: [], threeOQueue: [], threeTurn: 'X', threeMoveCount: 0,
        threeLastMove: null, threeWin: null, threeDraw: false, morrisState: null, winner: null, isDraw: false, endReason: null,
      };
      const emit = (snapshot: RoomSnapshotDto) => { client.room.set(snapshot); listener(snapshot, 'X'); };
      client.connectionStatus.set('CONNECTED');
      client.yourRole.set('X');
      emit(room);
      fixture.detectChanges();

      const root: HTMLElement = fixture.nativeElement;
      const dialog = root.querySelector<HTMLDialogElement>('.match-variant-dialog')!;
      Object.assign(dialog, {
        showModal: () => { dialog.open = true; },
        close: () => { dialog.open = false; },
      });
      root.querySelector<HTMLButtonElement>('.match-variant-trigger')!.click();
      fixture.detectChanges();
      expect(dialog.querySelector<HTMLButtonElement>('.assist-confirm')!.disabled).toBe(true);
      vi.advanceTimersByTime(1000);
      expect(app.remainingSeconds()).toBe(14);

      app.editRoomSettings({ turnTimeLimit: 30 });
      fixture.detectChanges();
      dialog.querySelector<HTMLButtonElement>('.assist-confirm')!.click();
      expect(update).toHaveBeenCalledWith({
        type: 'room:settings', roundId: 'original', settings: expect.objectContaining({ turnTimeLimit: 30 }),
      });
      emit({ ...room, roundId: 'changed', turnTimeLimit: 30 });
      expect(app.remainingSeconds()).toBe(30);
    } finally {
      vi.useRealTimers();
    }
  });

  it.each(['ONLINE', 'LAN'] as const)('tracks participated %s round stats without awarding bot coins', (mode) => {
    const client = TestBed.inject(OnlineClient);
    client.localMode.set(mode === 'LAN');
    const registered = vi.spyOn(client, 'onRoomState');
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const listener = registered.mock.calls[0][0];
    const room: RoomSnapshotDto = {
      code: 'ABCDE', roundId: 'unique-round', variant: 'THREE', boardRule: 'CLASSIC', allowFlying: false, turnTimeLimit: 0, status: 'FINISHED',
      players: { X: { name: 'You', connected: true }, O: { name: 'Opponent', connected: true } }, scores: { X: 1, O: 0, draws: 0 }, rematchVotes: [], drawOfferFrom: null,
      threeBoard: Array(9).fill(null), threeXQueue: [], threeOQueue: [], threeTurn: 'X', threeMoveCount: 5, threeLastMove: 2, threeWin: null, threeDraw: false, morrisState: null, winner: 'X', isDraw: false, endReason: 'NORMAL',
    };
    const emit = (snapshot: RoomSnapshotDto) => { client.room.set(snapshot); client.yourRole.set('X'); listener(snapshot, 'X'); };
    emit(room); expect(app.playerStats.stats().wins).toBe(0);
    client.connectionStatus.set('CONNECTED');
    const playing: RoomSnapshotDto = { ...room, status: 'PLAYING', winner: null };
    emit(playing);
    if (mode === 'LAN') {
      const root: HTMLElement = fixture.nativeElement;
      fixture.detectChanges();
      expect(root.querySelector('.match-players .match-turn-badge')?.textContent).toContain('نوبت شماست!');
      emit({ ...playing, threeTurn: 'O' });
      fixture.detectChanges();
      expect(root.querySelector('.match-players .match-turn-badge')?.textContent).toContain('نوبت حریف است');
      emit({ ...playing, players: { ...playing.players, O: { name: 'Opponent', connected: false } } });
      fixture.detectChanges();
      expect(root.querySelector('.match-players .match-turn-highlight')).toBeNull();
    }
    emit(room); emit(room);
    expect(app.playerStats.stats()).toMatchObject(mode === 'LAN'
      ? { wins: 0 }
      : { wins: 1 });
    expect(app.coinService.balance()).toBe(0);
    expect(app.roundCoins()).toBe(0);
  });

  it('supports starting with the human, the bot, or alternating after each round in AI mode', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      app.setGameVariant('THREE');
      app.setGameMode('AI');

      // Bot moves first when AI starter is selected
      app.setAiStarterMode('AI');
      app.startGame();
      expect(app.startingPlayer()).toBe('O');
      expect(app.currentTurn()).toBe('O');
      vi.advanceTimersByTime(1000);
      expect(app.moveCount()).toBe(1);
      expect(app.currentTurn()).toBe('X');

      // Human moves first even when choosing O
      app.setAiStarterMode('HUMAN');
      app.setHumanSymbol('O');
      app.startGame();
      expect(app.startingPlayer()).toBe('O');
      expect(app.currentTurn()).toBe('O');
      app.nextRound();
      expect(app.startingPlayer()).toBe('O');

      // Alternates starter after each round
      app.setHumanSymbol('X');
      app.setAiStarterMode('ALTERNATE');
      app.startGame();
      expect(app.startingPlayer()).toBe('X');
      app.nextRound();
      expect(app.startingPlayer()).toBe('O');
      vi.advanceTimersByTime(1000);
      expect(app.moveCount()).toBe(1);
      app.nextRound();
      expect(app.startingPlayer()).toBe('X');
      expect(TestBed.inject(DeviceStorage).getItem('dooz_ai_starter_v1')).toBe('ALTERNATE');
      expect(localStorage.length).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('previews the step-by-step Wi-Fi guide on web without enabling LAN actions', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.onlineClient.localSupported).toBe(false);
    app.openMatchSetup('LAN');
    fixture.detectChanges();
    const choices: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.flow-options button');
    expect(choices[0].textContent).toContain('من بازی می‌سازم');
    expect(choices[1].textContent).toContain('دوستم بازی ساخته');
    choices[0].click();
    fixture.detectChanges();
    const launchButton: HTMLButtonElement = fixture.nativeElement.querySelector('.launch-button');
    expect(launchButton.textContent).toContain('ساخت بازی و گرفتن کد');
    expect(launchButton.disabled).toBe(true);

    app.openMatchSetup('LAN');
    app.openHomeTab('join');
    fixture.detectChanges();
    const guide: HTMLElement | null = fixture.nativeElement.querySelector('.wifi-guide:has(ol)');
    expect(guide).toBeTruthy();
    expect(guide?.querySelectorAll('li')).toHaveLength(3);
    expect(guide?.textContent).toContain('متصل بمان');
    const pasteButton: HTMLButtonElement = fixture.nativeElement.querySelector('.connection-primary');
    expect(pasteButton.textContent).toContain('چسباندن کد و ورود');
    expect(pasteButton.disabled).toBe(true);
    app.lanInviteControl.setValue('192.168.1.2:9876/ABCDE');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.wifi-lobby button[type=submit]').disabled).toBe(true);

    app.openMatchSetup('ONLINE');
    app.openHomeTab('join');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('label[for=join-room-code]').textContent).toContain('کد ۵ حرفی یا عددی دوستت');
    expect(fixture.nativeElement.querySelector('.flow-description').textContent).toContain('این بازی اینترنت می‌خواهد');
  });

  it('joins from a copied online link or a Wi-Fi invite with Persian digits', async () => {
    const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const readText = vi.fn()
      .mockResolvedValueOnce('https://example.com/?room=ab2d3')
      .mockResolvedValueOnce('۱۹۲.۱۶۸.۴۳.۱:۴۵۰۰۰/ab۲d۳');
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText } });
    try {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;
      const joinOnline = vi.spyOn(app.onlineClient, 'joinRoom').mockImplementation(() => {});
      const joinWifi = vi.spyOn(app.onlineClient, 'joinLocal').mockResolvedValue(undefined);

      app.openMatchSetup('ONLINE');
      app.openHomeTab('join');
      fixture.detectChanges();
      const pasteButton: HTMLButtonElement = fixture.nativeElement.querySelector('.connection-primary');
      pasteButton.click();
      await fixture.whenStable();
      expect(app.joinCodeControl.value).toBe('AB2D3');
      expect(joinOnline.mock.calls[0]?.[0]).toBe('AB2D3');

      app.openMatchSetup('LAN');
      app.openHomeTab('join');
      await app.pasteAndJoinRoom(document.createElement('input'));
      expect(app.lanInviteControl.value).toBe('192.168.43.1:45000/AB2D3');
      expect(joinWifi.mock.calls[0]?.[0]).toBe('192.168.43.1:45000/AB2D3');
    } finally {
      if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor);
      else Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  it('extracts the room code when an invite link is pasted directly into the online field', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.openMatchSetup('ONLINE');
    app.openHomeTab('join');
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#join-room-code');
    const paste = new Event('paste', { cancelable: true });
    Object.defineProperty(paste, 'clipboardData', { value: { getData: () => 'https://example.com/?room=ab2d3' } });
    input.dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
    expect(input.value).toBe('AB2D3');
  });

  it('waits for startup before auto-joining an invitation and accepts a Wi-Fi invite while running', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const joinOnline = vi.spyOn(app.onlineClient, 'joinRoom').mockImplementation(() => {});
    const joinWifi = vi.spyOn(app.onlineClient, 'joinLocal').mockResolvedValue(undefined);
    app.startupComplete.set(false);
    app['receiveNativeInvite']('dooz://invite?room=AB2D3');
    fixture.detectChanges();
    expect(joinOnline).not.toHaveBeenCalled();

    app.startupComplete.set(true);
    fixture.detectChanges();
    expect(app.homeTab()).toBe('join');
    expect(app.joinCodeControl.value).toBe('AB2D3');
    expect(joinOnline.mock.calls[0]?.[0]).toBe('AB2D3');

    app['receiveNativeInvite']('dooz://invite#wifi=192.168.1.2%3A9876%2FABCDE');
    fixture.detectChanges();
    expect(app.lanInviteControl.value).toBe('192.168.1.2:9876/ABCDE');
    expect(joinWifi.mock.calls[0]?.[0]).toBe('192.168.1.2:9876/ABCDE');
  });

  it('prevents cosmetic bypass in the store and environment and supports Ctrl+Shift+Q QA test unlock', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    // Environment preset must not equip locked imperial_palace
    app.setEnvironment('carpet');
    expect(app.activeBoardTheme()).toBe('navy');

    app.setPieceStyle('imperial_gold');
    expect(app.homeTab()).toBe('appearance');
    expect(app.appearanceSubTab()).toBe('piece');
    expect(app.collectionFocusItem()).toBe('piece:imperial_gold');
    expect(app.activePieceStyle()).toBe('classic');

    const storeFixture = TestBed.createComponent(StorePanel);
    storeFixture.detectChanges();
    expect(storeFixture.nativeElement.querySelector('.item-card .lock-reason')).not.toBeNull();
    expect(storeFixture.nativeElement.querySelector('.btn-preview, .preview-modal, .trial-btn')).toBeNull();

    // Ctrl+Shift+Q and 7 brand taps open global QA gate and unlock TWELVE + items + coins
    for (let i = 0; i < 7; i++) app.onBrandSecretTap();
    expect(app.storeService.qaPromptOpen()).toBe(true);
    app.storeService.closeQaPrompt();
    app.onWindowKeyDown(new KeyboardEvent('keydown', { key: 'Q', ctrlKey: true, shiftKey: true }));
    expect(app.storeService.qaPromptOpen()).toBe(true);
    expect(app.storeService.unlockQa('dooz77')).toBe(true);
    expect(app.twelveBilling.canPlay()).toBe(true);
    expect(app.coinService.balance()).toBeGreaterThanOrEqual(5000);
    storeFixture.detectChanges();
    const paidPiece: HTMLButtonElement = storeFixture.nativeElement.querySelector('[data-item-id="piece:imperial_gold"] .btn-equip');
    expect(paidPiece).not.toBeNull();
    paidPiece.click();
    expect(app.activePieceStyle()).toBe('imperial_gold');
    app.storeService.qaResetAll();
    expect(app.activePieceStyle()).toBe('classic');
  }, 15000);

  it('asks to keep match state on temporary exit and restores or discards cleanly', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.setGameMode('LOCAL_2P');
    app.setGameVariant('THREE');
    app.setTurnTimeLimit(30);
    app.scores.set({ X: 2, O: 1, draws: 1 });
    app.startGame();
    app.onCellSelected(4);
    app.onCellSelected(0);
    expect(app.moveCount()).toBe(2);
    expect(app.currentTurn()).toBe('X');

    // Request exit mid-match -> opens confirmation dialog instead of exiting immediately
    app.requestMatchExit();
    expect(app.gameState()).toBe('PLAYING');
    expect(app.matchExitConfirmOpen()).toBe(true);
    expect(app.canSaveMatchOnExit()).toBe(true);

    // Native back cancels exit confirmation and stays in match
    app.onNativeBack();
    expect(app.matchExitConfirmOpen()).toBe(false);
    expect(app.gameState()).toBe('PLAYING');

    // Open dialog again via Escape, wait for lazy modal, and save & exit via button
    app.onWindowKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(app.matchExitConfirmOpen()).toBe(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const saveBtn = fixture.nativeElement.querySelector('.exit-opt-save') as HTMLButtonElement | null;
    expect(saveBtn).toBeTruthy();
    saveBtn!.click();

    expect(app.matchExitConfirmOpen()).toBe(false);
    expect(app.gameState()).toBe('TITLE_MENU');
    const saved = app.playTimer.savedMatch();
    expect(saved).toBeTruthy();
    expect(saved?.threeBoard[4]).toBe('X');
    expect(saved?.threeBoard[0]).toBe('O');
    expect(saved?.currentTurn).toBe('X');
    expect(saved?.scores).toEqual({ X: 2, O: 1, draws: 1 });
    expect(saved?.turnTimeLimit).toBe(30);

    // Resume saved match -> exact state restored & savedMatch cleared
    app.scores.set({ X: 0, O: 0, draws: 0 });
    app.setTurnTimeLimit(0);
    app.resumeSavedMatch();
    expect(app.gameState()).toBe('PLAYING');
    expect(app.board()[4]).toBe('X');
    expect(app.board()[0]).toBe('O');
    expect(app.currentTurn()).toBe('X');
    expect(app.scores()).toEqual({ X: 2, O: 1, draws: 1 });
    expect(app.turnTimeLimit()).toBe(30);
    expect(app.playTimer.savedMatch()).toBeNull();

    // Discard exit clears match and does not keep a saved snapshot
    app.requestMatchExit();
    app.discardAndExitMatch();
    expect(app.gameState()).toBe('TITLE_MENU');
    expect(app.playTimer.savedMatch()).toBeNull();

    // Home screen discard button clears any saved match
    app.startGame();
    app.onCellSelected(2);
    app.requestMatchExit();
    app.saveAndExitMatch();
    expect(app.playTimer.savedMatch()).not.toBeNull();
    app.discardSavedMatch();
    expect(app.playTimer.savedMatch()).toBeNull();
  });

  it('shows the mental benefits of Dooz in history and help dialogs', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.openHomeTab('history');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const historyEl: HTMLElement = fixture.nativeElement.querySelector('app-dooz-history-panel');
    expect(historyEl.textContent).toContain('فواید ذهنی و فکری بازی دوز');
    expect(historyEl.textContent).toContain('تقویت تمرکز و حافظهٔ کاری');

    app.openHelp();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('فواید بازی دوز');
  });

  it('launches the next unlocked bot or switches bots directly from AI round summary', () => {
    vi.useFakeTimers();
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    try {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance;

      app.setGameMode('AI');
      app.setGameVariant('THREE');
      app.setAiStarterMode('HUMAN');
      app.startGame();
      expect(app.journey.bot().id).toBe('baran');

      // Play a real win against baran
      for (const index of [0, 1, 2]) {
        app.onCellSelected(index);
        vi.advanceTimersByTime(1000);
      }
      fixture.detectChanges();

      expect(app.gameState()).toBe('ROUND_SUMMARY');
      expect(app.canPlayNextBot()).toBe(true);
      expect(app.nextBotCandidate()?.id).toBe('simin');
      const nextBtn = fixture.nativeElement.querySelector('.next-bot-btn') as HTMLButtonElement | null;
      expect(nextBtn?.textContent).toContain('گردآفریدِ سپردار');

      // Clicking next bot launches a new match directly against simin with reset round score
      nextBtn!.click();
      fixture.detectChanges();
      expect(app.gameState()).toBe('PLAYING');
      expect(app.journey.bot().id).toBe('simin');
      expect(app.scores()).toEqual({ X: 0, O: 0, draws: 0 });

      // Losing to simin should not show the next-bot button, though picker button stays available
      (app as unknown as {
        finishOfflineRound: (w: { winner: 'O'; cells: [number, number, number]; geometry: { x1: number; y1: number; x2: number; y2: number } }, p: 'O', d: boolean, m: number) => void;
      }).finishOfflineRound({ winner: 'O', cells: [6, 7, 8], geometry: { x1: 0, y1: 0, x2: 0, y2: 0 } }, 'O', false, 6);
      fixture.detectChanges();
      expect(app.gameState()).toBe('ROUND_SUMMARY');
      expect(app.canPlayNextBot()).toBe(false);
      expect(fixture.nativeElement.querySelector('.next-bot-btn')).toBeNull();
      expect(fixture.nativeElement.querySelector('.pick-bot-summary-btn')).toBeTruthy();

      // Selecting baran via picker from ROUND_SUMMARY launches match immediately
      app.openBotPickerSheet();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('app-bot-roster')).toBeTruthy();
      app.selectBot('baran');
      fixture.detectChanges();
      expect(app.botSheetOpen()).toBe(false);
      expect(app.gameState()).toBe('PLAYING');
      expect(app.journey.bot().id).toBe('baran');
    } finally {
      random.mockRestore();
      vi.useRealTimers();
    }
  });
});
