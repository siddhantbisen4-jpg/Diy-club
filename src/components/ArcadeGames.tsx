import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { fetchLeaderboard, postScore, type AuthUser, type GameKey, type ScoreRow } from '../utils/api';
import { diySound } from '../utils/sound';

interface ArcadeGamesProps {
  user: AuthUser | null;
  token: string | null;
  pid: string;
  liveEvent: { game: GameKey; seq: number } | null;
  onUnlockBadge: (id: string) => void;
}

function LeaderboardList({
  game,
  scores,
  offlineBest,
  flash,
}: {
  game: GameKey;
  scores: ScoreRow[] | null;
  offlineBest: number;
  flash: boolean;
}) {
  return (
    <div id={`lb_${game}`} className={flash ? 'flash' : undefined}>
      {scores === null ? (
        <div className="lb-row">
          <span>Offline · your best</span>
          <span>{offlineBest}</span>
        </div>
      ) : scores.length === 0 ? (
        <div className="lb-row">No scores yet — be first!</div>
      ) : (
        scores.slice(0, 5).map((s, i) => (
          <div key={`${s.name}-${s.score}-${i}`} className={`lb-row ${flash ? 'flash' : ''}`} data-g={game}>
            <span>
              {i + 1}. {s.name}
            </span>
            <span>{s.score}</span>
          </div>
        ))
      )}
    </div>
  );
}

export function ArcadeGames({ user, token, pid, liveEvent, onUnlockBadge }: ArcadeGamesProps) {
  const [guestName, setGuestName] = useState(() => {
    try {
      return localStorage.getItem('diyName') || '';
    } catch {
      return '';
    }
  });

  const [boards, setBoards] = useState<Record<GameKey, ScoreRow[] | null>>({
    spark: [],
    memory: [],
    reflex: [],
    builder: [],
  });
  const [offlineBest, setOfflineBest] = useState<Record<GameKey, number>>(() => {
    const read = (g: GameKey) => {
      try {
        return Number(localStorage.getItem(`diyBest_${g}`)) || 0;
      } catch {
        return 0;
      }
    };
    return {
      spark: read('spark'),
      memory: read('memory'),
      reflex: read('reflex'),
      builder: read('builder'),
    };
  });
  const [flashGame, setFlashGame] = useState<GameKey | null>(null);

  const loadBoard = useCallback(async (g: GameKey) => {
    try {
      const list = await fetchLeaderboard(g);
      setBoards((prev) => ({ ...prev, [g]: list }));
    } catch {
      setBoards((prev) => ({ ...prev, [g]: null }));
    }
  }, []);

  useEffect(() => {
    loadBoard('spark');
    loadBoard('memory');
    loadBoard('reflex');
    loadBoard('builder');
  }, [loadBoard]);

  useEffect(() => {
    if (!liveEvent) return;
    loadBoard(liveEvent.game);
    setFlashGame(liveEvent.game);
    const t = setTimeout(() => setFlashGame(null), 500);
    return () => clearTimeout(t);
  }, [liveEvent, loadBoard]);

  const submitScore = useCallback(
    async (game: GameKey, score: number) => {
      try {
        const best = Number(localStorage.getItem(`diyBest_${game}`)) || 0;
        if (score > best) {
          localStorage.setItem(`diyBest_${game}`, String(score));
          setOfflineBest((prev) => ({ ...prev, [game]: score }));
        }
      } catch {
        // ignore
      }
      const playerName = user?.displayName || guestName.trim() || 'Guest';
      try {
        await postScore(token, user ? null : pid, playerName, game, score);
      } catch {
        // ignore offline submit errors
      }
      await loadBoard(game);
    },
    [guestName, loadBoard, pid, token, user],
  );

  // =========================================================
  // 1. SPARK CATCHER
  // =========================================================
  const sparkCvRef = useRef<HTMLCanvasElement | null>(null);
  const [spScore, setSpScore] = useState(0);
  const [spCombo, setSpCombo] = useState(1);
  const [spTime, setSpTime] = useState(30);
  const [spRunning, setSpRunning] = useState(false);
  const [spStartedOnce, setSpStartedOnce] = useState(false);
  const [spMsg, setSpMsg] = useState('');

  const sparkStateRef = useRef({
    targets: [] as { k: 'c' | 'g' | 'x'; x: number; y: number; l: number; m: number; r: number }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; l: number; col: string }[],
    sc: 0,
    cb: 1,
    tl: 30,
    run: false,
    last: 0,
    spawn: 0,
    raf: 0,
  });

  const SPARK_TYPES = {
    c: { col: '#00e5ff', v: 1, r: 26 },
    g: { col: '#ffd166', v: 3, r: 20 },
    x: { col: '#ff4d6d', v: -2, r: 26 },
  } as const;

  const drawSparkFrame = useCallback(
    (t: number) => {
      const cv = sparkCvRef.current;
      if (!cv) return;
      const cx = cv.getContext('2d');
      if (!cx) return;
      const st = sparkStateRef.current;
      const dt = st.last ? Math.min(0.05, (t - st.last) / 1000) : 0;
      st.last = t;

      cx.clearRect(0, 0, 640, 360);
      const g = cx.createLinearGradient(0, 0, 0, 360);
      g.addColorStop(0, '#0a1220');
      g.addColorStop(1, '#05060a');
      cx.fillStyle = g;
      cx.fillRect(0, 0, 640, 360);
      cx.strokeStyle = 'rgba(0,229,255,.06)';
      for (let i = 0; i < 640; i += 40) {
        cx.beginPath();
        cx.moveTo(i, 0);
        cx.lineTo(i, 360);
        cx.stroke();
      }
      for (let i = 0; i < 360; i += 40) {
        cx.beginPath();
        cx.moveTo(0, i);
        cx.lineTo(640, i);
        cx.stroke();
      }

      if (st.run) {
        st.tl -= dt;
        st.spawn -= dt;
        if (st.spawn <= 0) {
          const r = Math.random();
          const k: 'c' | 'g' | 'x' = r < 0.6 ? 'c' : r < 0.8 ? 'g' : 'x';
          const d = SPARK_TYPES[k];
          st.targets.push({
            k,
            x: 40 + Math.random() * 560,
            y: 40 + Math.random() * 280,
            l: 1.6,
            m: 1.6,
            r: d.r,
          });
          st.spawn = Math.max(0.3, 0.7 - (30 - st.tl) * 0.012);
        }
        if (st.tl <= 0) {
          st.run = false;
          setSpRunning(false);
          setSpMsg(`Final score: ${st.sc}`);
          diySound.win();
          submitScore('spark', st.sc);
          onUnlockBadge('first');
          if (st.sc >= 25) onUnlockBadge('curious');
          if (st.sc >= 50) onUnlockBadge('collector');
        }
      }

      st.targets = st.targets.filter((o) => {
        o.l -= dt;
        return o.l > 0;
      });
      for (const o of st.targets) {
        const d = SPARK_TYPES[o.k];
        const f = o.l / o.m;
        const pop = Math.min(1, (o.m - o.l) * 6);
        const gr = cx.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.r * 2 * pop);
        gr.addColorStop(0, d.col);
        gr.addColorStop(0.35, `${d.col}99`);
        gr.addColorStop(1, `${d.col}00`);
        cx.fillStyle = gr;
        cx.beginPath();
        cx.arc(o.x, o.y, o.r * 2 * pop, 0, Math.PI * 2);
        cx.fill();
        cx.strokeStyle = d.col;
        cx.lineWidth = 3;
        cx.beginPath();
        cx.arc(o.x, o.y, o.r * pop, -1.57, -1.57 + Math.PI * 2 * f);
        cx.stroke();
        cx.fillStyle = '#fff';
        cx.font = 'bold 14px sans-serif';
        cx.textAlign = 'center';
        cx.fillText(o.k === 'x' ? '✕' : `+${d.v}`, o.x, o.y + 5);
      }

      st.particles = st.particles.filter((p) => {
        p.l -= dt;
        return p.l > 0;
      });
      for (const p of st.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        cx.globalAlpha = p.l / 0.6;
        cx.fillStyle = p.col;
        cx.beginPath();
        cx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        cx.fill();
      }
      cx.globalAlpha = 1;

      setSpScore(st.sc);
      setSpCombo(st.cb);
      setSpTime(Math.max(0, Math.ceil(st.tl)));

      if (st.run || st.particles.length > 0) {
        st.raf = requestAnimationFrame(drawSparkFrame);
      }
    },
    [onUnlockBadge, submitScore],
  );

  useEffect(() => {
    drawSparkFrame(performance.now());
    return () => cancelAnimationFrame(sparkStateRef.current.raf);
  }, [drawSparkFrame]);

  const startSpark = () => {
    diySound.click();
    const st = sparkStateRef.current;
    st.targets = [];
    st.particles = [];
    st.sc = 0;
    st.cb = 1;
    st.tl = 30;
    st.spawn = 0;
    st.run = true;
    st.last = performance.now();
    setSpMsg('');
    setSpRunning(true);
    setSpStartedOnce(true);
    cancelAnimationFrame(st.raf);
    st.raf = requestAnimationFrame(drawSparkFrame);
  };

  const handleSparkHit = (e: PointerEvent<HTMLCanvasElement>) => {
    const st = sparkStateRef.current;
    const cv = sparkCvRef.current;
    if (!st.run || !cv) return;
    const r = cv.getBoundingClientRect();
    const x = ((e.clientX - r.left) * 640) / r.width;
    const y = ((e.clientY - r.top) * 360) / r.height;
    for (let i = st.targets.length - 1; i >= 0; i--) {
      const o = st.targets[i];
      if (Math.hypot(o.x - x, o.y - y) < o.r + 8) {
        const d = SPARK_TYPES[o.k];
        if (d.v < 0) {
          st.cb = 1;
          st.sc = Math.max(0, st.sc + d.v);
          diySound.bad();
        } else {
          st.sc += d.v * Math.min(st.cb, 5);
          st.cb++;
          diySound.hit();
        }
        for (let k = 0; k < 14; k++) {
          const a = Math.random() * Math.PI * 2;
          const s = 60 + Math.random() * 160;
          st.particles.push({ x: o.x, y: o.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0.6, col: d.col });
        }
        st.targets.splice(i, 1);
        return;
      }
    }
    st.cb = 1;
  };

  // =========================================================
  // 2. MAKER MEMORY
  // =========================================================
  const MEM_EMOJIS = ['🔧', '💡', '✂️', '🔌', '🧲', '♻️', '🎨', '🔩'];
  interface MemCard {
    id: number;
    emoji: string;
    flipped: boolean;
    matched: boolean;
  }
  const [memCards, setMemCards] = useState<MemCard[]>(() =>
    [...MEM_EMOJIS, ...MEM_EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, id) => ({ id, emoji, flipped: false, matched: false })),
  );
  const [memMoves, setMemMoves] = useState(0);
  const [memTime, setMemTime] = useState(0);
  const [memMsg, setMemMsg] = useState('');
  const memOpenRef = useRef<number[]>([]);
  const memLockRef = useRef(false);
  const memFoundRef = useRef(0);
  const memMovesRef = useRef(0);
  const memTimeRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      if (memFoundRef.current < 8) {
        memTimeRef.current += 1;
        setMemTime(memTimeRef.current);
      }
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const resetMemory = (playSound = true) => {
    if (playSound) diySound.click();
    const deck = [...MEM_EMOJIS, ...MEM_EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, id) => ({ id, emoji, flipped: false, matched: false }));
    memOpenRef.current = [];
    memLockRef.current = false;
    memFoundRef.current = 0;
    memMovesRef.current = 0;
    memTimeRef.current = 0;
    setMemCards(deck);
    setMemMoves(0);
    setMemTime(0);
    setMemMsg('');
  };

  const handleMemClick = (idx: number) => {
    if (memLockRef.current) return;
    const target = memCards[idx];
    if (!target || target.flipped || target.matched) return;
    diySound.click();
    const nextCards = memCards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setMemCards(nextCards);
    memOpenRef.current.push(idx);

    if (memOpenRef.current.length === 2) {
      memMovesRef.current += 1;
      const movesNow = memMovesRef.current;
      setMemMoves(movesNow);
      const [aIdx, bIdx] = memOpenRef.current;
      if (nextCards[aIdx].emoji === nextCards[bIdx].emoji) {
        diySound.good();
        memOpenRef.current = [];
        setMemCards((prev) =>
          prev.map((c, i) => (i === aIdx || i === bIdx ? { ...c, matched: true } : c)),
        );
        memFoundRef.current += 1;
        if (memFoundRef.current === 8) {
          const score = Math.max(10, 1000 - movesNow * 25 - memTimeRef.current * 5);
          setMemMsg(`Solved! Score ${score}`);
          diySound.win();
          submitScore('memory', score);
          onUnlockBadge('first');
          onUnlockBadge('maker');
        }
      } else {
        memLockRef.current = true;
        setTimeout(() => {
          setMemCards((prev) =>
            prev.map((c, i) => (i === aIdx || i === bIdx ? { ...c, flipped: false } : c)),
          );
          memOpenRef.current = [];
          memLockRef.current = false;
        }, 800);
      }
    }
  };

  // =========================================================
  // 3. REFLEX RUSH
  // =========================================================
  const [rxRunning, setRxRunning] = useState(false);
  const [rxStartedOnce, setRxStartedOnce] = useState(false);
  const [rxHits, setRxHits] = useState(0);
  const [rxAvg, setRxAvg] = useState<number | null>(null);
  const [rxBest, setRxBest] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('diyBest_reflex_ms')) || 0;
    } catch {
      return 0;
    }
  });
  const [rxLiveIdx, setRxLiveIdx] = useState<number | null>(null);
  const [rxIsBad, setRxIsBad] = useState(false);
  const [rxMsg, setRxMsg] = useState('');

  const rxRef = useRef({
    running: false,
    hits: 0,
    times: [] as number[],
    best: rxBest,
    liveAt: 0,
    bad: false,
    timeout: 0 as unknown as ReturnType<typeof setTimeout>,
  });

  const syncRxHud = () => {
    const st = rxRef.current;
    setRxHits(st.hits);
    const avg = st.times.length ? Math.round(st.times.reduce((a, b) => a + b, 0) / st.times.length) : null;
    setRxAvg(avg);
    setRxBest(st.best);
  };

  const rxNext = useCallback(() => {
    const st = rxRef.current;
    setRxLiveIdx(null);
    setRxIsBad(false);
    if (st.hits >= 20) {
      st.running = false;
      setRxRunning(false);
      const avg = st.times.length ? Math.round(st.times.reduce((a, b) => a + b, 0) / st.times.length) : 1400;
      const score = Math.max(0, 2000 - avg);
      setRxMsg(`Average reaction: ${avg}ms`);
      diySound.win();
      submitScore('reflex', score);
      onUnlockBadge('first');
      if (avg < 500) onUnlockBadge('curious');
      return;
    }
    const nextIdx = Math.floor(Math.random() * 9);
    const isBad = Math.random() < 0.18;
    st.bad = isBad;
    st.liveAt = performance.now();
    setRxLiveIdx(nextIdx);
    setRxIsBad(isBad);
    clearTimeout(st.timeout);
    st.timeout = setTimeout(() => {
      if (!st.running) return;
      if (!isBad) st.times.push(1400);
      st.hits += 1;
      syncRxHud();
      rxNext();
    }, 1400);
  }, [onUnlockBadge, submitScore]);

  useEffect(() => {
    return () => clearTimeout(rxRef.current.timeout);
  }, []);

  const startReflex = () => {
    diySound.click();
    const st = rxRef.current;
    clearTimeout(st.timeout);
    st.running = true;
    st.hits = 0;
    st.times = [];
    setRxRunning(true);
    setRxStartedOnce(true);
    setRxMsg('');
    syncRxHud();
    rxNext();
  };

  const handleRxCellDown = (idx: number) => {
    const st = rxRef.current;
    if (!st.running || rxLiveIdx !== idx) return;
    clearTimeout(st.timeout);
    if (st.bad) {
      diySound.bad();
      st.times.push(1400);
      setRxMsg('Oops — that one was red!');
    } else {
      const ms = Math.round(performance.now() - st.liveAt);
      st.times.push(ms);
      if (!st.best || ms < st.best) {
        st.best = ms;
        try {
          localStorage.setItem('diyBest_reflex_ms', String(ms));
        } catch {
          // ignore
        }
      }
      diySound.hit();
      setRxMsg('');
    }
    st.hits += 1;
    syncRxHud();
    rxNext();
  };

  // =========================================================
  // 4. BUILDER BLITZ
  // =========================================================
  const bbCvRef = useRef<HTMLCanvasElement | null>(null);
  const [bbScore, setBbScore] = useState(0);
  const [bbLives, setBbLives] = useState(3);
  const [bbTime, setBbTime] = useState(45);
  const [bbRunning, setBbRunning] = useState(false);
  const [bbStartedOnce, setBbStartedOnce] = useState(false);
  const [bbMsg, setBbMsg] = useState('');

  const BB_PARTS: [string, string][] = [
    ['🔩', '#00e5ff'],
    ['🔌', '#ffd166'],
    ['🧲', '#8b5cf6'],
    ['✂️', '#10b981'],
  ];

  interface BbItem {
    x: number;
    y: number;
    vy: number;
    icon: string;
    col: string;
    r: number;
    dragging: boolean;
  }

  const bbStateRef = useRef({
    slots: BB_PARTS.map((p, i) => ({ x: i * (340 / 4) + 340 / 8, y: 320, r: 26, icon: p[0], col: p[1] })),
    items: [] as BbItem[],
    score: 0,
    lives: 3,
    time: 45,
    run: false,
    last: 0,
    spawn: 0,
    raf: 0,
    drag: null as BbItem | null,
  });

  const drawBbFrame = useCallback(
    (t: number) => {
      const cv = bbCvRef.current;
      if (!cv) return;
      const cx = cv.getContext('2d');
      if (!cx) return;
      const st = bbStateRef.current;
      const dt = st.last ? Math.min(0.05, (t - st.last) / 1000) : 0;
      st.last = t;

      cx.clearRect(0, 0, 340, 340);
      const g = cx.createLinearGradient(0, 0, 0, 340);
      g.addColorStop(0, '#0a1220');
      g.addColorStop(1, '#05060a');
      cx.fillStyle = g;
      cx.fillRect(0, 0, 340, 340);
      cx.strokeStyle = 'rgba(255,255,255,.08)';
      cx.beginPath();
      cx.moveTo(0, 300);
      cx.lineTo(340, 300);
      cx.stroke();

      st.slots.forEach((s) => {
        cx.beginPath();
        cx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        cx.strokeStyle = s.col;
        cx.lineWidth = 2;
        cx.stroke();
        cx.fillStyle = `${s.col}22`;
        cx.fill();
        cx.font = '20px sans-serif';
        cx.textAlign = 'center';
        cx.fillText(s.icon, s.x, s.y + 7);
      });

      if (st.run) {
        st.time -= dt;
        st.spawn -= dt;
        if (st.spawn <= 0) {
          const p = BB_PARTS[Math.floor(Math.random() * BB_PARTS.length)];
          st.items.push({
            x: 30 + Math.random() * 280,
            y: -20,
            vy: 40 + Math.random() * 30,
            icon: p[0],
            col: p[1],
            r: 18,
            dragging: false,
          });
          st.spawn = Math.max(0.5, 1.3 - (45 - st.time) * 0.01);
        }
        if (st.time <= 0 || st.lives <= 0) {
          st.run = false;
          setBbRunning(false);
          setBbMsg(`Final score: ${st.score}`);
          diySound.win();
          submitScore('builder', st.score);
          onUnlockBadge('first');
          if (st.score >= 80) onUnlockBadge('maker');
          if (st.score >= 150) onUnlockBadge('collector');
          return;
        }
      }

      for (let i = st.items.length - 1; i >= 0; i--) {
        const it = st.items[i];
        if (!it.dragging) it.y += it.vy * dt;
        if (!it.dragging && it.y > 340) {
          st.items.splice(i, 1);
          st.lives -= 1;
          diySound.bad();
          setBbLives(st.lives);
          continue;
        }
        cx.beginPath();
        cx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        cx.fillStyle = `${it.col}33`;
        cx.fill();
        cx.strokeStyle = it.col;
        cx.lineWidth = 2;
        cx.stroke();
        cx.font = '18px sans-serif';
        cx.textAlign = 'center';
        cx.fillText(it.icon, it.x, it.y + 6);
      }

      setBbScore(st.score);
      setBbTime(Math.max(0, Math.ceil(st.time)));
      if (st.run) {
        st.raf = requestAnimationFrame(drawBbFrame);
      }
    },
    [onUnlockBadge, submitScore],
  );

  useEffect(() => {
    drawBbFrame(performance.now());
    return () => cancelAnimationFrame(bbStateRef.current.raf);
  }, [drawBbFrame]);

  const startBuilder = () => {
    diySound.click();
    const st = bbStateRef.current;
    st.items = [];
    st.score = 0;
    st.lives = 3;
    st.time = 45;
    st.spawn = 0;
    st.run = true;
    st.last = performance.now();
    st.drag = null;
    setBbLives(3);
    setBbScore(0);
    setBbTime(45);
    setBbMsg('');
    setBbRunning(true);
    setBbStartedOnce(true);
    cancelAnimationFrame(st.raf);
    st.raf = requestAnimationFrame(drawBbFrame);
  };

  const getBbPos = (e: PointerEvent<HTMLCanvasElement>) => {
    const cv = bbCvRef.current!;
    const r = cv.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * 340) / r.width,
      y: ((e.clientY - r.top) * 340) / r.height,
    };
  };

  const handleBbDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const st = bbStateRef.current;
    if (!st.run) return;
    const p = getBbPos(e);
    for (let i = st.items.length - 1; i >= 0; i--) {
      const it = st.items[i];
      if (Math.hypot(it.x - p.x, it.y - p.y) < it.r + 10) {
        it.dragging = true;
        st.drag = it;
        break;
      }
    }
  };

  const handleBbMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const st = bbStateRef.current;
    if (!st.drag) return;
    const p = getBbPos(e);
    st.drag.x = p.x;
    st.drag.y = p.y;
  };

  const handleBbRelease = () => {
    const st = bbStateRef.current;
    if (!st.drag) return;
    const it = st.drag;
    st.drag = null;
    it.dragging = false;
    const slot = st.slots.find((s) => Math.hypot(s.x - it.x, s.y - it.y) < s.r + 14);
    const idx = st.items.indexOf(it);
    if (slot) {
      if (slot.icon === it.icon) {
        st.score += 10;
        diySound.good();
      } else {
        st.score = Math.max(0, st.score - 3);
        st.lives -= 1;
        diySound.bad();
        setBbLives(st.lives);
      }
      if (idx > -1) st.items.splice(idx, 1);
    }
  };

  return (
    <section id="arcade" className="py-8 px-4 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold tracking-[0.25em] text-accentCyan uppercase">🕹️ ARCADE</span>
          <h3 className="font-display text-2xl md:text-3xl font-black text-white mt-1">Playable Games</h3>
        </div>
        {!user && (
          <label className="text-xs text-slate-400" id="guestNameWrap">
            Player{' '}
            <input
              id="arcName"
              className="arc-in"
              maxLength={16}
              placeholder="Your name"
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                try {
                  localStorage.setItem('diyName', e.target.value);
                } catch {
                  // ignore
                }
              }}
            />
          </label>
        )}
      </div>

      <div className="arc-wrap md:grid-cols-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
        {/* SPARK CATCHER */}
        <div className="arc-card">
          <span className="ix-pill">⚡ SPARK CATCHER · 30s</span>
          <p className="text-slate-400 text-xs mt-2">
            Tap cyan +1, gold +3. Avoid red scrap (−2). Keep the combo alive!
          </p>
          <div className="arc-hud">
            <span>
              Score <b id="spS">{spScore}</b>
            </span>
            <span>
              Combo <b id="spC">x{spCombo}</b>
            </span>
            <span>
              Time <b id="spT">{spTime}</b>
            </span>
          </div>
          <canvas
            id="sparkCv"
            ref={sparkCvRef}
            width={640}
            height={360}
            onPointerDown={handleSparkHit}
          />
          <div className="flex items-center justify-between mt-3">
            <button id="spGo" type="button" className="arc-btn" onClick={startSpark}>
              {spRunning ? 'Playing…' : spStartedOnce ? 'Play again ▶' : 'Start ▶'}
            </button>
            <span id="spMsg" className="text-xs text-accentGold">
              {spMsg}
            </span>
          </div>
          <h4 className="text-xs font-bold text-slate-400 mt-4 mb-1">
            🏆 LEADERBOARD <span className="live-dot on" style={{ width: 6, height: 6 }} />
          </h4>
          <LeaderboardList
            game="spark"
            scores={boards.spark}
            offlineBest={offlineBest.spark}
            flash={flashGame === 'spark'}
          />
        </div>

        {/* MAKER MEMORY */}
        <div className="arc-card">
          <span className="ix-pill">🧠 MAKER MEMORY</span>
          <p className="text-slate-400 text-xs mt-2">
            Match all 8 pairs of maker tools in as few moves as possible.
          </p>
          <div className="arc-hud">
            <span>
              Moves <b id="mmM">{memMoves}</b>
            </span>
            <span>
              Time <b id="mmT">{memTime}</b>s
            </span>
            <button id="mmGo" type="button" className="arc-btn" style={{ padding: '.4rem 1rem' }} onClick={() => resetMemory(true)}>
              New game
            </button>
          </div>
          <div id="mmGrid" className="mem-grid">
            {memCards.map((c, idx) => (
              <div
                key={c.id}
                className={`mem-c ${c.flipped ? 'on' : ''} ${c.matched ? 'ok' : ''}`}
                onClick={() => handleMemClick(idx)}
              >
                <div className="mem-in">
                  <div className="mem-f">DIY</div>
                  <div className="mem-b">{c.emoji}</div>
                </div>
              </div>
            ))}
          </div>
          <p id="mmMsg" className="text-xs text-accentGold mt-3 min-h-4 text-center">
            {memMsg}
          </p>
          <h4 className="text-xs font-bold text-slate-400 mt-3 mb-1">🏆 LEADERBOARD</h4>
          <LeaderboardList
            game="memory"
            scores={boards.memory}
            offlineBest={offlineBest.memory}
            flash={flashGame === 'memory'}
          />
        </div>

        {/* REFLEX RUSH */}
        <div className="arc-card">
          <span className="ix-pill">🎯 REFLEX RUSH · 20 hits</span>
          <p className="text-slate-400 text-xs mt-2">
            Tap the glowing cyan cell the instant it lights up. Red means don&apos;t tap — misses cost time.
          </p>
          <div className="arc-hud">
            <span>
              Hits <b id="rxH">{rxHits}</b>/20
            </span>
            <span>
              Avg <b id="rxA">{rxAvg === null ? '–' : rxAvg}</b>ms
            </span>
            <span>
              Best <b id="rxB">{rxBest || '–'}</b>ms
            </span>
          </div>
          <div id="rxPad" className="rx-pad">
            {Array.from({ length: 9 }, (_, i) => (
              <div
                key={i}
                className={`rx-cell ${rxLiveIdx === i ? `live ${rxIsBad ? 'bad' : ''}` : ''}`}
                onPointerDown={() => handleRxCellDown(i)}
              />
            ))}
          </div>
          <div className="flex items-center justify-between mt-3">
            <button id="rxGo" type="button" className="arc-btn" onClick={startReflex}>
              {rxRunning ? 'Playing…' : rxStartedOnce ? 'Play again ▶' : 'Start ▶'}
            </button>
            <span id="rxMsg" className="text-xs text-accentGold">
              {rxMsg}
            </span>
          </div>
          <h4 className="text-xs font-bold text-slate-400 mt-4 mb-1">🏆 LEADERBOARD</h4>
          <LeaderboardList
            game="reflex"
            scores={boards.reflex}
            offlineBest={offlineBest.reflex}
            flash={flashGame === 'reflex'}
          />
        </div>

        {/* BUILDER BLITZ */}
        <div className="arc-card">
          <span className="ix-pill">🛠️ BUILDER BLITZ · 45s</span>
          <p className="text-slate-400 text-xs mt-2">
            Drag falling parts onto the matching build slot before they hit the ground.
          </p>
          <div className="arc-hud">
            <span>
              Score <b id="bbS">{bbScore}</b>
            </span>
            <span>
              Lives <b id="bbL">{bbLives}</b>
            </span>
            <span>
              Time <b id="bbT">{bbTime}</b>
            </span>
          </div>
          <div className="bb-wrap">
            <canvas
              id="bbCv"
              ref={bbCvRef}
              width={340}
              height={340}
              onPointerDown={handleBbDown}
              onPointerMove={handleBbMove}
              onPointerUp={handleBbRelease}
              onPointerLeave={handleBbRelease}
            />
          </div>
          <div className="flex items-center justify-between mt-3">
            <button id="bbGo" type="button" className="arc-btn" onClick={startBuilder}>
              {bbRunning ? 'Playing…' : bbStartedOnce ? 'Play again ▶' : 'Start ▶'}
            </button>
            <span id="bbMsg" className="text-xs text-accentGold">
              {bbMsg}
            </span>
          </div>
          <h4 className="text-xs font-bold text-slate-400 mt-4 mb-1">🏆 LEADERBOARD</h4>
          <LeaderboardList
            game="builder"
            scores={boards.builder}
            offlineBest={offlineBest.builder}
            flash={flashGame === 'builder'}
          />
        </div>
      </div>
    </section>
  );
}
