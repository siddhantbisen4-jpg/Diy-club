import { useState } from 'react';
import { Moon, MoreVertical, Sparkles, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { signOutStudent } from '../lib/auth/auth';
interface NavbarProps {
  isLight: boolean;
  onToggleTheme: () => void;
  menuOpen: boolean;
  onOpenMenu: () => void;
  onCloseMenu: () => void;
  onOpenModal: () => void;
  onNavigateView: (viewId: string) => void;
}

export function Navbar({
  isLight,
  onToggleTheme,
  menuOpen,
  onOpenMenu,
  onCloseMenu,
  onOpenModal,
  onNavigateView,
}: NavbarProps) {
  const { profile, user, loading, setProfile } = useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const isSignedIn = Boolean(profile || user);
  const fullName =
    profile?.fullName ||
    (typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '') ||
    '';
  const email = profile?.email || user?.email || '';
  const displayName = fullName || email || 'Student';

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await signOutStudent();
      setProfile(null);
      onNavigateView('home');
    } catch (error) {
      console.error('Logout failed:', error);
      setLogoutError('Unable to log out');
    }
  };

  return (
    <>
      <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 px-3 sm:px-4 max-w-4xl mx-auto">
        <nav
          className={`glass-nav ${
            isSignedIn ? 'rounded-3xl sm:rounded-full' : 'rounded-full'
          } px-4 sm:px-5 py-2.5 shadow-2xl transition-all relative`}
        >
          {/* Main row: Logo on left, actions + mobile/tablet controls on right */}
          <div className="flex items-center justify-between gap-2">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('home');
              }}
              className="flex items-center gap-2 group shrink-0"
            >
              <svg
                className="h-9 sm:h-10 w-auto shrink-0 group-hover:scale-105 transition-transform"
                viewBox="0 0 120 90"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="DIY Do It Yourself logo"
              >
                <path d="M12 40H30C42 40 50 48 50 58C50 68 42 76 30 76H12Z" stroke="#F8FAFC" strokeWidth="3.5" />
                <path d="M22 49H29C35 49 39 53 39 58C39 63 35 67 29 67H22Z" stroke="#F8FAFC" strokeWidth="3.5" />
                <path d="M11 44V73" stroke="#00E5FF" strokeWidth="6" opacity=".9" />
                <rect x="60" y="40" width="11" height="37" rx="5.5" stroke="#F8FAFC" strokeWidth="3.5" />
                <path d="M52 83H73" stroke="#FFD166" strokeWidth="6" />
                <circle cx="65.5" cy="16" r="12" stroke="#F8FAFC" strokeWidth="3.5" />
                <circle cx="64" cy="15" r="7.5" fill="#F59E0B" stroke="none" />
                <rect x="59.5" y="28" width="12" height="8" rx="2" stroke="#F8FAFC" strokeWidth="3" />
                <g stroke="#F8FAFC" strokeWidth="10">
                  <path d="M84 42L96 60L108 42" />
                  <path d="M96 60V74" />
                </g>
                <g stroke="#10121A" strokeWidth="4">
                  <path d="M84 42L96 60L108 42" />
                  <path d="M96 60V74" />
                </g>
                <path d="M107 43L96 60" stroke="#EC4899" strokeWidth="6" opacity=".95" />
              </svg>
              <div className="flex flex-col">
                <span
                  className={`font-display font-bold text-sm tracking-wider leading-none ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  DIY CLUB
                </span>
                <span
                  className={`text-[9px] font-semibold tracking-widest leading-none mt-1 ${
                    isLight ? 'text-cyan-700' : 'text-accentCyan'
                  }`}
                >
                  GHRCEM PUNE
                </span>
              </div>
            </a>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Desktop / Tablet (sm+) account controls */}
              {!loading &&
                (isSignedIn ? (
                  <div className="hidden sm:flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigateView('profile')}
                      aria-label={`Open profile for ${displayName}`}
                      title={`View ${displayName}'s profile`}
                      className={`group flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-2xl transition-all cursor-pointer max-w-[120px] ${
                        isLight
                          ? 'text-slate-900 hover:bg-slate-900/10'
                          : 'text-white hover:bg-white/10'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 shadow-md ${
                          isLight ? 'bg-cyan-600 text-[#ffffff]' : 'bg-accentCyan text-black'
                        }`}
                      >
                        <User className="w-4 h-4" strokeWidth={2.5} />
                      </span>
                      <span className="text-[10px] font-semibold leading-tight max-w-[100px] truncate">
                        {displayName}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-4 py-1.5 text-xs font-bold rounded-full bg-red-500 text-[#ffffff] hover:bg-red-600 transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Logout</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateView('login')}
                    className="px-3.5 sm:px-4 py-1.5 text-xs font-bold rounded-full bg-accentCyan text-black hover:bg-cyan-300 transition-all shadow-lg hover:shadow-cyan-500/25 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Register</span>
                  </button>
                ))}

              {/* Inline Theme & Menu controls below xl (1280px) so nothing overlaps on mobile/tablet */}
              <div className="flex xl:hidden items-center gap-1.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isLight}
                  aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
                  title="Dark / Light mode"
                  onClick={onToggleTheme}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                    isLight
                      ? 'bg-white/90 border-amber-900/15 text-amber-700 hover:border-amber-500'
                      : 'bg-white/10 border-white/15 text-slate-100 hover:border-accentCyan hover:text-accentCyan'
                  }`}
                >
                  {isLight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={onOpenMenu}
                  aria-label="Open menu"
                  aria-haspopup="dialog"
                  title="Menu"
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                    isLight
                      ? 'bg-white/90 border-amber-900/15 text-slate-900 hover:border-amber-500'
                      : 'bg-white/10 border-white/15 text-slate-100 hover:border-accentCyan hover:text-accentCyan'
                  }`}
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile-only second row when signed in: Profile (icon + name below) separated cleanly from Logout */}
          {!loading && isSignedIn && (
            <div
              className={`sm:hidden mt-2 pt-2 border-t flex items-center justify-between gap-3 ${
                isLight ? 'border-amber-900/15' : 'border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigateView('profile')}
                aria-label={`Open profile for ${displayName}`}
                className={`group flex flex-col items-center justify-center gap-0.5 px-2 py-0.5 rounded-xl transition-all cursor-pointer min-w-0 max-w-[65%] ${
                  isLight
                    ? 'text-slate-900 active:bg-slate-900/10'
                    : 'text-white active:bg-white/10'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-md ${
                    isLight ? 'bg-cyan-600 text-[#ffffff]' : 'bg-accentCyan text-black'
                  }`}
                >
                  <User className="w-4 h-4" strokeWidth={2.5} />
                </span>
                <span className="text-[11px] font-semibold leading-tight max-w-full truncate">
                  {displayName}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 text-xs font-bold rounded-full bg-red-500 text-[#ffffff] hover:bg-red-600 transition-all shadow-md shrink-0 cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}

          {logoutError && (
            <div className="absolute right-4 top-full mt-2 px-3 py-1.5 rounded-lg bg-rose-500/90 text-white text-[11px] font-semibold shadow-lg">
              {logoutError}
            </div>
          )}
        </nav>
      </header>

      <button
        type="button"
        id="diyMenuBtn"
        className="diy-menu-btn"
        onClick={onOpenMenu}
        aria-label="Open menu"
        aria-haspopup="dialog"
        title="Menu"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>

      <button
        type="button"
        id="diyThemeToggle"
        className="diy-theme-btn"
        role="switch"
        aria-checked={isLight}
        aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
        title="Dark / Light mode"
        onClick={onToggleTheme}
      >
        <svg className="icon-moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
        <svg className="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
        </svg>
      </button>

      <div className="diy-edge-grip" aria-hidden="true" />

      <div
        id="diyMenuBackdrop"
        className={menuOpen ? 'open' : undefined}
        onClick={onCloseMenu}
        aria-hidden="true"
      />

      <aside
        id="diySettingsDrawer"
        className={menuOpen ? 'open' : undefined}
        aria-label="DIY Club navigation menu"
        aria-hidden={!menuOpen}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-[10px] font-bold tracking-[0.25em] text-accentCyan uppercase">DIY CLUB</div>
            <h2 className="font-display text-2xl font-black text-white mt-1">⚙️ Menu</h2>
          </div>
          <button
            type="button"
            onClick={onCloseMenu}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2">
          <button type="button" className="diy-menu-item" onClick={() => onNavigateView('home')}>
            <span className="diy-menu-icon">👋</span>
            <span>
              <b className="block text-sm">Introduction</b>
              <small className="text-[10px] text-slate-500">Welcome to DIY Club</small>
            </span>
          </button>
          <button type="button" className="diy-menu-item" onClick={() => onNavigateView('events')}>
            <span className="diy-menu-icon">📅</span>
            <span>
              <b className="block text-sm">Events</b>
              <small className="text-[10px] text-slate-500">Past activities</small>
            </span>
          </button>
          <button type="button" className="diy-menu-item" onClick={() => onNavigateView('team')}>
            <span className="diy-menu-icon">👥</span>
            <span>
              <b className="block text-sm">Members</b>
              <small className="text-[10px] text-slate-500">Meet the DIY team</small>
            </span>
          </button>
          <button type="button" className="diy-menu-item" onClick={() => onNavigateView('about')}>
            <span className="diy-menu-icon">🚀</span>
            <span>
              <b className="block text-sm">Our Program</b>
              <small className="text-[10px] text-slate-500">What we do &amp; why</small>
            </span>
          </button>
          <button type="button" className="diy-menu-item" onClick={() => onNavigateView('connect')}>
            <span className="diy-menu-icon">🔗</span>
            <span>
              <b className="block text-sm">Connect / Register</b>
              <small className="text-[10px] text-slate-500">Join the club</small>
            </span>
          </button>
          <button
            type="button"
            className="diy-menu-item"
            onClick={() => onNavigateView(isSignedIn ? 'profile' : 'login')}
          >
            <span className="diy-menu-icon">👤</span>
            <span>
              <b className="block text-sm">{isSignedIn ? 'My Profile' : 'Student Portal'}</b>
              <small className="text-[10px] text-slate-500">
                {isSignedIn ? 'View & edit your details' : 'Sign in or create account'}
              </small>
            </span>
          </button>
          <div className="diy-menu-divider" />
          <button type="button" className="diy-menu-item" onClick={() => onNavigateView('play')}>
            <span className="diy-menu-icon">🎮</span>
            <span>
              <b className="block text-sm">Play Games</b>
              <small className="text-[10px] text-slate-500">Challenges &amp; mini games</small>
            </span>
          </button>
          <button type="button" className="diy-menu-item" onClick={() => onNavigateView('badges')}>
            <span className="diy-menu-icon">🏆</span>
            <span>
              <b className="block text-sm">Badges</b>
              <small className="text-[10px] text-slate-500">Your DIY progress</small>
            </span>
          </button>
        </div>
      </aside>

      <button
        type="button"
        className="diy-back px-4 py-2 rounded-full bg-slate-900/90 border border-white/10 text-white text-xs font-bold items-center gap-2"
        onClick={() => onNavigateView('home')}
      >
        ← Back to Introduction
      </button>
    </>
  );
}
