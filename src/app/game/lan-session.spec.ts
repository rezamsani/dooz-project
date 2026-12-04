import type { PluginListenerHandle } from '@capacitor/core';
import { LanSession, LanPlugin, parseLanInvite } from './lan-session';
import type { ClientWsMessage, RoomSnapshotDto, ServerWsMessage } from './online.types';

type Event = { id: number; message: string };

class LocalTestTransport implements LanPlugin {
  remote: LocalTestTransport | null = null;
  id = 0;
  private listeners = new Map<string, (event: Event) => void>();

  get listenerCount(): number { return this.listeners.size; }

  async host() { return { address: '192.168.43.1', port: 45000 }; }
  async join() {
    this.id++;
    this.remote!.id = this.id;
    return { id: this.id };
  }
  async send(packet: Event) {
    if (packet.id === this.remote?.id) this.remote.listeners.get('packet')?.(packet);
  }
  async drop({ id }: { id: number }) {
    if (id === this.id) await this.stop();
  }
  async stop() {
    if (this.remote?.id === this.id && this.id > 0) {
      this.remote.listeners.get('disconnected')?.({ id: this.id, message: '' });
      this.listeners.get('disconnected')?.({ id: this.id, message: '' });
    }
  }
  async addListener(event: 'packet' | 'disconnected', handler: (event: Event) => void): Promise<PluginListenerHandle> {
    this.listeners.set(event, handler);
    return { remove: async () => { this.listeners.delete(event); } };
  }
}

function snapshot(events: ServerWsMessage[]): RoomSnapshotDto {
  return events.slice().reverse().find(message => message.type === 'room:state')!.room;
}

const setup = (variant: 'THREE' | 'NINE' = 'THREE') => ({
  type: 'room:create', playerName: 'Host', variant, boardRule: 'CLASSIC', allowFlying: true, turnTimeLimit: 0,
} as const satisfies ClientWsMessage);

describe('Wi-Fi invitations', () => {
  it('normalizes digits and rejects external or malformed addresses', () => {
    expect(parseLanInvite('  ۱۹۲.۱۶۸.۴۳.۱:٤٥٠٠٠/abcde ')).toEqual({address:'192.168.43.1',port:45000,code:'ABCDE'});
    for (const invalid of ['8.8.8.8:80/ABCDE','192.168.1.256:80/ABCDE','192.168.1.1:65536/ABCDE','172.32.1.1:80/ABCDE','192.168.1.1:80/ABC1O']) {
      expect(parseLanInvite(invalid)).toBeNull();
    }
  });
});

describe('local host and guest', () => {
  function pairedSessions() {
    const first = new LocalTestTransport(), second = new LocalTestTransport();
    first.remote = second;
    second.remote = first;
    const hostEvents: ServerWsMessage[] = [], guestEvents: ServerWsMessage[] = [];
    const onDropped = vi.fn();
    const host = new LanSession(message => hostEvents.push(message), onDropped, first);
    const guestDropped = vi.fn();
    const guest = new LanSession(message => guestEvents.push(message), guestDropped, second);
    return { host, guest, hostEvents, guestEvents, onDropped, guestDropped, second };
  }

  it('joins with a private invite, synchronizes moves and restores a disconnected guest', async () => {
    const {host, guest, hostEvents, guestEvents, onDropped, second} = pairedSessions();
    await host.host(setup(), () => {});
    let room = snapshot(hostEvents);
    expect(room.status).toBe('WAITING');
    const invite = {address:'192.168.43.1',port:45000,code:room.code};
    const join = {type:'room:join',code:room.code,playerName:'مهمان'} as const;
    await guest.join(invite, join);
    expect(snapshot(guestEvents).players.O?.name).toBe('مهمان');
    expect(snapshot(guestEvents).status).toBe('PLAYING');
    await guest.send({type:'room:move_three',index:0});
    expect(snapshot(hostEvents).threeMoveCount).toBe(0);
    await host.send({type:'room:move_three',index:0});
    await guest.send({type:'room:move_three',index:4});
    expect(snapshot(hostEvents)).toEqual(snapshot(guestEvents));
    expect(snapshot(hostEvents).threeBoard[4]).toBe('O');

    await second.stop();
    expect(onDropped).toHaveBeenCalledWith(true);
    expect(snapshot(hostEvents).players.O?.connected).toBe(false);
    await guest.join(invite, join);
    room = snapshot(guestEvents);
    expect(room.players.O?.connected).toBe(true);
    expect(room.threeMoveCount).toBe(2);
    expect(room.rivalry).toBeUndefined();

    for(const [session,index] of [[host,1],[guest,3],[host,2]] as const) await session.send({type:'room:move_three',index});
    expect(snapshot(guestEvents).winner).toBe('X');
    expect(snapshot(hostEvents).scores.X).toBe(1);
    await guest.close();
    await host.close();
  });

  it('synchronizes a selected source piece and rejects moving an opponent piece', async () => {
    const { host, guest, hostEvents, guestEvents } = pairedSessions();
    await host.host({ ...setup(), boardRule: 'INFINITE' }, () => {});
    const { code } = snapshot(hostEvents);
    await guest.join({ address: '192.168.43.1', port: 45000, code }, { type: 'room:join', code, playerName: 'مهمان' });
    for (const [session, index] of [[host, 0], [guest, 3], [host, 1], [guest, 6], [host, 4], [guest, 8]] as const) {
      await session.send({ type: 'room:move_three', index });
    }

    await host.send({ type: 'room:move_three', index: 2, from: 3 });
    expect(snapshot(guestEvents).threeMoveCount).toBe(6);
    await host.send({ type: 'room:move_three', index: 2, from: 4 });
    expect(snapshot(guestEvents).threeBoard).toEqual(['X', 'X', 'X', 'O', null, null, 'O', null, 'O']);
    expect(snapshot(guestEvents).winner).toBe('X');
    await guest.close();
    await host.close();
  });

  it('reports a failed guest write once and resumes from the host board on retry', async () => {
    const { host, guest, hostEvents, guestEvents, guestDropped, second } = pairedSessions();
    await host.host(setup(), () => {});
    const { code } = snapshot(hostEvents);
    const invite = { address: '192.168.43.1', port: 45000, code };
    const join = { type: 'room:join', code, playerName: 'Guest' } as const;
    await guest.join(invite, join);
    await host.send({ type: 'room:move_three', index: 0 });
    const writes = vi.spyOn(second, 'send').mockRejectedValueOnce(new Error('connection closed'));
    await Promise.all([guest.send({ type: 'room:move_three', index: 1 }), guest.send({ type: 'room:move_three', index: 2 })]);
    expect(writes).toHaveBeenCalledTimes(1);
    expect(guestDropped).toHaveBeenCalledExactlyOnceWith(false);
    await guest.join(invite, join);
    expect(snapshot(guestEvents).threeMoveCount).toBe(1);
    await guest.send({ type: 'room:move_three', index: 4 });
    expect(snapshot(hostEvents).threeBoard[4]).toBe('O');
    await guest.close();
    await host.close();
  });

  it('keeps the board on the host phone when its player leaves and returns', async () => {
    const { host, guest, hostEvents, guestEvents } = pairedSessions();
    await host.host(setup(), () => {});
    const { code } = snapshot(hostEvents);
    await guest.join({ address: '192.168.43.1', port: 45000, code }, { type: 'room:join', code, playerName: 'Guest' });
    await host.send({ type: 'room:move_three', index: 0 });
    const before = snapshot(guestEvents);

    await host.send({ type: 'room:leave' });
    expect(hostEvents.at(-1)?.type).toBe('room:left');
    expect(snapshot(guestEvents).players.X?.connected).toBe(false);
    await guest.send({ type: 'room:move_three', index: 4 });
    expect(snapshot(guestEvents).threeMoveCount).toBe(1);

    await host.send({ type: 'room:join', code, playerName: 'Host' });
    expect(snapshot(hostEvents)).toEqual(before);
    await guest.send({ type: 'room:move_three', index: 4 });
    expect(snapshot(hostEvents).threeMoveCount).toBe(2);
    await guest.close();
    await host.close();
  });

  it('shares preset and custom chat between the local host and guest', async () => {
    const { host, guest, hostEvents, guestEvents } = pairedSessions();
    await host.host(setup(), () => {});
    const { code } = snapshot(hostEvents);
    await guest.join({ address: '192.168.43.1', port: 45000, code }, { type: 'room:join', code, playerName: 'Guest' });

    await host.send({ type: 'room:emote', emoteId: 'comeback' });
    expect(guestEvents.at(-1)).toMatchObject({ type: 'room:emote', emoteId: 'comeback', from: 'X' });
    await guest.send({ type: 'room:chat', text: '  حرکت   خوبی بود!  ' });
    const received = hostEvents.at(-1);
    expect(received).toMatchObject({ type: 'room:chat', text: 'حرکت خوبی بود!', senderName: 'Guest', from: 'O' });
    expect(guestEvents.at(-1)).toEqual(received);

    for (const text of ['  ', 'x'.repeat(121)]) await guest.send({ type: 'room:chat', text });
    expect(hostEvents.at(-1)).toBe(received);
    await guest.close();
    await host.close();
  });

  it('validates a Morris placement using the same room rules', async () => {
    const {host, guest, hostEvents, guestEvents} = pairedSessions();
    await host.host({ ...setup('NINE'), loseAtThree: true }, () => {});
    const {code} = snapshot(hostEvents);
    await guest.join({address:'192.168.43.1',port:45000,code},{type:'room:join',code,playerName:'Guest'});
    expect(snapshot(guestEvents).morrisState).toMatchObject({ loseAtThree: true, allowFlying: false });
    await host.send({type:'room:morris_place',nodeId:0});
    await guest.send({type:'room:morris_place',nodeId:0});
    expect(snapshot(guestEvents).morrisState?.moveCount).toBe(1);
    await guest.send({type:'room:morris_place',nodeId:1});
    expect(snapshot(guestEvents).morrisState?.board.slice(0,2)).toEqual(['X','O']);
    await guest.close();
    await host.close();
  });

  it('cleans up a partially registered transport and can rejoin after retry', async () => {
    const {host, guest, hostEvents, guestEvents, second} = pairedSessions();
    await host.host(setup(), () => {});
    const {code} = snapshot(hostEvents);
    const invite = {address:'192.168.43.1',port:45000,code};
    const join = {type:'room:join',code,playerName:'Guest'} as const;
    vi.spyOn(second, 'addListener').mockRejectedValueOnce(new Error('bridge unavailable'));
    await expect(guest.join(invite, join)).rejects.toThrow('bridge unavailable');
    expect(second.listenerCount).toBe(0);
    await guest.join(invite, join);
    expect(snapshot(guestEvents).status).toBe('PLAYING');
    await guest.close();
    await host.close();
  });

  it('lets the host change the variant and rules without replacing the LAN room', async () => {
    const {host, guest, hostEvents, guestEvents} = pairedSessions();
    await host.host(setup(), () => {});
    const {code} = snapshot(hostEvents);
    await guest.join({address:'192.168.43.1',port:45000,code}, {type:'room:join',code,playerName:'Guest'});
    const roundId = snapshot(hostEvents).roundId!;
    const settings = {variant:'NINE', boardRule:'CLASSIC', allowFlying:true, loseAtThree:true, turnTimeLimit:30, targetWins:3} as const;
    await guest.send({type:'room:settings',roundId,settings});
    expect(snapshot(hostEvents).variant).toBe('THREE');
    await host.send({type:'room:settings',roundId,settings});
    expect(snapshot(guestEvents)).toMatchObject({code,variant:'NINE',turnTimeLimit:30,morrisState:{loseAtThree:true,allowFlying:false}});
    await host.send({type:'room:morris_place',roundId,nodeId:0});
    expect(snapshot(guestEvents).morrisState?.moveCount).toBe(0);
    await host.send({type:'room:settings',roundId,settings});
    expect(hostEvents.at(-1)).toMatchObject({type:'room:error',message:'دست بازی تغییر کرده؛ تنظیمات اتاق را دوباره باز کن.'});
    const updatedRound = snapshot(guestEvents).roundId!;
    const twelve = {...settings,variant:'TWELVE'} as const;
    await host.send({type:'room:settings',roundId:updatedRound,settings:twelve});
    expect(hostEvents.at(-1)).toMatchObject({type:'room:error',message:'برای دوز ۱۲تایی، هر دو بازیکن باید آن را باز کرده باشند.'});
    await guest.close();
    await guest.join({address:'192.168.43.1',port:45000,code}, {type:'room:join',code,playerName:'Guest',allowTwelve:true});
    await host.send({type:'room:settings',roundId:updatedRound,settings:twelve});
    expect(snapshot(guestEvents)).toMatchObject({code,variant:'TWELVE',morrisState:{inHand:{X:12,O:12}}});
    await guest.close();
    await host.close();
  });
});
