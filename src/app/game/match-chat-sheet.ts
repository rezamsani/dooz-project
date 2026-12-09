import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { Player, QuickEmote, QuickEmoteId } from './dooz.types';
import { RoomChatMessage } from './online.types';

const FEATURED_EMOTES: readonly QuickEmoteId[] = [
  'salam',
  'nice',
  'wow',
  'yourTurn',
  'closeOne',
  'gg',
  'respect',
];

@Component({
  selector: 'app-match-chat-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  template: `
    <div class="chat-sheet-backdrop" (click)="closeRequested.emit()" aria-hidden="true"></div>
    <section
      class="chat-sheet-panel"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="'گفت‌وگو با حریف' | t"
      (click)="$event.stopPropagation()"
    >
      <div class="chat-sheet-handle" aria-hidden="true"></div>

      <header class="chat-sheet-head">
        <div class="flex min-w-0 items-center gap-2">
          <span class="chat-head-icon" aria-hidden="true">
            <app-dooz-icon name="chat" class="!h-[18px] !w-[18px] !text-[18px]" />
          </span>
          <div class="min-w-0">
            <h2 class="truncate text-sm font-black">{{ 'گفت‌وگو با حریف' | t }}</h2>
            @if (opponentName()) {
              <p class="truncate text-[11px] font-semibold opacity-70">{{ opponentName() }}</p>
            }
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            class="chat-all-toggle"
            [attr.aria-expanded]="showAllEmotes()"
            (click)="showAllEmotes.update(open => !open)"
          >
            <app-dooz-icon name="sparkle" class="!h-3.5 !w-3.5 !text-[14px]" />
            <span>{{ (showAllEmotes() ? 'کمتر' : 'همهٔ واکنش‌ها') | t }}</span>
          </button>
          <button
            type="button"
            class="icon-button !h-9 !w-9"
            [attr.aria-label]="'بستن گفت‌وگو' | t"
            (click)="closeRequested.emit()"
          >
            <app-dooz-icon name="close" />
          </button>
        </div>
      </header>

      <!-- Single-row 1-tap quick reactions strip -->
      <div class="chat-quick-strip" [attr.aria-label]="'واکنش سریع' | t">
        @for (em of featuredEmotes(); track em.id) {
          <button type="button" class="chat-quick-pill" (click)="emoteSent.emit(em.id)">
            <app-dooz-icon [name]="em.icon" class="reaction-mark !h-6 !w-6 !rounded-lg !p-1 !text-[14px]" [attr.data-reaction]="em.id" />
            <span>{{ em.label | t }}</span>
          </button>
        }
      </div>

      @if (showAllEmotes()) {
        <div class="chat-all-emotes">
          @for (group of quickEmoteGroups(); track group.title) {
            <section>
              <h3 class="mb-1.5 text-[11px] font-bold opacity-70">{{ group.title | t }}</h3>
              <div class="flex flex-wrap gap-1.5">
                @for (em of group.messages; track em.id) {
                  <button
                    type="button"
                    class="reaction-button inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold"
                    (click)="sendAndCollapseEmote(em.id)"
                  >
                    <app-dooz-icon [name]="em.icon" class="reaction-mark !h-6 !w-6 !rounded-lg !p-1 !text-[14px]" [attr.data-reaction]="em.id" />
                    <span>{{ em.label | t }}</span>
                  </button>
                }
              </div>
            </section>
          }
        </div>
      }

      <!-- Scrollable message bubbles (oldest top -> newest bottom) -->
      <div #scrollList class="chat-thread" [attr.aria-label]="'پیام‌های اخیر' | t">
        @if (chronologicalMessages().length) {
          @for (message of chronologicalMessages(); track $index) {
            @let mine = yourRole() !== null && message.from === yourRole();
            <div class="chat-bubble" [class.chat-bubble-mine]="mine" [class.chat-bubble-theirs]="!mine">
              @if (!mine) {
                <bdi class="chat-bubble-sender">{{ message.senderName }}</bdi>
              }
              <div class="chat-bubble-body">
                @if (message.type === 'room:emote') {
                  @let preset = quickEmoteById().get(message.emoteId);
                  <span class="inline-flex items-center gap-1.5">
                    @if (preset) {
                      <app-dooz-icon [name]="preset.icon" class="reaction-mark !h-6 !w-6 !rounded-lg !p-1 !text-[14px]" [attr.data-reaction]="preset.id" />
                    }
                    <bdi>{{ preset?.label ?? '' | t }}</bdi>
                  </span>
                } @else {
                  <bdi class="[overflow-wrap:anywhere]">{{ message.text }}</bdi>
                }
              </div>
            </div>
          }
        } @else {
          <p class="m-auto px-4 py-6 text-center text-xs opacity-65">
            {{ 'می‌توانی با یک لمس واکنش بفرستی یا پیام بنویسی.' | t }}
          </p>
        }
      </div>

      <!-- Sticky bottom input bar -->
      <form class="chat-composer" (submit)="$event.preventDefault(); submit(chatInput)">
        <input
          #chatInput
          class="chat-input"
          type="text"
          dir="auto"
          [maxLength]="chatTextLimit()"
          [placeholder]="'پیامت را بنویس' | t"
          [attr.aria-label]="'پیامت را بنویس' | t"
          required
          autocomplete="off"
          enterkeyhint="send"
        />
        <button type="submit" class="chat-send-btn">
          {{ 'ارسال' | t }}
        </button>
      </form>
    </section>
  `,
  styles: `
    .chat-sheet-backdrop {
      position: fixed;
      inset: 0;
      z-index: 58;
      background: rgba(5, 10, 16, 0.36);
      backdrop-filter: blur(2px);
    }

    .chat-sheet-panel {
      position: fixed;
      inset-inline: 0;
      bottom: 0;
      z-index: 60;
      width: min(100%, 520px);
      max-height: min(62dvh, 490px);
      margin-inline: auto;
      display: flex;
      flex-direction: column;
      border-radius: 24px 24px 0 0;
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 -14px 44px rgba(5, 10, 16, 0.35);
      overflow: hidden;
      animation: chatSheetUp 0.2s cubic-bezier(0.2, 0.9, 0.3, 1) both;
    }

    @media (min-width: 768px), (orientation: landscape) and (max-height: 560px) {
      .chat-sheet-backdrop {
        background: rgba(5, 10, 16, 0.16);
        backdrop-filter: none;
      }

      .chat-sheet-panel {
        inset-inline-start: auto;
        inset-inline-end: 14px;
        bottom: max(14px, env(safe-area-inset-bottom, 0px));
        width: min(360px, 44vw);
        max-height: calc(100dvh - 28px);
        margin-inline: 0;
        border-radius: 22px;
        box-shadow: 0 18px 48px rgba(5, 10, 16, 0.38);
      }

      .chat-sheet-handle {
        display: none;
      }
    }

    @keyframes chatSheetUp {
      from { transform: translateY(28px); opacity: 0; }
      to { transform: none; opacity: 1; }
    }

    .chat-sheet-handle {
      width: 38px;
      height: 4px;
      margin: 8px auto 2px;
      border-radius: 999px;
      background: var(--line);
      flex: none;
    }

    .chat-sheet-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 12px 8px;
      border-bottom: 1px solid var(--line);
      flex: none;
    }

    .chat-head-icon {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: var(--soft);
      color: var(--accent);
      flex: none;
    }

    .chat-all-toggle {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-height: 32px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--canvas);
      color: var(--ink);
      font-size: 11px;
      font-weight: 700;
    }

    .chat-quick-strip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 10px;
      overflow-x: auto;
      border-bottom: 1px solid var(--line);
      background: color-mix(in srgb, var(--canvas) 55%, var(--surface));
      scrollbar-width: none;
      flex: none;
    }

    .chat-quick-strip::-webkit-scrollbar {
      display: none;
    }

    .chat-quick-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-height: 34px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--ink);
      font-size: 11.5px;
      font-weight: 700;
      white-space: nowrap;
      flex: none;
      transition: transform 0.12s ease, border-color 0.15s ease;
    }

    .chat-quick-pill:active {
      transform: scale(0.95);
    }

    .chat-all-emotes {
      display: grid;
      gap: 10px;
      padding: 10px 12px;
      max-height: 180px;
      overflow-y: auto;
      border-bottom: 1px solid var(--line);
      background: var(--canvas);
      flex: none;
    }

    .chat-thread {
      flex: 1 1 auto;
      min-height: 110px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 10px 12px;
      scrollbar-width: thin;
    }

    .chat-bubble {
      display: grid;
      gap: 2px;
      max-width: 84%;
      padding: 7px 11px;
      border-radius: 14px;
      font-size: 12.5px;
      line-height: 1.5;
    }

    .chat-bubble-mine {
      align-self: flex-end;
      border-end-end-radius: 4px;
      background: #0f766e;
      color: #ffffff;
    }

    .chat-bubble-theirs {
      align-self: flex-start;
      border-end-start-radius: 4px;
      border: 1px solid var(--line);
      background: var(--canvas);
      color: var(--ink);
    }

    .chat-bubble-sender {
      font-size: 10px;
      font-weight: 800;
      color: var(--accent);
    }

    .chat-composer {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px calc(10px + env(safe-area-inset-bottom, 0px));
      border-top: 1px solid var(--line);
      background: var(--surface);
      flex: none;
    }

    .chat-input {
      min-width: 0;
      flex: 1;
      min-height: 42px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--canvas);
      color: var(--ink);
      font-size: 14px;
    }

    .chat-send-btn {
      min-height: 42px;
      padding: 0 16px;
      border-radius: 999px;
      background: #0f766e;
      color: #ffffff;
      font-size: 13px;
      font-weight: 800;
      flex: none;
    }

    .chat-send-btn:active {
      transform: scale(0.96);
    }
  `,
})
export class MatchChatSheet {
  readonly messages = input.required<readonly RoomChatMessage[]>();
  readonly yourRole = input<Player | null>(null);
  readonly opponentName = input('');
  readonly quickEmoteGroups = input.required<readonly { title: string; messages: readonly QuickEmote[] }[]>();
  readonly quickEmoteById = input.required<ReadonlyMap<QuickEmoteId, QuickEmote>>();
  readonly chatTextLimit = input(120);

  readonly closeRequested = output<void>();
  readonly emoteSent = output<QuickEmoteId>();
  readonly textSent = output<HTMLInputElement>();

  protected readonly showAllEmotes = signal(false);
  private readonly scrollList = viewChild<ElementRef<HTMLElement>>('scrollList');

  protected readonly featuredEmotes = computed(() => {
    const byId = this.quickEmoteById();
    return FEATURED_EMOTES.map(id => byId.get(id)).filter((item): item is QuickEmote => Boolean(item));
  });

  protected readonly chronologicalMessages = computed(() => [...this.messages()].reverse());

  constructor() {
    effect(() => {
      this.chronologicalMessages();
      const el = this.scrollList()?.nativeElement;
      if (!el) return;
      queueMicrotask(() => {
        el.scrollTop = el.scrollHeight;
      });
    });
  }

  protected sendAndCollapseEmote(id: QuickEmoteId): void {
    this.emoteSent.emit(id);
    this.showAllEmotes.set(false);
  }

  protected submit(inputEl: HTMLInputElement): void {
    this.textSent.emit(inputEl);
  }
}
