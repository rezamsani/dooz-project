import type { ClientWsMessage, ServerWsMessage } from './online.types';

interface PollResponse {
  messages: ServerWsMessage[];
  revision?: string;
  cursor?: number;
}

/** HTTP transport for PHP hosts. One request at a time preserves action order. */
export class OnlineHttp {
  readyState: number = WebSocket.CONNECTING;
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onerror?: () => void;
  onclose?: () => void;
  private token = '';
  private room = '';
  private revision = '';
  private cursor = 0;
  private searching = false;
  private busy = false;
  private timer?: ReturnType<typeof setTimeout>;
  private readonly lifetime = new AbortController();
  private readonly queue: ClientWsMessage[] = [];

  constructor(private readonly endpoint: string) {
    queueMicrotask(() => {
      if (this.lifetime.signal.aborted) return;
      this.readyState = WebSocket.OPEN;
      this.onopen?.();
    });
  }

  send(data: string): void {
    if (this.readyState !== WebSocket.OPEN) return;
    const parsed = JSON.parse(data) as ClientWsMessage;
    if (parsed.type === 'match:cancel') this.searching = false;
    this.queue.push(parsed);
    clearTimeout(this.timer);
    void this.exchange();
  }

  close(): void {
    clearTimeout(this.timer);
    this.searching = false;
    this.lifetime.abort();
    this.readyState = WebSocket.CLOSED;
    this.onclose?.();
  }

  private async exchange(): Promise<void> {
    if (this.busy || this.lifetime.signal.aborted) return;
    const command = this.queue.shift() ?? (this.room ? { type: 'room:poll' as const } : this.searching ? { type: 'match:poll' as const } : undefined);
    if (!command) return;
    this.busy = true;
    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => timeoutController.abort(), 7000);
    const onLifetimeAbort = () => timeoutController.abort();
    this.lifetime.signal.addEventListener('abort', onLifetimeAbort, { once: true });
    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command,
          token: this.token, room: this.room, revision: this.revision, cursor: this.cursor,
        }),
        signal: timeoutController.signal,
      });
      if (!response.ok) throw new Error('Online PHP request failed');
      const result = await response.json() as PollResponse;
      this.revision = result.revision ?? this.revision;
      this.cursor = result.cursor ?? this.cursor;
      for (const message of result.messages) {
        if (message.type === 'session:welcome' && message.token) this.token = message.token;
        if (message.type === 'auth:result' && message.ok && message.token) this.token = message.token;
        if (message.type === 'auth:logged_out') {
          this.token = '';
          this.room = '';
          this.searching = false;
        }
        if (message.type === 'match:searching') this.searching = true;
        if (message.type === 'match:found' || message.type === 'match:cancelled') this.searching = false;
        if (message.type === 'room:state') {
          this.room = message.room.code;
          this.searching = false;
        }
        if (message.type === 'room:left') {
          this.room = '';
          this.revision = '';
          this.cursor = 0;
        }
        this.onmessage?.({ data: JSON.stringify(message) });
      }
    } catch {
      if (!this.lifetime.signal.aborted) {
        this.searching = false;
        this.onerror?.();
        this.close();
      }
    } finally {
      clearTimeout(timeoutId);
      this.lifetime.signal.removeEventListener('abort', onLifetimeAbort);
      this.busy = false;
      if (!this.lifetime.signal.aborted) {
        if (this.queue.length) void this.exchange();
        else if (this.room || this.searching) this.timer = setTimeout(() => void this.exchange(), 1200);
      }
    }
  }
}
