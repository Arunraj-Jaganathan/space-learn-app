/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SCIENCE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
