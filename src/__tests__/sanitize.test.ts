import { describe, it, expect } from 'vitest';
import { sanitizeBundleName, resolveDuplicateName } from '../core/sanitize';

describe('sanitizeBundleName', () => {
  it('returns the cleaned name', () => {
    expect(sanitizeBundleName('My Trip', 1)).toBe('my-trip');
  });

  it('replaces whitespace runs with dashes', () => {
    expect(sanitizeBundleName('Summer  2024', 1)).toBe('summer-2024');
  });

  it('trims leading and trailing whitespace', () => {
    expect(sanitizeBundleName('  photos  ', 1)).toBe('photos');
  });

  it('removes filesystem-reserved characters', () => {
    expect(sanitizeBundleName('hello:world<test>', 1)).toBe('helloworldtest');
  });

  it('falls back to bundle-XX when empty', () => {
    expect(sanitizeBundleName('', 3)).toBe('bundle-03');
  });

  it('falls back when all characters are removed', () => {
    expect(sanitizeBundleName('<>:"/\\', 5)).toBe('bundle-05');
  });

  it('preserves unicode letters', () => {
    expect(sanitizeBundleName('España', 1)).toBe('españa');
  });

  it('removes trailing dots and protects Windows reserved names', () => {
    expect(sanitizeBundleName('Trip...', 1)).toBe('trip');
    expect(sanitizeBundleName('CON', 1)).toBe('con-bundle');
  });

  it('limits names to 120 UTF-8 bytes', () => {
    const result = sanitizeBundleName('📷'.repeat(100), 1);
    expect(new TextEncoder().encode(result).length).toBeLessThanOrEqual(120);
  });
});

describe('resolveDuplicateName', () => {
  it('returns base name when no collision', () => {
    expect(resolveDuplicateName('my-bundle', [])).toBe('my-bundle');
  });

  it('appends -2 on first collision', () => {
    expect(resolveDuplicateName('my-bundle', ['my-bundle'])).toBe('my-bundle-2');
  });

  it('appends -3 when -2 is also taken', () => {
    expect(resolveDuplicateName('my-bundle', ['my-bundle', 'my-bundle-2'])).toBe('my-bundle-3');
  });

  it('keeps duplicate suffixes inside the byte limit', () => {
    const base = 'a'.repeat(120);
    const result = resolveDuplicateName(base, [base]);
    expect(result.endsWith('-2')).toBe(true);
    expect(new TextEncoder().encode(result).length).toBeLessThanOrEqual(120);
  });
});
