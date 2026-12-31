import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../supabase';
import type {
  AvatarGender,
  StudentDomain,
  StudentProfile,
  StudentProfileUpdateInput,
  StudentSignupInput,
} from '../../types/student';
// Keep session token strictly in memory (cookies handle persistence across page reloads).
let inMemoryStudentToken: string | null = null;

function buildAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (inMemoryStudentToken) {
    headers.Authorization = `Bearer ${inMemoryStudentToken}`;
  }
  return headers;
}

function normalizeDomain(value: unknown): StudentDomain {
  if (value === 'creative' || value === 'eco' || value === 'events') return value;
  return 'tech';
}

function normalizeAvatarGender(value: unknown): AvatarGender {
  return value === 'female' ? 'female' : 'male';
}

function resolveDisplayName(user: User): string {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  if (typeof meta.full_name === 'string' && meta.full_name.trim()) {
    return meta.full_name.trim();
  }
  if (typeof meta.name === 'string' && meta.name.trim()) {
    return meta.name.trim();
  }
  if (user.email) {
    return user.email.split('@')[0];
  }
  return 'Student Member';
}

function resolveAuthRedirectUrl(): string {
  // Prefer an explicit env override if provided; otherwise use the bare origin
  // so Supabase matches both Site URL and wildcard Redirect URLs (/* or /**)
  // without falling back to http://localhost:3000.
  const configured = (import.meta.env.VITE_AUTH_REDIRECT_URL || '').trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      // Ignore invalid override and fall back to current origin.
    }
  }
  return window.location.origin;
}

export interface OAuthCallbackInfo {
  hasCode: boolean;
  code: string | null;
  hasImplicitTokens: boolean;
  errorMessage: string | null;
}

export function extractOAuthCallbackInfo(): OAuthCallbackInfo {
  const searchParams = new URLSearchParams(window.location.search);
  const hashString = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hashString);

  const code = searchParams.get('code');
  const hasImplicitTokens = Boolean(
    hashParams.get('access_token') || hashParams.get('refresh_token'),
  );
  const rawError =
    searchParams.get('error_description') ||
    hashParams.get('error_description') ||
    searchParams.get('error') ||
    hashParams.get('error');

  return {
    hasCode: Boolean(code),
    code,
    hasImplicitTokens,
    errorMessage: rawError ? rawError.replace(/\+/g, ' ').trim() : null,
  };
}

export function clearAuthUrlParams(): void {
  const url = new URL(window.location.href);
  let changed = false;

  for (const key of ['code', 'state', 'error', 'error_code', 'error_description']) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }

  if (
    url.hash &&
    /access_token=|refresh_token=|error=|error_description=|provider_token=/.test(url.hash)
  ) {
    url.hash = '';
    changed = true;
  }

  if (changed) {
    window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
  }
}

export function isRunningInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isSafeOAuthUrl(rawUrl: string | null | undefined): rawUrl is string {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function mapSupabaseUserToProfile(user: User): StudentProfile {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const idSuffix = user.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'MEMBER';
  const year = new Date(user.created_at || Date.now()).getFullYear();

  return {
    id: user.id,
    memberId:
      typeof meta.member_id === 'string' && meta.member_id
        ? meta.member_id
        : `DIY-${year}-${idSuffix}`,
    email: user.email || '',
    fullName: resolveDisplayName(user),
    phone: typeof meta.phone === 'string' ? meta.phone : '',
    college:
      typeof meta.college === 'string' && meta.college.trim()
        ? meta.college
        : 'GH Raisoni College of Engineering & Management, Pune',
    branch: typeof meta.branch === 'string' ? meta.branch : '',
    academicYear: typeof meta.academic_year === 'string' ? meta.academic_year : '',
    domain: normalizeDomain(meta.domain),
    gender: normalizeAvatarGender(meta.gender),
    bio: typeof meta.bio === 'string' ? meta.bio : '',
    createdAt: user.created_at || new Date().toISOString(),
    updatedAt: user.updated_at || user.created_at || new Date().toISOString(),
  };
}

export interface StudentAuthResult {
  profile: StudentProfile | null;
  requiresEmailVerification: boolean;
}

// Student registration using email and password
export async function signUpStudent(data: StudentSignupInput): Promise<StudentAuthResult> {
  if (isSupabaseConfigured) {
    const year = new Date().getFullYear();
    const memberSuffix = Math.random().toString(16).slice(2, 8).toUpperCase();
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: resolveAuthRedirectUrl(),
        data: {
          member_id: `DIY-${year}-${memberSuffix}`,
          full_name: data.fullName,
          phone: data.phone,
          college: data.college,
          branch: data.branch,
          academic_year: data.academicYear,
          domain: normalizeDomain(data.domain),
           gender: data.gender,
          bio: '',
        },
      },
    });
    if (error) throw error;
    return {
      profile: result.user ? mapSupabaseUserToProfile(result.user) : null,
      requiresEmailVerification: !result.session,
    };
  }

  const response = await fetch('/api/student/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    token?: string;
    profile?: StudentProfile;
    error?: string;
  };
  if (!response.ok || !payload.profile) {
    throw new Error(payload.error || 'Could not create student account.');
  }
  inMemoryStudentToken = payload.token || null;
  return { profile: payload.profile, requiresEmailVerification: false };
}

// Student login using email and password
export async function signInStudent(email: string, password: string): Promise<StudentProfile> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error('Could not retrieve student profile.');
    return mapSupabaseUserToProfile(data.user);
  }

  const response = await fetch('/api/student/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    token?: string;
    profile?: StudentProfile;
    error?: string;
  };
  if (!response.ok || !payload.profile) {
    throw new Error(payload.error || 'Invalid email or password.');
  }
  inMemoryStudentToken = payload.token || null;
  return payload.profile;
}

export interface GoogleSignInResult {
  externalUrl: string | null;
}

// Student login using Google (available when Supabase OAuth is configured)
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Google login requires Supabase OAuth configuration. Use email sign up or login instead.',
    );
  }

  const embedded = isRunningInIframe();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: resolveAuthRedirectUrl(),
      queryParams: {
        prompt: 'select_account',
      },
      // Avoid navigating an embedded preview iframe directly to Google (blocked by X-Frame-Options).
      skipBrowserRedirect: embedded,
    },
  });
  if (error) throw error;

  if (embedded) {
    if (!isSafeOAuthUrl(data?.url)) {
      throw new Error('Could not create a valid Google sign-in link.');
    }
    return { externalUrl: data.url };
  }

  return { externalUrl: null };
}

// Fetch the active student's profile
export async function fetchStudentProfile(): Promise<StudentProfile | null> {
  if (isSupabaseConfigured) {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();
    if (sessionError || !session?.user) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      return mapSupabaseUserToProfile(session.user);
    }
    return mapSupabaseUserToProfile(user);
  }

  const response = await fetch('/api/student/me', {
    method: 'GET',
    headers: buildAuthHeaders(),
    credentials: 'include',
  });
  if (!response.ok) return null;
  const payload = (await response.json().catch(() => ({}))) as { profile?: StudentProfile };
  return payload.profile ?? null;
}

// Update the active student's profile
export async function updateStudentProfile(
  updates: StudentProfileUpdateInput,
): Promise<StudentProfile> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.updateUser({
      data: {
        full_name: updates.fullName,
        phone: updates.phone,
        college: updates.college,
        branch: updates.branch,
        academic_year: updates.academicYear,
        domain: updates.domain,
        bio: updates.bio,
      },
    });
    if (error) throw error;
    if (!data.user) throw new Error('Could not update profile.');
    return mapSupabaseUserToProfile(data.user);
  }

  const response = await fetch('/api/student/profile', {
    method: 'PUT',
    headers: buildAuthHeaders(),
    credentials: 'include',
    body: JSON.stringify(updates),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    profile?: StudentProfile;
    error?: string;
  };
  if (!response.ok || !payload.profile) {
    throw new Error(payload.error || 'Could not update profile.');
  }
  return payload.profile;
}

// Student logout
export async function signOutStudent() {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return;
  }

  try {
    await fetch('/api/student/logout', {
      method: 'POST',
      headers: buildAuthHeaders(),
      credentials: 'include',
    });
  } finally {
    inMemoryStudentToken = null;
  }
}

// Legacy helper kept for compatibility
export async function getCurrentStudent() {
  if (isSupabaseConfigured) {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  }
  return null;
}
