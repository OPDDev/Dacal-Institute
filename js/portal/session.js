import { db, isConfigured } from "../core/db.js";
import { $ } from "../core/utils.js";
import { refreshRoute } from "../core/router.js";

let user = null;
let profile = null;
let ready = false;
let markReady;

// Resolves after the first session check, so pages know whether someone is signed in.
export const sessionReady = new Promise((resolve) => { markReady = resolve; });

export const getUser = () => user;
export const isAdmin = () => profile?.role === "admin";
export const displayName = () => profile?.full_name || user?.user_metadata?.full_name || user?.email || "";

function updateNav() {
  $("#nav .portal").textContent = user ? "Meu portal" : "Portal do Aluno";
  $("#nav-admin").classList.toggle("hidden", !isAdmin());
}

async function loadProfile() {
  const { data } = await db.from("profiles").select("full_name,role").eq("id", user.id).maybeSingle();
  profile = data;
}

// Call once at startup. Keeps the signed-in user and role in sync across all pages.
export function watchSession() {
  if (!isConfigured) { markReady(); return; }
  db.auth.onAuthStateChange((_event, session) => {
    const previousId = user?.id;
    user = session?.user ?? null;
    const changed = user?.id !== previousId;
    // Supabase advises against awaiting its own calls inside this callback.
    setTimeout(async () => {
      if (changed) profile = null;
      if (user && !profile) await loadProfile();
      updateNav();
      const wasReady = ready;
      ready = true;
      markReady();
      if (wasReady && changed) refreshRoute();
    }, 0);
  });
}
