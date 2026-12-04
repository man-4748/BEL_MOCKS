import { AuthUser } from '../types';

const USERS_KEY = 'bel_mech_users_v1';
const SESSION_KEY = 'bel_mech_session_v1';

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
  return { ok: true, user: authUser };
}
