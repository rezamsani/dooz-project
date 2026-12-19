import { TestBed } from '@angular/core/testing';
import { RuntimeConfig } from '../runtime-config';
import { DeviceStorage } from './device-storage';
import { OnlineClient } from './online-client';

class TestSocket {
  static readonly OPEN = 1;
  static readonly CONNECTING = 0;
  static instances: TestSocket[] = [];
  readyState = 0;
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  send = vi.fn();

  constructor(readonly url: string) { TestSocket.instances.push(this); }
  close(): void { this.readyState = 3; }
  open(): void { this.readyState = 1; this.onopen?.(); }
}

describe('OnlineClient mobile connections', () => {
  const config = { socketUrl: 'wss://play.example.com/api/ws' as string | null };

  beforeEach(() => {
    config.socketUrl = 'wss://play.example.com/api/ws';
    TestSocket.instances = [];
    vi.stubGlobal('WebSocket', TestSocket);
    TestBed.configureTestingModule({ providers: [{ provide: RuntimeConfig, useValue: config }] });
  });

  afterEach(() => {
    TestBed.inject(OnlineClient).disconnect();
    vi.unstubAllGlobals();
  });

  it('reports unavailable multiplayer without opening a localhost socket', () => {
    config.socketUrl = null;
    const client = TestBed.inject(OnlineClient);
    client.joinRoom('ABCDE', 'Player');
    expect(TestSocket.instances).toHaveLength(0);
    expect(client.connectionStatus()).toBe('ERROR');
    expect(client.errorMessage()).toBeTruthy();
  });

  it('sends queued commands once and does not replay failed connection commands', () => {
    const client = TestBed.inject(OnlineClient);
    client.joinRoom('ABCDE', 'Player');
    const first = TestSocket.instances[0];
    first.onerror?.();
    first.onclose?.();
    client.joinRoom('FGHJK', 'Player');
    const second = TestSocket.instances[1];
    second.open();
    expect(second.url).toBe('wss://play.example.com/api/ws');
    expect(second.send).toHaveBeenCalledTimes(2);
    expect(JSON.parse(second.send.mock.calls[0][0]).type).toBe('session:hello');
    expect(second.send).toHaveBeenNthCalledWith(2, JSON.stringify({ type: 'room:join', code: 'FGHJK', playerName: 'Player', allowTwelve: true }));
    first.onerror?.();
    expect(client.connectionStatus()).toBe('CONNECTED');
  });

  it('keeps a return link for an online game and ignores room updates while away', () => {
    const client = TestBed.inject(OnlineClient);
    client.joinRoom('ABCDE', 'Host');
    const socket = TestSocket.instances[0];
    socket.open();
    const state = JSON.stringify({
      type: 'room:state', yourRole: 'X',
      room: { code: 'ABCDE', players: { X: { connected: true }, O: { connected: true } } },
    });
    socket.onmessage?.({ data: state });
    expect(TestBed.inject(DeviceStorage).getItem('dooz_online_room_v1')).toBe('ABCDE');
    expect(client.pauseRoom()).toBe(true);
    expect(client.pausedRoom()?.code).toBe('ABCDE');
    expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ type: 'room:leave' }));
    socket.onmessage?.({ data: state });
    expect(client.room()).toBeNull();

    client.resumePausedRoom('Host', { cartoon: 'sky', gravatarHash: null });
    socket.onmessage?.({ data: state });
    expect(client.room()?.code).toBe('ABCDE');
    expect(client.yourRole()).toBe('X');
    expect(client.pausedRoom()).toBeNull();
    client.leaveRoom();
  });

  it('persists account session and remembers last username across logout', () => {
    const storage = TestBed.inject(DeviceStorage);
    const client = TestBed.inject(OnlineClient);
    client.joinRoom('ABCDE', 'Reza');
    const socket = TestSocket.instances[0];
    socket.open();
    const token = 'a'.repeat(64);
    socket.onmessage?.({
      data: JSON.stringify({
        type: 'auth:result',
        ok: true,
        token,
        user: {
          id: 7,
          username: 'RezaDooz',
          avatar: { cartoon: 'mint', gravatarHash: null },
          wins: 2,
          draws: 1,
          losses: 0,
          points: 7,
          rankTitle: 'تازه‌کار',
        },
      }),
    });
    expect(storage.getItem('dooz_online_session_v1')).toBe(token);
    expect(storage.getItem('dooz_online_last_username_v1')).toBe('RezaDooz');
    expect(client.account()?.username).toBe('RezaDooz');
    expect(client.lastUsername()).toBe('RezaDooz');

    client.logout();
    expect(client.account()).toBeNull();
    expect(storage.getItem('dooz_online_session_v1')).toBeNull();
    expect(client.lastUsername()).toBe('RezaDooz');
    expect(storage.getItem('dooz_online_last_username_v1')).toBe('RezaDooz');
  });
});
