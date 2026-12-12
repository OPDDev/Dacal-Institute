import { db, isConfigured } from "../core/db.js";
import { courseById } from "../data/courses.js";
import { $, escapeHtml as esc, say } from "../core/utils.js";
import { sessionReady, getUser, isAdmin } from "../portal/session.js";
import { renderBlocks } from "../portal/blocks.js";
import { pointsLabel } from "../portal/format.js";

const LOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

let user;
let states; // step id -> student_steps row

function lessonHtml(step, index) {
  const state = states.get(step.id);
  const unlocked = state?.unlocked === true;
  const status = state?.completed ? "is-done" : unlocked ? "is-unlocked" : "is-locked";
  const badge = state?.completed ? "Concluída" : unlocked ? "Liberada" : `${LOCK_ICON} Bloqueada`;
  const points = pointsLabel(step, state);
  return `<article class="lesson ${status}" data-step="${step.id}">
    <button class="lesson-head" type="button" aria-expanded="false" aria-controls="lesson-${step.id}"${unlocked ? "" : " disabled"}>
      <span class="lesson-num">${index + 1}</span>
      <span class="lesson-title">${esc(step.title)}</span>
      ${points ? `<span class="lesson-points">${points}</span>` : ""}
      <span class="lesson-badge">${badge}</span>
    </button>
    <div class="lesson-body hidden" id="lesson-${step.id}"></div></article>`;
}

async function loadLesson(step, body) {
  body.innerHTML = '<p class="caption">Carregando...</p>';
  const [content, answers] = await Promise.all([
    db.from("step_content").select("blocks").eq("step_id", step.id).maybeSingle(),
    db.from("step_answers").select("answers").eq("user_id", user.id).eq("step_id", step.id).maybeSingle(),
  ]);
  const state = states.get(step.id);
  const feedback = state?.feedback
    ? `<div class="lesson-feedback"><b>Feedback do professor</b><p>${esc(state.feedback)}</p></div>` : "";
  body.innerHTML = renderBlocks(content.data?.blocks ?? [], answers.data?.answers ?? {}, { readOnly: !!state?.completed }) + feedback;
  body.dataset.loaded = "true";
}

async function saveAnswers(step, body, button) {
  const msg = button.closest(".lesson-form").querySelector(".msg");
  const answers = {};
  body.querySelectorAll("[data-field]").forEach((el) => { answers[el.dataset.field] = el.value.trim(); });
  const { error } = await db.from("step_answers").upsert(
    { user_id: user.id, step_id: step.id, answers, updated_at: new Date().toISOString() },
    { onConflict: "user_id,step_id" });
  say(msg, error ? "Não foi possível salvar. Tente novamente." : "Respostas salvas. O professor vai corrigir.", error ? "err" : "ok");
}

export async function initStudy(courseId) {
  await sessionReady;
  user = getUser();
  const course = courseById(courseId);
  if (!isConfigured || !user || !course) return false;

  const { data: enrollment } = await db.from("enrollments").select("course")
    .eq("user_id", user.id).eq("course", courseId).maybeSingle();
  if (!enrollment && !isAdmin()) return false;

  const [steps, mine] = await Promise.all([
    db.from("steps").select("id,position,title,max_points").eq("course", courseId).order("position"),
    db.from("student_steps").select("*").eq("user_id", user.id),
  ]);
  states = new Map((mine.data || []).map((s) => [s.step_id, s]));
  const list = steps.data || [];
  const done = list.filter((s) => states.get(s.id)?.completed).length;

  $("#study-title").textContent = course.name;
  $("#study-bar").style.width = `${list.length ? Math.round((done / list.length) * 100) : 0}%`;
  $("#study-progress-text").textContent = `${done} de ${list.length} etapas concluídas`;
  $("#lessons").innerHTML = list.map(lessonHtml).join("") || '<p class="caption">As etapas deste curso ainda serão publicadas.</p>';

  $("#lessons").onclick = async (event) => {
    const lesson = event.target.closest(".lesson");
    if (!lesson) return;
    const step = list.find((s) => s.id === lesson.dataset.step);
    const body = lesson.querySelector(".lesson-body");
    const save = event.target.closest("[data-save]");
    if (save) return saveAnswers(step, body, save);
    const head = event.target.closest(".lesson-head");
    if (!head || head.disabled) return;
    const open = head.getAttribute("aria-expanded") !== "true";
    head.setAttribute("aria-expanded", String(open));
    body.classList.toggle("hidden", !open);
    if (open && !body.dataset.loaded) await loadLesson(step, body);
  };
}
