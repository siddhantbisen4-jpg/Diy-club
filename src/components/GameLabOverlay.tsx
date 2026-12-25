import { useCallback, useEffect, useRef, useState } from 'react';
import {
  authHeaders,
  fetchServerState,
  getPlayerId,
  loadLocalPlayLabState,
  pushServerState,
  saveLocalPlayLabState,
  type AuthUser,
  type GameKey,
  type PlayLabState,
} from '../utils/api';
import { diySound } from '../utils/sound';
import { ArcadeGames } from './ArcadeGames';
import { BuildChallengeGame } from './BuildChallengeGame';

interface GameLabOverlayProps {
  open: boolean;
  scrollTarget: 'play' | 'badges';
  onClose: () => void;
  onModalStateChange?: (blocked: boolean) => void;
}

const BADGE_LIST: [string, string, string][] = [
  ['first', '🚀', 'First Step'],
  ['maker', '🛠️', 'Maker Mind'],
  ['curious', '✨', 'Curious Creator'],
  ['collector', '🏆', 'Badge Collector'],
];

interface AdminOverview {
  totalUsers: number;
  totalScores: number;
  onlineNow: number;
  recent: { name: string; game: string; score: number; date: string }[];
}

export function GameLabOverlay({ open, scrollTarget, onClose, onModalStateChange }: GameLabOverlayProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [pid] = useState<string>(() => getPlayerId());
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [playState, setPlayState] = useState<PlayLabState>(() => loadLocalPlayLabState());

  const [wsOnline, setWsOnline] = useState(false);
  const [liveEvent, setLiveEvent] = useState<{ game: GameKey; seq: number } | null>(null);
  const [soundOn, setSoundOn] = useState(() => diySound.isOn());

  // Account modal state
  const [acctOpen, setAcctOpen] = useState(false);
  const [acctTab, setAcctTab] = useState<'login' | 'signup'>('login');
  const [liUser, setLiUser] = useState('');
  const [liPass, setLiPass] = useState('');
  const [suName, setSuName] = useState('');
  const [suUser, setSuUser] = useState('');
  const [suPass, setSuPass] = useState('');
  const [acctErr, setAcctErr] = useState('');

  // Admin modal state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [adminUsesEnvKey, setAdminUsesEnvKey] = useState(false);
  const [adminClaimInput, setAdminClaimInput] = useState('');
  const [adminErr, setAdminErr] = useState('');
  const [adminData, setAdminData] = useState<AdminOverview | null>(null);
  const [eventTitle, setEventTitle] = useState('Innovate, Collaborate, and Elevate');
  const [eventDescription, setEventDescription] = useState('Bridging engineering, technical skills, and creative physical arts through a student-run platform that encourages practical, hands-on projects, real-world problem-solving, and sustainable innovation.');
  const [eventPoster, setEventPoster] = useState('');
  const [eventSaveMessage, setEventSaveMessage] = useState('');
  const [eventSaving, setEventSaving] = useState(false);

  useEffect(() => {
    onModalStateChange?.(acctOpen || adminOpen);
  }, [acctOpen, adminOpen, onModalStateChange]);

  // Apply play-lab preference body classes
  useEffect(() => {
    document.body.classList.toggle('diy-click-off', playState.click === false);
    document.body.classList.toggle('diy-hover-off', playState.hover === false);
    document.body.classList.toggle('diy-reduced', Boolean(playState.reduced));
  }, [playState]);

  // Sync initial server state
  useEffect(() => {
    let active = true;
    fetchServerState(token, pid).then((serverState) => {
      if (!active || !serverState) return;
      setPlayState((prev) => {
        const merged: PlayLabState = {
          ...prev,
          ...serverState,
          badges: { ...(prev.badges || {}), ...(serverState.badges || {}), first: true },
        };
        saveLocalPlayLabState(merged);
        return merged;
      });
    });
    return () => {
      active = false;
    };
  }, [pid, token]);

  // WebSocket live connection
  useEffect(() => {
    let sock: WebSocket | null = null;
    let retryMs = 1000;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let closedByCleanup = false;
    let seq = 0;

    const connect = () => {
      if (closedByCleanup) return;
      try {
        const wsUrl = `${location.origin.replace(/^http/, 'ws')}/ws`;
        sock = new WebSocket(wsUrl);
      } catch {
        return;
      }

      sock.onopen = () => {
        retryMs = 1000;
        setWsOnline(true);
      };
      sock.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data) as { type?: string; game?: GameKey };
          if (msg.type === 'score' && msg.game) {
            seq += 1;
            setLiveEvent({ game: msg.game, seq });
          }
        } catch {
          // ignore malformed messages
        }
      };
      sock.onclose = () => {
        setWsOnline(false);
        if (!closedByCleanup) {
          retryTimer = setTimeout(connect, retryMs);
          retryMs = Math.min(retryMs * 1.6, 15000);
        }
      };
      sock.onerror = () => {
        try {
          sock?.close();
        } catch {
          // ignore
        }
      };
    };

    connect();
    return () => {
      closedByCleanup = true;
      if (retryTimer) clearTimeout(retryTimer);
      try {
        sock?.close();
      } catch {
        // ignore
      }
    };
  }, []);

  // Scroll when overlay opens
  useEffect(() => {
    if (!open || !contentRef.current) return;
    if (scrollTarget === 'badges') {
      const badgesEl = document.getElementById('badges');
      if (badgesEl) {
        badgesEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    contentRef.current.scrollTop = 0;
  }, [open, scrollTarget]);

  const unlockBadge = useCallback(
    (id: string) => {
      setPlayState((prev) => {
        if (prev.badges?.[id]) return prev;
        const next: PlayLabState = {
          ...prev,
          badges: { ...(prev.badges || {}), [id]: true },
        };
        saveLocalPlayLabState(next);
        pushServerState(token, pid, next);
        return next;
      });
    },
    [pid, token],
  );

  const handleToggleSound = () => {
    const next = diySound.toggle();
    setSoundOn(next);
    if (next) diySound.good();
  };

  const handleLogin = async () => {
    diySound.click();
    setAcctErr('');
    try {
      const r = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: liUser, password: liPass }),
      });
      const d = (await r.json()) as { token?: string; username?: string; displayName?: string; isAdmin?: boolean; error?: string };
      if (!r.ok || !d.token || !d.username || !d.displayName) {
        throw new Error(d.error || 'Login failed');
      }
      setToken(d.token);
      setUser({ username: d.username, displayName: d.displayName, isAdmin: Boolean(d.isAdmin) });
      setAcctOpen(false);
    } catch (e) {
      setAcctErr(e instanceof Error ? e.message : 'Login failed');
    }
  };

  const handleSignup = async () => {
    diySound.click();
    setAcctErr('');
    try {
      const r = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: suUser, password: suPass, displayName: suName }),
      });
      const d = (await r.json()) as { token?: string; username?: string; displayName?: string; isAdmin?: boolean; error?: string };
      if (!r.ok || !d.token || !d.username || !d.displayName) {
        throw new Error(d.error || 'Signup failed');
      }
      setToken(d.token);
      setUser({ username: d.username, displayName: d.displayName, isAdmin: Boolean(d.isAdmin) });
      setAcctOpen(false);
    } catch (e) {
      setAcctErr(e instanceof Error ? e.message : 'Signup failed');
    }
  };

  const handleLogout = async () => {
    diySound.click();
    try {
      await fetch('/api/logout', { method: 'POST', headers: authHeaders(token) });
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
  };

  const openAdminModal = async () => {
    setAdminErr('');
    setAdminOpen(true);
    try {
      const r = await fetch('/api/admin/status');
      const d = (await r.json()) as { configured?: boolean; usesEnvKey?: boolean };
      setAdminConfigured(Boolean(d.configured));
      setAdminUsesEnvKey(Boolean(d.usesEnvKey));
    } catch {
      setAdminConfigured(true);
    }
  };

  const handleClaimAdminKey = async () => {
    setAdminErr('');
    try {
      const r = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: adminClaimInput }),
      });
      const d = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(d.error || 'Could not claim admin key');
      setAdminKeyInput(adminClaimInput);
      setAdminClaimInput('');
      setAdminConfigured(true);
    } catch (e) {
      setAdminErr(e instanceof Error ? e.message : 'Could not claim admin key');
    }
  };

  const handleLoadAdmin = async () => {
    setAdminErr('');
    try {
      const headers: Record<string, string> = {};
      if (adminKeyInput) headers['x-admin-key'] = adminKeyInput;
      if (token) headers.Authorization = `Bearer ${token}`;
      const r = await fetch('/api/admin/overview', { headers });
      const d = (await r.json()) as AdminOverview & { error?: string };
      if (!r.ok) throw new Error(d.error || 'Failed to load');
      setAdminData(d);
      const eventResponse = await fetch('/api/featured-event');
      if (eventResponse.ok) {
        const event = await eventResponse.json() as { title?: string; description?: string; poster?: string };
        setEventTitle(event.title || '');
        setEventDescription(event.description || '');
        setEventPoster(event.poster || '');
      }
    } catch (e) {
      setAdminErr(e instanceof Error ? e.message : 'Failed to load');
    }
  };

  const handleEventPosterChange = (file?: File) => {
    setEventSaveMessage('');
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setEventSaveMessage('Please choose a PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setEventSaveMessage('Poster must be smaller than 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setEventPoster(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => setEventSaveMessage('Could not read that image. Please try another file.');
    reader.readAsDataURL(file);
  };

  const handleSaveFeaturedEvent = async () => {
    setEventSaving(true);
    setEventSaveMessage('');
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminKeyInput) headers['x-admin-key'] = adminKeyInput;
      if (token) headers.Authorization = `Bearer ${token}`;
      const response = await fetch('/api/admin/featured-event', {
        method: 'PUT', headers,
        body: JSON.stringify({ title: eventTitle, description: eventDescription, poster: eventPoster }),
      });
      const result = await response.json() as { error?: string; event?: { title: string; description: string; poster: string } };
      if (!response.ok) throw new Error(result.error || 'Could not publish event');
      if (result.event) window.dispatchEvent(new CustomEvent('diy-featured-event-updated', { detail: result.event }));
      setEventSaveMessage('Featured event published successfully.');
    } catch (error) {
      setEventSaveMessage(error instanceof Error ? error.message : 'Could not publish event');
    } finally {
      setEventSaving(false);
    }
  };

  const unlockedCount = BADGE_LIST.filter((b) => Boolean(playState.badges?.[b[0]])).length;
  const badgeRewardText =
    unlockedCount >= 4
      ? 'SECRET DIY MODE unlocked — the Play Lab has revealed its full badge set.'
      : unlockedCount >= 3
        ? 'More DIY content is now available — keep exploring.'
        : unlockedCount >= 1
          ? 'Basic challenge content unlocked.'
          : '';

  return (
    <>
      <div id="diyGameApp" className={open ? 'open' : undefined} aria-hidden={!open}>
        <div className="game-browser">
          <div className="game-topbar">
            <button className="game-home" type="button" onClick={onClose} aria-label="Back to DIY Club">
              ←
            </button>
            <div className="game-url">diyclub-ghrcem.local / play</div>
            <button className="game-home" type="button" onClick={onClose} aria-label="Close Games">
              ✕
            </button>
          </div>

          <div id="diyGameContent" ref={contentRef} className="game-content">
            <div className="py-4 px-4 max-w-5xl mx-auto">
              <div className="acct-bar">
                <span className="acct-pill">
                  <span id="liveDot" className={`live-dot ${wsOnline ? 'on' : ''}`} />
                  <span id="liveLabel">{wsOnline ? 'Live' : 'Offline'}</span>
                </span>
                <button
                  id="soundToggleBtn"
                  type="button"
                  className={`sound-toggle ${soundOn ? 'on' : ''}`}
                  onClick={handleToggleSound}
                >
                  {soundOn ? '🔊 Sound on' : '🔇 Sound off'}
                </button>
                {!user ? (
                  <span id="acctLoggedOut" className="acct-bar" style={{ gap: '.5rem' }}>
                    <button
                      type="button"
                      className="arc-btn ghost"
                      id="openLogin"
                      style={{ padding: '.4rem 1rem' }}
                      onClick={() => {
                        setAcctErr('');
                        setAcctTab('login');
                        setAcctOpen(true);
                      }}
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      className="arc-btn"
                      id="openSignup"
                      style={{ padding: '.4rem 1rem' }}
                      onClick={() => {
                        setAcctErr('');
                        setAcctTab('signup');
                        setAcctOpen(true);
                      }}
                    >
                      Sign up
                    </button>
                  </span>
                ) : (
                  <>
                    <span id="acctLoggedIn" className="acct-pill">
                      👤 <b id="acctName">{user.displayName}</b>
                      <button
                        type="button"
                        id="logoutBtn"
                        className="sound-toggle"
                        style={{ marginLeft: '.4rem' }}
                        onClick={handleLogout}
                      >
                        Log out
                      </button>
                    </span>
                    {user.isAdmin && (
                      <span id="acctAdminLink">
                        <button
                          type="button"
                          id="openAdmin"
                          className="acct-pill"
                          style={{ cursor: 'pointer' }}
                          onClick={openAdminModal}
                        >
                          🛠️ Admin
                        </button>
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            <section id="play" className="py-24 px-4 max-w-5xl mx-auto">
              <div className="text-center mb-10">
                <span className="text-xs font-bold tracking-[0.25em] text-accentCyan uppercase">PLAY LAB</span>
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-white mt-2">
                  Play • Build • Earn
                </h2>
                <p className="text-slate-400 text-sm md:text-base mt-3 max-w-2xl mx-auto">
                  Explore DIY mini games, build challenges and badges.
                </p>
              </div>
            </section>

            <ArcadeGames
              user={user}
              token={token}
              pid={pid}
              liveEvent={liveEvent}
              onUnlockBadge={unlockBadge}
            />

            <BuildChallengeGame onUnlockBadge={unlockBadge} />

            <section id="badges" className="py-12 px-4 max-w-5xl mx-auto">
              <div className="ix-card rounded-3xl p-6 md:p-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold tracking-[0.25em] text-accentGold uppercase">🏆 BADGES</span>
                    <h3 className="font-display text-2xl md:text-3xl font-black text-white mt-2">Your DIY Badges</h3>
                  </div>
                  <span id="badgeCount" className="ix-pill">
                    {unlockedCount} / 4 UNLOCKED
                  </span>
                </div>
                <div id="badgeGrid" className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6">
                  {BADGE_LIST.map(([id, icon, label]) => {
                    const isUnlocked = Boolean(playState.badges?.[id]);
                    return (
                      <div
                        key={id}
                        className={`rounded-2xl border border-diyBorder p-4 text-center ${
                          isUnlocked ? 'badge-unlocked' : 'badge-locked'
                        }`}
                      >
                        <div className="text-3xl">{icon}</div>
                        <div className="text-[11px] font-bold text-white mt-2">{label}</div>
                        <div className="text-[9px] text-slate-500 mt-1">
                          {isUnlocked ? 'UNLOCKED' : 'LOCKED'}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="ix-progress mt-5">
                  <span id="badgeProgress" style={{ width: `${(unlockedCount / 4) * 100}%` }} />
                </div>
                <p id="badgeReward" className="text-accentGold text-xs mt-4">
                  {badgeRewardText}
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Account Modal */}
      <div
        className={`acct-modal-bg ${acctOpen ? 'open' : ''}`}
        id="acctModalBg"
        onClick={(e) => {
          if (e.target === e.currentTarget) setAcctOpen(false);
        }}
      >
        <div className="acct-modal">
          <div style={{ display: 'flex', gap: '.4rem' }}>
            <div
              className={`acct-tab ${acctTab === 'login' ? 'on' : ''}`}
              id="tabLogin"
              onClick={() => setAcctTab('login')}
            >
              Log in
            </div>
            <div
              className={`acct-tab ${acctTab === 'signup' ? 'on' : ''}`}
              id="tabSignup"
              onClick={() => setAcctTab('signup')}
            >
              Sign up
            </div>
          </div>

          {acctTab === 'login' ? (
            <div id="loginForm">
              <label>Username</label>
              <input
                id="liUser"
                autoComplete="username"
                value={liUser}
                onChange={(e) => setLiUser(e.target.value)}
              />
              <label>Password</label>
              <input
                id="liPass"
                type="password"
                autoComplete="current-password"
                value={liPass}
                onChange={(e) => setLiPass(e.target.value)}
              />
              <button
                type="button"
                className="arc-btn"
                id="liSubmit"
                style={{ width: '100%', marginTop: '1.2rem' }}
                onClick={handleLogin}
              >
                Log in
              </button>
            </div>
          ) : (
            <div id="signupForm">
              <label>Display name</label>
              <input
                id="suName"
                maxLength={20}
                placeholder="Shown on leaderboards"
                value={suName}
                onChange={(e) => setSuName(e.target.value)}
              />
              <label>Username</label>
              <input
                id="suUser"
                autoComplete="username"
                value={suUser}
                onChange={(e) => setSuUser(e.target.value)}
              />
              <label>Password (min 4 chars)</label>
              <input
                id="suPass"
                type="password"
                autoComplete="new-password"
                value={suPass}
                onChange={(e) => setSuPass(e.target.value)}
              />
              <button
                type="button"
                className="arc-btn"
                id="suSubmit"
                style={{ width: '100%', marginTop: '1.2rem' }}
                onClick={handleSignup}
              >
                Create account
              </button>
            </div>
          )}

          <p className="acct-err" id="acctErr">
            {acctErr}
          </p>
          <button
            type="button"
            className="sound-toggle"
            id="acctClose"
            style={{ width: '100%', marginTop: '.6rem' }}
            onClick={() => setAcctOpen(false)}
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Admin Dashboard Modal */}
      <div
        className={`acct-modal-bg ${adminOpen ? 'open' : ''}`}
        id="adminModalBg"
        onClick={(e) => {
          if (e.target === e.currentTarget) setAdminOpen(false);
        }}
      >
        <div className="acct-modal" style={{ width: 'min(94vw,640px)', maxHeight: '86vh', overflow: 'auto' }}>
          <h3 className="font-display text-xl font-black text-white">🛠️ Admin Dashboard</h3>

          {adminConfigured === false && !adminUsesEnvKey ? (
            <>
              <p className="text-xs text-slate-400 mt-2">
                Set an initial admin passcode to protect the Play Lab dashboard.
              </p>
              <label>New Admin Key</label>
              <input
                type="password"
                placeholder="Choose admin passcode (min 4 chars)"
                value={adminClaimInput}
                onChange={(e) => setAdminClaimInput(e.target.value)}
              />
              <button
                type="button"
                className="arc-btn"
                style={{ width: '100%', marginTop: '1rem' }}
                onClick={handleClaimAdminKey}
              >
                Set Admin Passcode
              </button>
            </>
          ) : (
            <>
              <label>Admin key</label>
              <input
                id="admKeyInput"
                placeholder="Enter admin key"
                type="password"
                value={adminKeyInput}
                onChange={(e) => setAdminKeyInput(e.target.value)}
              />
              <button
                type="button"
                className="arc-btn"
                id="admLoad"
                style={{ width: '100%', marginTop: '1rem' }}
                onClick={handleLoadAdmin}
              >
                Load dashboard
              </button>
            </>
          )}

          <p className="acct-err" id="admErr">
            {adminErr}
          </p>

          {adminData && (
            <div id="admBody">
              <div className="adm-grid" id="admStats">
                <div className="adm-stat">
                  <b>{adminData.totalUsers}</b>Accounts
                </div>
                <div className="adm-stat">
                  <b>{adminData.totalScores}</b>Scores logged
                </div>
                <div className="adm-stat">
                  <b>{adminData.onlineNow}</b>Live viewers
                </div>
              </div>
              <section className="adm-event-editor">
                <div className="adm-event-heading">
                  <div>
                    <span className="adm-event-eyebrow">HOMEPAGE FEATURE</span>
                    <h4>Featured event poster</h4>
                    <p>Update the event details and poster shown on the homepage.</p>
                  </div>
                  <span className="adm-event-icon">✦</span>
                </div>
                <label htmlFor="admEventTitle">Event title</label>
                <input id="admEventTitle" maxLength={120} value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="Enter event title" />
                <label htmlFor="admEventDescription">Event description</label>
                <textarea id="admEventDescription" maxLength={1200} rows={3} value={eventDescription} onChange={(e) => setEventDescription(e.target.value)} placeholder="Write a short event description" />
                <label htmlFor="admEventPoster">Poster image (PNG, JPG, WEBP · max 5 MB)</label>
                <input id="admEventPoster" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleEventPosterChange(e.target.files?.[0])} />
                {eventPoster && (
                  <div className="adm-event-preview-wrap">
                    <img className="adm-event-preview" src={eventPoster} alt="Featured event poster preview" />
                    <button type="button" className="adm-event-remove" onClick={() => setEventPoster('')}>Remove poster</button>
                  </div>
                )}
                <button type="button" className="arc-btn adm-event-publish" disabled={eventSaving || !eventTitle.trim() || !eventDescription.trim()} onClick={handleSaveFeaturedEvent}>
                  {eventSaving ? 'Publishing…' : 'Publish event to homepage'}
                </button>
                <p className="adm-event-message" role="status">{eventSaveMessage}</p>
              </section>
              <h4 className="text-xs font-bold text-slate-400 mt-5 mb-1">Recent scores</h4>
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Player</th>
                    <th>Game</th>
                    <th>Score</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody id="admRecent">
                  {adminData.recent.length > 0 ? (
                    adminData.recent.map((s, i) => (
                      <tr key={`${s.name}-${s.date}-${i}`}>
                        <td>{s.name}</td>
                        <td>{s.game}</td>
                        <td>{s.score}</td>
                        <td>{new Date(s.date).toLocaleTimeString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4}>No scores yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <button
            type="button"
            className="sound-toggle"
            id="admClose"
            style={{ width: '100%', marginTop: '1rem' }}
            onClick={() => setAdminOpen(false)}
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}
