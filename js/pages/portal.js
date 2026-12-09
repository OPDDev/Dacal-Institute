import { db, isConfigured, NOT_CONFIGURED_MSG } from "../core/db.js";
import { COURSES, courseName } from "../data/courses.js";
import { $, say, escapeHtml as esc, formatDate } from "../core/utils.js";

const STATUS_LABELS = { pending: "Aguardando correção", reviewed: "Corrigido" };
let authMode = "signin";
let submissionType = "video";
let currentUser = null;

function setAuthMode(mode) {
  authMode = mode;
  $("#tab-signin").classList.toggle("active", mode === "signin");
  $("#tab-signup").classList.toggle("active", mode === "signup");
  $("#name-row").classList.toggle("hidden", mode === "signin");
  $("#auth-submit").textContent = mode === "signin" ? "Entrar" : "Criar conta";
  $("#auth-password").autocomplete = mode === "signin" ? "current-password" : "new-password";
}

function setSubmissionType(type) {
  submissionType = type;
  $("#type-video").classList.toggle("active", type === "video");
  $("#type-exam").classList.toggle("active", type === "exam");
  $("#sub-video").classList.toggle("hidden", type !== "video");
  $("#sub-exam").classList.toggle("hidden", type !== "exam");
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

async function handleSubmission() {
  const msg = $("#sub-msg");
  const title = $("#sub-title").value.trim();
  const content = (submissionType === "video" ? $("#sub-link").value : $("#sub-answers").value).trim();
  if (!title || !content) return say(msg, "Preencha o título e o conteúdo do envio.", "err");
  const { error } = await db.from("submissions").insert({
    user_id: currentUser.id, course: $("#sub-course").value, type: submissionType, title, content });
  if (error) return say(msg, "Erro ao enviar: " + error.message, "err");
  say(msg, "Enviado. Você verá o status abaixo quando eu corrigir.", "ok");
  $("#sub-title").value = $("#sub-link").value = $("#sub-answers").value = "";
  loadDashboard();
}

async function loadDashboard() {
  const meta = currentUser.user_metadata || {};
  $("#greeting").textContent = "Olá, " + (meta.full_name || currentUser.email);
  const [enrollments, grades, submissions] = await Promise.all([
    db.from("enrollments").select("course,progress").order("course"),
    db.from("grades").select("course,assessment,score").order("created_at", { ascending: false }),
    db.from("submissions").select("title,status,created_at").order("created_at", { ascending: false }),
  ]);
  $("#progress").innerHTML = (enrollments.data || []).map((e) =>
    `<p style="margin:14px 0 4px"><b>${esc(courseName(e.course))}</b> <span class="caption">${e.progress}%</span></p>
     <div class="bar"><i style="width:${+e.progress}%"></i></div>`).join("")
    || `<p class="caption">Você ainda não tem cursos matriculados. <a href="#courses">Ver cursos</a></p>`;
  $("#grades").innerHTML = (grades.data || []).map((g) =>
    `<tr><td>${esc(courseName(g.course))}</td><td>${esc(g.assessment)}</td><td>${esc(g.score)}</td></tr>`).join("")
    || `<tr><td colspan="3" class="caption">Nenhuma nota lançada ainda.</td></tr>`;
  $("#submissions").innerHTML = (submissions.data || []).map((s) =>
    `<tr><td>${formatDate(s.created_at)}</td><td>${esc(s.title)}</td><td>${esc(STATUS_LABELS[s.status] || s.status)}</td></tr>`).join("")
    || `<tr><td colspan="3" class="caption">Nenhum envio ainda.</td></tr>`;
}

function updateNav() {
  $("#nav .portal").textContent = currentUser ? "Meu portal" : "Portal do Aluno";
}

// Updates the portal page, if it is on screen.
function refreshPortal() {
  if (!$("#auth")) return;
  $("#auth").classList.toggle("hidden", !!currentUser);
  $("#dashboard").classList.toggle("hidden", !currentUser);
  if (currentUser) loadDashboard();
}

// Call once at startup: keeps the logged-in user in sync across all pages.
export function watchSession() {
  if (!isConfigured) return;
  db.auth.onAuthStateChange((_event, session) => {
    currentUser = session ? session.user : null;
    updateNav();
    refreshPortal();
  });
}

// Call every time the portal page is shown.
export function initPortal() {
  $("#sub-course").innerHTML = COURSES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  setAuthMode("signin");
  setSubmissionType("video");
  $("#tab-signin").onclick = () => setAuthMode("signin");
  $("#tab-signup").onclick = () => setAuthMode("signup");
  $("#auth-submit").onclick = handleAuth;
  $("#type-video").onclick = () => setSubmissionType("video");
  $("#type-exam").onclick = () => setSubmissionType("exam");
  $("#sub-submit").onclick = handleSubmission;
  $("#signout").onclick = () => db.auth.signOut();
  refreshPortal();
}
