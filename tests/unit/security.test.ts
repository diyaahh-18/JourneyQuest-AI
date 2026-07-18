import { describe, expect, it } from 'vitest';
import {
  clampInt,
  isPlausibleApiKey,
  parseSavePayload,
  redactSecret,
  sanitizeLabel,
  sanitizeText,
} from '../../src/utils/security';

describe('security.sanitizeText', () => {
  it('strips script tags and control characters', () => {
    const dirty = 'Hello\u0000<script>alert(1)</script> world';
    const clean = sanitizeText(dirty);
    expect(clean).not.toMatch(/script/i);
    expect(clean).not.toContain('\u0000');
    expect(clean).toContain('Hello');
  });

  it('truncates long strings', () => {
    expect(sanitizeText('a'.repeat(5000), 100)).toHaveLength(100);
  });

  it('handles nullish', () => {
    expect(sanitizeText(null)).toBe('');
    expect(sanitizeText(undefined)).toBe('');
  });
});

describe('security.sanitizeLabel', () => {
  it('removes angle brackets', () => {
    expect(sanitizeLabel('<Japan>')).toBe('Japan');
  });
});

describe('security.clampInt', () => {
  it('clamps and rounds', () => {
    expect(clampInt(50, 1, 7, 3)).toBe(7);
    expect(clampInt(-2, 1, 7, 3)).toBe(1);
    expect(clampInt('4.6', 1, 7, 3)).toBe(5);
    expect(clampInt('nope', 1, 7, 3)).toBe(3);
  });
});

describe('security.isPlausibleApiKey', () => {
  it('accepts realistic keys', () => {
    // Synthetic fixtures only — never put real API keys in tests
    expect(isPlausibleApiKey('AQ.TEST_ONLY_FAKE_KEY_FOR_UNIT_TESTS_1234567890')).toBe(true);
    expect(isPlausibleApiKey('AIzaSyDummyKeyForTestingOnly1234567890abcd')).toBe(true);
  });

  it('rejects junk', () => {
    expect(isPlausibleApiKey('short')).toBe(false);
    expect(isPlausibleApiKey('has space in key value here!!')).toBe(false);
    expect(isPlausibleApiKey('javascript:alert(1)')).toBe(false);
    expect(isPlausibleApiKey(null)).toBe(false);
  });
});

describe('security.parseSavePayload', () => {
  it('parses valid saves', () => {
    const raw = JSON.stringify({ savedPlayer: { name: 'A' }, savedQuest: { destination: 'X' } });
    const p = parseSavePayload(raw);
    expect(p?.savedPlayer).toEqual({ name: 'A' });
  });

  it('rejects invalid JSON / shape', () => {
    expect(parseSavePayload(null)).toBeNull();
    expect(parseSavePayload('{')).toBeNull();
    expect(parseSavePayload(JSON.stringify({ foo: 1 }))).toBeNull();
  });
});

describe('security.redactSecret', () => {
  it('hides middle of secrets', () => {
    const r = redactSecret('ABCDEFGHIJKLMNOP');
    expect(r).toContain('…');
    expect(r).not.toContain('EFGHIJ');
  });
});
