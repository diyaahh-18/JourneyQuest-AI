/**
 * Security helpers — input validation, sanitization, safe save parsing.
 * Keeps untrusted AI / user strings from breaking UI or storage.
 */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Strip control chars and obvious injection patterns from free text */
export function sanitizeText(input: unknown, maxLen = 2000): string {
  if (input == null) return '';
  let s = String(input);
  s = s.replace(CONTROL_CHARS, '');
  // Full tag removals first
  s = s.replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '');
  s = s.replace(/<\s*\/?\s*script[^>]*>/gi, '');
  s = s.replace(/javascript\s*:/gi, '');
  s = s.replace(/on\w+\s*=/gi, '');
  s = s.replace(/data\s*:\s*text\/html/gi, '');
  s = s.replace(/script/gi, '');
  s = s.trim();
  if (s.length > maxLen) s = s.slice(0, maxLen);
  return s;
}

/** Sanitize destination / names used in prompts and UI labels */
export function sanitizeLabel(input: unknown, maxLen = 80): string {
  return sanitizeText(input, maxLen).replace(/[<>{}]/g, '');
}

/** Clamp integer budgets / days to safe game ranges */
export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** Basic Gemini / Google API key shape check (does not prove validity) */
export function isPlausibleApiKey(key: unknown): boolean {
  if (typeof key !== 'string') return false;
  const k = key.trim();
  if (k.length < 20 || k.length > 200) return false;
  // Common prefixes: AIza..., AQ.... Avoid whitespace / injection
  if (/\s/.test(k)) return false;
  if (/javascript|script|<|>/i.test(k)) return false;
  return /^[A-Za-z0-9_\-.:]+$/.test(k);
}

/** Redact secrets for logs */
export function redactSecret(key: string): string {
  if (!key || key.length < 8) return '***';
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}

export interface SafeSavePayload {
  savedPlayer: unknown;
  savedQuest: unknown;
}

/** Parse localStorage save without throwing; returns null if invalid */
export function parseSavePayload(raw: string | null): SafeSavePayload | null {
  if (!raw || raw.length > 2_000_000) return null;
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (!data || typeof data !== 'object') return null;
    if (!('savedPlayer' in data) || !('savedQuest' in data)) return null;
    return {
      savedPlayer: data.savedPlayer,
      savedQuest: data.savedQuest,
    };
  } catch {
    return null;
  }
}

/** Ensure player-like object has safe string fields */
export function sanitizePlayerStrings<T extends { name?: string }>(player: T): T {
  return {
    ...player,
    name: player.name != null ? sanitizeLabel(player.name, 40) : player.name,
  };
}
