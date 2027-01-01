/**
 * Client-side cryptographic helpers using the browser Web Crypto API.
 * - PBKDF2-HMAC-SHA-256 (310,000 iterations) for password hashing & key derivation
 * - AES-GCM (256-bit) with fresh 96-bit IV per write for encrypted localStorage vaults
 * - Constant-time equality comparison
 * - Strict prototype-pollution-proof JSON sanitization
 */

export const PBKDF2_ITERATIONS = 310_000;

export function hasWebCrypto(): boolean {
  return (
    typeof crypto !== 'undefined' &&
    Boolean(crypto.subtle) &&
    typeof TextEncoder !== 'undefined' &&
    typeof TextDecoder !== 'undefined'
  );
}

export function randomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

/** Constant-time string comparison to avoid timing leaks. */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function hexToArrayBuffer(hex: string): ArrayBuffer {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out.buffer;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export async function derivePasswordHashPBKDF2(
  saltHex: string,
  password: string,
  iterations: number = PBKDF2_ITERATIONS
): Promise<string> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToArrayBuffer(saltHex),
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Legacy SHA-256 verifier used purely to migrate older accounts transparently. */
export async function legacySha256Hash(salt: string, password: string): Promise<string> {
  const encoded = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Non-extractable 256-bit AES-GCM key kept strictly in memory while logged in. */
export async function deriveVaultKey(
  dataSaltHex: string,
  password: string,
  iterations: number = PBKDF2_ITERATIONS
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: hexToArrayBuffer(dataSaltHex),
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export interface EncryptedEnvelope {
  v: 2;
  alg: 'AES-GCM';
  iv: string;
  ct: string;
}

export function isEncryptedEnvelope(value: unknown): value is EncryptedEnvelope {
  if (!value || typeof value !== 'object') return false;
  const rec = value as Record<string, unknown>;
  return rec.v === 2 && rec.alg === 'AES-GCM' && typeof rec.iv === 'string' && typeof rec.ct === 'string';
}

export async function encryptJSON(
  key: CryptoKey,
  data: unknown,
  aadContext: string
): Promise<EncryptedEnvelope> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(data));
  const additionalData = enc.encode(aadContext);
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv), additionalData },
    key,
    plaintext
  );
  return {
    v: 2,
    alg: 'AES-GCM',
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptJSON<T>(
  key: CryptoKey,
  envelope: EncryptedEnvelope,
  aadContext: string
): Promise<T> {
  const iv = toArrayBuffer(base64ToBytes(envelope.iv));
  const ct = toArrayBuffer(base64ToBytes(envelope.ct));
  const additionalData = new TextEncoder().encode(aadContext);
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData },
    key,
    ct
  );
  const text = new TextDecoder().decode(plainBuf);
  return safeJsonParse<T>(text);
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const FORBIDDEN_USERNAMES = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'tostring',
  'valueof',
  'hasownproperty',
]);

export function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/** Neutralizes spreadsheet formula injection (CWE-1236) before quoting CSV cells. */
export function csvEscape(value: string | number | boolean): string {
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/** JSON parser that strips prototype-pollution keys at every nesting level. */
export function safeJsonParse<T>(text: string): T {
  return JSON.parse(text, (key, value) => {
    if (FORBIDDEN_KEYS.has(key)) return undefined;
    return value;
  }) as T;
}

const WEAK_PASSWORDS = new Set([
  'password',
  '12345678',
  '123456789',
  '1234567890',
  'qwerty12',
  'qwertyui',
  'onepiece',
  'letmein1',
  'admin123',
]);

export function validateNewPassword(username: string, password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer.';
  }
  const lower = password.toLowerCase();
  if (lower === username.trim().toLowerCase()) {
    return 'Password cannot match your username.';
  }
  if (WEAK_PASSWORDS.has(lower)) {
    return 'Choose a stronger password that is harder to guess.';
  }
  return null;
}

/** Clamp & sanitize imported tracker JSON fields strictly to prevent state corruption or storage DoS. */
export function sanitizeTrackerPayload(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid backup object');
  }
  const src = raw as Record<string, unknown>;

  const sanitizeBoolNumMap = (val: unknown, maxEp = 2000): Record<number, true> => {
    const out: Record<number, true> = {};
    if (!val || typeof val !== 'object' || Array.isArray(val)) return out;
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (!v || FORBIDDEN_KEYS.has(k)) continue;
      const num = Number.parseInt(k, 10);
      if (Number.isInteger(num) && num >= 1 && num <= maxEp) out[num] = true;
    }
    return out;
  };

  const sanitizeBoolStrMap = (val: unknown): Record<string, true> => {
    const out: Record<string, true> = {};
    if (!val || typeof val !== 'object' || Array.isArray(val)) return out;
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (!v || FORBIDDEN_KEYS.has(k) || !/^[a-z0-9-]{1,40}$/.test(k)) continue;
      out[k] = true;
    }
    return out;
  };

  const sanitizeStringMap = (val: unknown, numericKey: boolean): Record<string, string> => {
    const out: Record<string, string> = {};
    if (!val || typeof val !== 'object' || Array.isArray(val)) return out;
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k) || typeof v !== 'string') continue;
      if (numericKey && !/^\d{1,4}$/.test(k)) continue;
      if (!numericKey && !/^[a-z0-9-]{1,40}$/.test(k)) continue;
      out[k] = v.slice(0, 1000);
    }
    return out;
  };

  const sanitizeDates = (val: unknown): Record<string, string> => {
    const out: Record<string, string> = {};
    if (!val || typeof val !== 'object' || Array.isArray(val)) return out;
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k) || typeof v !== 'string') continue;
      if (!/^[a-z0-9-]{1,40}$/.test(k)) continue;
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) out[k] = v;
    }
    return out;
  };

  const sanitizeRatings = (val: unknown): Record<string, number> => {
    const out: Record<string, number> = {};
    if (!val || typeof val !== 'object' || Array.isArray(val)) return out;
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k) || !/^[a-z0-9-]{1,40}$/.test(k)) continue;
      const num = Number(v);
      if (Number.isInteger(num) && num >= 1 && num <= 5) out[k] = num;
    }
    return out;
  };

  const rawSettings =
    src.settings && typeof src.settings === 'object' && !Array.isArray(src.settings)
      ? (src.settings as Record<string, unknown>)
      : {};

  return {
    version: 1,
    watchedEpisodes: sanitizeBoolNumMap(src.watchedEpisodes),
    watchedMovies: sanitizeBoolStrMap(src.watchedMovies),
    favoriteEpisodes: sanitizeBoolNumMap(src.favoriteEpisodes),
    favoriteMovies: sanitizeBoolStrMap(src.favoriteMovies),
    movieRatings: sanitizeRatings(src.movieRatings),
    movieDates: sanitizeDates(src.movieDates),
    movieNotes: sanitizeStringMap(src.movieNotes, false),
    episodeNotes: sanitizeStringMap(src.episodeNotes, true),
    arcNotes: sanitizeStringMap(src.arcNotes, false),
    settings: {
      skipFiller: typeof rawSettings.skipFiller === 'boolean' ? rawSettings.skipFiller : true,
      includeMoviesInTime:
        typeof rawSettings.includeMoviesInTime === 'boolean'
          ? rawSettings.includeMoviesInTime
          : true,
      skipIntroOutro:
        typeof rawSettings.skipIntroOutro === 'boolean' ? rawSettings.skipIntroOutro : true,
      episodesPerDay:
        typeof rawSettings.episodesPerDay === 'number' &&
        Number.isFinite(rawSettings.episodesPerDay)
          ? Math.max(1, Math.min(20, Math.round(rawSettings.episodesPerDay)))
          : 4,
      theme: 'dark',
      revealSpoilers:
        typeof rawSettings.revealSpoilers === 'boolean' ? rawSettings.revealSpoilers : false,
    },
  };
}
