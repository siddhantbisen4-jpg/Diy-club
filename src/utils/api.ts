export type GameKey = 'spark' | 'memory' | 'reflex' | 'builder';

export interface AuthUser {
  username: string;
  displayName: string;
  isAdmin: boolean;
}

export interface ScoreRow {
  name: string;
  score: number;
  game?: GameKey;
  date?: string;
}

export interface PlayLabState {
  build?: boolean;
  click?: boolean;
  hover?: boolean;
  reduced?: boolean;
  badges?: Record<string, boolean>;
}

export const STATE_STORAGE_KEY = 'diyClubPlayLabStateV1';

export function getPlayerId(): string {
  try {
    let pid = localStorage.getItem('diyPid');
    if (!pid) {
      pid = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}${Math.random().toString(36).slice(2)}`;
      localStorage.setItem('diyPid', pid);
    }
    return pid;
  } catch {
    return 'guest';
  }
}

export function loadLocalPlayLabState(): PlayLabState {
  const defaults: PlayLabState = {
    build: true,
    click: true,
    hover: true,
    reduced: typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
    badges: { first: true },
  };
  try {
    const parsed = JSON.parse(localStorage.getItem(STATE_STORAGE_KEY) || '{}') as PlayLabState;
    return {
      ...defaults,
      ...parsed,
      badges: { first: true, ...(parsed.badges || {}) },
    };
  } catch {
    return defaults;
  }
}

export function saveLocalPlayLabState(state: PlayLabState) {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function authHeaders(token: string | null): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function fetchServerState(token: string | null, pid: string): Promise<PlayLabState | null> {
  try {
    const url = token ? '/api/state' : `/api/state?pid=${encodeURIComponent(pid)}`;
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { state?: PlayLabState };
    return data.state ?? null;
  } catch {
    return null;
  }
}

export async function pushServerState(token: string | null, pid: string, state: PlayLabState): Promise<void> {
  try {
    await fetch('/api/state', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ pid, state }),
    });
  } catch {
    // ignore offline sync failures
  }
}

export async function fetchLeaderboard(game: GameKey): Promise<ScoreRow[]> {
  const res = await fetch(`/api/leaderboard?game=${encodeURIComponent(game)}`);
  if (!res.ok) throw new Error('Failed to load leaderboard');
  const data = (await res.json()) as { scores?: ScoreRow[] };
  return data.scores ?? [];
}

export async function postScore(
  token: string | null,
  pid: string | null,
  name: string,
  game: GameKey,
  score: number,
): Promise<void> {
  await fetch('/api/score', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ pid, name, game, score }),
  });
}
