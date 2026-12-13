import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../config.js";

const credentialsSet = !SUPABASE_URL.startsWith("YOUR_");

// window.supabase comes from the CDN <script> in index.html. If that request is slow, blocked
// (ad blocker, firewall, offline) or jsdelivr is briefly down, it can be missing even when the
// credentials above are filled in. Treat that as "unavailable" instead of crashing the whole app:
// every page that imports this file would fail to load, freezing the entire site, not just the
// features that need the database.
export const isConfigured = credentialsSet && typeof window !== "undefined" && !!window.supabase;

export const db = isConfigured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

export const NOT_CONFIGURED_MSG = !credentialsSet
  ? "Configure o Supabase em js/config.js para ativar esta função."
  : "Não foi possível conectar ao Supabase agora. Recarregue a página em alguns instantes.";
