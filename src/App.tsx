import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ConnectSection } from './components/ConnectSection';
import { EventsSection } from './components/EventsSection';
import { Footer } from './components/Footer';
import { GameLabOverlay } from './components/GameLabOverlay';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { RegistrationModal, type RegistrationEventInfo } from './components/RegistrationModal';
import { TeamSection } from './components/TeamSection';
import { ThemeBackdrop } from './components/ThemeBackdrop';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { EventDetailsRoute } from './pages/EventDetailsRoute';
import { ProfilePage } from './pages/ProfilePage';

function OAuthCallbackRoute() {
  const navigate = useNavigate();
  const { loading, profile, authError } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (profile) {
      navigate('/profile', { replace: true });
      return;
    }
    if (authError) {
      navigate('/login', { replace: true });
      return;
    }
    navigate('/login', { replace: true });
  }, [authError, loading, navigate, profile]);

  return (
    <div className="min-h-screen bg-diyDark text-white flex items-center justify-center px-4">
      <p className="text-sm text-slate-300">Completing sign-in…</p>
    </div>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { oauthCompleted, consumeOAuthCompleted } = useAuth();
  const isHomeRoute = location.pathname === '/';
  const pendingScrollRef = useRef<string | null>(null);

  useEffect(() => {
    if (!oauthCompleted) return;
    consumeOAuthCompleted();
    if (location.pathname !== '/profile') {
      navigate('/profile', { replace: true });
    }
  }, [consumeOAuthCompleted, location.pathname, navigate, oauthCompleted]);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

    socket.addEventListener('message', (message) => {
      try {
        const payload = JSON.parse(String(message.data)) as { type?: string };
        if (payload.type === 'site-content-updated') {
          window.dispatchEvent(new Event('diy-site-content-updated'));
          fetch('/api/featured-event')
            .then((response) => (response.ok ? response.json() : null))
            .then((featuredEvent) => {
              if (featuredEvent) {
                window.dispatchEvent(
                  new CustomEvent('diy-featured-event-updated', {
                    detail: featuredEvent,
                  }),
                );
              }
            })
            .catch(() => undefined);
        }
      } catch {
        // Ignore unrelated or malformed WebSocket messages.
      }
    });

    return () => socket.close();
  }, []);

  const [isLight, setIsLight] = useState<boolean>(() => {
    try {
      return localStorage.getItem('diyTheme') === 'light';
    } catch {
      return false;
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [registrationEvent, setRegistrationEvent] = useState<RegistrationEventInfo>({
    title: 'Innovate, Collaborate, and Elevate',
    registrationUrl: 'https://luma.com/event/evt-peXOS1ijIFIJ1ja',
    lumaEventId: 'evt-peXOS1ijIFIJ1ja',
  });
  const [toastVisible, setToastVisible] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [gameScrollTarget, setGameScrollTarget] = useState<'play' | 'badges'>('play');
  const [gameModalBlocked, setGameModalBlocked] = useState(false);

  const progressRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Apply base body classes and light/dark theme attributes
  useEffect(() => {
    const classes = [
      'min-h-screen',
      'selection:bg-accentCyan',
      'selection:text-black',
      'antialiased',
      'overflow-x-hidden',
      'diy-app-mode',
      'diy-home-view',
      'diy-vintage',
    ];
    document.body.classList.add(...classes);
    return () => {
      document.body.classList.remove(...classes);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('diy-light', isLight);
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isLight ? '#FBF5E8' : '#0A0D14');
    }
  }, [isLight]);

  useEffect(() => {
    document.body.classList.toggle('diy-game-open', gameOpen);
    if (menuOpen || gameOpen || regModalOpen || toastVisible) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [menuOpen, gameOpen, regModalOpen, toastVisible]);

  useEffect(() => {
    let active = true;
    const applyFeatured = (data: { title?: string; registrationUrl?: string; lumaEventId?: string } | null) => {
      if (!active || !data) return;
      setRegistrationEvent({
        title: data.title || 'DIY Club Featured Event',
        registrationUrl: data.registrationUrl ?? '',
        lumaEventId: data.lumaEventId ?? '',
      });
    };
    const handleUpdate = (e: Event) => {
      applyFeatured((e as CustomEvent<{ title?: string; registrationUrl?: string; lumaEventId?: string }>).detail);
    };
    window.addEventListener('diy-featured-event-updated', handleUpdate);
    fetch('/api/featured-event')
      .then((res) => (res.ok ? res.json() : null))
      .then(applyFeatured)
      .catch(() => undefined);
    return () => {
      active = false;
      window.removeEventListener('diy-featured-event-updated', handleUpdate);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsLight((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('diyTheme', next ? 'light' : 'dark');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  
const navigateView = useCallback((id: string) => {
  setMenuOpen(false);

  // Open the Login / Register page
  if (id === 'login') {
    navigate('/login');
    return;
  }

  // Open the Student Profile page
  if (id === 'profile') {
    navigate('/profile');
    return;
  }

  if (id === 'play' || id === 'badges') {
    setGameScrollTarget(id);
    if (!isHomeRoute) {
      navigate('/');
    }
    setGameOpen(true);
    return;
  }

  if (!isHomeRoute) {
    pendingScrollRef.current = id;
    navigate('/');
    return;
  }

  const target = document.getElementById(id);
  if (target) {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior, block: 'start' });
    });
  }
}, [isHomeRoute, navigate]);

  useEffect(() => {
    if (!isHomeRoute || !pendingScrollRef.current) return;
    const id = pendingScrollRef.current;
    pendingScrollRef.current = null;
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) {
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        target.scrollIntoView({ behavior, block: 'start' });
      }
    });
  }, [isHomeRoute]);


  const openRegistrationModal = useCallback((eventInfo?: RegistrationEventInfo) => {
    if (eventInfo) {
      setRegistrationEvent((prev) => ({
        ...prev,
        ...eventInfo,
      }));
    }
    setRegModalOpen(true);
  }, []);

  const showRegistrationToast = useCallback((eventTitle?: string) => {
    if (eventTitle) {
      setRegistrationEvent((prev) => ({ ...prev, title: eventTitle }));
    }
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastVisible(true);
    const homeEl = document.getElementById('home');
    if (homeEl) {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      requestAnimationFrame(() => {
        homeEl.scrollIntoView({ behavior, block: 'start' });
      });
    }
  }, []);

  const dismissRegistrationToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastVisible(false);
  }, []);

  // Scroll progress bar, cursor glow, 3D card depth, slide-ins, ripples, sparks
  useEffect(() => {
    if (!isHomeRoute) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (!reduceMotion) {
        document.documentElement.style.setProperty('--journey-progress', clamp(ratio, 0, 1).toFixed(4));
      }
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();

    // Intersection observers for .adi23-slide (#events, #connect) & .adi1-slide (#team)
    const slideCards = Array.from(document.querySelectorAll('.adi23-slide, .adi1-slide'));
    let observer: IntersectionObserver | null = null;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      slideCards.forEach((c) => {
        if (c.classList.contains('adi23-slide')) c.classList.add('adi23-visible');
        if (c.classList.contains('adi1-slide')) c.classList.add('adi1-visible');
      });
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const card = entry.target;
            const cls = card.classList.contains('adi1-slide') ? 'adi1-visible' : 'adi23-visible';
            if (entry.isIntersecting) card.classList.add(cls);
            else card.classList.remove(cls);
          });
        },
        { threshold: 0.22, rootMargin: '-8% 0px -8% 0px' },
      );
      slideCards.forEach((c) => observer?.observe(c));
    }

    // Section pop observer
    const popSections = Array.from(document.querySelectorAll('#about, #team, #events, #connect'));
    let popObs: IntersectionObserver | null = null;
    if (!reduceMotion && 'IntersectionObserver' in window) {
      popObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('playful-pop');
              setTimeout(() => e.target.classList.remove('playful-pop'), 800);
            }
          });
        },
        { threshold: 0.3 },
      );
      popSections.forEach((s) => popObs?.observe(s));
    }

    // Depth cards scroll + pointer tilt
    const depthCards = Array.from(document.querySelectorAll<HTMLElement>('.depth-card'));
    let rafDepth = 0;
    let rafGlow = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let gx = window.innerWidth / 2;
    let gy = window.innerHeight / 2;
    let sx = gx;
    let sy = gy;

    const updateDepth = () => {
      rafDepth = 0;
      if (reduceMotion) return;
      const vh = window.innerHeight;
      depthCards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const center = r.top + r.height / 2;
        const normalized = clamp((center - vh / 2) / (vh * 0.85), -1, 1);
        const z = (1 - Math.abs(normalized)) * 20;
        const rotateX = normalized * -2.2 + smoothPointerY * -1.8;
        const rotateY = Math.sin(normalized * Math.PI) * 1.5 + smoothPointerX * 2.8;
        const scale = 1 + (1 - Math.abs(normalized)) * 0.012;
        const lift = normalized * -4 + smoothPointerY * -1.5;
        const drift = smoothPointerX * 1.5;
        card.style.transform = `translate3d(${drift}px, ${lift}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
        card.style.boxShadow = `0 ${16 + z * 0.35}px ${35 + z}px rgba(0,0,0,${0.28 + z / 180})`;
      });
    };

    const onScrollDepth = () => {
      if (!rafDepth) rafDepth = requestAnimationFrame(updateDepth);
    };
    if (!reduceMotion) {
      window.addEventListener('scroll', onScrollDepth, { passive: true });
      window.addEventListener('resize', updateDepth, { passive: true });
      updateDepth();
    }

    const smoothLoop = () => {
      if (reduceMotion) return;
      smoothPointerX += (pointerX - smoothPointerX) * 0.075;
      smoothPointerY += (pointerY - smoothPointerY) * 0.075;
      if (
        Math.abs(smoothPointerX) > 0.001 ||
        Math.abs(smoothPointerY) > 0.001 ||
        pointerX !== 0 ||
        pointerY !== 0
      ) {
        updateDepth();
      }
      sx += (gx - sx) * 0.12;
      sy += (gy - sy) * 0.12;
      if (glowRef.current) {
        glowRef.current.style.left = `${sx}px`;
        glowRef.current.style.top = `${sy}px`;
      }
      rafGlow = requestAnimationFrame(smoothLoop);
    };
    if (!reduceMotion) {
      rafGlow = requestAnimationFrame(smoothLoop);
    }

    const onWindowPointerMove = (e: PointerEvent) => {
      if (reduceMotion) return;
      gx = e.clientX;
      gy = e.clientY;
      if (glowRef.current) glowRef.current.style.opacity = '.75';
    };
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });

    const cardListeners: Array<{ card: HTMLElement; move: (e: PointerEvent) => void; leave: () => void }> = [];
    if (!reduceMotion) {
      depthCards.forEach((card) => {
        const move = (e: PointerEvent) => {
          if (window.innerWidth <= 768) return;
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          pointerX = x;
          pointerY = y;
          card.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
          card.style.setProperty('--tilt-y', `${(x * 7).toFixed(2)}deg`);
          card.style.setProperty('--lift', '-5px');
          card.style.setProperty('--mx', `${x * 100 + 50}%`);
          card.style.setProperty('--my', `${y * 100 + 50}%`);
          card.classList.add('playful-hover');
        };
        const leave = () => {
          pointerX = 0;
          pointerY = 0;
          card.classList.remove('playful-hover');
          card.style.removeProperty('--tilt-x');
          card.style.removeProperty('--tilt-y');
          card.style.removeProperty('--lift');
        };
        card.addEventListener('pointermove', move, { passive: true });
        card.addEventListener('pointerleave', leave);
        cardListeners.push({ card, move, leave });
      });
    }

    // Sparks on pointerdown
    const onPointerDownSparks = (e: PointerEvent) => {
      if (reduceMotion) return;
      for (let i = 0; i < 4; i++) {
        const s = document.createElement('i');
        s.className = 'diy-spark';
        s.style.left = `${e.clientX}px`;
        s.style.top = `${e.clientY}px`;
        s.style.setProperty('--dx', `${Math.cos((i * Math.PI) / 2) * 22}px`);
        s.style.setProperty('--dy', `${Math.sin((i * Math.PI) / 2) * 22}px`);
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 850);
      }
    };
    window.addEventListener('pointerdown', onPointerDownSparks, { passive: true });

    // Button ripple on click
    const onDocClickRipple = (e: MouseEvent) => {
      if (reduceMotion) return;
      const target = (e.target as HTMLElement | null)?.closest('button, a[href^="#"]') as HTMLElement | null;
      if (!target) return;
      if (getComputedStyle(target).position === 'static') {
        target.style.position = 'relative';
      }
      target.style.overflow = 'hidden';
      const r = target.getBoundingClientRect();
      const q = document.createElement('span');
      q.className = 'diy-ripple';
      q.style.left = `${e.clientX - r.left}px`;
      q.style.top = `${e.clientY - r.top}px`;
      target.appendChild(q);
      setTimeout(() => q.remove(), 700);
    };
    document.addEventListener('click', onDocClickRipple);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      window.removeEventListener('scroll', onScrollDepth);
      window.removeEventListener('resize', updateDepth);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerdown', onPointerDownSparks);
      document.removeEventListener('click', onDocClickRipple);
      cancelAnimationFrame(rafDepth);
      cancelAnimationFrame(rafGlow);
      observer?.disconnect();
      popObs?.disconnect();
      cardListeners.forEach(({ card, move, leave }) => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerleave', leave);
      });
    };
  }, [isHomeRoute]);

  // Swipe edge gesture & M / Escape keyboard shortcuts
  useEffect(() => {
    const drawer = document.getElementById('diySettingsDrawer');
    const zone = () => Math.min(90, Math.max(56, window.innerWidth * 0.15));
    const blocked = () => gameOpen || regModalOpen || toastVisible || gameModalBlocked;

    let sx = 0;
    let sy = 0;
    let mode: 'open' | 'close' | null = null;

    const begin = (x: number, y: number, target: EventTarget | null) => {
      if (menuOpen) {
        mode = drawer && target instanceof Node && drawer.contains(target) ? 'close' : null;
      } else {
        mode = !blocked() && x >= window.innerWidth - zone() ? 'open' : null;
      }
      sx = x;
      sy = y;
    };

    const track = (x: number, y: number) => {
      if (!mode) return;
      const dx = x - sx;
      const dy = y - sy;
      if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        mode = null;
        return;
      }
      if (mode === 'open' && dx < -56) {
        mode = null;
        try {
          window.getSelection()?.removeAllRanges();
        } catch {
          // ignore
        }
        setMenuOpen(true);
      } else if (mode === 'close' && dx > 64) {
        mode = null;
        setMenuOpen(false);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) begin(t.clientX, t.clientY, e.target);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) track(t.clientX, t.clientY);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) begin(e.clientX, e.clientY, e.target);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (mode) track(e.clientX, e.clientY);
    };
    const clearMode = () => {
      mode = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (toastVisible) setToastVisible(false);
        else if (gameOpen) setGameOpen(false);
        else if (regModalOpen) setRegModalOpen(false);
        else setMenuOpen(false);
        return;
      }
      if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const t = e.target as HTMLElement | null;
        if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
        if (blocked()) return;
        setMenuOpen((prev) => !prev);
      }
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('touchend', clearMode, { passive: true });
    document.addEventListener('touchcancel', clearMode, { passive: true });
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', clearMode);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', clearMode);
      document.removeEventListener('touchcancel', clearMode);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', clearMode);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [gameModalBlocked, gameOpen, menuOpen, regModalOpen, toastVisible]);

  return (
    <Routes>
      <Route path="/admin/*" element={<AdminDashboard />} />
      <Route path="/login" element={<AuthPage onBack={() => navigate('/')} />} />
      <Route path="/auth/callback" element={<OAuthCallbackRoute />} />
      <Route
        path="/profile"
        element={<ProfilePage isLight={isLight} onToggleTheme={toggleTheme} />}
      />
     
      <Route
        path="/events/:eventId"
        element={<EventDetailsRoute />}
      />

      <Route
        path="*"
        element={
          <>
            <div id="diyProgress" ref={progressRef} />
      <div className="diy-cursor-glow" ref={glowRef} />

      <ThemeBackdrop />

      <Navbar
        isLight={isLight}
        onToggleTheme={toggleTheme}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenModal={() => openRegistrationModal()}
        onNavigateView={navigateView}
      />

      <main className="depth-scene">
        <HeroSection
          onOpenModal={openRegistrationModal}
          onNavigateView={navigateView}
        />
        <EventsSection />
        <AboutSection />
        <TeamSection />
        <ConnectSection onOpenModal={() => openRegistrationModal()} />
      </main>

      <Footer
        onOpenModal={() => openRegistrationModal()}
        onNavigateView={navigateView}
      />

      <RegistrationModal
        open={regModalOpen}
        toastVisible={toastVisible}
        event={registrationEvent}
        isLight={isLight}
        onClose={() => setRegModalOpen(false)}
        onSuccess={showRegistrationToast}
        onDismissToast={dismissRegistrationToast}
        onOpenLogin={() => navigate('/login')}
      />

      <GameLabOverlay
        open={gameOpen}
        scrollTarget={gameScrollTarget}
        onClose={() => setGameOpen(false)}
        onModalStateChange={setGameModalBlocked}
      />
      
    </>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
