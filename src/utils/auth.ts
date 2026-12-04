import { AccountActivitySummary, ActivityEvent, AuthUser, ExamResult } from '../types';

const USERS_KEY = 'bel_mech_users_v1';
const SESSION_KEY = 'bel_mech_session_v1';
const ACTIVITY_LOG_KEY = 'bel_mech_activity_log_v1';
const HISTORY_KEY_PREFIX = 'bel_mech_attempt_history_v1';

interface StoredUser {
  username: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

export function isGauriUser(user: AuthUser | null): boolean {
  return Boolean(user && user.username.trim().toLowerCase() === 'gauri');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt.toLowerCase()}::${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash if WebCrypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

async function ensureSeedUsers(): Promise<StoredUser[]> {
  let users: StoredUser[] = [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) users = JSON.parse(raw);
  } catch {
    users = [];
  }

  const hasGauri = users.some((u) => u.username.toLowerCase() === 'gauri');
  const hasAspirant = users.some((u) => u.username.toLowerCase() === 'aspirant');

  if (!hasGauri) {
    users.push({
      username: 'gauri',
      displayName: 'Gauri',
      passwordHash: await hashPassword('gauri123', 'gauri'),
      createdAt: new Date().toISOString(),
    });
  }
  if (!hasAspirant) {
    users.push({
      username: 'aspirant',
      displayName: 'BEL Aspirant',
      passwordHash: await hashPassword('bel2026', 'aspirant'),
      createdAt: new Date().toISOString(),
    });
  }

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return users;
}

export function getSavedSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function saveSession(user: AuthUser | null): void {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export async function loginWithCredentials(
  usernameInput: string,
  password: string
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const username = usernameInput.trim().toLowerCase();
  if (!username || !password) {
    return { ok: false, error: 'Please enter both username and password.' };
  }

  const users = await ensureSeedUsers();
  const matched = users.find((u) => u.username.toLowerCase() === username);
  if (!matched) {
    return { ok: false, error: 'Account not found. Please check your username or create an account.' };
  }

  const candidateHash = await hashPassword(password, matched.username);
  if (candidateHash !== matched.passwordHash) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  const authUser: AuthUser = {
    username: matched.username,
    displayName: matched.displayName,
  };
  saveSession(authUser);
  appendActivityEvent({
    type: 'login',
    username: authUser.username,
    displayName: authUser.displayName,
  });
  return { ok: true, user: authUser };
}

export async function registerAccount(
  usernameInput: string,
  displayNameInput: string,
  password: string
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const username = usernameInput.trim().toLowerCase();
  const displayName = displayNameInput.trim() || usernameInput.trim();

  if (!/^[a-z0-9_.-]{3,24}$/.test(username)) {
    return {
      ok: false,
      error: 'Username must be 3–24 characters (letters, numbers, _, ., -).',
    };
  }
  if (password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters long.' };
  }

  const users = await ensureSeedUsers();
  if (users.some((u) => u.username.toLowerCase() === username)) {
    return { ok: false, error: 'Username already exists. Please sign in instead.' };
  }

  const newUser: StoredUser = {
    username,
    displayName,
    passwordHash: await hashPassword(password, username),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const authUser: AuthUser = { username, displayName };
  saveSession(authUser);
  appendActivityEvent({
    type: 'register',
    username: authUser.username,
    displayName: authUser.displayName,
  });
  return { ok: true, user: authUser };
}

function appendActivityEvent(
  event: Omit<ActivityEvent, 'id' | 'timestamp'>
): void {
  try {
    const existing = getActivityLog();
    const next: ActivityEvent = {
      ...event,
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify([next, ...existing].slice(0, 200)));
  } catch {
    // Ignore storage quota issues
  }
}

export function recordExamAttemptEvent(
  user: AuthUser,
  paperTitle: string,
  examYear: string,
  netScore: number,
  maxMarks: number,
  accuracyPct: number
): void {
  appendActivityEvent({
    type: 'exam_submitted',
    username: user.username,
    displayName: user.displayName,
    paperTitle,
    examYear,
    netScore,
    maxMarks,
    accuracyPct,
  });
}

export function getActivityLog(): ActivityEvent[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_LOG_KEY);
    return raw ? (JSON.parse(raw) as ActivityEvent[]) : [];
  } catch {
    return [];
  }
}

export function clearActivityLog(): void {
  localStorage.removeItem(ACTIVITY_LOG_KEY);
}

function readUserHistory(username: string): ExamResult[] {
  try {
    const key = `${HISTORY_KEY_PREFIX}_${username.trim().toLowerCase()}`;
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as ExamResult[];
    if (username.trim().toLowerCase() === 'gauri') {
      const legacy = localStorage.getItem(HISTORY_KEY_PREFIX);
      return legacy ? (JSON.parse(legacy) as ExamResult[]) : [];
    }
    return [];
  } catch {
    return [];
  }
}

export async function getAccountActivitySummaries(): Promise<AccountActivitySummary[]> {
  const users = await ensureSeedUsers();
  const events = getActivityLog();

  // Strip passwordHash strictly; only return non-sensitive account & test metadata
  return users.map((u) => {
    const uname = u.username.toLowerCase();
    const signIns = events.filter(
      (e) => e.username.toLowerCase() === uname && (e.type === 'login' || e.type === 'register')
    );
    const history = readUserHistory(uname);
    const bestScore =
      history.length > 0 ? Math.max(...history.map((h) => h.netScore)) : null;

    return {
      username: u.username,
      displayName: u.displayName,
      createdAt: u.createdAt,
      signInCount: signIns.length,
      lastSignInAt: signIns.length > 0 ? signIns[0].timestamp : null,
      attemptsCount: history.length,
      bestScore,
    };
  });
}
