/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** OpenRouteService API key — see .env.example. */
  readonly VITE_ORS_API_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
