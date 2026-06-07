import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const disabledResult = async () => ({
  data: null,
  error: new Error(
    'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.'
  ),
});

function createDisabledSupabaseClient(): SupabaseClient {
  const queryBuilder = new Proxy(
    {},
    {
      get: () => () => queryBuilder,
    }
  ) as any;

  queryBuilder.then = (resolve: any) => disabledResult().then(resolve);
  queryBuilder.catch = (reject: any) => disabledResult().catch(reject);

  return {
    auth: {
      getUser: disabledResult,
      signOut: disabledResult,
      signInWithOAuth: disabledResult,
      signInWithPassword: disabledResult,
      signUp: disabledResult,
      onAuthStateChange: () => ({
        data: {
          subscription: {
            unsubscribe: () => {},
          },
        },
      }),
    },
    from: () => queryBuilder,
  } as unknown as SupabaseClient;
}

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase env vars missing — auth and progress tracking are disabled until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.'
  );
}

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createDisabledSupabaseClient();
