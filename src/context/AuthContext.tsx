import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  clearAuthUrlParams,
  extractOAuthCallbackInfo,
  fetchStudentProfile,
  mapSupabaseUserToProfile,
} from '../lib/auth/auth';
import type { StudentProfile } from '../types/student';

interface AuthContextType {
  user: User | null;
  profile: StudentProfile | null;
  session: Session | null;
  loading: boolean;
  authError: string | null;
  oauthCompleted: boolean;
  setProfile: (profile: StudentProfile | null) => void;
  refreshProfile: () => Promise<StudentProfile | null>;
  clearAuthError: () => void;
  consumeOAuthCompleted: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfileState] = useState<StudentProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [oauthCompleted, setOauthCompleted] = useState(false);

  // Prevent React StrictMode from exchanging a one-time OAuth code twice.
  const handledCallbackRef = useRef(false);

  const setProfile = useCallback((next: StudentProfile | null) => {
    setProfileState(next);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const consumeOAuthCompleted = useCallback(() => {
    setOauthCompleted(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    const latest = await fetchStudentProfile();
    if (latest) {
      setProfileState(latest);
    }
    return latest;
  }, []);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        if (!isSupabaseConfigured) {
          const serverProfile = await fetchStudentProfile();
          if (!mounted) return;
          setProfileState(serverProfile);
          return;
        }

        const callback = extractOAuthCallbackInfo();
        const hadOAuthCallback =
          callback.hasCode || callback.hasImplicitTokens || Boolean(callback.errorMessage);

        if (callback.errorMessage && !handledCallbackRef.current) {
          handledCallbackRef.current = true;
          clearAuthUrlParams();
          if (mounted) {
            setAuthError(callback.errorMessage);
          }
          return;
        }

        let currentSession: Session | null = null;

        if (callback.hasCode && callback.code && !handledCallbackRef.current) {
          handledCallbackRef.current = true;
          // First check if Supabase SDK already exchanged the code via detectSessionInUrl.
          const existing = await supabase.auth.getSession();
          currentSession = existing.data.session;

          if (!currentSession) {
            const exchanged = await supabase.auth.exchangeCodeForSession(callback.code);
            if (exchanged.error) {
              console.error('OAuth code exchange failed:', exchanged.error.message);
              if (mounted) {
                setAuthError(
                  exchanged.error.message || 'Unable to complete Google sign-in. Please try again.',
                );
              }
            } else {
              currentSession = exchanged.data.session;
            }
          }
          clearAuthUrlParams();
        } else {
          const {
            data: { session: existingSession },
            error,
          } = await supabase.auth.getSession();

          if (error) {
            console.error('Unable to retrieve session:', error.message);
            if (hadOAuthCallback && mounted) {
              setAuthError(error.message);
            }
          }
          currentSession = existingSession;

          if (callback.hasImplicitTokens) {
            handledCallbackRef.current = true;
            clearAuthUrlParams();
          }
        }

        if (!mounted) return;

        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setProfileState(
          currentSession?.user ? mapSupabaseUserToProfile(currentSession.user) : null,
        );

        if (hadOAuthCallback && currentSession?.user) {
          setAuthError(null);
          setOauthCompleted(true);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initializeAuth();

    if (!isSupabaseConfigured) {
      return () => {
        mounted = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setProfileState(newSession?.user ? mapSupabaseUserToProfile(newSession.user) : null);
      if (event === 'SIGNED_IN' && newSession?.user) {
        setAuthError(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        authError,
        oauthCompleted,
        setProfile,
        refreshProfile,
        clearAuthError,
        consumeOAuthCompleted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
