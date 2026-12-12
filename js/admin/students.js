import { db } from "../core/db.js";
import { COURSES, courseName } from "../data/courses.js";
import { escapeHtml as esc, say } from "../core/utils.js";
import { formatPoints } from "../portal/format.js";

const answerValue = (value) => /^https?:\/\//.test(value)
  ? `<a href="${esc(value)}" target="_blank" rel="noopener noreferrer">${esc(value)}</a>` : esc(value);

function answersHtml(step, answers, labels) {
  const entries = Object.entries(answers.get(step.id) || {});
  if (!entries.length) return "";
  return `<details class="admin-answers"><summary>Ver respostas do aluno</summary><dl>${entries.map(([id, value]) =>
    `<dt>${esc(labels.get(`${step.id}:${id}`) ?? id)}</dt><dd>${answerValue(value)}</dd>`).join("")}</dl></details>`;
}

function stepRow(step, index, ctx) {
  const state = ctx.states.get(step.id);
  const unlocked = state?.unlocked === true;
  const score = step.max_points == null ? "" : `<label>Pontos (máx. ${formatPoints(step.max_points)})
    <input type="number" min="0" max="${step.max_points}" step="0.5" data-f="score" value="${state?.score ?? ""}"></label>`;
  return `<div class="admin-step" data-step="${step.id}" data-unlocked="${unlocked}">
    <div class="bar-row"><b>${index + 1}. ${esc(step.title)}</b>
      <button class="btn btn-outline" type="button" data-act="toggle-lock">${unlocked ? "Bloquear" : "Liberar"}</button></div>
    <div class="admin-step-fields">${score}
      <label class="check"><input type="checkbox" data-f="completed"${state?.completed ? " checked" : ""}> Concluída</label>
      <label>Feedback para o aluno<textarea data-f="feedback">${esc(state?.feedback ?? "")}</textarea></label>
      <div class="row inline"><button class="btn" type="button" data-act="save">Salvar</button><span class="msg" role="status"></span></div>
    </div>${answersHtml(step, ctx.answers, ctx.labels)}</div>`;
}

async function showStudent(student, detail) {
  detail.innerHTML = '<p class="caption">Carregando...</p>';
  const [enr, steps, ss, ans, content] = await Promise.all([
    db.from("enrollments").select("course").eq("user_id", student.id),
    db.from("steps").select("id,course,position,title,max_points").order("position"),
    db.from("student_steps").select("*").eq("user_id", student.id),
    db.from("step_answers").select("step_id,answers").eq("user_id", student.id),
    db.from("step_content").select("step_id,blocks"),
  ]);
  const enrolled = new Set((enr.data || []).map((e) => e.course));
  const ctx = {
    states: new Map((ss.data || []).map((s) => [s.step_id, s])),
    answers: new Map((ans.data || []).map((a) => [a.step_id, a.answers])),
    labels: new Map(),
  };
  (content.data || []).forEach((c) => c.blocks.filter((b) => b.type === "form")
    .forEach((b) => b.fields.forEach((f) => ctx.labels.set(`${c.step_id}:${f.id}`, f.label))));

  const sections = COURSES.filter((c) => enrolled.has(c.id)).map((c) => {
    const list = (steps.data || []).filter((s) => s.course === c.id);
    return `<section class="card"><h3>${esc(c.name)}</h3>${list.map((s, i) => stepRow(s, i, ctx)).join("")
      || '<p class="caption">Este curso ainda não tem etapas. Crie na aba "Cursos e etapas".</p>'}</section>`;
  }).join("");

  detail.innerHTML = `<div class="card"><h3>${esc(student.full_name || student.email)}</h3><p class="caption">${esc(student.email)}</p>
    <h4>Cursos liberados</h4><div class="check-grid">${COURSES.map((c) =>
      `<label class="check"><input type="checkbox" data-course="${c.id}"${enrolled.has(c.id) ? " checked" : ""}> ${esc(c.name)}</label>`).join("")}</div>
    <div class="msg" id="student-msg" role="status"></div></div>${sections}`;

  detail.onchange = async (event) => {
    const box = event.target.closest("[data-course]");
    if (!box) return;
    const course = box.dataset.course;
    if (!box.checked && !confirm(`Remover o acesso de ${student.full_name || student.email} a "${courseName(course)}"?`)) {
      box.checked = true;
      return;
    }
    const { error } = box.checked
      ? await db.from("enrollments").insert({ user_id: student.id, course })
      : await db.from("enrollments").delete().eq("user_id", student.id).eq("course", course);
    if (error) return say(detail.querySelector("#student-msg"), "Erro: " + error.message, "err");
    showStudent(student, detail);
  };

  detail.onclick = async (event) => {
    const button = event.target.closest("[data-act]");
    if (!button) return;
    const row = button.closest(".admin-step");
    const base = { user_id: student.id, step_id: row.dataset.step };
    const msg = row.querySelector(".msg");
    if (button.dataset.act === "toggle-lock") {
      const unlocked = row.dataset.unlocked !== "true";
      const { error } = await db.from("student_steps").upsert({ ...base, unlocked }, { onConflict: "user_id,step_id" });
      if (error) return say(msg, "Erro: " + error.message, "err");
      row.dataset.unlocked = String(unlocked);
      button.textContent = unlocked ? "Bloquear" : "Liberar";
      return;
    }
    const scoreInput = row.querySelector('[data-f="score"]');
    const score = scoreInput && scoreInput.value !== "" ? Number(scoreInput.value) : null;
    if (scoreInput && score !== null && score > Number(scoreInput.max)) return say(msg, "A pontuação passa do máximo da etapa.", "err");
    const { error } = await db.from("student_steps").upsert({
      ...base, score,
      unlocked: row.dataset.unlocked === "true",
      completed: row.querySelector('[data-f="completed"]').checked,
      feedback: row.querySelector('[data-f="feedback"]').value.trim() || null,
    }, { onConflict: "user_id,step_id" });
    say(msg, error ? "Erro: " + error.message : "Salvo.", error ? "err" : "ok");
  };
}

export async function initStudentsTab(root) {
  root.innerHTML = `<div class="admin-layout">
    <aside class="card"><label for="student-search">Buscar aluno</label><input id="student-search" type="search">
      <ul class="student-list" id="student-list"></ul></aside>
    <div id="student-detail"><p class="caption">Selecione um aluno para liberar cursos e etapas.</p></div></div>`;
  const { data } = await db.from("profiles").select("id,full_name,email").eq("role", "student").order("full_name");
  const students = data || [];
  const list = root.querySelector("#student-list");
  const search = root.querySelector("#student-search");
  const detail = root.querySelector("#student-detail");

  const renderList = () => {
    const term = search.value.trim().toLowerCase();
    list.innerHTML = students.filter((s) => `${s.full_name} ${s.email}`.toLowerCase().includes(term))
      .map((s) => `<li><button type="button" data-id="${s.id}">${esc(s.full_name || s.email)}<span class="caption">${esc(s.email)}</span></button></li>`).join("")
      || '<li class="caption">Nenhum aluno encontrado.</li>';
  };
  search.oninput = renderList;
  list.onclick = (event) => {
    const button = event.target.closest("[data-id]");
    if (!button) return;
    list.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === button));
    showStudent(students.find((s) => s.id === button.dataset.id), detail);
  };
  renderList();
}
