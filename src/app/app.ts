import { I18n, TranslatePipe } from './i18n';
import { parseOnlineInvite, readInviteClipboard, writeInviteClipboard } from './game/invite-clipboard';
import { ChoiceOption, ChoiceSheet } from './ui/choice-sheet';
import { DoozIcon, DoozIconName } from './ui/dooz-icon';
import { AdiveryAds } from './game/adivery-ads';
import { CoinRewardToast } from './game/coin-reward-toast';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  NgZone,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ColorPalettePicker } from './game/color-palette-picker';
import { Dooz3DStage } from './game/dooz-3d-stage';
import type { CameraPreset } from './game/dooz-3d-stage';
import { DoozBoard } from './game/dooz-board';
import {
  applyMove,
  checkWinner,
  chooseAiMove,
  createEmptyBoard,
  getOpponent,
  isBoardFull,
} from './game/dooz-engine';
import {
  AiStarterMode,
  BoardRule,
  BoardTheme,
  CellValue,
  ColorMode,
  Difficulty,
  ENVIRONMENT_THEMES,
  EnvironmentTheme,
  GameMode,
  GameState,
  GameVariant,
  MoveSnapshot,
  PIECE_STYLES,
  PieceStyle,
  Player,
  QUICK_EMOTES,
  QuickEmoteId,
  RoundRecord,
  ScoreBoard,
  TurnTimeLimit,
  ViewMode,
  WinResult,
} from './game/dooz.types';
import { LanSettingsTarget, parseLanInvite } from './game/lan-session';
import { MorrisBoard } from './game/morris-board';
import {
  MorrisAiDecision,
  applyMorrisMove,
  applyMorrisPlace,
  applyMorrisRemove,
  canPlayerFly,
  chooseMorrisAiDecision,
  countPiecesOnBoard,
  createInitialMorrisState,
  getValidDestinationsForNode,
} from './game/morris-engine';
import { MorrisSnapshot, MorrisState, MorrisVariant } from './game/morris.types';
import { OnlineClient } from './game/online-client';
import { CHAT_TEXT_LIMIT, RoomSettings, RoomSnapshotDto } from './game/online.types';
import { PieceTray } from './game/piece-tray';
import { PlayerStats } from './game/player-stats';
import { TwelveBilling } from './game/twelve-billing';
import { SoundFx } from './game/sound-fx';
import { PIECE_SOUNDS } from './game/audio-materials';
import { App as NativeApp } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { RuntimeConfig } from './runtime-config';
import { PlayerProfile } from './game/player-profile';
import { ProfilePanel } from './game/profile-panel';
import { PlayerAvatarComponent } from './game/player-avatar';
import { PlayerAvatar } from './game/avatar';
import { PlayerJourney, BADGES } from './game/player-journey';
import { BotRoster, JourneyPanel } from './game/journey-panel';
import { DailyChallenge } from './game/daily-challenge';
import { CoinService } from './game/coin.service';
import { ItemCatalog } from './game/item-catalog';
import { EnvironmentPicker } from './game/environment-picker';
import { InterfaceTheme } from './game/interface-theme';
import { InterfaceThemePicker } from './game/interface-theme-picker';
import { HomeHero } from './game/home-hero';
import { BotWinRewardResult, calculateBotWinReward } from './game/reward-calculator';
import { StorePanel } from './game/store-panel';
import { StoreService } from './game/store.service';
import { DoozHistoryPanel } from './game/dooz-history-panel';
import { CoachReview } from './game/coach-review';
import { MorrisLesson, reviewMorris } from './game/morris-review';
import { RivalryPanel } from './game/rivalry-panel';
import { BOTS, BotId, getBotById, personalityMove, personalityMorris, preparePersonalityMorris } from './game/bot-personalities';
import { ThreeLesson, reviewThree, immediateWins } from './game/learning-engine';
import { PlayerDashboard } from './game/player-dashboard';
import { CoinHistory } from './game/coin-history';
import { AppModals } from './game/app-modals';
import { MatchExtrasSheet } from './game/match-extras-sheet';
import { PlaySessionSummary } from './game/play-session-summary';
import { PlayTimerModal } from './game/play-timer-modal';
import { PlayTimerRing } from './game/play-timer-ring';
import { PlayTimerService, SavedMatchSnapshot } from './game/play-timer.service';
import { OnlineAuthPanel } from './game/online-auth-panel';
import { OnlineLeaderboard } from './game/online-leaderboard';
import { MatchChatSheet } from './game/match-chat-sheet';

function createPreviewMorrisState(variant: MorrisVariant): MorrisState {
  const base = createInitialMorrisState(variant, 'X', true);
  if (variant === 'NINE') {
    base.board[0] = 'X';
    base.board[1] = 'X';
    base.board[2] = 'X';
    base.board[9] = 'O';
    base.board[11] = 'O';
    base.board[14] = 'O';
    base.board[17] = 'X';
    base.board[21] = 'O';
    base.lastMill = [0, 1, 2];
  } else {
    base.board[0] = 'X';
    base.board[8] = 'X';
    base.board[16] = 'X';
    base.board[2] = 'O';
    base.board[10] = 'O';
    base.board[12] = 'O';
    base.board[20] = 'X';
    base.board[5] = 'O';
    base.lastMill = [0, 8, 16];
  }
  return base;
}

type HomeTab = 'play' | 'appearance' | 'stats' | 'daily' | 'history' | 'setup' | 'friends' | 'connection' | 'join' | 'settings';
type AssistAction = 'hint' | 'undo';
type AppearanceTab = 'env' | 'piece' | 'board' | 'color' | 'theme';
const ASSIST_WARNING_KEYS: Record<AssistAction, string> = {
  hint: 'dooz_skip_hint_warning_v1',
  undo: 'dooz_skip_undo_warning_v1',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [
    ChoiceSheet, DoozIcon, CoinRewardToast,
    TranslatePipe,
    ReactiveFormsModule,
    DoozBoard,
    MorrisBoard,
    PieceTray,
    Dooz3DStage,
    ColorPalettePicker,
    ProfilePanel,
    PlayerAvatarComponent,
    PlayerDashboard, CoinHistory, NgTemplateOutlet, BotRoster, JourneyPanel, DailyChallenge, DoozHistoryPanel, CoachReview, RivalryPanel, StorePanel,
    AppModals, MatchExtrasSheet, PlayTimerRing, PlayTimerModal, PlaySessionSummary, EnvironmentPicker, InterfaceThemePicker, HomeHero,
    OnlineAuthPanel, OnlineLeaderboard, MatchChatSheet,
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css', './visual-refresh.css'],
  host: {
    '(window:keydown)': 'onWindowKeyDown($event)',
    '(document:keydown.escape)': 'closeAllSheets()',
    '(document:fullscreenchange)': 'onFullscreenChange()',
  },
})
export class App {
  readonly i18n = inject(I18n);
  readonly languages: readonly ChoiceOption[] = [
    {value: 'fa', label: 'فارسی', short: 'FA', lang: 'fa'},
    {value: 'en', label: 'English', short: 'EN', lang: 'en'},
    {value: 'ar', label: 'العربية', short: 'AR', lang: 'ar'},
  ];
  readonly soundOptions = computed<readonly ChoiceOption[]>(() =>
    Object.entries(PIECE_SOUNDS).map(([value, name]) => ({ value, label: this.i18n.text(name) })),
  );
  readonly musicOptions = computed<readonly ChoiceOption[]>(() => [
    { value: 'off', label: this.i18n.text('خاموش') },
    { value: 'courtyard', label: this.i18n.text('حیاط فیروزه‌ای') },
    { value: 'night-garden', label: this.i18n.text('باغ شب') },
  ]);
  readonly roomOptions = computed<readonly ChoiceOption[]>(() => [
    {value: '0', label: this.i18n.text('بازی آزاد (تعداد دست نامحدود)')},
    {value: '3', label: this.i18n.text('اولین کسی که زودتر به سه برد برسد')},
  ]);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly botRoster = viewChild(BotRoster);
  readonly soundFx = inject(SoundFx);
  readonly playerStats = inject(PlayerStats);
  readonly onlineClient = inject(OnlineClient);
  readonly runtimeConfig = inject(RuntimeConfig);
  readonly profile = inject(PlayerProfile);
  readonly coinService = inject(CoinService);
  readonly storeService = inject(StoreService);
  readonly itemCatalog = inject(ItemCatalog);
  readonly journey = inject(PlayerJourney);
  readonly twelveBilling = inject(TwelveBilling);
  readonly playTimer = inject(PlayTimerService);
  readonly ads = inject(AdiveryAds);
  readonly startupComplete = signal(!isPlatformBrowser(this.platformId) || !document.getElementById('startup-screen'));
  private readonly pendingInvite = signal<{ code: string; local: boolean } | null>(null);
  readonly roundAdFeedback = signal<string | null>(null);
  readonly playTimerModalOpen = signal<boolean>(false);
  readonly badgeCatalog = BADGES;
  readonly freshBadges = signal<string[]>([]);
  readonly threeLesson = signal<ThreeLesson|null>(null);
  readonly morrisLesson = signal<MorrisLesson|null>(null);
  readonly targetWins = signal<0|3>(0);
  readonly lastBotReward = signal<BotWinRewardResult | null>(null);
  readonly botSheetOpen = signal<boolean>(false);
  readonly matchExtrasOpen = signal<boolean>(false);
  readonly matchAppearanceOpen = signal(false);
  readonly coinHistoryOpen = signal(false);
  readonly leaderboardOpen = signal(false);
  readonly chatOpen = signal(false);
  readonly onlineSetupKind = signal<'random' | 'friend'>('random');
  readonly matchAppearanceTab = signal<'piece' | 'board' | 'theme'>('piece');
  readonly appearanceSubTab = signal<AppearanceTab>('env');
  protected readonly appearanceCategories = [
    { id: 'env', label: 'محیط', icon: 'leaf' },
    { id: 'piece', label: 'مهره', icon: 'diamond' },
    { id: 'board', label: 'صفحه', icon: 'grid' },
    { id: 'color', label: 'رنگ آزاد', icon: 'style' },
    { id: 'theme', label: 'تم برنامه', icon: 'sparkle' },
  ] as const;
  protected readonly matchAppearanceCategories = this.appearanceCategories.filter(
    category => category.id === 'piece' || category.id === 'board' || category.id === 'theme',
  );
  readonly collectionFocusItem = signal<string | null>(null);
  readonly profileSubTab = signal<'stats' | 'badges' | 'edit'>('stats');
  protected readonly profileCategories = [
    { id: 'stats', label: 'کارنامه', icon: 'history' },
    { id: 'edit', label: 'ویرایش و آواتار', icon: 'profile' },
    { id: 'badges', label: 'نشان‌ها', icon: 'medal' },
  ] as const;
  readonly resetConfirmOpen = signal<boolean>(false);
  readonly matchExitConfirmOpen = signal<boolean>(false);
  readonly matchVariantPickerOpen = signal(false);
  readonly roomSettingsDraft = signal<RoomSettings | null>(null);
  readonly roomTurnLimits: readonly TurnTimeLimit[] = [0, 15, 30, 60];
  private roomSettingsRoundId: string | null = null;
  readonly pendingMatchVariant = signal<GameVariant | null>(null);
  readonly matchVariantOptions = [
    { id: 'THREE', label: '۳ تایی' },
    { id: 'NINE', label: '۹ تایی' },
    { id: 'TWELVE', label: '۱۲ تایی' },
  ] as const;
  readonly matchVariantShortTitle = computed(() =>
    this.i18n.text(this.matchVariantOptions.find(option => option.id === this.gameVariant())!.label),
  );
  readonly canSaveMatchOnExit = computed(() =>
    this.gameState() === 'PLAYING' &&
    !this.isOnlineMode() &&
    (this.gameMode() === 'AI' || this.gameMode() === 'LOCAL_2P'),
  );
  readonly pendingAssist = signal<AssistAction | null>(null);
  readonly assistCoinChange = computed(() => {
    if (!this.pendingAssist()) return { before: 0, after: 0, reduction: 0 };
    const variant = this.gameVariant();
    const botId = this.journey.bot().id;
    const record = this.storeService.getBotRecord(variant, botId);
    const coinsForWin = (assists: number) =>
      calculateBotWinReward(botId, variant, assists, record.claimedCoins, record.bestStars).earnedCoins;
    const before = coinsForWin(this.assistsCount);
    const after = coinsForWin(this.assistsCount + 1);
    return { before, after, reduction: before - after };
  });
  readonly skipAssistWarning = new FormControl(false, { nonNullable: true });
  private readonly assistDialog = viewChild<ElementRef<HTMLDialogElement>>('assistDialog');
  private readonly matchVariantDialog = viewChild<ElementRef<HTMLDialogElement>>('matchVariantDialog');
  private readonly matchAppearanceDialog = viewChild<ElementRef<HTMLDialogElement>>('matchAppearanceDialog');
  private readonly roundResultCard = viewChild<ElementRef<HTMLElement>>('roundResultCard');
  readonly navHistory = signal<readonly {
    tab: HomeTab;
    appearanceSubTab: AppearanceTab;
    profileSubTab: 'stats' | 'badges' | 'edit';
  }[]>([]);
  readonly canGoBack = computed(() => this.navHistory().length > 0 || this.homeTab() !== 'play');
  readonly backTargetLabel = computed(() => {
    const stack = this.navHistory();
    const prev = stack[stack.length - 1];
    if (!prev) return this.i18n.text('بازگشت');
    const names: Partial<Record<HomeTab, string>> = {
      play: 'بازگشت به بازی',
      appearance: 'بازگشت به ظاهر',
      stats: 'بازگشت به پروفایل',
      daily: 'بازگشت به معمای روز',
      history: 'بازگشت به تاریخچه',
    };
    return this.i18n.text(names[prev.tab] ?? 'بازگشت');
  });

  closeAllSheets(): void {
    this.closeMatchVariantPicker();
    this.closeMatchAppearance();
    this.drawerOpen.set(false);
    this.botSheetOpen.set(false);
    this.matchExtrasOpen.set(false);
    this.closeMatchChat();
    this.playTimerModalOpen.set(false);
    this.resetConfirmOpen.set(false);
    this.matchExitConfirmOpen.set(false);
    this.storeService.closeQaPrompt();
    this.storeService.closeQaPanel();
  }
  readonly adDoubledUsed = signal<boolean>(false);
  private assistedRound = false;
  private assistsCount = 0;
  private readonly zone = inject(NgZone);

  private aiTimerId: ReturnType<typeof setTimeout> | null = null;
  private turnIntervalId: ReturnType<typeof setInterval> | null = null;
  private replayIntervalId: ReturnType<typeof setInterval> | null = null;
  private copyToastTimerId: ReturnType<typeof setTimeout> | null = null;
  private coinPauseTimerId: ReturnType<typeof setTimeout> | null = null;
  private roundCounter = 0;
  private offlineMatchId = '';
  private journeyOnlineRound = '';
  private lastOnlineTurnKey = '';
  private lastOnlineStatus: 'WAITING' | 'PLAYING' | 'FINISHED' | null = null;
  private wasNativeFullscreen = false;

  // Reactive Form controls for Online Lobby (strictly no ngModel)
  readonly playerNameControl = new FormControl<string>('', { nonNullable: true });
  readonly joinCodeControl = new FormControl<string>('', { nonNullable: true });
  readonly lanInviteControl = new FormControl<string>('', { nonNullable: true });
  readonly qaCodeControl = new FormControl<string>('', { nonNullable: true });
  readonly qaCodeError = signal<string | null>(null);
  readonly qaStatusMessage = signal<string | null>(null);

  readonly quickEmoteGroups = [
    { title: 'کل‌کل دوستانه', messages: QUICK_EMOTES.filter(emote => emote.banter) },
    { title: 'پیام‌های معمولی', messages: QUICK_EMOTES.filter(emote => !emote.banter) },
  ];
  readonly quickEmoteById = new Map(QUICK_EMOTES.map(emote => [emote.id, emote]));
  readonly chatTextLimit = CHAT_TEXT_LIMIT;
  readonly environmentThemes = ENVIRONMENT_THEMES;
  readonly pieceStyles = PIECE_STYLES;

  // Game state machine
  readonly gameState = signal<GameState>('TITLE_MENU');
  readonly homeTab = signal<HomeTab>('play');
  readonly drawerOpen = signal(false);
  readonly activeBoardTheme = computed<BoardTheme>(() => this.storeService.activeBoardTheme());
  readonly interfaceTheme = inject(InterfaceTheme);
  readonly themedBoardColor = computed(() => this.playerStats.customBoardColor() ??
    (this.activeBoardTheme() === 'navy' ? this.interfaceTheme.active()?.board ?? null : null));
  readonly activePieceStyle = computed<PieceStyle>(() => this.storeService.activePieceStyle());

  // Match settings
  readonly gameVariant = signal<GameVariant>('THREE');
  readonly gameMode = signal<GameMode>('AI');
  readonly difficulty = computed<Difficulty>(() => this.journey.bot().difficulty);
  readonly boardRule = signal<BoardRule>('CLASSIC');
  readonly allowFlying = signal<boolean>(true);
  readonly loseAtThree = signal(false);
  readonly turnTimeLimit = signal<TurnTimeLimit>(0);
  readonly humanSymbol = signal<Player>('X');
  readonly aiStarterMode = this.playerStats.aiStarterMode;

  // Active 3-piece board state
  readonly board = signal<CellValue[]>(createEmptyBoard());
  readonly currentTurn = signal<Player>('X');
  readonly startingPlayer = signal<Player>('X');
  readonly xQueue = signal<number[]>([]);
  readonly oQueue = signal<number[]>([]);
  readonly moveCount = signal<number>(0);
  readonly lastMoveIndex = signal<number | null>(null);
  readonly isAiThinking = signal<boolean>(false);
  readonly history = signal<MoveSnapshot[]>([]);

  // Active Morris (9-piece & 12-piece) board state
  readonly morrisState = signal<MorrisState>(createInitialMorrisState('NINE', 'X', true));
  readonly morrisHistory = signal<MorrisSnapshot[]>([]);

  // Turn timer
  readonly remainingSeconds = signal<number>(0);
  readonly timeoutWinner = signal<Player | null>(null);

  // Smart hint highlights
  readonly threeHintIndex = signal<number | null>(null);
  readonly threeSelectedIndex = signal<number | null>(null);
  readonly morrisHintDecision = signal<MorrisAiDecision | null>(null);

  // Step-by-step Match Replay
  readonly replayActive = signal<boolean>(false);
  readonly replayStep = signal<number>(0);
  readonly replayAutoPlaying = signal<boolean>(false);
  readonly threeReplayFrames = signal<MoveSnapshot[]>([]);
  readonly morrisReplayFrames = signal<MorrisState[]>([]);

  // Round result & scoreboard
  readonly winResult = signal<WinResult | null>(null);
  readonly isDraw = signal<boolean>(false);
  readonly scores = signal<ScoreBoard>({ X: 0, O: 0, draws: 0 });
  readonly recentRounds = signal<RoundRecord[]>([]);

  // Modals & UI feedback
  readonly showHelp = signal<boolean>(false);
  readonly isFullscreen = signal<boolean>(false);
  readonly cameraPreset = signal<CameraPreset>('TABLE');
  readonly dockCollapsed = signal<boolean>(false);
  readonly isDownloadingProject = signal<boolean>(false);
  readonly downloadError = signal<string | null>(null);
  readonly copiedToast = signal<string | null>(null);

  // Decorative static previews for the title menu
  readonly previewBoard: readonly CellValue[] = ['X', 'O', null, null, 'X', 'O', null, null, 'X'];
  readonly previewWin: WinResult = {
    winner: 'X',
    cells: [0, 4, 8],
    geometry: { cells: [0, 4, 8], x1: 34, y1: 34, x2: 266, y2: 266 },
  };
  readonly previewMorrisNine: MorrisState = createPreviewMorrisState('NINE');
  readonly previewMorrisTwelve: MorrisState = createPreviewMorrisState('TWELVE');

  // ---------- DERIVED STATE ----------

  readonly isLanMode = computed(() => this.gameMode() === 'LAN');
  // TODO(release): Set this to false to restore the Android-only Wi-Fi setup screen.
  private readonly previewWifiSetupOnWeb = true;
  get showWifiSetup(): boolean {
    return this.onlineClient.localSupported || this.previewWifiSetupOnWeb;
  }
  readonly isOnlineMode = computed(() => this.gameMode() === 'ONLINE' || this.isLanMode());
  readonly onlineRoom = computed<RoomSnapshotDto | null>(() => this.onlineClient.room());
  readonly onlineRole = computed<Player | null>(() => this.onlineClient.yourRole());
  readonly canEditRoomSettings = computed(() => this.onlineRole() === 'X' &&
    !this.onlineRoom()?.isRanked &&
    this.onlineClient.connectionStatus() === 'CONNECTED' &&
    !!this.onlineRoom()?.roundId && this.onlineRoom()?.players.X?.connected === true);
  readonly roomSettingsChanged = computed(() => {
    const settings = this.roomSettingsDraft();
    const room = this.onlineRoom();
    if (!settings || !room) return false;
    if (settings.variant !== room.variant || settings.turnTimeLimit !== room.turnTimeLimit ||
        settings.targetWins !== (room.series?.targetWins ?? 0)) return true;
    if (settings.variant === 'THREE') return settings.boardRule !== room.boardRule;
    return settings.loseAtThree !== (room.morrisState?.loseAtThree === true) ||
      (!settings.loseAtThree && settings.allowFlying !== room.allowFlying);
  });
  readonly lanReady = computed(() => this.onlineClient.connectionStatus() === 'CONNECTED' &&
    !!this.onlineRoom()?.players.X?.connected && !!this.onlineRoom()?.players.O?.connected);

  readonly isWaitingForOnlineOpponent = computed<boolean>(() => {
    const room = this.onlineRoom();
    return this.isOnlineMode() && room !== null && room.status === 'WAITING';
  });

  readonly isMorrisVariant = computed<boolean>(() => this.gameVariant() !== 'THREE');
  readonly is3DView = computed<boolean>(() => this.playerStats.viewMode() === '3d');
  readonly is3DPlay = computed<boolean>(
    () => this.is3DView() && this.gameState() !== 'TITLE_MENU',
  );
  readonly isFullscreenPlay = computed<boolean>(
    () => this.isFullscreen() && this.gameState() !== 'TITLE_MENU',
  );
  readonly activePreviewMorris = computed<MorrisState>(() =>
    this.gameVariant() === 'TWELVE' ? this.previewMorrisTwelve : this.previewMorrisNine,
  );

  readonly activeTurn = computed<Player>(() => {
    if (this.isOnlineMode()) {
      const room = this.onlineRoom();
      if (room) {
        return room.variant === 'THREE'
          ? room.threeTurn
          : (room.morrisState?.currentTurn ?? 'X');
      }
    }
    return this.isMorrisVariant() ? this.morrisState().currentTurn : this.currentTurn();
  });

  readonly highlightedTurn = computed<Player | null>(() => {
    if (this.gameState() !== 'PLAYING' || this.replayActive()) return null;
    if (this.gameMode() === 'LOCAL_2P' || (this.isLanMode() && this.lanReady())) {
      return this.activeTurn();
    }
    return null;
  });

  readonly highlightedTurnLabel = computed(() => {
    if (this.gameMode() === 'LOCAL_2P') return this.i18n.text('نوبت فعلی');
    return this.highlightedTurn() === this.onlineRole()
      ? this.i18n.text('نوبت شماست!')
      : this.i18n.text('نوبت حریف است');
  });

  readonly activeMoveCount = computed<number>(() => {
    if (this.replayActive()) {
      return this.replayStep();
    }
    if (this.isOnlineMode()) {
      const room = this.onlineRoom();
      if (room) {
        return room.variant === 'THREE'
          ? room.threeMoveCount
          : (room.morrisState?.moveCount ?? 0);
      }
    }
    return this.isMorrisVariant() ? this.morrisState().moveCount : this.moveCount();
  });

  readonly activeWinner = computed<Player | null>(() => {
    if (this.isOnlineMode()) {
      return this.onlineRoom()?.winner ?? null;
    }
    if (this.timeoutWinner() !== null) {
      return this.timeoutWinner();
    }
    return this.isMorrisVariant() ? this.morrisState().winner : (this.winResult()?.winner ?? null);
  });

  readonly activeIsDraw = computed<boolean>(() => {
    if (this.isOnlineMode()) {
      return this.onlineRoom()?.isDraw ?? false;
    }
    return this.isMorrisVariant() ? this.morrisState().isDraw : this.isDraw();
  });

  readonly displayThreeBoard = computed<readonly CellValue[]>(() => {
    if (this.replayActive()) {
      const frames = this.threeReplayFrames();
      return frames[this.replayStep()]?.board ?? this.board();
    }
    if (this.isOnlineMode()) {
      return this.onlineRoom()?.threeBoard ?? this.board();
    }
    return this.board();
  });

  readonly displayThreeLastMove = computed<number | null>(() => {
    if (this.replayActive()) {
      const frames = this.threeReplayFrames();
      return frames[this.replayStep()]?.lastMoveIndex ?? null;
    }
    if (this.isOnlineMode()) {
      return this.onlineRoom()?.threeLastMove ?? null;
    }
    return this.lastMoveIndex();
  });

  readonly displayThreeWin = computed<WinResult | null>(() => {
    if (this.replayActive()) {
      const frames = this.threeReplayFrames();
      if (this.replayStep() < frames.length - 1) return null;
      return checkWinner(frames[this.replayStep()]?.board ?? []);
    }
    if (this.isOnlineMode()) {
      return this.onlineRoom()?.threeWin ?? null;
    }
    return this.winResult();
  });

  readonly displayMorrisState = computed<MorrisState>(() => {
    if (this.replayActive()) {
      const frames = this.morrisReplayFrames();
      return frames[this.replayStep()] ?? this.morrisState();
    }
    return this.morrisState();
  });

  readonly displayScores = computed<ScoreBoard>(() => {
    if (this.isOnlineMode()) {
      return this.onlineRoom()?.scores ?? { X: 0, O: 0, draws: 0 };
    }
    return this.scores();
  });

  readonly aiSymbol = computed<Player>(() => getOpponent(this.humanSymbol()));
  readonly nextBotCandidate = computed<typeof BOTS[number] | null>(() => {
    const current = this.journey.bot();
    return BOTS.find((b) => b.level === current.level + 1) ?? null;
  });
  readonly canPlayNextBot = computed<boolean>(() => {
    if (this.gameState() !== 'ROUND_SUMMARY' || this.gameMode() !== 'AI' || this.isOnlineMode()) {
      return false;
    }
    const next = this.nextBotCandidate();
    return Boolean(
      next &&
      this.activeWinner() === this.humanSymbol() &&
      !this.activeIsDraw() &&
      this.journey.isUnlocked(next.id, this.gameVariant()),
    );
  });

  readonly isBoardLocked = computed<boolean>(() => {
    if (this.replayActive()) return true;
    if (this.gameState() !== 'PLAYING') return true;
    if (this.isOnlineMode()) {
      const room = this.onlineRoom();
      const role = this.onlineRole();
      if (!room || !role || room.status !== 'PLAYING') return true;
      if (!this.lanReady()) return true;
      return this.activeTurn() !== role;
    }
    if (this.isAiThinking()) return true;
    if (this.gameMode() === 'AI' && this.activeTurn() === this.aiSymbol()) return true;
    return false;
  });

  readonly threeRelocationPlayer = computed<Player | null>(() => {
    if (this.isMorrisVariant() || this.boardRule() !== 'INFINITE' || this.isBoardLocked()) return null;
    const player = this.activeTurn();
    return this.displayThreeBoard().filter(cell => cell === player).length === 3 ? player : null;
  });

  readonly canUndo = computed<boolean>(() => {
    if (this.isOnlineMode() || this.replayActive()) return false;
    if (this.gameState() !== 'PLAYING' || this.isAiThinking()) return false;
    return this.isMorrisVariant()
      ? this.morrisHistory().length > 0
      : this.history().length > 0;
  });

  readonly canRequestHint = computed<boolean>(() => {
    if (this.isOnlineMode() || this.replayActive()) return false;
    return this.gameState() === 'PLAYING' && !this.isBoardLocked();
  });

  readonly canReplay = computed<boolean>(() => {
    if (this.isOnlineMode() || this.gameState() !== 'ROUND_SUMMARY') return false;
    return this.isMorrisVariant()
      ? this.morrisReplayFrames().length > 1
      : this.threeReplayFrames().length > 1;
  });

  readonly replayTotalSteps = computed<number>(() => {
    const count = this.isMorrisVariant()
      ? this.morrisReplayFrames().length
      : this.threeReplayFrames().length;
    return Math.max(0, count - 1);
  });

  readonly totalRounds = computed<number>(() => {
    const s = this.displayScores();
    return s.X + s.O + s.draws;
  });

  readonly playerXLabel = computed<string>(() => {
    if (this.isOnlineMode()) {
      const name = this.onlineRoom()?.players.X?.name ?? this.i18n.text("بازیکن X");
      return this.onlineRole() === 'X' ? this.i18n.text("{0} (شما)", [name]) : name;
    }
    if (this.gameMode() === 'LOCAL_2P') return this.i18n.text("بازیکن X");
    return this.humanSymbol() === 'X' ? `${this.profile.name() || this.i18n.text("شما")} (X)` : `${this.i18n.text(this.journey.bot().name)} (X)`;
  });

  readonly playerOLabel = computed<string>(() => {
    if (this.isOnlineMode()) {
      const name = this.onlineRoom()?.players.O?.name ?? this.i18n.text("در انتظار حریف");
      return this.onlineRole() === 'O' ? this.i18n.text("{0} (شما)", [name]) : name;
    }
    if (this.gameMode() === 'LOCAL_2P') return this.i18n.text("بازیکن O");
    return this.humanSymbol() === 'O' ? `${this.profile.name() || this.i18n.text("شما")} (O)` : `${this.i18n.text(this.journey.bot().name)} (O)`;
  });

  readonly morrisOnBoardX = computed<number>(() =>
    countPiecesOnBoard(this.displayMorrisState().board, 'X'),
  );

  readonly morrisOnBoardO = computed<number>(() =>
    countPiecesOnBoard(this.displayMorrisState().board, 'O'),
  );

  readonly threeOnBoardX = computed<number>(
    () => this.displayThreeBoard().filter((cell) => cell === 'X').length,
  );

  readonly threeOnBoardO = computed<number>(
    () => this.displayThreeBoard().filter((cell) => cell === 'O').length,
  );

  readonly trayXOnBoard = computed<number>(() =>
    this.isMorrisVariant() ? this.morrisOnBoardX() : this.threeOnBoardX(),
  );

  readonly trayOOnBoard = computed<number>(() =>
    this.isMorrisVariant() ? this.morrisOnBoardO() : this.threeOnBoardO(),
  );

  readonly trayXInHand = computed<number>(() => {
    if (this.isMorrisVariant()) {
      return this.displayMorrisState().inHand.X;
    }
    if (this.boardRule() === 'INFINITE') {
      return Math.max(0, 3 - this.threeOnBoardX());
    }
    return Math.max(0, 5 - this.threeOnBoardX());
  });

  readonly trayOInHand = computed<number>(() => {
    if (this.isMorrisVariant()) {
      return this.displayMorrisState().inHand.O;
    }
    if (this.boardRule() === 'INFINITE') {
      return Math.max(0, 3 - this.threeOnBoardO());
    }
    return Math.max(0, 4 - this.threeOnBoardO());
  });

  // Pieces of player X that have been knocked out / removed from the board
  readonly trayXOutCount = computed<number>(() => {
    if (this.isMorrisVariant()) {
      return this.displayMorrisState().captured.O;
    }
    if (this.boardRule() !== 'INFINITE') return 0;
    const moves = this.activeMoveCount();
    const xMoves =
      this.startingPlayer() === 'X' ? Math.ceil(moves / 2) : Math.floor(moves / 2);
    return Math.max(0, xMoves - this.threeOnBoardX());
  });

  // Pieces of player O that have been knocked out / removed from the board
  readonly trayOOutCount = computed<number>(() => {
    if (this.isMorrisVariant()) {
      return this.displayMorrisState().captured.X;
    }
    if (this.boardRule() !== 'INFINITE') return 0;
    const moves = this.activeMoveCount();
    const oMoves =
      this.startingPlayer() === 'O' ? Math.ceil(moves / 2) : Math.floor(moves / 2);
    return Math.max(0, oMoves - this.threeOnBoardO());
  });

  readonly showSidePieceTrays = computed<boolean>(
    () => this.isMorrisVariant() || this.boardRule() === 'INFINITE',
  );

  readonly morrisPhaseHint = computed<string>(() => {
    if (this.replayActive()) {
      return this.i18n.text("در حال مشاهده بازپخش — حرکت {0} از {1}", [this.i18n.digits(this.replayStep()), this.i18n.digits(this.replayTotalSteps())]);
    }
    const m = this.displayMorrisState();
    if (m.winner || m.isDraw) return '';
    if (this.isOnlineMode() && this.isBoardLocked()) {
      return this.i18n.text("در انتظار حرکت حریف آنلاین...");
    }
    if (m.action === 'REMOVE') {
      return this.i18n.text("دوز شد! روی یکی از مهره‌های خط‌چین طلایی حریف کلیک کنید تا حذف شود.");
    }
    if (m.action === 'PLACE') {
      return this.i18n.text("مرحله ۱ (چیدن مهره‌ها): روی یکی از نقاط خالی صفحه کلیک کنید تا مهره بگذارید.");
    }
    if (m.selectedNode !== null) {
      return this.i18n.text("مهره انتخاب شد — حالا روی یکی از خانه‌های مقصد سبز کلیک کنید تا جابه‌جا شود.");
    }
    if (canPlayerFly(m, m.currentTurn)) {
      return this.i18n.text("مرحله پرش آزاد (۳ مهره): یکی از مهره‌های حلقه‌دار خود را انتخاب کرده و به هر خانه خالی ببرید.");
    }
    return this.i18n.text("مرحله ۲ (حرکت مهره‌ها): روی یکی از مهره‌های حلقه‌دار خود کلیک کنید و سپس خانه سبز مجاور را بزنید.");
  });

  readonly statusHeadline = computed<string>(() => {
    if (this.replayActive()) {
      return this.i18n.text("بازپخش حرکت‌به‌حرکت بازی");
    }
    if (this.isWaitingForOnlineOpponent()) {
      return this.i18n.text("در انتظار پیوستن حریف به اتاق...");
    }
    const winner = this.activeWinner();
    if (winner) {
      if (this.isOnlineMode()) {
        return winner === this.onlineRole() ? this.i18n.text("شما برنده شدید!") : this.i18n.text("حریف برنده شد");
      }
      if (this.gameMode() === 'AI') {
        return winner === this.humanSymbol() ? this.i18n.text("شما برنده شدید!") : this.i18n.text("حریف برنده شد");
      }
      return this.i18n.text("بازیکن {0} برنده شد!", [winner]);
    }
    if (this.activeIsDraw()) {
      return this.i18n.text("بازی مساوی شد");
    }
    if (this.isAiThinking()) {
      if (this.isMorrisVariant() && this.morrisState().action === 'REMOVE') {
        return this.i18n.text("حریف دوز کرد — انتخاب مهره برای حذف...");
      }
      return this.i18n.text("حریف فکر می‌کند...");
    }

    const turn = this.activeTurn();
    if (this.isOnlineMode()) {
      const isYours = turn === this.onlineRole();
      if (this.isMorrisVariant() && this.morrisState().action === 'REMOVE') {
        return isYours ? this.i18n.text("دوز شد! یک مهره حریف را حذف کنید") : this.i18n.text("حریف در حال حذف یک مهره است...");
      }
      return isYours ? this.i18n.text("نوبت شما ({0})", [turn]) : this.i18n.text("نوبت حریف ({0})", [turn]);
    }

    if (this.isMorrisVariant() && this.morrisState().action === 'REMOVE') {
      if (this.gameMode() === 'AI') {
        return turn === this.humanSymbol()
          ? this.i18n.text("دوز شد! یک مهرهٔ حریف را حذف کنید")
          : this.i18n.text("حریف در حال حذف مهره...");
      }
      return this.i18n.text("دوز شد! بازیکن {0} یک مهره حذف کند", [turn]);
    }

    if (this.gameMode() === 'AI') {
      return turn === this.humanSymbol() ? this.i18n.text("نوبت شما ({0})", [turn]) : this.i18n.text("نوبت حریف ({0})", [turn]);
    }
    return this.i18n.text("نوبت بازیکن {0}", [turn]);
  });

  readonly statusIcon = computed<DoozIconName>(() => {
    if (this.replayActive()) return 'history';
    if (this.isWaitingForOnlineOpponent()) return 'hourglass';
    const winner = this.activeWinner();
    if (winner) {
      if (this.gameMode() === 'AI' && winner !== this.humanSymbol()) return 'epic';
      if (this.isOnlineMode() && winner !== this.onlineRole()) return 'finish';
      return 'trophy';
    }
    if (this.activeIsDraw()) return 'agreement';
    if (this.isAiThinking()) return 'hourglass';
    if (this.isMorrisVariant() && this.morrisState().action === 'REMOVE') return 'sparkle';
    return this.activeTurn() === 'X' ? 'close' : 'circle';
  });

  readonly botMatchLabel = computed(() => this.i18n.text('شروع با {0}', [this.i18n.text(this.journey.bot().name)]));

  readonly variantTitle = computed<string>(() => {
    switch (this.gameVariant()) {
      case 'THREE':
        return this.boardRule() === 'CLASSIC' ? this.i18n.text("دوز ۳ تایی (کلاسیک)") : this.i18n.text("دوز ۳ تایی (بی‌نهایت)");
      case 'NINE':
        return this.i18n.text("دوز ۹ تایی");
      case 'TWELVE':
        return this.i18n.text("دوز ۱۲ تایی");
    }
  });

  readonly formattedTimer = computed<string>(() => {
    const secs = this.remainingSeconds();
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    const padded = rem < 10 ? `0${rem}` : String(rem);
    return this.i18n.digits(`${mins}:${padded}`);
  });

  readonly summaryDescription = computed<string>(() => {
    if (this.isOnlineMode()) {
      const room = this.onlineRoom();
      if (room?.endReason === 'RESIGN') {
        return this.i18n.text("بازی با تسلیم شدن حریف به سود مهره {0} پایان یافت.", [room.winner]);
      }
      if (room?.endReason === 'TIMEOUT') {
        return this.i18n.text("زمان حرکت به پایان رسید و مهره {0} برنده شد.", [room.winner]);
      }
      if (room?.endReason === 'DRAW_AGREED') {
        return this.i18n.text("هر دو بازیکن روی مساوی توافق کردند.");
      }
    }
    if (this.timeoutWinner() !== null) {
      return this.i18n.text("زمان حرکت به پایان رسید و مهره {0} برنده شد.", [this.timeoutWinner()]);
    }
    const winner = this.activeWinner();
    if (!winner) {
      return this.i18n.text("تمامی خانه‌ها پر شد و بازی مساوی گردید.");
    }
    if (this.isMorrisVariant()) {
      const reason = this.morrisState().winReason;
      if (reason === 'PIECES' && this.morrisState().loseAtThree) {
        return this.i18n.text('مهره‌های حریف به ۳ رسید و مهرهٔ {0} برنده شد.', [winner]);
      }
      if (reason === 'BLOCKED') {
        return this.i18n.text("مهره‌های حریف کاملاً قفل شدند و مهره {0} برنده شد.", [winner]);
      }
      return this.i18n.text("تعداد مهره‌های حریف به کمتر از ۳ رسید و مهره {0} برنده شد.", [winner]);
    }
    return this.i18n.text("دست با پیروزی مهره {0} به پایان رسید.", [winner]);
  });

  readonly roundCoins = signal(0);

  readonly activeReaction = computed(() => {
    const message = this.onlineClient.activeChat();
    if (!message) return null;
    return {
      message,
      preset: message.type === 'room:emote' ? this.quickEmoteById.get(message.emoteId) : undefined,
    };
  });

  readonly hasVotedRematch = computed<boolean>(() => {
    const role = this.onlineRole();
    const votes = this.onlineRoom()?.rematchVotes ?? [];
    return role !== null && votes.includes(role);
  });

  readonly opponentRequestedRematch = computed(() => {
    const role = this.onlineRole();
    return role !== null &&
      (this.onlineRoom()?.rematchVotes ?? []).includes(role === 'X' ? 'O' : 'X');
  });

  readonly opponentOfferedDraw = computed<boolean>(() => {
    const role = this.onlineRole();
    const from = this.onlineRoom()?.drawOfferFrom ?? null;
    return role !== null && from !== null && from !== role;
  });

  readonly youOfferedDraw = computed<boolean>(() => {
    const role = this.onlineRole();
    const from = this.onlineRoom()?.drawOfferFrom ?? null;
    return role !== null && from === role;
  });

  constructor() {
    if (this.runtimeConfig.isNative && isPlatformBrowser(this.platformId)) {
      this.registerNativeListener(NativeApp.addListener('appUrlOpen', ({ url }) => {
        this.zone.run(() => this.receiveNativeInvite(url));
      }));
      void NativeApp.getLaunchUrl().then((launch) => {
        if (launch?.url && !this.destroyRef.destroyed) this.zone.run(() => this.receiveNativeInvite(launch.url));
      }).catch(() => undefined);
      this.registerNativeListener(
        NativeApp.addListener('backButton', () => {
          if (this.startupComplete()) this.zone.run(() => this.onNativeBack());
        }),
      );
      this.registerNativeListener(
        NativeApp.addListener('appStateChange', ({ isActive }) => {
          this.zone.run(() => {
            this.playTimer.handleAppStateChange(isActive);
            this.soundFx.setAppActive(isActive);
            if (isActive && this.isLanMode()) {
              void this.onlineClient.refreshLocalStatus();
            }
          });
        }),
      );
    }
    this.onlineClient.onRoomState((room, role) => {
      this.syncFromOnlineRoom(room, role);
    });

    effect(() => {
      const invite = this.pendingInvite();
      if (!invite || !this.startupComplete()) return;
      this.pendingInvite.set(null);
      untracked(() => this.joinFromInvite(invite.code, invite.local));
    });

    effect(() => {
      const customizing = (this.matchAppearanceOpen() && !this.isOnlineMode()) || this.gameState() === 'TITLE_MENU' &&
        ((this.homeTab() === 'appearance' && (this.appearanceSubTab() === 'piece' || this.appearanceSubTab() === 'board')) ||
          (this.homeTab() === 'stats' && this.profileSubTab() === 'edit'));
      const inHelp = this.showHelp();
      const inModal = this.playTimerModalOpen() || this.pendingAssist() !== null || this.resetConfirmOpen() ||
        this.matchExitConfirmOpen() || this.matchVariantPickerOpen();
      untracked(() => {
        if (customizing) this.playTimer.pauseFor('store');
        else this.playTimer.resumeFrom('store');
        if (inHelp) this.playTimer.pauseFor('help');
        else this.playTimer.resumeFrom('help');
        if (inModal) this.playTimer.pauseFor('modal');
        else this.playTimer.resumeFrom('modal');
      });
    });

    effect(() => {
      if (!this.ads.hasBanner()) return;
      const visible = this.startupComplete() && this.gameState() === 'TITLE_MENU' && this.homeTab() === 'play' &&
        !this.canGoBack() && !this.drawerOpen() && !this.botSheetOpen() && !this.showHelp() &&
        !this.playTimerModalOpen() && !this.playTimer.summaryOpen() &&
        !this.storeService.qaPromptOpen() && !this.storeService.qaSheetOpen();
      this.ads.setBannerVisible(visible);
    });

    effect(() => {
      if (this.playTimer.saveAndExitSignal() > 0) {
        untracked(() => this.handleSaveAndExitFromTimer());
      }
    });

    effect(() => {
      const playing = this.gameState() === 'PLAYING';
      const waiting = this.isWaitingForOnlineOpponent();
      const enabled = this.playTimer.trackingEnabled();
      if (playing && !waiting && enabled) {
        untracked(() => {
          if (this.playTimer.status() === 'IDLE') this.playTimer.armForMatch();
          if (this.activeMoveCount() > 0) this.playTimer.markFirstMove();
        });
      }
    });

    effect(() => {
      if (this.gameState() === 'ROUND_SUMMARY' && this.playTimer.status() === 'WAITING_ROUND_END') {
        untracked(() => this.playTimer.finishWaitingRound());
      }
    });

    effect(() => {
      if (this.gameState() !== 'ROUND_SUMMARY' || !isPlatformBrowser(this.platformId)) return;

      afterNextRender(() => {
        const card = this.roundResultCard()?.nativeElement;
        if (!card || this.gameState() !== 'ROUND_SUMMARY' || this.playTimer.summaryOpen()) return;

        card.classList.add('round-result-arriving');
        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        card.scrollIntoView?.({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'nearest' });
      }, { injector: this.injector });
    });

    effect(() => {
      if (this.playTimer.disciplinedAchievedSignal() > 0) {
        untracked(() => {
          if (this.journey.awardDisciplinedBadge()) {
            this.freshBadges.update((list) =>
              list.includes('disciplined_play') ? list : [...list, 'disciplined_play'],
            );
          }
        });
      }
    });

    const savedRounds = this.playerStats.storage.getItem('dooz_recent_rounds_v1');
    if (savedRounds) {
      try {
        const parsed = JSON.parse(savedRounds);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (r): r is RoundRecord => Boolean(r && typeof r.id === 'number' && typeof r.variant === 'string'),
          );
          this.recentRounds.set(valid.slice(0, 50));
          this.roundCounter = valid.reduce((max, r) => Math.max(max, r.id), 0);
        }
      } catch {
        // Ignore damaged round log
      }
    }

    if (isPlatformBrowser(this.platformId)) {
      const params = new URLSearchParams(window.location.search);
      if (params.has('puzzle')) this.homeTab.set('daily');
      const invitedCode = parseOnlineInvite(params.get('room') ?? '');
      if (!params.has('puzzle') && invitedCode) {
        this.pendingInvite.set({ code: invitedCode, local: false });
      }
      const onVis = () => {
        this.soundFx.setAppActive(!document.hidden);
        this.zone.run(() => this.playTimer.handleAppStateChange(!document.hidden));
      };
      const onPageHide = () => {
        this.soundFx.setAppActive(false);
        this.zone.run(() => this.playTimer.handleAppStateChange(false));
      };
      const onPageShow = () => this.soundFx.setAppActive(!document.hidden);
      const unlockMusic = () => this.soundFx.unlockMusic();
      document.addEventListener('visibilitychange', onVis);
      window.addEventListener('pagehide', onPageHide);
      window.addEventListener('pageshow', onPageShow);
      this.zone.runOutsideAngular(() => {
        document.addEventListener('pointerup', unlockMusic, { capture: true });
        document.addEventListener('keydown', unlockMusic, { capture: true });
      });
      this.destroyRef.onDestroy(() => {
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('pagehide', onPageHide);
        window.removeEventListener('pageshow', onPageShow);
        document.removeEventListener('pointerup', unlockMusic, true);
        document.removeEventListener('keydown', unlockMusic, true);
      });
    }

    this.destroyRef.onDestroy(() => {
      this.clearAiTimer();
      this.stopTurnTimer();
      this.stopReplayAutoPlay();
      if (this.copyToastTimerId !== null) {
        clearTimeout(this.copyToastTimerId);
      }
      if (this.coinPauseTimerId !== null) {
        clearTimeout(this.coinPauseTimerId);
      }
      if (isPlatformBrowser(this.platformId) && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {
          // Ignore exit errors during unmount
        });
      }
    });
  }

  formatNumber(n: number): string {
    return this.i18n.digits(n);
  }

  onNativeBack(): void {
    if (this.matchAppearanceOpen()) {
      this.closeMatchAppearance();
      return;
    }
    if (this.matchVariantPickerOpen()) {
      this.closeMatchVariantPicker();
      return;
    }
    if (this.pendingAssist()) {
      this.closeAssistWarning();
      return;
    }
    if (isPlatformBrowser(this.platformId)) {
      const openSheet = document.querySelector<HTMLDialogElement>('.choice-panel[open], .online-info-dialog[open], .coin-history-dialog[open]');
      if (openSheet) { openSheet.close(); return; }
    }
    if (this.botSheetOpen()) this.closeBotPicker();
    else if (this.drawerOpen() || this.matchExtrasOpen() || this.chatOpen() || this.playTimerModalOpen() || this.resetConfirmOpen() || this.matchExitConfirmOpen()) this.closeAllSheets();
    else if (this.showHelp()) this.closeHelp();
    else if (this.playTimer.summaryOpen()) this.exitSessionSummary();
    else if (this.replayActive()) this.exitReplay();
    else if (this.isFullscreen()) this.exitFullscreen();
    else if (this.gameState() !== 'TITLE_MENU') this.requestMatchExit();
    else if (this.canGoBack()) this.goBack();
    else if (this.homeTab() !== 'play') this.openHomeTab('play', false);
    else void NativeApp.minimizeApp();
  }

  setGameVariant(variant: GameVariant): void {
    this.soundFx.playClick();
    this.gameVariant.set(variant);
    this.journey.ensureBotForVariant(variant);
    if (variant === 'TWELVE' && !this.twelveBilling.canPlay()) this.twelveBilling.prepareOffer();
  }

  openCoinHistory(dialog: HTMLDialogElement): void {
    if (dialog.open) return;
    this.soundFx.playClick();
    this.coinHistoryOpen.set(true);
    dialog.showModal();
  }

  openLeaderboard(dialog: HTMLDialogElement): void {
    if (dialog.open) return;
    this.soundFx.playClick();
    this.leaderboardOpen.set(true);
    this.onlineClient.loadLeaderboard();
    dialog.showModal();
  }

  openMatchVariantPicker(): void {
    const dialog = this.matchVariantDialog()?.nativeElement;
    if (!dialog || dialog.open || this.replayActive() || this.gameState() === 'TITLE_MENU') return;
    if (this.isOnlineMode()) {
      const room = this.onlineRoom();
      if (!room?.roundId || !this.canEditRoomSettings()) return;
      this.onlineClient.errorMessage.set(null);
      this.roomSettingsRoundId = room.roundId;
      this.roomSettingsDraft.set({
        variant: room.variant, boardRule: room.boardRule, allowFlying: room.allowFlying,
        loseAtThree: room.morrisState?.loseAtThree === true,
        turnTimeLimit: room.turnTimeLimit, targetWins: room.series?.targetWins ?? 0,
      });
    }
    this.soundFx.playClick();
    this.matchVariantPickerOpen.set(true);
    dialog.showModal();
    afterNextRender(() => dialog.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus(),
      { injector: this.injector });
  }

  closeMatchVariantPicker(): void {
    this.roomSettingsDraft.set(null);
    this.roomSettingsRoundId = null;
    this.matchVariantPickerOpen.set(false);
    this.pendingMatchVariant.set(null);
    const dialog = this.matchVariantDialog()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  editRoomSettings(change: Partial<RoomSettings>): void {
    this.roomSettingsDraft.update(draft => draft && { ...draft, ...change });
  }

  applyRoomSettings(): void {
    const settings = this.roomSettingsDraft();
    const roundId = this.roomSettingsRoundId;
    if (!settings || !roundId || !this.canEditRoomSettings() || !this.roomSettingsChanged() ||
        (settings.variant === 'TWELVE' && !this.twelveBilling.canPlay())) return;
    if (this.onlineRoom()?.roundId !== roundId) {
      this.closeMatchVariantPicker();
      this.onlineClient.errorMessage.set('دست بازی تغییر کرده؛ تنظیمات اتاق را دوباره باز کن.');
      return;
    }
    this.closeMatchVariantPicker();
    this.onlineClient.updateRoomSettings({ type: 'room:settings', roundId, settings });
  }

  openMatchAppearance(): void {
    const dialog = this.matchAppearanceDialog()?.nativeElement;
    if (!dialog || dialog.open || this.replayActive() || this.gameState() === 'TITLE_MENU') return;
    this.soundFx.playClick();
    this.matchAppearanceOpen.set(true);
    dialog.showModal();
    afterNextRender(() => {
      if (dialog.open) dialog.querySelector<HTMLButtonElement>('[autofocus]')?.focus();
    }, { injector: this.injector });
  }

  closeMatchAppearance(): void {
    this.matchAppearanceOpen.set(false);
    const dialog = this.matchAppearanceDialog()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  chooseMatchVariant(variant: GameVariant): void {
    if (!this.matchVariantPickerOpen() || (variant === 'TWELVE' && !this.twelveBilling.canPlay())) return;
    if (variant === this.gameVariant()) {
      this.closeMatchVariantPicker();
    } else if (this.gameState() === 'PLAYING' && this.activeMoveCount() > 0) {
      this.pendingMatchVariant.set(variant);
      afterNextRender(() => this.matchVariantDialog()?.nativeElement
        .querySelector<HTMLButtonElement>('.assist-cancel')?.focus(), { injector: this.injector });
    } else {
      this.switchOfflineMatchVariant(variant);
    }
  }

  confirmMatchVariant(): void {
    const variant = this.pendingMatchVariant();
    if (variant) this.switchOfflineMatchVariant(variant);
  }

  private switchOfflineMatchVariant(variant: GameVariant): void {
    this.closeMatchVariantPicker();
    if (this.gameState() === 'TITLE_MENU' || this.isOnlineMode() || this.waitingForRoundAd ||
        this.ads.isShowingRewarded() || this.playTimer.status() === 'WAITING_ROUND_END' ||
        (variant === 'TWELVE' && !this.twelveBilling.canPlay()) || !this.canStartTimedPlay()) return;
    if (this.gameMode() === 'AI' && !this.playerStats.storage.canReadStats()) return;
    this.gameVariant.set(variant);
    this.scores.set({ X: 0, O: 0, draws: 0 });
    this.startGame();
  }

  private requireVariantAccess(variant = this.gameVariant()): boolean {
    if (variant !== 'TWELVE' || this.twelveBilling.canPlay()) return true;
    this.gameVariant.set('TWELVE');
    this.homeTab.set('setup');
    this.twelveBilling.prepareOffer();
    return false;
  }

  setGameMode(mode: GameMode): void {
    this.soundFx.playClick();
    if (this.isOnlineMode() && this.gameMode() !== mode) {
      this.onlineClient.leaveRoom();
    }
    this.gameMode.set(mode);
    if (mode === 'LAN') {
      void this.onlineClient.refreshLocalStatus();
    }
  }

  openMatchSetup(mode: GameMode): void {
    this.setGameMode(mode);
    if (mode === 'ONLINE') this.onlineClient.refreshAccount();
    this.openHomeTab(mode === 'AI' || mode === 'LOCAL_2P' ? 'setup' : 'connection');
  }

  openBotPickerSheet(): void {
    this.soundFx.playClick();
    this.botSheetOpen.set(true);
    afterNextRender(() => this.botRoster()?.focusSelection(), { injector: this.injector });
  }

  selectBot(id: BotId): void {
    if (this.gameState() === 'TITLE_MENU') {
      if (this.journey.selectBot(id, this.gameVariant())) {
        this.soundFx.playClick();
        this.closeBotPicker();
      }
      return;
    }
    if (this.gameState() === 'ROUND_SUMMARY' && this.gameMode() === 'AI' && this.launchAiOpponentFromSummary(id)) {
      this.botSheetOpen.set(false);
    }
  }

  playNextBot(): void {
    if (!this.canPlayNextBot()) return;
    const next = this.nextBotCandidate();
    if (!next) return;
    this.launchAiOpponentFromSummary(next.id);
  }

  private launchAiOpponentFromSummary(botId: BotId): boolean {
    if (this.waitingForRoundAd || !this.canStartTimedPlay()) return false;
    const variant = this.gameVariant();
    if (!this.requireVariantAccess(variant)) return false;
    if (!this.journey.isUnlocked(botId, variant)) return false;
    void this.afterRoundAd(() => {
      if (!this.journey.selectBot(botId, variant)) return;
      this.soundFx.playClick();
      this.scores.set({ X: 0, O: 0, draws: 0 });
      this.playTimer.clearSavedMatch();
      this.playTimer.resumeFrom('menu');
      this.playTimer.armForMatch();
      const starter = this.resolveAiStarter(false);
      this.startingPlayer.set(starter);
      this.resetRoundState(starter);
    });
    return true;
  }

  closeBotPicker(): void {
    this.botSheetOpen.set(false);
    afterNextRender(() => document.querySelector<HTMLButtonElement>('.active-bot-card')?.focus(), { injector: this.injector });
  }

  savedOpponentName(id: BotId): string {
    return this.i18n.text(getBotById(id).name);
  }

  setBoardRule(rule: BoardRule): void {
    this.soundFx.playClick();
    this.boardRule.set(rule);
  }

  setAllowFlying(allow: boolean): void {
    this.soundFx.playClick();
    this.allowFlying.set(allow);
    this.loseAtThree.set(false);
  }

  setLoseAtThree(): void {
    this.soundFx.playClick();
    this.allowFlying.set(false);
    this.loseAtThree.set(true);
  }

  setTurnTimeLimit(limit: TurnTimeLimit): void {
    this.soundFx.playClick();
    this.turnTimeLimit.set(limit);
  }

  setBoardTheme(theme: BoardTheme): void {
    const item = this.itemCatalog.byAsset('board', theme);
    if (item && !this.storeService.isOwned(item.id)) {
      this.soundFx.playClick();
      this.gameState.set('TITLE_MENU');
      this.openHomeTab('appearance');
      this.appearanceSubTab.set('board');
      this.collectionFocusItem.set(item.id);
      return;
    }
    this.soundFx.playClick();
    if (item) this.storeService.equipItem(item.id);
    else this.playerStats.setBoardTheme(theme);
  }

  setColorMode(mode: ColorMode): void {
    this.soundFx.playClick();
    this.interfaceTheme.setBase(mode);
  }

  toggleColorMode(): void {
    this.setColorMode(this.playerStats.colorMode() === 'dark' ? 'light' : 'dark');
  }

  setEnvironment(env: EnvironmentTheme): void {
    if (this.storeService.selectEnvironment(env)) this.soundFx.playClick();
  }

  setPieceStyle(style: PieceStyle): void {
    const item = this.itemCatalog.byAsset('piece', style);
    if (item && !this.storeService.isOwned(item.id)) {
      this.soundFx.playClick();
      this.gameState.set('TITLE_MENU');
      this.openHomeTab('appearance');
      this.appearanceSubTab.set('piece');
      this.collectionFocusItem.set(item.id);
      return;
    }
    this.soundFx.playClick();
    if (item) this.storeService.equipItem(item.id);
    else this.playerStats.setPieceStyle(style);
  }

  setViewMode(mode: ViewMode): void {
    this.soundFx.playClick();
    this.playerStats.setViewMode(mode);
  }

  toggleViewMode(): void {
    this.soundFx.playClick();
    this.playerStats.toggleViewMode();
  }

  setCameraPreset(preset: CameraPreset): void {
    this.soundFx.playClick();
    this.cameraPreset.set(preset);
  }

  toggleDock(): void {
    this.soundFx.playClick();
    this.dockCollapsed.update((v) => !v);
  }

  setHumanSymbol(symbol: Player): void {
    this.soundFx.playClick();
    this.humanSymbol.set(symbol);
  }

  setAiStarterMode(mode: AiStarterMode): void {
    this.soundFx.playClick();
    this.playerStats.setAiStarterMode(mode);
  }

  private registerNativeListener(pending: Promise<{ remove: () => Promise<void> }>): void {
    void pending.then((listener) => {
      if (this.destroyRef.destroyed) {
        void listener.remove();
      } else {
        this.destroyRef.onDestroy(() => { void listener.remove(); });
      }
    });
  }


  openHomeTab(tab: HomeTab, recordHistory = true): void {
    const current = this.homeTab();
    if (current !== tab && this.onlineClient.matchmakingStatus() === 'SEARCHING') this.onlineClient.cancelMatchmaking();
    if (current !== tab && this.onlineClient.connectionStatus() === 'CONNECTING') this.onlineClient.disconnect();
    if (tab !== 'appearance') this.collectionFocusItem.set(null);
    if (tab === 'play') {
      this.navHistory.set([]);
    } else if (recordHistory && current !== tab) {
      this.navHistory.update((stack) => [
        ...stack.slice(-19),
        {
          tab: current,
          appearanceSubTab: this.appearanceSubTab(),
          profileSubTab: this.profileSubTab(),
        },
      ]);
    }
    this.homeTab.set(tab);
  }

  resetStatsOnly(): void {
    this.soundFx.playClick();
    this.playerStats.resetStats();
    this.clearRoundHistory();
    this.resetConfirmOpen.set(false);
    this.profileSubTab.set('stats');
  }

  resetFullProgress(): void {
    this.soundFx.playClick();
    this.playerStats.resetStats();
    this.clearRoundHistory();
    this.journey.resetAll();
    this.storeService.resetProgressForUser();
    this.freshBadges.set([]);
    this.lastBotReward.set(null);
    this.resetConfirmOpen.set(false);
    this.profileSubTab.set('stats');
  }

  goBack(): void {
    const stack = this.navHistory();
    if (!stack.length) {
      if (this.homeTab() !== 'play') {
        this.soundFx.playClick();
        this.openHomeTab('play', false);
      }
      return;
    }
    const prev = stack[stack.length - 1];
    if (this.onlineClient.connectionStatus() === 'CONNECTING') this.onlineClient.disconnect();
    this.navHistory.set(stack.slice(0, -1));
    this.soundFx.playClick();
    if (prev.tab !== 'appearance') this.collectionFocusItem.set(null);
    this.appearanceSubTab.set(prev.appearanceSubTab);
    this.profileSubTab.set(prev.profileSubTab);
    this.homeTab.set(prev.tab);
  }

  private globalSecretTapCount = 0;
  private globalSecretTapMs = 0;

  onBrandSecretTap(): void {
    if (this.gameState() !== 'TITLE_MENU') {
      this.requestMatchExit();
      return;
    }
    if (this.homeTab() !== 'play') {
      this.openHomeTab('play');
    }
    this.registerSecretTap();
  }

  onVersionSecretTap(): void {
    this.registerSecretTap();
  }

  private registerSecretTap(): void {
    const now = Date.now();
    this.globalSecretTapCount = now - this.globalSecretTapMs <= 2400 ? this.globalSecretTapCount + 1 : 1;
    this.globalSecretTapMs = now;
    if (this.globalSecretTapCount >= 7) {
      this.globalSecretTapCount = 0;
      this.drawerOpen.set(false);
      this.qaCodeError.set(null);
      this.qaStatusMessage.set(null);
      this.qaCodeControl.reset();
      this.storeService.openQaPanel();
    }
  }

  submitGlobalQaCode(): void {
    const ok = this.storeService.unlockQa(this.qaCodeControl.value);
    if (!ok) {
      this.qaCodeError.set('کد تست نادرست است.');
      return;
    }
    this.qaCodeError.set(null);
    this.qaCodeControl.reset();
    this.qaStatusMessage.set('حالت تست توسعه‌دهنده فعال شد.');
  }

  runGlobalQaAction(
    action: 'unlockEverything' | 'coins500' | 'coins2000' | 'bots3' | 'beat9' | 'beat12' | 'unlockAll' | 'toggle12' | 'nextDay' | 'reset',
  ): void {
    this.soundFx.playClick();
    switch (action) {
      case 'unlockEverything':
        this.storeService.qaUnlockAllForTest();
        this.qaStatusMessage.set('همهٔ بخش‌ها، ۱۲ خانه‌ای، ۵۰۰۰ سکه، حریف‌ها و آیتم‌ها برای تست باز شدند.');
        break;
      case 'coins500':
        this.storeService.qaGrantCoins(500);
        this.qaStatusMessage.set('+۵۰۰ سکه تست اضافه شد.');
        break;
      case 'coins2000':
        this.storeService.qaGrantCoins(2000);
        this.qaStatusMessage.set('+۲۰۰۰ سکه تست اضافه شد.');
        break;
      case 'bots3':
        this.storeService.qaUnlockAllThreeBots();
        this.qaStatusMessage.set('همهٔ ۱۰ حریف ۳×۳ باز شدند.');
        break;
      case 'beat9':
        this.storeService.qaBeatAllBots('NINE');
        this.qaStatusMessage.set('همهٔ حریف‌های ۹ خانه‌ای شکست‌خورده علامت خوردند.');
        break;
      case 'beat12':
        this.storeService.qaBeatAllBots('TWELVE');
        this.qaStatusMessage.set('همهٔ حریف‌های ۱۲ خانه‌ای شکست‌خورده علامت خوردند.');
        break;
      case 'unlockAll':
        this.storeService.qaUnlockAllItems();
        this.qaStatusMessage.set('تمام آواتارها، مهره‌ها و صفحه‌ها باز شدند.');
        break;
      case 'toggle12': {
        const next = !this.twelveBilling.canPlay();
        this.storeService.qaToggleTwelve(next);
        this.qaStatusMessage.set(next ? 'حالت پولی ۱۲ خانه‌ای برای تست باز شد.' : 'حالت ۱۲ خانه‌ای به قفل عادی برگشت.');
        break;
      }
      case 'nextDay':
        this.storeService.qaAdvanceDaily();
        this.qaStatusMessage.set('تاریخ پاداش روزانه به دیروز منتقل شد؛ اکنون پاداش روز بعد آماده است.');
        break;
      case 'reset':
        this.storeService.qaResetAll();
        this.qaStatusMessage.set('حالت تست بسته و تمام داده‌های تست بازنشانی شد.');
        break;
    }
  }

  goToTitleMenu(): void {
    this.closeAssistWarning();
    this.closeMatchVariantPicker();
    this.closeMatchAppearance();
    this.closeMatchChat();
    this.matchExitConfirmOpen.set(false);
    this.playTimer.finishWaitingRound();
    this.clearAiTimer();
    this.stopTurnTimer();
    this.exitReplay();
    this.clearHints();
    if (this.isOnlineMode() && !this.onlineClient.pauseRoom()) {
      this.onlineClient.leaveRoom();
    }
    this.soundFx.playClick();
    this.showHelp.set(false);
    if (this.playTimer.isActiveSession()) {
      this.playTimer.pauseFor('menu');
    }
    this.gameState.set('TITLE_MENU');
    this.openHomeTab('play');
  }

  requestMatchExit(): void {
    if (this.gameState() !== 'PLAYING' || this.isWaitingForOnlineOpponent() || this.activeMoveCount() === 0) {
      this.goToTitleMenu();
      return;
    }
    this.soundFx.playClick();
    this.matchExtrasOpen.set(false);
    this.matchExitConfirmOpen.set(true);
  }

  cancelMatchExit(): void {
    this.soundFx.playClick();
    this.matchExitConfirmOpen.set(false);
  }

  resumePausedMultiplayer(): void {
    if (!this.canStartTimedPlay()) return;
    this.soundFx.playClick();
    this.lastOnlineTurnKey = '';
    const local = this.onlineClient.pausedRoom()?.local;
    const name = this.playerNameControl.value.trim() || this.profile.name();
    const avatar = this.profile.avatar();
    this.onlineClient.resumePausedRoom(name, local ? { ...avatar, gravatarHash: null } : avatar, this.twelveBilling.canPlay());
  }

  reconnectMultiplayer(): void {
    this.goToTitleMenu();
    this.resumePausedMultiplayer();
  }

  forgetPausedMultiplayer(): void {
    if (window.confirm(this.i18n.text('اتاق را کامل ترک می‌کنی؟'))) this.onlineClient.forgetPausedRoom();
  }

  saveAndExitMatch(): void {
    this.matchExitConfirmOpen.set(false);
    if (this.canSaveMatchOnExit()) {
      this.playTimer.saveMatch(this.buildSavedMatchSnapshot());
    }
    this.goToTitleMenu();
  }

  discardAndExitMatch(): void {
    this.matchExitConfirmOpen.set(false);
    if (!this.isOnlineMode()) {
      this.playTimer.clearSavedMatch();
    }
    this.goToTitleMenu();
  }

  discardSavedMatch(): void {
    this.soundFx.playClick();
    this.playTimer.clearSavedMatch();
  }

  requestRoundRestart(): void {
    if (window.confirm(this.i18n.text('این دست از ابتدا شروع شود؟'))) this.restartCurrentRound();
  }

  requestHistoryClear(): void {
    if (window.confirm(this.i18n.text('سابقهٔ دست‌ها و امتیاز این مسابقه پاک شود؟'))) this.clearRoundHistory();
  }

  openPlayTimerModal(): void {
    this.soundFx.playClick();
    this.playTimerModalOpen.set(true);
  }

  closePlayTimerModal(): void {
    this.playTimerModalOpen.set(false);
    this.resetConfirmOpen.set(false);
  }

  extendSessionFromSummary(): void {
    this.soundFx.playClick();
    if (this.gameState() === 'ROUND_SUMMARY' && !this.isOnlineMode()) {
      this.nextRound();
    } else if (this.gameState() === 'TITLE_MENU' && this.playTimer.savedMatch()) {
      this.resumeSavedMatch();
    }
  }

  exitSessionSummary(): void {
    this.soundFx.playClick();
    this.playTimer.closeSummaryAndExit();
    if (this.gameState() !== 'TITLE_MENU') {
      this.goToTitleMenu();
    }
  }

  resumeSavedMatch(): void {
    if (!this.canStartTimedPlay()) return;
    const snap = this.playTimer.savedMatch();
    if (!snap) return;
    if (!this.requireVariantAccess(snap.variant)) return;

    this.matchExitConfirmOpen.set(false);
    this.clearAiTimer();
    this.stopTurnTimer();
    this.exitReplay();
    this.clearHints();
    this.soundFx.playClick();

    this.gameVariant.set(snap.variant);
    this.gameMode.set(snap.gameMode);
    this.boardRule.set(snap.boardRule);
    this.allowFlying.set(snap.allowFlying);
    this.loseAtThree.set(snap.morrisState?.loseAtThree === true);
    this.humanSymbol.set(snap.humanSymbol);
    this.startingPlayer.set(snap.startingPlayer);
    if (snap.scores) {
      this.scores.set({ ...snap.scores });
    }
    if (snap.turnTimeLimit !== undefined) {
      this.turnTimeLimit.set(snap.turnTimeLimit);
    }
    if (snap.gameMode === 'AI') {
      this.journey.selectBot(snap.botId, snap.variant);
    }
    this.assistedRound = snap.assistedRound;
    this.assistsCount = snap.assistsCount;
    this.winResult.set(null);
    this.isDraw.set(false);
    this.timeoutWinner.set(null);
    this.isAiThinking.set(false);
    this.roundCoins.set(0);
    this.lastBotReward.set(null);
    this.adDoubledUsed.set(false);
    this.freshBadges.set([]);
    this.threeLesson.set(null);
    this.morrisLesson.set(null);
    this.offlineMatchId = `offline:${Date.now()}:${Math.random().toString(36).slice(2)}:resumed`;

    if (snap.variant !== 'THREE' && snap.morrisState) {
      const restored: MorrisState = {
        ...snap.morrisState,
        board: [...snap.morrisState.board],
        inHand: { ...snap.morrisState.inHand },
        captured: { ...snap.morrisState.captured },
        selectedNode: null,
      };
      this.morrisState.set(restored);
      this.morrisHistory.set([]);
      this.morrisReplayFrames.set([restored]);
    } else {
      this.board.set([...snap.threeBoard]);
      this.xQueue.set([...snap.xQueue]);
      this.oQueue.set([...snap.oQueue]);
      this.currentTurn.set(snap.currentTurn);
      this.moveCount.set(snap.moveCount);
      this.lastMoveIndex.set(snap.lastMoveIndex);
      this.history.set([]);
      this.threeReplayFrames.set([
        {
          board: [...snap.threeBoard],
          xQueue: [...snap.xQueue],
          oQueue: [...snap.oQueue],
          currentTurn: snap.currentTurn,
          moveCount: snap.moveCount,
          lastMoveIndex: snap.lastMoveIndex,
        },
      ]);
    }

    this.playTimer.clearSavedMatch();
    this.playTimer.resumeFrom('menu');
    this.playTimer.armForMatch();
    if (snap.moveCount > 0) {
      this.playTimer.markFirstMove();
    }
    this.gameState.set('PLAYING');
    this.resetTurnTimer();

    if (snap.gameMode === 'AI') {
      const turn = snap.variant === 'THREE' ? snap.currentTurn : snap.morrisState?.currentTurn;
      if (turn === this.aiSymbol()) {
        if (snap.variant === 'THREE') this.scheduleThreeAiTurn();
        else this.scheduleMorrisAiTurn();
      }
    }
  }

  private buildSavedMatchSnapshot(): SavedMatchSnapshot {
    return {
      savedAt: Date.now(),
      variant: this.gameVariant(),
      gameMode: this.gameMode() as Exclude<GameMode, 'ONLINE' | 'LAN'>,
      boardRule: this.boardRule(),
      allowFlying: this.allowFlying(),
      botId: this.journey.bot().id,
      humanSymbol: this.humanSymbol(),
      startingPlayer: this.startingPlayer(),
      threeBoard: [...this.board()],
      xQueue: [...this.xQueue()],
      oQueue: [...this.oQueue()],
      currentTurn: this.currentTurn(),
      moveCount: this.moveCount(),
      lastMoveIndex: this.lastMoveIndex(),
      morrisState: this.isMorrisVariant()
        ? {
            ...this.morrisState(),
            board: [...this.morrisState().board],
            inHand: { ...this.morrisState().inHand },
            captured: { ...this.morrisState().captured },
          }
        : null,
      assistedRound: this.assistedRound,
      assistsCount: this.assistsCount,
      scores: { ...this.scores() },
      turnTimeLimit: this.turnTimeLimit(),
    };
  }

  private handleSaveAndExitFromTimer(): void {
    if (this.canSaveMatchOnExit()) {
      this.playTimer.saveMatch(this.buildSavedMatchSnapshot());
    }

    if (this.gameState() !== 'TITLE_MENU') {
      this.goToTitleMenu();
    }
    this.playTimer.openSessionSummary();
  }

  private pauseTimerForCoinReward(): void {
    if (!this.playTimer.isActiveSession()) return;
    this.playTimer.pauseFor('coin_anim');
    if (this.coinPauseTimerId !== null) clearTimeout(this.coinPauseTimerId);
    this.coinPauseTimerId = setTimeout(() => {
      this.coinPauseTimerId = null;
      this.playTimer.resumeFrom('coin_anim');
    }, 900);
  }

  async doubleRoundCoinsViaAd(): Promise<void> {
    const reward = this.lastBotReward();
    const roundId = this.offlineMatchId;
    if (!roundId || !reward || reward.earnedCoins <= 0 || this.adDoubledUsed() ||
        !this.ads.hasRewarded() || this.ads.isShowingRewarded() || this.coinService.remainingDailyAdDoubles() <= 0) return;
    this.roundAdFeedback.set(null);
    this.playTimer.pauseFor('ad');
    try {
      const status = await this.ads.showRewarded();
      if (status !== 'rewarded') {
        if (this.offlineMatchId === roundId) {
          this.roundAdFeedback.set(status === 'dismissed'
            ? 'برای دریافت سکه، تماشای تبلیغ را کامل کنید.'
            : status === 'limit' ? 'سقف نمایش تبلیغ امروز پر شده است.' : 'تبلیغ فعلاً در دسترس نیست. دوباره امتحان کنید.');
        }
        return;
      }
      const { botId, botLevel: level, variant, stars } = reward;
      const bonus = this.coinService.claimRewardedAdBonus(roundId, reward.earnedCoins, { type: 'stage', botId, level, variant, stars });
      if (bonus > 0) {
        this.playTimer.recordBonusCoins(bonus);
        if (this.offlineMatchId !== roundId) return;
        this.adDoubledUsed.set(true);
        this.roundCoins.update((c) => c + bonus);
        this.soundFx.playCoinReward();
        this.pauseTimerForCoinReward();
      }
    } finally {
      this.playTimer.resumeFrom('ad');
    }
  }

  quickLaunchVariant(variant: GameVariant): void {
    this.showHelp.set(false);
    if (this.isOnlineMode()) {
      if (!this.onlineClient.pauseRoom()) this.onlineClient.leaveRoom();
      this.gameMode.set('AI');
    }
    this.gameVariant.set(variant);
    this.startGame();
  }

  openHistoryFromHelp(): void {
    this.soundFx.playClick();
    this.showHelp.set(false);
    if (this.gameState() !== 'TITLE_MENU') this.goToTitleMenu();
    this.openHomeTab('history');
  }

  openHelp(): void {
    this.soundFx.playClick();
    this.showHelp.set(true);
  }

  closeHelp(): void {
    this.soundFx.playClick();
    this.showHelp.set(false);
  }

  // ---------- FULLSCREEN / CINEMA MODE ----------

  toggleFullscreen(): void {
    if (this.isFullscreen()) {
      this.exitFullscreen();
    } else {
      this.enterFullscreen();
    }
  }

  enterFullscreen(): void {
    this.soundFx.playClick();
    this.isFullscreen.set(true);

    if (!isPlatformBrowser(this.platformId)) return;
    const root = document.documentElement;
    if (document.fullscreenEnabled && typeof root.requestFullscreen === 'function') {
      void root
        .requestFullscreen()
        .then(() => {
          this.wasNativeFullscreen = true;
        })
        .catch(() => {
          // Gracefully remain in distraction-free cinema fullscreen if embedded iframe blocks native API
          this.wasNativeFullscreen = false;
        });
    }
  }

  exitFullscreen(): void {
    this.soundFx.playClick();
    this.isFullscreen.set(false);
    this.wasNativeFullscreen = false;

    if (!isPlatformBrowser(this.platformId)) return;
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      void document.exitFullscreen().catch(() => {
        // Ignore browser exit errors
      });
    }
  }

  onFullscreenChange(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const active = Boolean(document.fullscreenElement);
    if (active) {
      this.wasNativeFullscreen = true;
      this.isFullscreen.set(true);
    } else if (this.wasNativeFullscreen) {
      this.wasNativeFullscreen = false;
      this.isFullscreen.set(false);
    }
  }

  // ---------- ONLINE MULTIPLAYER ACTIONS ----------

  private receiveNativeInvite(value: string): void {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      return;
    }
    const wifi = new URLSearchParams(url.hash.slice(1)).get('wifi');
    const local = wifi !== null;
    const expected = this.runtimeConfig.inviteLink('', local);
    const web = expected ? new URL(expected) : null;
    const isAppLink = url.protocol === 'https:' && url.origin === web?.origin && url.pathname === web.pathname;
    const isAppScheme = url.protocol === 'dooz:' && url.host === 'invite' && (url.pathname === '' || url.pathname === '/');
    if (!isAppLink && !isAppScheme) return;

    if (local) {
      const invite = parseLanInvite(wifi);
      if (invite) this.pendingInvite.set({ code: `${invite.address}:${invite.port}/${invite.code}`, local: true });
    } else {
      const code = parseOnlineInvite(url.searchParams.get('room') ?? '');
      if (code) this.pendingInvite.set({ code, local: false });
    }
  }

  private joinFromInvite(code: string, local: boolean): void {
    if (this.onlineClient.connectionStatus() === 'CONNECTING' || !this.canStartTimedPlay()) return;
    const paused = this.onlineClient.pausedRoom();
    const currentCode = this.isLanMode()
      ? this.onlineClient.localInvite() || this.lastLanInvite
      : this.onlineRoom()?.code;
    if (this.onlineRoom() && local === this.isLanMode() && currentCode === code) return;
    if (paused?.local === local && (local ? paused.invitation : paused.code) === code) {
      this.resumePausedMultiplayer();
      return;
    }
    if (paused || this.gameState() !== 'TITLE_MENU') {
      if (!window.confirm(this.i18n.text('از بازی فعلی خارج می‌شوی. وارد بازی دوستت می‌شوی؟'))) return;
      if (this.gameState() !== 'TITLE_MENU') this.goToTitleMenu();
      if (this.onlineClient.pausedRoom()) this.onlineClient.forgetPausedRoom();
    }
    this.setGameMode(local ? 'LAN' : 'ONLINE');
    this.openHomeTab('join');
    if (local) {
      this.lanInviteControl.setValue(code);
      this.joinWifiRoom();
    } else {
      this.joinCodeControl.setValue(code);
      this.joinOnlineRoom();
    }
  }

  createOnlineRoom(): void {
    if (!this.canStartTimedPlay()) return;
    if (this.onlineClient.requiresAccount() && !this.onlineClient.isLoggedIn()) return;
    if (!this.requireVariantAccess() || !this.playerStats.storage.canReadStats()) return;
    this.soundFx.playClick();
    this.gameMode.set('ONLINE');
    this.lastOnlineStatus = null;
    this.lastOnlineTurnKey = '';
    this.onlineClient.createRoom(this.matchRoomSettings());
  }

  startRandomOnlineMatch(): void {
    if (!this.canStartTimedPlay()) return;
    if (this.onlineClient.requiresAccount() && !this.onlineClient.isLoggedIn()) return;
    if (!this.requireVariantAccess() || !this.playerStats.storage.canReadStats()) return;
    this.soundFx.playClick();
    this.gameMode.set('ONLINE');
    this.lastOnlineStatus = null;
    this.lastOnlineTurnKey = '';
    this.onlineClient.findRandomMatch(this.gameVariant(), this.twelveBilling.canPlay());
  }

  playNewRandomOpponent(): void {
    if (!this.canStartTimedPlay()) return;
    this.soundFx.playClick();
    this.onlineClient.leaveRoom();
    this.gameState.set('TITLE_MENU');
    this.onlineSetupKind.set('random');
    this.openHomeTab('setup', false);
    this.startRandomOnlineMatch();
  }

  rankedPointsDelta(): number | null {
    const room = this.onlineRoom();
    const role = this.onlineRole();
    if (!room?.isRanked || !role || room.status !== 'FINISHED') return null;
    return room.rankedDelta?.[role] ?? null;
  }

  matchmakingElapsedSeconds(): number {
    return Math.floor(this.onlineClient.matchmakingElapsedMs() / 1000);
  }

  private matchRoomSettings() {
    return {
      targetWins: this.targetWins(),
      playerName: this.playerNameControl.value.trim() || this.profile.name() || this.i18n.text("بازیکن ۱"),
      avatar: this.profile.avatar(),
      variant: this.gameVariant(),
      boardRule: this.boardRule(),
      allowFlying: this.allowFlying(),
      turnTimeLimit: this.turnTimeLimit(),
      loseAtThree: this.isMorrisVariant() && this.loseAtThree(),
    };
  }

  hostWifiRoom(): void {
    if (!this.canStartTimedPlay()) return;
    if (!this.requireVariantAccess()) return;
    this.soundFx.playClick();
    this.lastOnlineTurnKey = '';
    this.lastOnlineStatus = null;
    const options = this.matchRoomSettings();
    void this.onlineClient.hostLocal({ ...options, avatar: { ...options.avatar, gravatarHash: null } });
  }

  private lastLanInvite = '';

  joinWifiRoom(): void {
    if (!this.canStartTimedPlay()) return;
    this.soundFx.playClick();
    this.lastOnlineTurnKey = '';
    this.lastOnlineStatus = null;
    const rawInvite = this.lanInviteControl.value.trim() || this.lastLanInvite;
    const parsed = parseLanInvite(rawInvite);
    if (parsed) {
      this.lastLanInvite = `${parsed.address}:${parsed.port}/${parsed.code}`;
      this.lanInviteControl.setValue(this.lastLanInvite);
    }
    const name = this.playerNameControl.value.trim() || this.profile.name() || this.i18n.text('بازیکن ۲');
    void this.onlineClient.joinLocal(rawInvite, name,
      { ...this.profile.avatar(), gravatarHash: null }, this.twelveBilling.canPlay());
  }

  openWifiDeviceSettings(target: LanSettingsTarget): void {
    this.soundFx.playClick();
    void this.onlineClient.openLocalSettings(target);
  }

  refreshWifiStatus(): void {
    this.soundFx.playClick();
    void this.onlineClient.refreshLocalStatus();
  }

  async pasteAndJoinRoom(input: HTMLInputElement): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const local = this.isLanMode();
    const stillJoining = () => this.homeTab() === 'join' && this.isLanMode() === local;
    try {
      const clip = await readInviteClipboard();
      if (!stillJoining()) return;
      if (!this.setJoinInvite(clip)) {
        this.onlineClient.errorMessage.set(clip.trim() ? 'کد داخل کلیپ‌بورد برای این بازی معتبر نیست.' : 'اول کدی را که دوستت فرستاده کپی کن.');
        input.focus();
        return;
      }
      if (local) this.joinWifiRoom();
      else this.joinOnlineRoom();
    } catch {
      if (!stillJoining()) return;
      this.onlineClient.errorMessage.set('کد را در کادر بچسبان و «ورود به بازی» را بزن.');
      input.focus();
    }
  }

  pasteJoinCode(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text/plain');
    if (text && this.setJoinInvite(text)) event.preventDefault();
  }

  private setJoinInvite(text: string): boolean {
    if (this.isLanMode()) {
      const invite = parseLanInvite(text) ?? parseLanInvite(new URLSearchParams(text.split('#')[1]).get('wifi') ?? '');
      if (!invite) return false;
      this.lanInviteControl.setValue(`${invite.address}:${invite.port}/${invite.code}`);
    } else {
      const code = parseOnlineInvite(text);
      if (!code) return false;
      this.joinCodeControl.setValue(code);
    }
    this.onlineClient.errorMessage.set(null);
    return true;
  }

  joinOnlineRoom(): void {
    if (!this.canStartTimedPlay()) return;
    if (this.onlineClient.requiresAccount() && !this.onlineClient.isLoggedIn()) return;
    if (this.onlineClient.connectionStatus() === 'CONNECTING') return;
    if (!this.playerStats.storage.canReadStats()) return;
    this.soundFx.playClick();
    const code = parseOnlineInvite(this.joinCodeControl.value);
    if (!code) {
      this.onlineClient.errorMessage.set('کد اتاق باید ۵ حرف یا عدد معتبر باشد.');
      return;
    }
    this.joinCodeControl.setValue(code);
    this.gameMode.set('ONLINE');
    this.lastOnlineStatus = null;
    this.lastOnlineTurnKey = '';
    this.onlineClient.joinRoom(code, this.playerNameControl.value.trim() || this.profile.name() || this.i18n.text("بازیکن ۲"),
      this.profile.avatar(), this.twelveBilling.canPlay());
  }

  avatarForPlayer(player: Player): PlayerAvatar {
    if (this.isOnlineMode()) return this.onlineRoom()?.players[player]?.avatar ?? {cartoon: player === 'X' ? 'mint' : 'sky', gravatarHash:null};
    if (this.gameMode() === 'AI' || player === 'X') {
      const safeCartoon = this.storeService.activeAvatar();
      const current = this.profile.avatar();
      return current.gravatarHash ? current : { cartoon: safeCartoon, gravatarHash: null };
    }
    return {cartoon:'sky',gravatarHash:null};
  }

  rivalLevelForPlayer(player: Player): number | null {
    return this.gameMode() === 'AI' && player !== this.humanSymbol() ? this.journey.bot().level : null;
  }

  botStageLabel(player: Player): string | null {
    const level = this.rivalLevelForPlayer(player);
    return level === null ? null : this.i18n.text('مرحلهٔ {0}', [this.formatNumber(level)]);
  }

  customPhotoForPlayer(player: Player): string | null {
    if (this.isOnlineMode()) return null;
    const isLocalProfilePlayer = this.gameMode() === 'AI' ? player === this.humanSymbol() : player === 'X';
    return isLocalProfilePlayer ? this.profile.customPhoto() : null;
  }

  async copyRoomCode(): Promise<void> {
    const code = this.isLanMode() ? this.onlineClient.localInvite() : this.onlineRoom()?.code;
    if (!code || !isPlatformBrowser(this.platformId)) return;
    this.soundFx.playClick();
    await this.copyToClipboard(code, 'کد اتاق کپی شد');
  }

  async copyInviteLink(): Promise<void> {
    if (this.isLanMode()) return;
    const code = this.onlineRoom()?.code;
    if (!code || !isPlatformBrowser(this.platformId)) return;
    this.soundFx.playClick();
    const url = this.runtimeConfig.inviteLink(code);
    await this.copyToClipboard(url ?? code, url ? 'لینک دعوت کپی شد' : 'کد اتاق کپی شد');
  }

  async shareRoomInvite(): Promise<void> {
    if (this.isLanMode()) return;
    const code = this.onlineRoom()?.code;
    if (!code || !isPlatformBrowser(this.platformId)) return;
    const url = this.runtimeConfig.inviteLink(code);
    const title = this.i18n.text('دعوت به بازی دوز');
    this.soundFx.playClick();
    try {
      if (this.runtimeConfig.isNative) {
        await Share.share({ title, text: url ? title : `${title}\n${code}`, url: url ?? undefined, dialogTitle: title });
        return;
      }
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, text: url ? title : `${title}\n${code}`, url: url ?? undefined });
        return;
      }
    } catch (error) {
      if (error instanceof Error && (error.name === 'AbortError' || error.message === 'Share canceled')) return;
    }
    await this.copyToClipboard(url ?? code, url ? 'لینک دعوت کپی شد' : 'کد اتاق کپی شد');
  }

  openMatchChat(): void {
    if (!this.isOnlineMode() || !this.lanReady() || this.replayActive()) return;
    this.soundFx.playClick();
    this.chatOpen.set(true);
    this.onlineClient.setChatPanelOpen(true);
  }

  closeMatchChat(): void {
    if (this.chatOpen()) this.chatOpen.set(false);
    this.onlineClient.setChatPanelOpen(false);
  }

  sendQuickEmote(emoteId: QuickEmoteId): void {
    if (!this.isOnlineMode() || !this.lanReady()) return;
    this.soundFx.playClick();
    this.onlineClient.sendEmote(emoteId);
  }

  sendChatMessage(input: HTMLInputElement): void {
    if (!this.isOnlineMode() || !this.lanReady() || !this.onlineClient.sendChat(input.value)) return;
    input.value = '';
    this.soundFx.playClick();
  }

  resignOnlineMatch(): void {
    if (!this.isOnlineMode()) return;
    if (!window.confirm(this.i18n.text('از این دست انصراف می‌دهی؟'))) return;
    this.soundFx.playClick();
    this.onlineClient.resign();
  }

  offerOnlineDraw(): void {
    if (!this.isOnlineMode()) return;
    this.soundFx.playClick();
    this.onlineClient.offerDraw();
  }

  respondOnlineDraw(accept: boolean): void {
    if (!this.isOnlineMode()) return;
    this.soundFx.playClick();
    this.onlineClient.respondDraw(accept);
  }

  requestOnlineRematch(): void {
    if (!this.canStartTimedPlay()) return;
    if (!this.isOnlineMode()) return;
    this.soundFx.playClick();
    this.onlineClient.requestRematch();
  }

  // ---------- DOWNLOAD PROJECT ZIP ----------

  async downloadProjectZip(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || this.isDownloadingProject()) {
      return;
    }

    this.soundFx.playClick();
    this.isDownloadingProject.set(true);
    this.downloadError.set(null);

    try {
      const response = await fetch('/api/download-project');
      if (!response.ok) {
        throw new Error('download_failed');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = 'dooz-project.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
    } catch {
      this.downloadError.set('دانلود فایل پروژه انجام نشد. دوباره تلاش کنید.');
    } finally {
      this.isDownloadingProject.set(false);
    }
  }

  // ---------- OFFLINE MATCH FLOW ----------

  private canStartTimedPlay(): boolean {
    if (this.playTimer.dailyCapReached()) {
      this.openPlayTimerModal();
      return false;
    }
    if (this.playTimer.sessionLocked()) {
      this.playTimer.openSessionSummary();
      return false;
    }
    return true;
  }

  startGame(): void {
    if (!this.canStartTimedPlay()) return;
    if (!this.requireVariantAccess()) return;
    if (this.isLanMode()) {
      this.hostWifiRoom();
      return;
    }
    if (this.gameMode() !== 'LOCAL_2P' && !this.playerStats.storage.canReadStats()) return;
    if (this.isOnlineMode()) {
      if (this.onlineSetupKind() === 'random') this.startRandomOnlineMatch();
      else this.createOnlineRoom();
      return;
    }
    if (this.gameMode() === 'AI') {
      this.journey.ensureBotForVariant(this.gameVariant());
      if (!this.journey.isUnlocked(this.journey.bot().id, this.gameVariant())) return;
    }
    this.soundFx.playClick();
    this.playTimer.clearSavedMatch();
    this.playTimer.resumeFrom('menu');
    this.playTimer.armForMatch();
    const starter: Player =
      this.gameMode() === 'AI' ? this.resolveAiStarter(false) : 'X';
    this.startingPlayer.set(starter);
    this.resetRoundState(starter);
  }

  private waitingForRoundAd = false;

  private async afterRoundAd(continuePlay: () => void): Promise<void> {
    if (this.gameState() === 'ROUND_SUMMARY' && !this.ads.isShowingRewarded()) {
      const transitionAd = this.ads.showBetweenRounds();
      if (transitionAd) {
        const completedRound = this.offlineMatchId;
        this.waitingForRoundAd = true;
        this.playTimer.pauseFor('ad');
        try {
          await transitionAd;
        } finally {
          this.waitingForRoundAd = false;
          this.playTimer.resumeFrom('ad');
        }
        if (this.gameState() !== 'ROUND_SUMMARY' || this.offlineMatchId !== completedRound || !this.canStartTimedPlay()) return;
      }
    }
    continuePlay();
  }

  async nextRound(): Promise<void> {
    if (this.waitingForRoundAd || !this.canStartTimedPlay()) return;
    if (this.isOnlineMode()) {
      this.requestOnlineRematch();
      return;
    }
    return this.afterRoundAd(() => {
      this.soundFx.playClick();
      const nextStarter: Player =
        this.gameMode() === 'LOCAL_2P'
          ? getOpponent(this.startingPlayer())
          : this.gameMode() === 'AI'
            ? this.resolveAiStarter(true)
            : 'X';
      this.startingPlayer.set(nextStarter);
      this.resetRoundState(nextStarter);
    });
  }

  private resolveAiStarter(nextRound: boolean): Player {
    const mode = this.playerStats.aiStarterMode();
    if (mode === 'AI') return this.aiSymbol();
    if (mode === 'ALTERNATE' && nextRound) return getOpponent(this.startingPlayer());
    return this.humanSymbol();
  }

  restartCurrentRound(): void {
    if (this.playTimer.status() === 'WAITING_ROUND_END' || !this.canStartTimedPlay()) return;
    if (this.isOnlineMode()) {
      this.requestOnlineRematch();
      return;
    }
    this.soundFx.playClick();
    this.resetRoundState(this.startingPlayer());
  }

  clearRoundHistory(): void {
    this.soundFx.playClick();
    this.scores.set({ X: 0, O: 0, draws: 0 });
    this.recentRounds.set([]);
    this.roundCounter = 0;
    this.playerStats.storage.removeItem('dooz_recent_rounds_v1');
  }

  // ---------- SMART HINT ----------

  requestSmartHint(): void {
    this.requestAssist('hint');
  }

  undoLastMove(): void {
    this.requestAssist('undo');
  }

  private requestAssist(action: AssistAction): void {
    if (this.pendingAssist() || !(action === 'hint' ? this.canRequestHint() : this.canUndo())) return;
    if (this.gameMode() === 'AI'
      && this.playerStats.storage.getItem(ASSIST_WARNING_KEYS[action]) !== 'true') {
      const dialog = this.assistDialog()?.nativeElement;
      if (!dialog) return;
      this.skipAssistWarning.reset();
      this.pendingAssist.set(action);
      dialog.showModal();
      return;
    }
    this.applyAssist(action);
  }

  closeAssistWarning(): void {
    this.pendingAssist.set(null);
    const dialog = this.assistDialog()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  confirmAssist(): void {
    const action = this.pendingAssist();
    this.closeAssistWarning();
    if (!action || !(action === 'hint' ? this.canRequestHint() : this.canUndo())) return;
    if (this.skipAssistWarning.value) this.playerStats.storage.setItem(ASSIST_WARNING_KEYS[action], 'true');
    this.applyAssist(action);
  }

  private applyAssist(action: AssistAction): void {
    if (action === 'hint') this.showSmartHint();
    else this.applyUndo();
  }

  private showSmartHint(): void {
    if (!this.canRequestHint()) return;
    this.assistedRound = true;
    this.assistsCount += 1;
    this.soundFx.playHint();

    if (this.isMorrisVariant()) {
      const state = this.morrisState();
      const decision = chooseMorrisAiDecision(state, state.currentTurn, 'HARD');
      this.morrisHintDecision.set(decision);
      if (decision && decision.type === 'MOVE') {
        this.morrisState.set({ ...state, selectedNode: decision.from });
      }
      return;
    }

    const bestMove = chooseAiMove(
      this.board(),
      this.xQueue(),
      this.oQueue(),
      this.currentTurn(),
      'HARD',
      this.boardRule(),
    );
    this.threeHintIndex.set(bestMove?.index ?? null);
    this.threeSelectedIndex.set(bestMove?.from ?? null);
  }

  // ---------- STEP-BY-STEP REPLAY ----------

  startReplay(): void {
    if (!this.canReplay()) return;
    this.soundFx.playClick();
    this.replayActive.set(true);
    this.replayStep.set(0);
    this.stopReplayAutoPlay();
  }

  exitReplay(): void {
    this.stopReplayAutoPlay();
    this.replayActive.set(false);
    this.replayStep.set(0);
  }

  replayStepTo(step: number): void {
    const max = this.replayTotalSteps();
    const clamped = Math.max(0, Math.min(max, step));
    this.replayStep.set(clamped);
    if (clamped >= max) {
      this.stopReplayAutoPlay();
    }
  }

  toggleReplayAutoPlay(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.replayAutoPlaying()) {
      this.stopReplayAutoPlay();
      return;
    }
    if (this.replayStep() >= this.replayTotalSteps()) {
      this.replayStep.set(0);
    }
    this.replayAutoPlaying.set(true);
    this.replayIntervalId = setInterval(() => {
      const next = this.replayStep() + 1;
      if (next > this.replayTotalSteps()) {
        this.stopReplayAutoPlay();
        return;
      }
      this.replayStep.set(next);
      this.soundFx.playClick();
    }, 800);
  }

  // ---------- BOARD CLICK HANDLERS ----------

  onCellSelected(index: number): void {
    if (this.isMorrisVariant() || this.isBoardLocked()) return;
    const board = this.displayThreeBoard();
    const player = this.threeRelocationPlayer();
    const source = this.threeSelectedIndex();
    if (player && board[index] === player) {
      this.clearHints();
      this.threeSelectedIndex.set(source === index ? null : index);
      this.soundFx.playClick();
      return;
    }
    if (board[index] !== null || (player && (source === null || board[source] !== player))) return;
    const from = player ? source ?? undefined : undefined;

    this.playTimer.markFirstMove();
    this.clearHints();
    if (this.isOnlineMode()) {
      this.onlineClient.sendThreeMove(index, from);
      return;
    }
    this.commitThreeMove(index, from);
  }

  onMorrisNodeSelected(nodeId: number): void {
    if (!this.isMorrisVariant() || this.isBoardLocked()) return;

    const current = this.morrisState();
    if (current.winner || current.isDraw) return;

    if (current.action === 'PLACE') {
      if (current.board[nodeId] !== null) return;
      this.playTimer.markFirstMove();
      this.clearHints();
      if (this.isOnlineMode()) {
        this.onlineClient.sendMorrisPlace(nodeId);
        return;
      }
      this.saveMorrisSnapshot(current);
      const next = applyMorrisPlace(current, nodeId);
      if (next) {
        this.applyMorrisTransition(current, next);
      }
      return;
    }

    if (current.action === 'REMOVE') {
      this.playTimer.markFirstMove();
      this.clearHints();
      if (this.isOnlineMode()) {
        this.onlineClient.sendMorrisRemove(nodeId);
        return;
      }
      this.saveMorrisSnapshot(current);
      const next = applyMorrisRemove(current, nodeId);
      if (next) {
        this.applyMorrisTransition(current, next, true);
      }
      return;
    }

    // MOVE / FLYING phase
    const owner = current.board[nodeId];
    if (owner === current.currentTurn) {
      if (getValidDestinationsForNode(current, nodeId).length === 0) return;
      this.soundFx.playClick();
      const nextSelected = current.selectedNode === nodeId ? null : nodeId;
      this.morrisState.set({ ...current, selectedNode: nextSelected });
      return;
    }

    if (owner === null && current.selectedNode !== null) {
      this.playTimer.markFirstMove();
      this.clearHints();
      if (this.isOnlineMode()) {
        this.onlineClient.sendMorrisMove(current.selectedNode, nodeId);
        return;
      }
      this.saveMorrisSnapshot(current);
      const next = applyMorrisMove(current, current.selectedNode, nodeId);
      if (next) {
        this.applyMorrisTransition(current, next);
      }
    }
  }

  private applyUndo(): void {
    if (!this.canUndo()) return;
    this.assistedRound = true;
    this.assistsCount += 1;

    this.clearAiTimer();
    this.clearHints();

    if (this.isMorrisVariant()) {
      const snaps = this.morrisHistory();
      if (snaps.length === 0) return;

      let targetIndex = snaps.length - 1;
      if (this.gameMode() === 'AI') {
        for (let i = snaps.length - 1; i >= 0; i--) {
          if (snaps[i].currentTurn === this.humanSymbol()) {
            targetIndex = i;
            break;
          }
        }
      }

      const snap = snaps[targetIndex];
      const currentVariant: MorrisVariant =
        this.gameVariant() === 'TWELVE' ? 'TWELVE' : 'NINE';
      const restored: MorrisState = {
        variant: currentVariant,
        allowFlying: this.allowFlying(),
        ...(this.loseAtThree() ? { loseAtThree: true } : {}),
        board: [...snap.board],
        inHand: { ...snap.inHand },
        captured: { ...snap.captured },
        currentTurn: snap.currentTurn,
        action: snap.action,
        selectedNode: null,
        lastMill: snap.lastMill,
        lastMovedNode: snap.lastMovedNode,
        moveCount: snap.moveCount,
        winner: null,
        isDraw: false,
        winReason: null,
      };
      this.morrisState.set(restored);
      this.morrisHistory.set(snaps.slice(0, targetIndex));
      this.morrisReplayFrames.update((frames) => frames.slice(0, targetIndex + 1));
      this.resetTurnTimer();
      this.soundFx.playUndo();
      return;
    }

    const snapshots = this.history();
    if (snapshots.length === 0) return;

    let targetIndex = snapshots.length - 1;
    if (this.gameMode() === 'AI') {
      for (let i = snapshots.length - 1; i >= 0; i--) {
        if (snapshots[i].currentTurn === this.humanSymbol()) {
          targetIndex = i;
          break;
        }
      }
    }

    const snap = snapshots[targetIndex];
    this.board.set([...snap.board]);
    this.xQueue.set([...snap.xQueue]);
    this.oQueue.set([...snap.oQueue]);
    this.currentTurn.set(snap.currentTurn);
    this.moveCount.set(snap.moveCount);
    this.lastMoveIndex.set(snap.lastMoveIndex);
    this.history.set(snapshots.slice(0, targetIndex));
    this.threeReplayFrames.update((frames) => frames.slice(0, targetIndex + 1));
    this.winResult.set(null);
    this.isDraw.set(false);
    this.resetTurnTimer();
    this.soundFx.playUndo();
  }

  onWindowKeyDown(event: KeyboardEvent): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.pendingAssist() || this.matchVariantPickerOpen() || this.matchAppearanceOpen()) return;
    if (document.querySelector('.choice-panel[open], .online-info-dialog[open], .coin-history-dialog[open]')) return;

    if (event.key === 'Escape') {
      if (this.gameState() !== 'TITLE_MENU' || this.canGoBack() || this.showHelp()
        || this.botSheetOpen() || this.chatOpen() || this.playTimerModalOpen() || this.resetConfirmOpen() || this.matchExitConfirmOpen()) {
        event.preventDefault();
        this.onNativeBack();
      }
      return;
    }

    // Let form controls handle their own keys.
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
      return;
    }

    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'q') {
      event.preventDefault();
      this.qaCodeError.set(null);
      this.storeService.openQaPanel();
      return;
    }

    if (this.showHelp() || this.replayActive() || this.matchExitConfirmOpen() || this.resetConfirmOpen()) return;

    const lowerKey = event.key.toLowerCase();
    if (lowerKey === 'f' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      this.toggleFullscreen();
      return;
    }

    if (this.gameState() === 'PLAYING' || this.gameState() === 'ROUND_SUMMARY') {
      const lower = lowerKey;
      if (lower === 'r' && !this.isOnlineMode()) {
        event.preventDefault();
        if (this.gameState() === 'ROUND_SUMMARY') {
          this.nextRound();
        } else {
          this.requestRoundRestart();
        }
        return;
      }

      if (lower === 'z' && this.canUndo()) {
        event.preventDefault();
        this.undoLastMove();
        return;
      }

      if (lower === 'h' && this.canRequestHint()) {
        event.preventDefault();
        this.requestSmartHint();
        return;
      }

      if (!this.isMorrisVariant() && this.gameState() === 'PLAYING' && !this.isBoardLocked()) {
        const digit = this.parseKeyDigit(event.key);
        if (digit !== null && digit >= 1 && digit <= 9) {
          event.preventDefault();
          this.onCellSelected(digit - 1);
        }
      }
    }
  }

  getRoundResultText(record: RoundRecord): string {
    if (record.winner === 'DRAW') return this.i18n.text("مساوی");
    return this.i18n.text("برد {0}", [record.winner]);
  }

  getRoundMetaText(record: RoundRecord): string {
    let variantLabel: string;
    if (record.variant === 'NINE') {
      variantLabel = this.i18n.text("۹ تایی");
    } else if (record.variant === 'TWELVE') {
      variantLabel = this.i18n.text("۱۲ تایی");
    } else {
      variantLabel = record.rule === 'CLASSIC' ? this.i18n.text("۳ تایی کلاسیک") : this.i18n.text("۳ تایی بی‌نهایت");
    }
    return this.i18n.text("{0} · {1} حرکت", [variantLabel, this.i18n.digits(record.moves)]);
  }

  // ---------- INTERNAL SYNC & ENGINE HELPERS ----------

  private syncFromOnlineRoom(room: RoomSnapshotDto, role: Player): void {
    if (!this.requireVariantAccess(room.variant)) {
      this.onlineClient.leaveRoom();
      this.gameState.set('TITLE_MENU');
      return;
    }
    const local = this.onlineClient.localMode();
    const roundNumber=room.scores.X+room.scores.O+room.scores.draws+(room.status==='FINISHED'?0:1);
    const roundId = room.roundId ?? `${room.code}:${roundNumber}`;
    const matchId = local ? `lan:${roundId}` : `online:${roundId}:${role}`;
    if (this.journeyOnlineRound !== matchId) {
      this.journeyOnlineRound = matchId;
      this.freshBadges.set([]);
      this.roundCoins.set(0);
    }
    if (room.status === 'PLAYING') this.playerStats.beginOnlineMatch(matchId);
    this.gameMode.set(local ? 'LAN' : 'ONLINE');
    this.gameVariant.set(room.variant);
    this.boardRule.set(room.boardRule);
    this.allowFlying.set(room.allowFlying);
    this.loseAtThree.set(room.morrisState?.loseAtThree === true);
    this.turnTimeLimit.set(room.turnTimeLimit);
    this.clearHints();
    this.exitReplay();

    if (room.variant !== 'THREE' && room.morrisState) {
      const prevMorris = this.morrisState();
      this.morrisState.set({ ...room.morrisState, selectedNode: null });
      if (room.status === 'PLAYING' && room.morrisState.moveCount > prevMorris.moveCount) {
        if (room.morrisState.action === 'REMOVE') {
          this.soundFx.playMill();
        } else if (room.morrisState.currentTurn === 'O') {
          this.soundFx.playMoveX();
        } else {
          this.soundFx.playMoveO();
        }
      } else if (room.status === 'PLAYING' && prevMorris.action === 'REMOVE' && room.morrisState.action !== 'REMOVE') {
        this.soundFx.playCapture();
      }
    } else if (room.variant === 'THREE') {
      if (room.status === 'PLAYING' && room.threeMoveCount > this.moveCount()) {
        if (room.threeTurn === 'O') this.soundFx.playMoveX();
        else this.soundFx.playMoveO();
      }
      this.board.set([...room.threeBoard]);
      this.xQueue.set([...room.threeXQueue]);
      this.oQueue.set([...room.threeOQueue]);
      this.currentTurn.set(room.threeTurn);
      this.moveCount.set(room.threeMoveCount);
      this.lastMoveIndex.set(room.threeLastMove);
      this.winResult.set(room.threeWin);
      this.isDraw.set(room.threeDraw);
    }

    if (room.status === 'FINISHED') {
      this.gameState.set('ROUND_SUMMARY');
      this.stopTurnTimer();
      if (this.lastOnlineStatus !== 'FINISHED') {
        if (room.winner) this.soundFx.playWin();
        else if (room.isDraw) this.soundFx.playDraw();
      }
      if (room.winner || room.isDraw) {
        if (local) {
          if (this.lastOnlineStatus !== 'FINISHED') {
            this.playTimer.recordRoundStats(room.winner ? 'WIN' : 'DRAW', 0, false);
          }
          this.playerStats.recordRoundCompletion(matchId, 'LAN');
        } else {
          const outcome = room.isDraw ? 'DRAW' : room.winner === role ? 'WIN' : 'LOSS';
          if (this.playerStats.recordMatchOutcome(outcome, matchId, 'ONLINE')) {
            this.playTimer.recordRoundStats(outcome, 0, false);
            this.freshBadges.set(this.journey.recordMatch(matchId, outcome, null, room.variant, false));
          }
        }
      }
    } else {
      this.gameState.set('PLAYING');
      const turnKey = `${roundId}:${room.status}:${
        room.variant === 'THREE'
          ? `${room.threeTurn}:${room.threeMoveCount}`
          : `${room.morrisState?.currentTurn}:${room.morrisState?.action}:${room.morrisState?.moveCount}`
      }`;
      if (!this.lanReady()) {
        this.lastOnlineTurnKey = '';
        this.stopTurnTimer();
      } else if (room.status === 'PLAYING' && turnKey !== this.lastOnlineTurnKey) {
        this.playTimer.resumeFrom('menu');
        this.playTimer.armForMatch();
        if (this.activeMoveCount() > 0) this.playTimer.markFirstMove();
        this.lastOnlineTurnKey = turnKey;
        this.resetTurnTimer();
      } else if (room.status === 'WAITING') {
        this.stopTurnTimer();
      }
    }

    this.lastOnlineStatus = room.status;
  }

  private parseKeyDigit(key: string): number | null {
    if (key >= '1' && key <= '9') return Number(key);
    const persianMap: Record<string, number> = {
      '۱': 1,
      '۲': 2,
      '۳': 3,
      '۴': 4,
      '۵': 5,
      '۶': 6,
      '۷': 7,
      '۸': 8,
      '۹': 9,
    };
    const arabicDigit = '٠١٢٣٤٥٦٧٨٩'.indexOf(key);
    return persianMap[key] ?? (key.length === 1 && arabicDigit > 0 ? arabicDigit : null);
  }

  private clearHints(): void {
    this.threeHintIndex.set(null);
    this.threeSelectedIndex.set(null);
    this.morrisHintDecision.set(null);
  }

  private resetRoundState(starter: Player): void {
    this.closeAssistWarning();
    this.journeyOnlineRound = '';
    this.assistedRound = false;
    this.assistsCount = 0;
    this.lastBotReward.set(null);
    this.adDoubledUsed.set(false);
    this.roundAdFeedback.set(null);
    this.freshBadges.set([]); this.threeLesson.set(null); this.morrisLesson.set(null);
    this.offlineMatchId=`offline:${Date.now()}:${Math.random().toString(36).slice(2)}:${this.roundCounter}`;
    this.clearAiTimer();
    this.stopTurnTimer();
    this.exitReplay();
    this.clearHints();
    this.winResult.set(null);
    this.isDraw.set(false);
    this.timeoutWinner.set(null);
    this.isAiThinking.set(false);
    this.roundCoins.set(0);
    this.gameState.set('PLAYING');

    if (this.isMorrisVariant()) {
      const mv: MorrisVariant = this.gameVariant() === 'TWELVE' ? 'TWELVE' : 'NINE';
      const initial = createInitialMorrisState(mv, starter, this.allowFlying(), this.loseAtThree());
      this.morrisState.set(initial);
      this.morrisHistory.set([]);
      this.morrisReplayFrames.set([initial]);
      this.resetTurnTimer();
      if (this.gameMode() === 'AI' && starter === this.aiSymbol()) {
        this.scheduleMorrisAiTurn();
      }
      return;
    }

    const empty = createEmptyBoard();
    this.board.set(empty);
    this.xQueue.set([]);
    this.oQueue.set([]);
    this.currentTurn.set(starter);
    this.moveCount.set(0);
    this.lastMoveIndex.set(null);
    this.history.set([]);
    this.threeReplayFrames.set([
      {
        board: [...empty],
        xQueue: [],
        oQueue: [],
        currentTurn: starter,
        moveCount: 0,
        lastMoveIndex: null,
      },
    ]);
    this.resetTurnTimer();

    if (this.gameMode() === 'AI' && starter === this.aiSymbol()) {
      this.scheduleThreeAiTurn();
    }
  }

  private saveMorrisSnapshot(state: MorrisState): void {
    const snap: MorrisSnapshot = {
      board: [...state.board],
      inHand: { ...state.inHand },
      captured: { ...state.captured },
      currentTurn: state.currentTurn,
      action: state.action,
      lastMill: state.lastMill,
      lastMovedNode: state.lastMovedNode,
      moveCount: state.moveCount,
    };
    this.morrisHistory.update((list) => [...list, snap]);
  }

  private applyMorrisTransition(
    prev: MorrisState,
    next: MorrisState,
    wasRemoval = false,
  ): void {
    this.playTimer.markFirstMove();
    this.morrisState.set(next);
    this.morrisReplayFrames.update((frames) => [...frames, next]);

    if (next.winner || next.isDraw) {
      this.finishOfflineRound(null, next.winner, next.isDraw, next.moveCount);
      return;
    }

    if (wasRemoval) {
      this.soundFx.playCapture();
    } else if (next.action === 'REMOVE') {
      this.soundFx.playMill();
    } else if (prev.currentTurn === 'X') {
      this.soundFx.playMoveX();
    } else {
      this.soundFx.playMoveO();
    }

    this.resetTurnTimer();

    if (this.gameMode() === 'AI' && next.currentTurn === this.aiSymbol()) {
      this.scheduleMorrisAiTurn();
    }
  }

  private commitThreeMove(index: number, from?: number): void {
    const player = this.currentTurn();
    const currentBoard = this.board();
    if (currentBoard[index] !== null) return;

    const snapshot: MoveSnapshot = {
      board: [...currentBoard],
      xQueue: [...this.xQueue()],
      oQueue: [...this.oQueue()],
      currentTurn: player,
      moveCount: this.moveCount(),
      lastMoveIndex: this.lastMoveIndex(),
    };
    this.history.update((list) => [...list, snapshot]);

    const applied = applyMove(
      currentBoard,
      this.xQueue(),
      this.oQueue(),
      index,
      player,
      this.boardRule(),
      from,
    );

    this.board.set(applied.board);
    this.playTimer.markFirstMove();
    this.xQueue.set(applied.xQueue);
    this.oQueue.set(applied.oQueue);
    const nextMoveCount = this.moveCount() + 1;
    this.moveCount.set(nextMoveCount);
    this.lastMoveIndex.set(index);

    const nextPlayer = getOpponent(player);
    this.threeReplayFrames.update((frames) => [
      ...frames,
      {
        board: [...applied.board],
        xQueue: [...applied.xQueue],
        oQueue: [...applied.oQueue],
        currentTurn: nextPlayer,
        moveCount: nextMoveCount,
        lastMoveIndex: index,
      },
    ]);

    if (player === 'X') {
      this.soundFx.playMoveX();
    } else {
      this.soundFx.playMoveO();
    }

    const win = checkWinner(applied.board);
    if (win) {
      this.finishOfflineRound(win, win.winner, false, nextMoveCount);
      return;
    }

    if (this.boardRule() === 'CLASSIC' && isBoardFull(applied.board)) {
      this.finishOfflineRound(null, null, true, nextMoveCount);
      return;
    }

    this.currentTurn.set(nextPlayer);
    this.resetTurnTimer();

    if (this.gameMode() === 'AI' && nextPlayer === this.aiSymbol()) {
      this.scheduleThreeAiTurn();
    }
  }

  private finishOfflineRound(
    win: WinResult | null,
    winnerPlayer: Player | null,
    draw: boolean,
    moves: number,
  ): void {
    if (this.gameState() !== 'PLAYING') return;
    this.clearAiTimer();
    this.stopTurnTimer();
    this.clearHints();
    this.winResult.set(win);
    this.isDraw.set(draw);
    this.gameState.set('ROUND_SUMMARY');

    this.playTimer.clearSavedMatch();

    if (winnerPlayer) {
      this.soundFx.playWin();
      this.scores.update((s) => ({
        ...s,
        [winnerPlayer]: s[winnerPlayer] + 1,
      }));
    } else if (draw) {
      this.soundFx.playDraw();
      this.scores.update((s) => ({
        ...s,
        draws: s.draws + 1,
      }));
    }

    if (this.gameMode() === 'AI') {
      const outcome: 'WIN' | 'LOSS' | 'DRAW' = draw
        ? 'DRAW'
        : winnerPlayer === this.humanSymbol()
          ? 'WIN'
          : 'LOSS';
      if (this.playerStats.recordMatchOutcome(outcome, this.offlineMatchId)) {
        const hero = this.humanSymbol(), frames = this.threeReplayFrames();
        const saved = this.gameVariant() === 'THREE' && this.boardRule() === 'CLASSIC' && frames.some((f, i) => f.currentTurn === hero && i < frames.length - 1 && immediateWins(f.board, getOpponent(hero)).length > 0 && immediateWins(frames[i + 1].board, getOpponent(hero)).length === 0);
        this.freshBadges.set(this.journey.recordMatch(this.offlineMatchId, outcome, this.journey.bot().id, this.gameVariant(), this.assistedRound, saved, this.assistsCount));
        const reward = this.journey.lastReward();
        this.lastBotReward.set(reward);
        const earned = reward?.earnedCoins ?? 0;
        this.roundCoins.set(earned);
        if (earned > 0) {
          this.soundFx.playCoinReward();
          this.pauseTimerForCoinReward();
        }
        const threeStars = (reward?.stars ?? (outcome === 'WIN' && this.assistsCount === 0 ? 3 : 0)) === 3;
        this.playTimer.recordRoundStats(outcome, earned, threeStars);
      }
      if (outcome === 'LOSS') {
        if (this.isMorrisVariant()) this.morrisLesson.set(reviewMorris(this.morrisReplayFrames(), this.humanSymbol()));
        else this.threeLesson.set(reviewThree(this.threeReplayFrames(), this.humanSymbol(), this.boardRule()));
      }
    } else if (this.gameMode() === 'LOCAL_2P') {
      this.playerStats.recordRoundCompletion(this.offlineMatchId, 'LOCAL_2P');
      this.roundCoins.set(0);
      this.playTimer.recordRoundStats(winnerPlayer ? 'WIN' : 'DRAW', 0, false);
    }

    this.roundCounter += 1;
    const record: RoundRecord = {
      id: this.roundCounter,
      variant: this.gameVariant(),
      winner: winnerPlayer ?? 'DRAW',
      mode: this.gameMode(),
      difficulty: this.difficulty(),
      rule: this.boardRule(),
      moves,
    };
    this.recentRounds.update((list) => {
      const next = [record, ...list].slice(0, 50);
      if (!this.storeService.qaUnlocked()) {
        this.playerStats.storage.setItem('dooz_recent_rounds_v1', JSON.stringify(next));
      }
      return next;
    });
    if (!this.storeService.qaUnlocked()) {
      this.playerStats.storage.appendLog?.('match', `${record.variant}:${record.mode}:${record.winner}`, {
        moves: record.moves,
        difficulty: record.difficulty,
        rule: record.rule,
        earnedCoins: this.roundCoins(),
      });
    }
  }

  private resetTurnTimer(): void {
    this.stopTurnTimer();
    if (!isPlatformBrowser(this.platformId)) return;

    const limit = this.turnTimeLimit();
    if (limit <= 0 || this.gameState() !== 'PLAYING') {
      this.remainingSeconds.set(0);
      return;
    }

    this.remainingSeconds.set(limit);
    this.turnIntervalId = setInterval(() => {
      if (this.gameState() !== 'PLAYING' || this.isWaitingForOnlineOpponent() || (this.isOnlineMode() && !this.lanReady())) {
        this.stopTurnTimer();
        return;
      }
      if (this.pendingAssist() || this.matchExitConfirmOpen()) return;
      if (!this.isOnlineMode() && (this.matchVariantPickerOpen() || this.matchAppearanceOpen())) return;
      const next = this.remainingSeconds() - 1;
      this.remainingSeconds.set(Math.max(0, next));

      if (next > 0 && next <= 5) {
        this.soundFx.playTick();
      }

      if (next <= 0) {
        this.stopTurnTimer();
        if (this.isOnlineMode()) {
          if (this.activeTurn() === this.onlineRole()) {
            this.onlineClient.reportTimeout();
          }
        } else {
          const winner = getOpponent(this.activeTurn());
          this.timeoutWinner.set(winner);
          this.finishOfflineRound(null, winner, false, this.activeMoveCount());
        }
      }
    }, 1000);
  }

  private stopTurnTimer(): void {
    if (this.turnIntervalId !== null) {
      clearInterval(this.turnIntervalId);
      this.turnIntervalId = null;
    }
  }

  private stopReplayAutoPlay(): void {
    if (this.replayIntervalId !== null) {
      clearInterval(this.replayIntervalId);
      this.replayIntervalId = null;
    }
    this.replayAutoPlaying.set(false);
  }

  private scheduleThreeAiTurn(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.clearAiTimer();
    this.isAiThinking.set(true);

    const delayMs = 460 + Math.floor(Math.random() * 220);
    this.aiTimerId = setTimeout(() => {
      this.aiTimerId = null;
      this.isAiThinking.set(false);
      if (this.gameState() !== 'PLAYING' || this.isMorrisVariant() || this.isOnlineMode()) return;

      const aiMove = personalityMove(
        this.journey.bot().id,
        this.board(),
        this.xQueue(),
        this.oQueue(),
        this.aiSymbol(),
        this.boardRule(),
      );
      if (aiMove !== null) {
        this.commitThreeMove(aiMove.index, aiMove.from);
      }
    }, delayMs);
  }

  private scheduleMorrisAiTurn(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.clearAiTimer();
    this.isAiThinking.set(true);

    const current = this.morrisState();
    preparePersonalityMorris(this.journey.bot().id, current);
    const delayMs = current.action === 'REMOVE' ? 540 : 480 + Math.floor(Math.random() * 220);

    this.aiTimerId = setTimeout(() => {
      this.aiTimerId = null;
      this.isAiThinking.set(false);
      if (this.gameState() !== 'PLAYING' || !this.isMorrisVariant() || this.isOnlineMode()) return;

      const latest = this.morrisState();
      if (latest.winner || latest.isDraw || latest.currentTurn !== this.aiSymbol()) return;

      const decision = personalityMorris(this.journey.bot().id, latest, this.aiSymbol());
      if (!decision) return;

      this.saveMorrisSnapshot(latest);

      let next: MorrisState | null = null;
      let wasRemoval = false;
      if (decision.type === 'PLACE') {
        next = applyMorrisPlace(latest, decision.to);
      } else if (decision.type === 'MOVE') {
        next = applyMorrisMove(latest, decision.from, decision.to);
      } else {
        wasRemoval = true;
        next = applyMorrisRemove(latest, decision.target);
      }

      if (next) {
        this.applyMorrisTransition(latest, next, wasRemoval);
      }
    }, delayMs);
  }

  private clearAiTimer(): void {
    if (this.aiTimerId !== null) {
      clearTimeout(this.aiTimerId);
      this.aiTimerId = null;
    }
    this.isAiThinking.set(false);
  }

  private async copyToClipboard(text: string, feedback: string): Promise<void> {
    try {
      await writeInviteClipboard(text);
      this.copiedToast.set(feedback);
      if (this.copyToastTimerId !== null) {
        clearTimeout(this.copyToastTimerId);
      }
      this.copyToastTimerId = setTimeout(() => {
        this.copiedToast.set(null);
        this.copyToastTimerId = null;
      }, 2200);
    } catch {
      this.copiedToast.set('کپی انجام نشد');
    }
  }
}
