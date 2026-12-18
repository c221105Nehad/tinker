/// <reference types="vite/client" />

interface ImportMetaEnv {
  // The Neon Auth address. Optional on purpose: without it the site still works, just without sign-in.
  readonly VITE_NEON_AUTH_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}