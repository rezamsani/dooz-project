import { Capacitor, registerPlugin } from '@capacitor/core';

interface ClipboardBridge {
  readText(): Promise<{ text: string }>;
  writeText(options: { text: string }): Promise<void>;
}

const clipboardBridge = registerPlugin<ClipboardBridge>('DoozClipboard');

function hasAndroidClipboard(): boolean {
  return Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('DoozClipboard');
}

export async function readInviteClipboard(): Promise<string> {
  if (hasAndroidClipboard()) return (await clipboardBridge.readText()).text;
  return navigator.clipboard.readText();
}

export async function writeInviteClipboard(text: string): Promise<void> {
  if (hasAndroidClipboard()) return clipboardBridge.writeText({ text });
  return navigator.clipboard.writeText(text);
}

export function parseOnlineInvite(value: string): string | null {
  const normalize = (code: string) => code.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\s]+/g, '')
    .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
    .toUpperCase();
  const isRoomCode = (code: string) => /^[A-HJ-NP-Z2-9]{5}$/.test(code);
  const raw = value.trim();
  const direct = normalize(raw);
  if (isRoomCode(direct)) return direct;

  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const code = normalize(url.searchParams.get('room') ?? '');
    return isRoomCode(code) ? code : null;
  } catch {
    return null;
  }
}
