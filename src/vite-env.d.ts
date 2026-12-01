/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Public URL of the assistant API (not a secret). Unset in a production
   * build = the assistant is hidden. In `yarn dev` it defaults to the local
   * /api/assistant endpoint.
   */
  readonly VITE_ASSISTANT_API_URL?: string;
}
