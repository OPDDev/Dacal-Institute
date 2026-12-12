import { db, isConfigured, NOT_CONFIGURED_MSG } from "../core/db.js";
import { courseById } from "../data/courses.js";
import { $, say, escapeHtml as esc, whatsappLink } from "../core/utils.js";
import { sessionReady, getUser, isAdmin, displayName } from "../portal/session.js";
import { startPortalSlideshow, stopPortalSlideshow } from "../portal/slideshow.js";

let authMode = "signin";

function setAuthMode(mode) {
  authMode = mode;
  $("#tab-signin").classList.toggle("active", mode === "signin");
  $("#tab-signup").classList.toggle("active", mode === "signup");
  $("#name-row").classList.toggle("hidden", mode === "signin");
  $("#auth-submit").textContent = mode === "signin" ? "Entrar" : "Criar conta";
  $("#auth-password").autocomplete = mode === "signin" ? "current-password" : "new-password";
}

async function handleAuth() {
  const msg = $("#auth-msg");
  if (!isConfigured) return say(msg, NOT_CONFIGURED_MSG, "err");
  const email = $("#auth-email").value.trim();
  const password = $("#auth-password").value;
  if (!email || password.length < 6) return say(msg, "Informe e-mail e uma senha de pelo menos 6 caracteres.", "err");
  say(msg, "Aguarde...");
  if (authMode === "signup") {
    const { error } = await db.auth.signUp({ email, password, options: { data: { full_name: $("#auth-name").value.trim() } } });
    return error ? say(msg, "Não foi possível criar a conta: " + error.message, "err")
                 : say(msg, "Conta criada. Confirme o e-mail se solicitado e entre.", "ok");
  }
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) say(msg, "E-mail ou senha incorretos.", "err");
}

function courseCard({ courseId, done, total }) {
  const course = courseById(courseId);
  const percent = total ? Math.round((done / total) * 100) : 0;
  return `<a class="card course-card" href="#study/${esc(courseId)}">
    <span class="tag">${esc(course?.category ?? "")}</span><h3>${esc(course?.name ?? courseId)}</h3>
    <div class="bar"><i style="width:${percent}%"></i></div>
    <span class="caption">${done} de ${total} etapas concluídas</span><span class="more">Abrir curso</span></a>`;
}

async function renderDashboard(user) {
  $("#greeting").textContent = "Olá, " + displayName();
  $("#admin-link").classList.toggle("hidden", !isAdmin());
  $("#signout").onclick = () => db.auth.signOut();
  const [enrollments, steps, mine] = await Promise.all([
    db.from("enrollments").select("course").eq("user_id", user.id),
    db.from("steps").select("id,course"),
    db.from("student_steps").select("step_id,completed").eq("user_id", user.id),
  ]);
  const doneIds = new Set((mine.data || []).filter((s) => s.completed).map((s) => s.step_id));
  const cards = (enrollments.data || []).map(({ course }) => {
    const own = (steps.data || []).filter((s) => s.course === course);
    return courseCard({ courseId: course, total: own.length, done: own.filter((s) => doneIds.has(s.id)).length });
  });
  $("#my-courses").innerHTML = cards.join("") || `<p class="caption">Nenhum curso liberado ainda.
    <a href="${esc(whatsappLink("Olá! Quero liberar meu acesso ao curso."))}">Fale comigo para liberar o seu acesso.</a></p>`;
}

export async function initPortal() {
  stopPortalSlideshow();
  setAuthMode("signin");
  $("#tab-signin").onclick = () => setAuthMode("signin");
  $("#tab-signup").onclick = () => setAuthMode("signup");
  $("#auth-submit").onclick = handleAuth;

  await sessionReady;
  const user = getUser();
  $("#portal-login-layout").classList.toggle("hidden", !!user);
  $("#dashboard").classList.toggle("hidden", !user);
  if (user) await renderDashboard(user);
  else startPortalSlideshow();
}
