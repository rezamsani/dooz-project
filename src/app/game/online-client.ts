import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { RuntimeConfig } from '../runtime-config';
import { OnlineHttp } from './online-http';
import { PlayerAvatar } from './avatar';
import { DeviceStorage } from './device-storage';
import { LanNetworkStatus, LanSession, LanSettingsTarget, checkLanStatus, lanAvailable, openLanSettings, parseLanInvite } from './lan-session';
import {
  GameVariant,
  Player,
  QuickEmoteId,
} from './dooz.types';
import {
  ClientWsMessage,
  LeaderboardPayload,
  normalizeChatText,
  OnlineAccount,
  RoomChatMessage,
  RoomSnapshotDto,
  ServerWsMessage,
} from './online.types';

type CreateOptions = Omit<Extract<ClientWsMessage, { type: 'room:create' }>, 'type'>;

interface PausedRoom {
  code: string;
  local: boolean;
  invitation: string;
  hosting: boolean;
}

const ONLINE_ROOM_KEY = 'dooz_online_room_v1';
const ONLINE_SESSION_KEY = 'dooz_online_session_v1';
const ONLINE_ACCOUNT_KEY = 'dooz_online_account_v1';
const ONLINE_LAST_USERNAME_KEY = 'dooz_online_last_username_v1';

@Injectable({ providedIn: 'root' })
export class OnlineClient {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly config = inject(RuntimeConfig);
  private readonly storage = inject(DeviceStorage);

  private ws: WebSocket | OnlineHttp | null = null;
  private pendingQueue: ClientWsMessage[] = [];
  private chatTimerId: ReturnType<typeof setTimeout> | null = null;
  private stateListener: ((room: RoomSnapshotDto, role: Player) => void) | null = null;
  private localAttempt = 0;
  private localStatusRequest = 0;
  private joinTimeout: ReturnType<typeof setTimeout> | null = null;
  private localEndpoint = signal('');
  private joinedLanInvite = '';
  readonly pausedRoom = signal<PausedRoom | null>(null);
  readonly resumingRoom = signal(false);
  readonly account = signal<OnlineAccount | null>(null);
  readonly lastUsername = signal<string>('');
  readonly isLoggedIn = computed(() => Boolean(this.account()));
  readonly requiresAccount = computed(() => Boolean(this.config.phpOnlineUrl));
  readonly authBusy = signal(false);
  readonly authError = signal<string | null>(null);
  readonly matchmakingStatus = signal<'IDLE' | 'SEARCHING'>('IDLE');
  readonly matchmakingScope = signal<'same' | 'near' | 'any'>('same');
  readonly matchmakingElapsedMs = signal(0);
  readonly leaderboard = signal<LeaderboardPayload | null>(null);
  readonly leaderboardLoading = signal(false);
  readonly leaderboardError = signal<string | null>(null);
  private pendingAuthCheck = false;
  private lastSyncedRankedRound = '';

  readonly connectionStatus = signal<'IDLE' | 'CONNECTING' | 'CONNECTED' | 'ERROR'>('IDLE');
  readonly room = signal<RoomSnapshotDto | null>(null);
  readonly yourRole = signal<Player | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly activeChat = signal<RoomChatMessage | null>(null);
  readonly chatMessages = signal<readonly RoomChatMessage[]>([]);
  readonly unreadChatCount = signal(0);
  private chatPanelOpen = false;
  readonly localMode = signal(false);
  readonly localSupported = lanAvailable();
  readonly localStatus = signal<LanNetworkStatus | null>(null);
  readonly localInvite = computed(() => {
    const code = this.room()?.code;
    return code && this.localEndpoint() ? `${this.localEndpoint()}/${code}` : '';
  });
  private readonly lan = new LanSession(
    message => {
      if (!this.localMode()) return;
      if (message.type === 'room:state') {
        this.clearJoinTimeout();
        this.connectionStatus.set('CONNECTED');
      } else if (message.type === 'room:error' && !this.room()) {
        this.failLocal(message.message);
        return;
      }
      this.handleServerMessage(message);
    },
    hosting => {
      if (!this.localMode()) return;
      if (hosting) {
        this.errorMessage.set('ارتباط با گوشی دوم قطع شد.');
      } else if (this.connectionStatus() !== 'ERROR') {
        this.failLocal('ارتباط با میزبان وای‌فای قطع شد.');
      }
    },
  );

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const savedUsername = this.storage.getItem(ONLINE_LAST_USERNAME_KEY);
      if (savedUsername) this.lastUsername.set(savedUsername);
      const token = this.storage.getItem(ONLINE_SESSION_KEY);
      const rawAccount = this.storage.getItem(ONLINE_ACCOUNT_KEY);
      if (token && /^[a-f0-9]{64}$/.test(token) && rawAccount) {
        try {
          const parsed = JSON.parse(rawAccount) as OnlineAccount;
          if (parsed && typeof parsed.username === 'string') {
            this.account.set(parsed);
            if (!savedUsername) this.lastUsername.set(parsed.username);
          }
        } catch {
          this.storage.removeItem(ONLINE_ACCOUNT_KEY);
        }
      }
      const code = this.storage.getItem(ONLINE_ROOM_KEY);
      if (code && /^[A-HJ-NP-Z2-9]{5}$/.test(code) && token) {
        this.pausedRoom.set({ code, local: false, invitation: '', hosting: false });
      }
    }
    this.destroyRef.onDestroy(() => {
      this.disconnect();
    });
  }

  onRoomState(listener: (room: RoomSnapshotDto, role: Player) => void): void {
    this.stateListener = listener;
  }

  async refreshLocalStatus(): Promise<void> {
    if (!this.localSupported) return;
    const req = ++this.localStatusRequest;
    const status = await checkLanStatus();
    if (req === this.localStatusRequest) this.localStatus.set(status);
  }

  async openLocalSettings(target: LanSettingsTarget): Promise<boolean> {
    if (!this.localSupported) return false;
    return openLanSettings(target);
  }

  private beginLocal(): number {
    const resuming = this.resumingRoom();
    this.disconnect();
    this.resumingRoom.set(resuming);
    this.localMode.set(true);
    this.errorMessage.set(null);
    this.connectionStatus.set('CONNECTING');
    return this.localAttempt;
  }

  async hostLocal(options: CreateOptions): Promise<void> {
    if (!this.localSupported || this.connectionStatus() === 'CONNECTING') return;
    if (this.pausedRoom()) return this.showPausedRoomError();
    const attempt = this.beginLocal();
    this.joinTimeout = setTimeout(() => {
      if (attempt === this.localAttempt) this.failLocal('میزبانی وای‌فای زمان‌بر شد. وای‌فای یا هات‌اسپات را بررسی کن.');
    }, 8500);
    try {
      await this.lan.host({ type: 'room:create', ...options }, endpoint => {
        this.localEndpoint.set(`${endpoint.address}:${endpoint.port}`);
      });
    } catch {
      if (attempt === this.localAttempt) this.failLocal('میزبانی وای‌فای ممکن نشد. اتصال شبکه یا هات‌اسپات را بررسی کن.');
    }
  }

  async joinLocal(invitation: string, playerName: string, avatar: PlayerAvatar, allowTwelve = true): Promise<void> {
    if (!this.localSupported || this.connectionStatus() === 'CONNECTING') return;
    if (this.pausedRoom() && !this.resumingRoom()) return this.showPausedRoomError();
    const invite = parseLanInvite(invitation);
    if (!invite) {
      this.errorMessage.set('کد درست نیست. همهٔ کدی را که دوستت فرستاده کپی کن.');
      return;
    }
    const attempt = this.beginLocal();
    this.joinedLanInvite = `${invite.address}:${invite.port}/${invite.code}`;
    this.joinTimeout = setTimeout(() => {
      if (attempt === this.localAttempt) this.failLocal('وصل نشد. ببین هر دو گوشی به یک وای‌فای وصل‌اند و دوباره بزن.');
    }, 8500);
    try {
      await this.lan.join(invite, { type: 'room:join', code: invite.code, playerName, avatar, allowTwelve });
    } catch {
      if (attempt === this.localAttempt) this.failLocal('وصل نشد. ببین هر دو گوشی به یک وای‌فای وصل‌اند و دوباره بزن.');
    }
  }

  private clearJoinTimeout(): void {
    if (this.joinTimeout !== null) clearTimeout(this.joinTimeout);
    this.joinTimeout = null;
  }

  private failLocal(message: string): void {
    this.localAttempt++;
    this.clearJoinTimeout();
    void this.lan.close();
    this.errorMessage.set(message);
    this.connectionStatus.set('ERROR');
    this.resumingRoom.set(false);
  }

  createRoom(params: CreateOptions): void {
    if (this.pausedRoom()) return this.showPausedRoomError();
    if (this.localMode()) this.disconnect();
    this.matchmakingStatus.set('IDLE');
    this.errorMessage.set(null);
    this.send({
      type: 'room:create',
      playerName: params.playerName,
      avatar: params.avatar,
      variant: params.variant,
      boardRule: params.boardRule,
      allowFlying: params.allowFlying,
      loseAtThree: params.loseAtThree,
      turnTimeLimit: params.turnTimeLimit,
      targetWins: params.targetWins,
    });
  }

  login(username: string, password: string, avatar?: PlayerAvatar): void {
    this.authError.set(null);
    this.authBusy.set(true);
    this.pendingAuthCheck = false;
    this.send({ type: 'auth:login', username, password, avatar });
  }

  register(username: string, password: string, avatar?: PlayerAvatar): void {
    this.authError.set(null);
    this.authBusy.set(true);
    this.pendingAuthCheck = false;
    this.send({ type: 'auth:register', username, password, avatar });
  }

  refreshAccount(): void {
    if (!this.config.phpOnlineUrl) return;
    const token = this.storage.getItem(ONLINE_SESSION_KEY);
    if (!token) {
      this.clearStoredAuth();
      return;
    }
    this.pendingAuthCheck = true;
    this.send({ type: 'auth:me', token });
  }

  logout(): void {
    const token = this.storage.getItem(ONLINE_SESSION_KEY) ?? undefined;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'auth:logout', token }));
    }
    this.clearStoredAuth();
    this.pausedRoom.set(null);
    this.storage.removeItem(ONLINE_ROOM_KEY);
    this.disconnect();
  }

  findRandomMatch(variant: GameVariant, allowTwelve = true): void {
    if (this.pausedRoom()) return this.showPausedRoomError();
    if (this.localMode()) this.disconnect();
    this.errorMessage.set(null);
    this.matchmakingStatus.set('SEARCHING');
    this.matchmakingScope.set('same');
    this.matchmakingElapsedMs.set(0);
    this.send({ type: 'match:enqueue', variant, allowTwelve });
  }

  cancelMatchmaking(): void {
    if (this.matchmakingStatus() !== 'SEARCHING') return;
    this.matchmakingStatus.set('IDLE');
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'match:cancel' }));
    }
  }

  loadLeaderboard(): void {
    this.leaderboardError.set(null);
    this.leaderboardLoading.set(true);
    this.send({ type: 'leaderboard:get' });
  }

  private saveStoredAuth(user: OnlineAccount, token?: string): void {
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      this.storage.setItem(ONLINE_SESSION_KEY, token);
    }
    this.storage.setItem(ONLINE_ACCOUNT_KEY, JSON.stringify(user));
    this.storage.setItem(ONLINE_LAST_USERNAME_KEY, user.username);
    this.lastUsername.set(user.username);
    this.account.set(user);
  }

  private clearStoredAuth(): void {
    this.storage.removeItem(ONLINE_SESSION_KEY);
    this.storage.removeItem(ONLINE_ACCOUNT_KEY);
    this.account.set(null);
  }

  joinRoom(code: string, playerName: string, avatar?: PlayerAvatar, allowTwelve = true): void {
    if (this.pausedRoom() && !this.resumingRoom()) return this.showPausedRoomError();
    if (this.localMode()) this.disconnect();
    this.errorMessage.set(null);
    this.send({
      type: 'room:join',
      code,
      playerName,
      avatar,
      allowTwelve,
    });
  }

  sendThreeMove(index: number, from?: number): void {
    this.send({ type: 'room:move_three', index, from });
  }

  updateRoomSettings(command: Extract<ClientWsMessage, { type: 'room:settings' }>): void {
    this.errorMessage.set(null);
    this.send(command);
  }

  sendMorrisPlace(nodeId: number): void {
    this.send({ type: 'room:morris_place', nodeId });
  }

  sendMorrisMove(from: number, to: number): void {
    this.send({ type: 'room:morris_move', from, to });
  }

  sendMorrisRemove(target: number): void {
    this.send({ type: 'room:morris_remove', target });
  }

  resign(): void {
    this.send({ type: 'room:resign' });
  }

  reportTimeout(): void {
    this.send({ type: 'room:timeout' });
  }

  offerDraw(): void {
    this.send({ type: 'room:draw_offer' });
  }

  respondDraw(accept: boolean): void {
    this.send({ type: 'room:draw_respond', accept });
  }

  requestRematch(): void {
    this.send({ type: 'room:rematch' });
  }

  sendEmote(emoteId: QuickEmoteId): void {
    this.send({ type: 'room:emote', emoteId });
  }

  sendChat(raw: string): boolean {
    const text = normalizeChatText(raw);
    if (!text || this.connectionStatus() !== 'CONNECTED' || !this.room()) return false;
    this.send({ type: 'room:chat', text });
    return true;
  }

  setChatPanelOpen(open: boolean): void {
    this.chatPanelOpen = open;
    if (open) {
      this.unreadChatCount.set(0);
      if (this.chatTimerId !== null) clearTimeout(this.chatTimerId);
      this.chatTimerId = null;
      this.activeChat.set(null);
    }
  }

  leaveRoom(): void {
    if (this.pausedRoom()) return;
    if (this.localMode()) {
      this.disconnect();
      return;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send({ type: 'room:leave' });
    }
    if (this.storage.getItem(ONLINE_ROOM_KEY)) this.storage.removeItem(ONLINE_ROOM_KEY);
    this.room.set(null);
    this.yourRole.set(null);
    this.errorMessage.set(null);
    this.clearChat();
  }

  pauseRoom(): boolean {
    const room = this.room();
    if (!room?.players.O) return false;
    const local = this.localMode();
    const hostInvite = this.localInvite();
    this.pausedRoom.set({ code: room.code, local, hosting: Boolean(hostInvite), invitation: hostInvite || this.joinedLanInvite });
    if (local || this.ws?.readyState === WebSocket.OPEN) this.send({ type: 'room:leave' });
    this.room.set(null);
    this.yourRole.set(null);
    this.errorMessage.set(null);
    this.clearChat();
    return true;
  }

  resumePausedRoom(playerName: string, avatar: PlayerAvatar, allowTwelve = true): void {
    const paused = this.pausedRoom();
    if (!paused || this.resumingRoom() || this.connectionStatus() === 'CONNECTING') return;
    this.errorMessage.set(null);
    this.resumingRoom.set(true);
    if (!paused.local || paused.hosting || this.connectionStatus() === 'CONNECTED') {
      this.clearJoinTimeout();
      this.joinTimeout = setTimeout(() => {
        this.resumingRoom.set(false);
        this.errorMessage.set('وصل نشد. دوباره تلاش کن.');
      }, 8500);
    }
    if (!paused.local) {
      this.joinRoom(paused.code, playerName, avatar, allowTwelve);
    } else if (paused.hosting || this.connectionStatus() === 'CONNECTED') {
      this.send({ type: 'room:join', code: paused.code, playerName, avatar, allowTwelve });
    } else {
      void this.joinLocal(paused.invitation, playerName, avatar, allowTwelve);
    }
    if (this.connectionStatus() === 'ERROR') {
      this.clearJoinTimeout();
      this.resumingRoom.set(false);
    }
  }

  forgetPausedRoom(): void {
    if (this.pausedRoom()?.local === false) this.storage.removeItem(ONLINE_ROOM_KEY);
    this.pausedRoom.set(null);
    this.resumingRoom.set(false);
    this.disconnect();
  }

  private showPausedRoomError(): void {
    this.errorMessage.set('اول به بازی قبلی برگرد یا آن را از صفحهٔ بازی حذف کن.');
  }

  disconnect(): void {
    this.localAttempt++;
    this.clearJoinTimeout();
    this.matchmakingStatus.set('IDLE');
    if (this.localMode()) void this.lan.close();
    this.localMode.set(false);
    this.localEndpoint.set('');
    this.joinedLanInvite = '';
    this.resumingRoom.set(false);
    this.clearChat();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // Ignore close errors
      }
      this.ws = null;
    }
    this.pendingQueue = [];
    this.connectionStatus.set('IDLE');
    this.room.set(null);
    this.yourRole.set(null);
    this.errorMessage.set(null);
  }

  private openWebSocket(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const phpUrl = this.config.phpOnlineUrl;
    const url = phpUrl ?? this.config.socketUrl;
    if (!url) {
      this.pendingQueue = [];
      this.connectionStatus.set('ERROR');
      this.resumingRoom.set(false);
      this.errorMessage.set('بازی آنلاین فعلاً در دسترس نیست. می‌توانید آفلاین بازی کنید.');
      return;
    }
    this.connectionStatus.set('CONNECTING');

    let socket: WebSocket | OnlineHttp;
    try {
      socket = phpUrl ? new OnlineHttp(phpUrl) : new WebSocket(url);
    } catch {
      this.pendingQueue = [];
      this.connectionStatus.set('ERROR');
      this.resumingRoom.set(false);
      this.errorMessage.set('وصل نشد. اینترنت گوشی‌ات را چک کن و دوباره بزن.');
      return;
    }
    this.ws = socket;

    socket.onopen = () => {
      if (this.ws !== socket) return;
      this.connectionStatus.set('CONNECTED');
      socket.send(JSON.stringify({type:'session:hello',token:this.storage.getItem('dooz_online_session_v1')??undefined}));
      const queued = [...this.pendingQueue];
      this.pendingQueue = [];
      for (const msg of queued) {
        socket.send(JSON.stringify(msg));
      }
    };

    socket.onmessage = (event: { data: unknown }) => {
      if (this.ws !== socket) return;
      try {
        const parsed = JSON.parse(String(event.data)) as ServerWsMessage;
        this.handleServerMessage(parsed);
      } catch {
        // Ignore malformed frames
      }
    };

    socket.onerror = () => {
      if (this.ws !== socket) return;
      this.pendingQueue = [];
      this.connectionStatus.set('ERROR');
      this.clearJoinTimeout();
      this.resumingRoom.set(false);
      this.matchmakingStatus.set('IDLE');
      if (this.authBusy()) {
        this.authBusy.set(false);
        this.authError.set('وصل نشد. اینترنت گوشی‌ات را چک کن و دوباره بزن.');
      }
      if (this.leaderboardLoading()) {
        this.leaderboardLoading.set(false);
        this.leaderboardError.set('وصل نشد. اینترنت گوشی‌ات را چک کن و دوباره بزن.');
      }
      this.pendingAuthCheck = false;
      this.errorMessage.set('وصل نشد. اینترنت گوشی‌ات را چک کن و دوباره بزن.');
    };

    socket.onclose = () => {
      if (this.ws === socket) {
        this.ws = null;
        this.pendingQueue = [];
        this.clearJoinTimeout();
        this.resumingRoom.set(false);
        if (this.connectionStatus() !== 'ERROR') {
          this.connectionStatus.set('IDLE');
        }
      }
    };
  }

  private send(msg: ClientWsMessage): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const roundId = this.room()?.roundId;
    if (roundId && /^room:(move_three|morris_place|morris_move|morris_remove|timeout|resign|rematch|draw_offer|draw_respond)$/.test(msg.type)) {
      msg = { ...msg, roundId };
    }
    if (this.localMode()) {
      this.lan.send(msg);
      return;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    } else {
      this.pendingQueue.push(msg);
      this.openWebSocket();
    }
  }

  private handleServerMessage(msg: ServerWsMessage): void {
    switch (msg.type) {
      case 'session:welcome':
        if (/^[a-f0-9]{64}$/.test(msg.token)) this.storage.setItem(ONLINE_SESSION_KEY, msg.token);
        if (msg.user) this.saveStoredAuth(msg.user);
        else if (msg.user === null && this.requiresAccount()) this.clearStoredAuth();
        return;
      case 'auth:result':
        this.authBusy.set(false);
        if (msg.ok && msg.user) {
          this.authError.set(null);
          this.saveStoredAuth(msg.user, msg.token);
        } else {
          if (this.pendingAuthCheck) this.clearStoredAuth();
          else this.authError.set(msg.error ?? 'خطا در ورود به حساب.');
        }
        this.pendingAuthCheck = false;
        return;
      case 'auth:required':
        this.authBusy.set(false);
        this.matchmakingStatus.set('IDLE');
        this.clearStoredAuth();
        return;
      case 'auth:logged_out':
        this.authBusy.set(false);
        this.matchmakingStatus.set('IDLE');
        this.clearStoredAuth();
        return;
      case 'match:searching':
        this.matchmakingStatus.set('SEARCHING');
        this.matchmakingScope.set(msg.scope);
        this.matchmakingElapsedMs.set(msg.elapsedMs);
        return;
      case 'match:found':
        this.matchmakingStatus.set('IDLE');
        return;
      case 'match:cancelled':
        this.matchmakingStatus.set('IDLE');
        return;
      case 'leaderboard:data':
        this.leaderboardLoading.set(false);
        this.leaderboardError.set(null);
        this.leaderboard.set({ byPoints: msg.byPoints, byWins: msg.byWins, me: msg.me });
        return;
      case 'room:state':
        this.matchmakingStatus.set('IDLE');
        if (this.pausedRoom() && !this.resumingRoom()) return;
        if (this.resumingRoom()) this.clearJoinTimeout();
        this.pausedRoom.set(null);
        this.resumingRoom.set(false);
        if (this.room()?.code !== msg.room.code) this.clearChat();
        this.errorMessage.set(null);
        this.room.set(msg.room);
        this.yourRole.set(msg.yourRole);
        if (!this.localMode() && msg.room.players.O && this.storage.getItem(ONLINE_ROOM_KEY) !== msg.room.code) {
          this.storage.setItem(ONLINE_ROOM_KEY, msg.room.code);
        }
        if (
          msg.room.isRanked &&
          msg.room.status === 'FINISHED' &&
          msg.room.rankedDelta &&
          msg.room.roundId &&
          msg.room.roundId !== this.lastSyncedRankedRound &&
          this.requiresAccount()
        ) {
          this.lastSyncedRankedRound = msg.room.roundId;
          this.refreshAccount();
        }
        if (this.stateListener) {
          this.stateListener(msg.room, msg.yourRole);
        }
        return;
      case 'room:emote':
      case 'room:chat':
        if (!this.room()) return;
        this.chatMessages.update(messages => [msg, ...messages.slice(0, 19)]);
        if (!this.chatPanelOpen) {
          if (msg.from !== this.yourRole()) {
            this.unreadChatCount.update(count => Math.min(99, count + 1));
          }
          this.activeChat.set(msg);
          if (this.chatTimerId !== null) clearTimeout(this.chatTimerId);
          this.chatTimerId = setTimeout(() => {
            this.activeChat.set(null);
            this.chatTimerId = null;
          }, msg.type === 'room:chat' ? 5500 : 3200);
        }
        return;
      case 'room:error':
        if (this.resumingRoom()) this.clearJoinTimeout();
        if (this.pausedRoom()?.local === false && msg.message === 'اتاقی با این کد پیدا نشد یا منقضی شده است.') {
          this.storage.removeItem(ONLINE_ROOM_KEY);
        }
        this.resumingRoom.set(false);
        this.errorMessage.set(msg.message);
        return;
      case 'room:left':
        this.clearChat();
        this.room.set(null);
        this.yourRole.set(null);
        return;
    }
  }

  private clearChat(): void {
    if (this.chatTimerId !== null) clearTimeout(this.chatTimerId);
    this.chatTimerId = null;
    this.activeChat.set(null);
    this.chatMessages.set([]);
    this.unreadChatCount.set(0);
  }
}
