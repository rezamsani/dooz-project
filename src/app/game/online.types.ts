import {
  BoardRule,
  CellValue,
  GameVariant,
  Player,
  QuickEmoteId,
  ScoreBoard,
  TurnTimeLimit,
  WinResult,
} from './dooz.types';
import { MorrisState } from './morris.types';
import { PlayerAvatar } from './avatar';

export interface OnlinePlayerInfo {
  name: string;
  connected: boolean;
  avatar?: PlayerAvatar;
  points?: number;
  rankTitle?: string;
}

export interface OnlineAccount {
  id: number;
  username: string;
  avatar: PlayerAvatar;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  rankTitle: string;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  avatar: PlayerAvatar;
  points: number;
  wins: number;
  draws: number;
  losses: number;
  rankTitle: string;
}

export interface LeaderboardPayload {
  byPoints: readonly LeaderboardEntry[];
  byWins: readonly LeaderboardEntry[];
  me: (OnlineAccount & { rankByPoints: number; rankByWins: number }) | null;
}

export interface RoomSnapshotDto {
  code: string;
  roundId?: string;
  isRanked?: boolean;
  rankedDelta?: { X: number; O: number } | null;
  series?: {targetWins:0|3;winner:Player|null};
  rivalry?: {X:number;O:number;draws:number;seriesX:number;seriesO:number;persisted:boolean;recent:{winner:Player|null;at:number}[]};
  variant: GameVariant;
  boardRule: BoardRule;
  allowFlying: boolean;
  turnTimeLimit: TurnTimeLimit;
  status: 'WAITING' | 'PLAYING' | 'FINISHED';
  players: {
    X: OnlinePlayerInfo | null;
    O: OnlinePlayerInfo | null;
  };
  scores: ScoreBoard;
  rematchVotes: Player[];
  drawOfferFrom: Player | null;
  // 3-piece state (when variant === 'THREE')
  threeBoard: CellValue[];
  threeXQueue: number[];
  threeOQueue: number[];
  threeTurn: Player;
  threeMoveCount: number;
  threeLastMove: number | null;
  threeWin: WinResult | null;
  threeDraw: boolean;
  // Morris state (when variant === 'NINE' | 'TWELVE')
  morrisState: MorrisState | null;
  // Outcome metadata
  winner: Player | null;
  isDraw: boolean;
  endReason: 'NORMAL' | 'RESIGN' | 'TIMEOUT' | 'DRAW_AGREED' | null;
}

export interface RoomSettings {
  variant: GameVariant;
  boardRule: BoardRule;
  allowFlying: boolean;
  loseAtThree: boolean;
  turnTimeLimit: TurnTimeLimit;
  targetWins: 0 | 3;
}

export type ClientWsMessage = (
  | {type:'session:hello';token?:string}
  | { type: 'auth:register'; username: string; password: string; avatar?: PlayerAvatar }
  | { type: 'auth:login'; username: string; password: string; avatar?: PlayerAvatar }
  | { type: 'auth:me'; token?: string }
  | { type: 'auth:logout'; token?: string }
  | { type: 'match:enqueue'; variant: GameVariant; allowTwelve?: boolean }
  | { type: 'match:poll' }
  | { type: 'match:cancel' }
  | { type: 'leaderboard:get' }
  | {
      type: 'room:create';
      playerName: string;
      avatar?: PlayerAvatar;
      targetWins?:0|3;
      variant: GameVariant;
      boardRule: BoardRule;
      allowFlying: boolean;
      loseAtThree?: boolean;
      turnTimeLimit: TurnTimeLimit;
    }
  | {
      type: 'room:join';
      code: string;
      playerName: string;
      avatar?: PlayerAvatar;
      allowTwelve?: boolean;
    }
  | { type: 'room:move_three'; index: number; from?: number }
  | { type: 'room:morris_place'; nodeId: number }
  | { type: 'room:morris_move'; from: number; to: number }
  | { type: 'room:morris_remove'; target: number }
  | { type: 'room:resign' }
  | { type: 'room:timeout' }
  | { type: 'room:draw_offer' }
  | { type: 'room:draw_respond'; accept: boolean }
  | { type: 'room:rematch' }
  | { type: 'room:settings'; roundId: string; settings: RoomSettings }
  | { type: 'room:emote'; emoteId: QuickEmoteId }
  | { type: 'room:chat'; text: string }
  | { type: 'room:leave' }
) & { roundId?: string };

export const CHAT_TEXT_LIMIT = 120;

export function normalizeChatText(raw: unknown): string {
  if (typeof raw !== 'string' || raw.length > CHAT_TEXT_LIMIT) return '';
  return raw.replace(/\p{Bidi_Control}/gu, '').replace(/[\s\p{Cc}]+/gu, ' ').trim();
}

export type RoomChatMessage = {
  from: Player;
  senderName: string;
  timestamp: number;
} & (
  | { type: 'room:emote'; emoteId: QuickEmoteId }
  | { type: 'room:chat'; text: string }
);

export type ServerWsMessage =
  | {type:'session:welcome';token:string;playerId:string;user?:OnlineAccount|null}
  | { type: 'auth:result'; ok: boolean; token?: string; user?: OnlineAccount | null; error?: string }
  | { type: 'auth:required' }
  | { type: 'auth:logged_out' }
  | { type: 'match:searching'; elapsedMs: number; scope: 'same' | 'near' | 'any' }
  | { type: 'match:found'; code: string }
  | { type: 'match:cancelled' }
  | { type: 'leaderboard:data'; byPoints: LeaderboardEntry[]; byWins: LeaderboardEntry[]; me: LeaderboardPayload['me'] }
  | {
      type: 'room:state';
      room: RoomSnapshotDto;
      yourRole: Player;
    }
  | RoomChatMessage
  | {
      type: 'room:error';
      message: string;
    }
  | {
      type: 'room:left';
    };
