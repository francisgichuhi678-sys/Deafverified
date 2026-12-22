/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEPLOY_ENV?: 'staging' | 'production';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
