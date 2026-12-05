import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import { WebSocket, WebSocketServer } from 'ws';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type GameKey = 'spark' | 'memory' | 'reflex' | 'builder';

interface UserRecord {
  username: string;
  displayName: string;
  passwordHash: string;
  isAdmin: boolean;
}

interface SessionRecord {
  username: string;
  displayName: string;
  isAdmin: boolean;
}

interface ScoreEntry {
  name: string;
  game: GameKey;
  score: number;
  date: string;
}

interface RegistrationEntry {
  fullName: string;
  contact: string;
  branchYear: string;
  domain: string;
  date: string;
}

const VALID_GAMES = new Set<GameKey>(['spark', 'memory', 'reflex', 'builder']);

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(secret, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const users = new Map<string, UserRecord>();
const sessions = new Map<string, SessionRecord>();
const playerStates = new Map<string, Record<string, unknown>>();
const scores: ScoreEntry[] = [];
const registrations: RegistrationEntry[] = [];
let claimedAdminHash: string | null = null;

function getSession(req: Request): SessionRecord | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  return sessions.get(token) ?? null;
}

function getStateKey(req: Request, pidInput?: unknown): string | null {
  const session = getSession(req);
  if (session) return `user:${session.username}`;
  const pid = typeof pidInput === 'string' ? pidInput.trim() : '';
  if (!pid || pid.length > 128) return null;
  return `pid:${pid}`;
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  app.use(express.json({ limit: '100kb' }));

  function broadcast(payload: unknown) {
    const raw = JSON.stringify(payload);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(raw);
      }
    }
  }

  wss.on('connection', (ws) => {
    ws.send(JSON.stringify({ type: 'presence', onlineNow: wss.clients.size }));
    broadcast({ type: 'presence', onlineNow: wss.clients.size });
    ws.on('close', () => {
      broadcast({ type: 'presence', onlineNow: wss.clients.size });
    });
  });

  app.get('/api/state', (req: Request, res: Response) => {
    const key = getStateKey(req, req.query.pid);
    if (!key) {
      res.status(400).json({ error: 'Missing player id or session' });
      return;
    }
    res.json({ state: playerStates.get(key) ?? {} });
  });

  app.post('/api/state', (req: Request, res: Response) => {
    const body = req.body as { pid?: unknown; state?: unknown } | undefined;
    const key = getStateKey(req, body?.pid);
    if (!key) {
      res.status(400).json({ error: 'Missing player id or session' });
      return;
    }
    if (!body || typeof body.state !== 'object' || body.state === null || Array.isArray(body.state)) {
      res.status(400).json({ error: 'Invalid state payload' });
      return;
    }
    const existing = playerStates.get(key) ?? {};
    const merged = { ...existing, ...(body.state as Record<string, unknown>) };
    playerStates.set(key, merged);
    res.json({ ok: true, state: merged });
  });

  app.post('/api/signup', (req: Request, res: Response) => {
    const body = req.body as { username?: unknown; password?: unknown; displayName?: unknown } | undefined;
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const rawDisplay = typeof body?.displayName === 'string' ? body.displayName.trim() : '';

    if (!username || username.length < 2 || username.length > 32 || !/^[a-z0-9_.-]+$/.test(username)) {
      res.status(400).json({ error: 'Username must be 2-32 letters, numbers, or _.-' });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 4 characters' });
      return;
    }
    if (users.has(username)) {
      res.status(409).json({ error: 'Username already exists' });
      return;
    }

    const displayName = (rawDisplay || username).slice(0, 20);
    const isAdmin = users.size === 0;
    const record: UserRecord = {
      username,
      displayName,
      passwordHash: hashSecret(password),
      isAdmin,
    };
    users.set(username, record);

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { username, displayName, isAdmin });
    res.status(201).json({ token, username, displayName, isAdmin });
  });

  app.post('/api/login', (req: Request, res: Response) => {
    const body = req.body as { username?: unknown; password?: unknown } | undefined;
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    const record = users.get(username);
    if (!record || !verifySecret(password, record.passwordHash)) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, {
      username: record.username,
      displayName: record.displayName,
      isAdmin: record.isAdmin,
    });
    res.json({
      token,
      username: record.username,
      displayName: record.displayName,
      isAdmin: record.isAdmin,
    });
  });

  app.post('/api/logout', (req: Request, res: Response) => {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      sessions.delete(auth.slice(7).trim());
    }
    res.json({ ok: true });
  });

  app.get('/api/leaderboard', (req: Request, res: Response) => {
    const game = typeof req.query.game === 'string' ? (req.query.game as GameKey) : 'spark';
    if (!VALID_GAMES.has(game)) {
      res.status(400).json({ error: 'Unknown game' });
      return;
    }
    const filtered = scores
      .filter((s) => s.game === game)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    res.json({ scores: filtered });
  });

  app.post('/api/score', (req: Request, res: Response) => {
    const body = req.body as { name?: unknown; game?: unknown; score?: unknown } | undefined;
    const session = getSession(req);
    const game = typeof body?.game === 'string' ? (body.game as GameKey) : null;
    const rawScore = typeof body?.score === 'number' ? body.score : Number(body?.score);
    if (!game || !VALID_GAMES.has(game) || !Number.isFinite(rawScore) || rawScore < 0) {
      res.status(400).json({ error: 'Invalid score submission' });
      return;
    }

    const rawName = session
      ? session.displayName
      : typeof body?.name === 'string'
        ? body.name.trim()
        : '';
    const name = (rawName || 'Guest').slice(0, 20);
    const score = Math.round(rawScore);

    const entry: ScoreEntry = {
      name,
      game,
      score,
      date: new Date().toISOString(),
    };
    scores.push(entry);
    if (scores.length > 500) {
      scores.splice(0, scores.length - 500);
    }

    broadcast({ type: 'score', game, name, score });
    res.status(201).json({ ok: true, entry });
  });

  app.post('/api/register', (req: Request, res: Response) => {
    const body = req.body as {
      fullName?: unknown;
      contact?: unknown;
      branchYear?: unknown;
      domain?: unknown;
    } | undefined;
    const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
    const contact = typeof body?.contact === 'string' ? body.contact.trim() : '';
    const branchYear = typeof body?.branchYear === 'string' ? body.branchYear.trim() : '';
    const domain = typeof body?.domain === 'string' ? body.domain.trim() : 'tech';

    if (!fullName || !contact || !branchYear) {
      res.status(400).json({ error: 'Please complete all required registration fields' });
      return;
    }

    const entry: RegistrationEntry = {
      fullName: fullName.slice(0, 120),
      contact: contact.slice(0, 120),
      branchYear: branchYear.slice(0, 120),
      domain: domain.slice(0, 40),
      date: new Date().toISOString(),
    };
    registrations.push(entry);
    res.status(201).json({ ok: true });
  });

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envKey = (process.env.ADMIN_KEY ?? '').trim();
    res.json({
      configured: Boolean(envKey || claimedAdminHash),
      usesEnvKey: Boolean(envKey),
    });
  });

  app.post('/api/admin/claim', (req: Request, res: Response) => {
    const envKey = (process.env.ADMIN_KEY ?? '').trim();
    if (envKey) {
      res.status(403).json({ error: 'Admin key is configured via environment secret' });
      return;
    }
    if (claimedAdminHash) {
      res.status(409).json({ error: 'Admin key has already been claimed' });
      return;
    }
    const body = req.body as { key?: unknown } | undefined;
    const key = typeof body?.key === 'string' ? body.key.trim() : '';
    if (key.length < 4 || key.length > 128) {
      res.status(400).json({ error: 'Choose an admin key of at least 4 characters' });
      return;
    }
    claimedAdminHash = hashSecret(key);
    res.status(201).json({ ok: true });
  });

  app.get('/api/admin/overview', (req: Request, res: Response) => {
    const envKey = (process.env.ADMIN_KEY ?? '').trim();
    const providedKey = typeof req.headers['x-admin-key'] === 'string' ? req.headers['x-admin-key'].trim() : '';
    const session = getSession(req);

    let authorized = false;
    if (envKey) {
      authorized = Boolean(providedKey && safeCompareStrings(providedKey, envKey));
    } else if (claimedAdminHash && providedKey) {
      authorized = verifySecret(providedKey, claimedAdminHash);
    } else if (!claimedAdminHash && session?.isAdmin) {
      authorized = true;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid or missing admin key' });
      return;
    }

    const recent = [...scores].reverse().slice(0, 20);
    res.json({
      totalUsers: users.size,
      totalScores: scores.length,
      onlineNow: wss.clients.size,
      totalRegistrations: registrations.length,
      recent,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`DIY Club GHRCEM server running on http://localhost:${port}`);
  });
}

startServer();
