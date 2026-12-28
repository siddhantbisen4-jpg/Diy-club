import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabasePublishableKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const missingConfigError = new Error(
  'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.',
);

function createMockSupabaseClient(): SupabaseClient {
  const auth = {
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({
      data: {
        subscription: {
          unsubscribe: () => undefined,
        },
      },
    }),
    signUp: async () => ({ data: { user: null, session: null }, error: missingConfigError }),
    signInWithPassword: async () => ({ data: { user: null, session: null }, error: missingConfigError }),
    signInWithOAuth: async () => ({ data: { provider: 'google', url: null }, error: missingConfigError }),
    exchangeCodeForSession: async () => ({ data: { user: null, session: null }, error: missingConfigError }),
    signOut: async () => ({ error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    updateUser: async () => ({ data: { user: null }, error: missingConfigError }),
  };

  return { auth } as unknown as SupabaseClient;
}

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : (() => {
      console.warn(
        '[AI Studio] Missing Supabase environment variables — using stub auth client.',
      );
      return createMockSupabaseClient();
    })();
