import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../config.js";

export const isConfigured = !SUPABASE_URL.startsWith("YOUR_");
export const db = isConfigured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
export const NOT_CONFIGURED_MSG = "Configure o Supabase em js/config.js para ativar esta função.";
