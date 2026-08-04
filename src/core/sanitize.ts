const FORBIDDEN = /[<>:"/\\|?*]/g;
const WHITESPACE_RUN = /\s+/g;
const TRAILING_DOTS = /\.+$/g;
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
const MAX_NAME_BYTES = 120;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\x00-\x1F]/g;

function stripControlChars(s: string): string {
  return s.replace(CONTROL_RE, '');
}

function truncateUtf8(value: string, maxBytes: number): string {
  const encoder = new TextEncoder();
  const characters = Array.from(value);
  while (characters.length > 0 && encoder.encode(characters.join('')).length > maxBytes) {
    characters.pop();
  }
  return characters.join('');
}

export function sanitizeBundleName(name: string, fallbackIndex: number): string {
  const trimmed = name.trim();
  if (!trimmed) return `bundle-${String(fallbackIndex).padStart(2, '0')}`;
  let cleaned = stripControlChars(trimmed)
    .replace(WHITESPACE_RUN, '-')
    .replace(FORBIDDEN, '')
    .replace(TRAILING_DOTS, '')
    .toLowerCase();
  if (!cleaned) return `bundle-${String(fallbackIndex).padStart(2, '0')}`;
  if (WINDOWS_RESERVED.test(cleaned)) cleaned = `${cleaned}-bundle`;
  return truncateUtf8(cleaned, MAX_NAME_BYTES).replace(TRAILING_DOTS, '');
}

export function resolveDuplicateName(baseName: string, existingNames: string[]): string {
  const used = new Set(existingNames);
  const limitedBase = truncateUtf8(baseName, MAX_NAME_BYTES);
  if (!used.has(limitedBase)) return limitedBase;
  for (let counter = 2; ; counter += 1) {
    const suffix = `-${counter}`;
    const prefix = truncateUtf8(baseName, MAX_NAME_BYTES - new TextEncoder().encode(suffix).length);
    const candidate = `${prefix}${suffix}`;
    if (!used.has(candidate)) return candidate;
  }
}
