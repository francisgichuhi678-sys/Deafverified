/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEPLOY_ENV?: 'staging' | 'production';
  /** Public Supabase project URL. Safe in the browser. */
  readonly VITE_SUPABASE_URL?: string;
  /** Public Supabase anon key. Safe in the browser: row-level security protects the data. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
