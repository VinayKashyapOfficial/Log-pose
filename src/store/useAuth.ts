import { useCallback, useState } from 'react';
import {
  PBKDF2_ITERATIONS,
  derivePasswordHashPBKDF2,
  deriveVaultKey,
  hasOwn,
  hasWebCrypto,
  randomHex,
  safeJsonParse,
  timingSafeEqual,
  validateNewPassword,
} from '../utils/crypto';

const ACCOUNTS_KEY = 'one_piece_log_pose_accounts_v2';
const LOCKOUT_KEY = 'one_piece_log_pose_lockout_v2';
const MAX_FAILED_BEFORE_LOCK = 3;
const LOCK_DURATION_MS = 5 * 60_000; // 5 minutes
const DUMMY_SALT = '00000000000000000000000000000000';

interface StoredLocalAccount {
  id: string;
  email: string;
  displayLabel: string;
  salt: string;
  dataSalt: string;
  iterations: number;
  passwordHash: string;
  createdAt: string;
}

interface LockoutEntry {
  fails: number;
  lockedUntil: number;
}

export interface AuthSession {
  userId: string;
  email: string;
  displayLabel: string;
  vaultKey: CryptoKey;
}

export type AuthResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function makeDisplayLabel(email: string): string {
  const prefix = email.split('@')[0] || 'pirate';
  return prefix.slice(0, 24);
}

function formatLockTime(ms: number): string {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${secs.toString().padStart(2, '0')}s` : `${secs}s`;
}

function readAccounts(): Record<string, StoredLocalAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = safeJsonParse<unknown>(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, StoredLocalAccount> = Object.create(null);
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
      const rec = v as Partial<StoredLocalAccount>;
      if (
        typeof rec.id === 'string' &&
        typeof rec.email === 'string' &&
        typeof rec.salt === 'string' &&
        typeof rec.dataSalt === 'string' &&
        typeof rec.passwordHash === 'string' &&
        typeof rec.iterations === 'number' &&
        Number.isFinite(rec.iterations) &&
        rec.iterations >= 100_000
      ) {
        out[k] = {
          id: rec.id,
          email: rec.email,
          displayLabel: typeof rec.displayLabel === 'string' ? rec.displayLabel : makeDisplayLabel(rec.email),
          salt: rec.salt,
          dataSalt: rec.dataSalt,
          iterations: rec.iterations,
          passwordHash: rec.passwordHash,
          createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : '',
        };
      }
    }
    return out;
  } catch {
    return Object.create(null);
  }
}

function writeAccounts(accounts: Record<string, StoredLocalAccount>): boolean {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    return true;
  } catch {
    return false;
  }
}

function readLockouts(): Record<string, LockoutEntry> {
  try {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    if (!raw) return {};
    const parsed = safeJsonParse<unknown>(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, LockoutEntry>)
      : {};
  } catch {
    return {};
  }
}

function writeLockouts(lockouts: Record<string, LockoutEntry>): void {
  try {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(lockouts));
  } catch {
    // ignore storage errors
  }
}

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const initializing = false;

  const register = useCallback(async (rawEmail: string, password: string): Promise<AuthResult> => {
    if (!hasWebCrypto()) {
      return { ok: false, error: 'Your browser does not support secure local encryption.' };
    }

    const email = normalizeEmail(rawEmail);
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    const label = makeDisplayLabel(email);
    const pwError = validateNewPassword(label, password);
    if (pwError) {
      return { ok: false, error: pwError };
    }
    if (password.trim().toLowerCase() === email) {
      return { ok: false, error: 'Password cannot match your email address.' };
    }

    const accounts = readAccounts();
    if (hasOwn(accounts, email)) {
      return { ok: false, error: 'An account with this email already exists on this device. Try signing in.' };
    }

    const id = randomHex(16);
    const salt = randomHex(16);
    const dataSalt = randomHex(16);
    const [passwordHash, vaultKey] = await Promise.all([
      derivePasswordHashPBKDF2(salt, password, PBKDF2_ITERATIONS),
      deriveVaultKey(dataSalt, password, PBKDF2_ITERATIONS),
    ]);

    accounts[email] = {
      id,
      email,
      displayLabel: label,
      salt,
      dataSalt,
      iterations: PBKDF2_ITERATIONS,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    if (!writeAccounts(accounts)) {
      return { ok: false, error: 'Could not save account on this device. Browser storage may be full or blocked.' };
    }

    setSession({
      userId: id,
      email,
      displayLabel: label,
      vaultKey,
    });
    return { ok: true };
  }, []);

  const signIn = useCallback(async (rawEmail: string, password: string): Promise<AuthResult> => {
    if (!hasWebCrypto()) {
      return { ok: false, error: 'Your browser does not support secure local encryption.' };
    }

    const email = normalizeEmail(rawEmail);
    if (!EMAIL_RE.test(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const lockouts = readLockouts();
    const entry = hasOwn(lockouts, email) ? lockouts[email] : undefined;
    const now = Date.now();
    if (entry && Number.isFinite(entry.lockedUntil) && entry.lockedUntil > now) {
      return {
        ok: false,
        error: `Locked for safety purposes. Try again in ${formatLockTime(entry.lockedUntil - now)}.`,
      };
    }

    const accounts = readAccounts();
    const account = hasOwn(accounts, email) ? accounts[email] : undefined;

    // Run PBKDF2 even when the account doesn't exist to avoid leaking account existence via timing.
    const computedHash = await derivePasswordHashPBKDF2(
      account ? account.salt : DUMMY_SALT,
      password,
      account ? account.iterations : PBKDF2_ITERATIONS
    );

    const valid = Boolean(account && timingSafeEqual(computedHash, account.passwordHash));
    if (!valid || !account) {
      const curLock = hasOwn(lockouts, email) ? lockouts[email] : undefined;
      const safeFails = curLock && Number.isFinite(curLock.fails) ? curLock.fails : 0;
      const prevFails =
        curLock &&
        Number.isFinite(curLock.lockedUntil) &&
        curLock.lockedUntil <= Date.now() &&
        safeFails >= MAX_FAILED_BEFORE_LOCK
          ? 0
          : safeFails;
      const fails = prevFails + 1;
      let lockedUntil = 0;
      if (fails >= MAX_FAILED_BEFORE_LOCK) {
        lockedUntil = Date.now() + LOCK_DURATION_MS;
      }
      lockouts[email] = { fails, lockedUntil };
      writeLockouts(lockouts);

      if (lockedUntil > 0) {
        return {
          ok: false,
          error: `Locked for safety purposes. Try again in ${formatLockTime(lockedUntil - Date.now())}.`,
        };
      }
      return { ok: false, error: 'Invalid email or password.' };
    }

    if (hasOwn(lockouts, email)) {
      delete lockouts[email];
      writeLockouts(lockouts);
    }

    const vaultKey = await deriveVaultKey(account.dataSalt, password, account.iterations);
    setSession({
      userId: account.id,
      email: account.email,
      displayLabel: account.displayLabel,
      vaultKey,
    });
    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    setSession(null);
  }, []);

  return {
    session,
    initializing,
    register,
    signIn,
    signOut,
  };
}
