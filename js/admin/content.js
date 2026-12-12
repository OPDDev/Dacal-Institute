import { db } from "../core/db.js";
import { COURSES } from "../data/courses.js";
import { escapeHtml as esc, say } from "../core/utils.js";
import { embedUrl } from "../portal/blocks.js";
import { pointsLabel } from "../portal/format.js";

const KINDS = ["text", "textarea", "link"];
const BLOCK_LABELS = { text: "Texto", video: "Vídeo", form: "Formulário" };
const BLOCK_HINTS = {
  text: "Texto da etapa. Use ## para título, - para lista, **negrito** e [texto](https://link).",
  video: "Link do vídeo (YouTube, Vimeo ou Google Drive)",
  form: "Uma pergunta por linha: Pergunta | tipo   (tipo: text, textarea ou link)",
};

const slug = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Editor blocks hold a single string (value); the database format is built on save.
function fromDb(block) {
  if (block.type === "form") return { type: "form", value: block.fields.map((f) => `${f.label} | ${f.kind}`).join("\n") };
  return { type: block.type, value: block.type === "video" ? block.url : block.text };
}

function toDb(blocks) {
  const usedIds = new Set();
  return blocks.map(({ type, value }) => {
    const text = value.trim();
    if (!text) return null;
    if (type === "text") return { type, text };
    if (type === "video") return { type, url: text };
    const fields = text.split("\n").map((l) => l.trim()).filter(Boolean).map((line, i) => {
      const [label, kind] = line.split("|").map((p) => p.trim());
      const base = slug(label) || `campo-${i + 1}`;
      let id = base;
      for (let n = 2; usedIds.has(id); n += 1) id = `${base}-${n}`;
      usedIds.add(id);
      return { id, label, kind: KINDS.includes(kind) ? kind : "text" };
    });
    return fields.length ? { type, fields } : null;
  }).filter(Boolean);
}

export function initContentTab(root) {
  let courseId = COURSES[0].id;
  let steps = [];
  let editor = null; // { id, blocks } while the editor is open

  root.innerHTML = `<div class="field"><label for="content-course">Curso</label>
    <select id="content-course">${COURSES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></div>
    <div id="steps-admin"></div><div id="step-editor"></div>`;
  const stepsBox = root.querySelector("#steps-admin");
  const editorBox = root.querySelector("#step-editor");

  async function loadSteps() {
    const { data } = await db.from("steps").select("id,position,title,max_points").eq("course", courseId).order("position");
    steps = data || [];
    stepsBox.innerHTML = `<div class="card"><div class="bar-row"><h3>Etapas</h3>
      <button class="btn" type="button" data-act="new">Nova etapa</button></div>
      <ul class="step-admin-list">${steps.map((s) => `<li data-id="${s.id}"><span><b>${s.position}.</b> ${esc(s.title)}
        <span class="caption">${esc(pointsLabel(s, null).replace("– / ", "máx. "))}</span></span>
        <span class="row inline"><button class="btn btn-outline" type="button" data-act="edit">Editar</button>
        <button class="btn btn-outline" type="button" data-act="delete">Excluir</button></span></li>`).join("")
        || '<li class="caption">Nenhuma etapa ainda.</li>'}</ul></div>`;
  }

  function readEditorInputs() {
    editor.blocks = [...editorBox.querySelectorAll(".block-edit")].map((el) => ({
      type: el.dataset.type, value: el.querySelector("[data-v]").value }));
  }

  function renderEditor(step) {
    const blocks = editor.blocks;
    editorBox.innerHTML = `<div class="card step-editor"><h3>${editor.id ? "Editar etapa" : "Nova etapa"}</h3>
      <label for="step-title">Título</label><input id="step-title" value="${esc(step.title)}">
      <div class="field-row">
        <div><label for="step-position">Posição</label><input id="step-position" type="number" min="1" value="${step.position}"></div>
        <div><label for="step-points">Pontuação máxima (vazio = sem conteúdo prático)</label>
          <input id="step-points" type="number" min="0" step="0.5" value="${step.max_points ?? ""}"></div></div>
      <h4>Conteúdo</h4>
      ${blocks.map((b, i) => `<div class="block-edit" data-type="${b.type}" data-i="${i}">
        <div class="bar-row"><b>${BLOCK_LABELS[b.type]}</b><span class="row inline compact">
          <button class="btn btn-outline" type="button" data-b="up" aria-label="Subir">↑</button>
          <button class="btn btn-outline" type="button" data-b="down" aria-label="Descer">↓</button>
          <button class="btn btn-outline" type="button" data-b="del">Remover</button></span></div>
        ${b.type === "video"
          ? `<input data-v type="url" placeholder="${esc(BLOCK_HINTS.video)}" value="${esc(b.value)}">`
          : `<textarea data-v placeholder="${esc(BLOCK_HINTS[b.type])}">${esc(b.value)}</textarea>`}</div>`).join("")}
      <div class="row inline compact"><button class="btn btn-outline" type="button" data-add="text">+ Texto</button>
        <button class="btn btn-outline" type="button" data-add="video">+ Vídeo</button>
        <button class="btn btn-outline" type="button" data-add="form">+ Formulário</button></div>
      <div class="row"><button class="btn" type="button" data-act="save">Salvar etapa</button>
        <button class="btn btn-outline" type="button" data-act="cancel">Cancelar</button></div>
      <div class="msg" id="editor-msg" role="status"></div></div>`;
    editorBox.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function openEditor(id) {
    let step = { title: "", position: steps.length + 1, max_points: null };
    let blocks = [];
    if (id) {
      step = steps.find((s) => s.id === id);
      const { data } = await db.from("step_content").select("blocks").eq("step_id", id).maybeSingle();
      blocks = (data?.blocks || []).map(fromDb);
    }
    editor = { id, blocks };
    renderEditor(step);
  }

  async function saveStep() {
    const msg = editorBox.querySelector("#editor-msg");
    readEditorInputs();
    const title = editorBox.querySelector("#step-title").value.trim();
    if (!title) return say(msg, "Informe o título da etapa.", "err");
    const pointsRaw = editorBox.querySelector("#step-points").value;
    const payload = { course: courseId, title, position: Number(editorBox.querySelector("#step-position").value) || 1,
      max_points: pointsRaw === "" ? null : Number(pointsRaw) };
    const blocks = toDb(editor.blocks);
    const badVideo = blocks.find((b) => b.type === "video" && !embedUrl(b.url));
    if (badVideo) return say(msg, "Link de vídeo não reconhecido. Use YouTube, Vimeo ou Google Drive.", "err");

    let stepId = editor.id;
    const saved = stepId
      ? await db.from("steps").update(payload).eq("id", stepId)
      : await db.from("steps").insert(payload).select("id").single();
    if (saved.error) return say(msg, "Erro: " + saved.error.message, "err");
    stepId ??= saved.data.id;
    const content = await db.from("step_content").upsert({ step_id: stepId, blocks }, { onConflict: "step_id" });
    if (content.error) return say(msg, "Erro: " + content.error.message, "err");
    editor = null;
    editorBox.innerHTML = "";
    loadSteps();
  }

  root.querySelector("#content-course").onchange = (event) => {
    courseId = event.target.value;
    editor = null;
    editorBox.innerHTML = "";
    loadSteps();
  };

  stepsBox.onclick = async (event) => {
    const button = event.target.closest("[data-act]");
    if (!button) return;
    const id = button.closest("li")?.dataset.id;
    if (button.dataset.act === "new") return openEditor(null);
    if (button.dataset.act === "edit") return openEditor(id);
    if (button.dataset.act === "delete" && confirm("Excluir esta etapa? O progresso e as respostas dos alunos nela também serão apagados.")) {
      await db.from("steps").delete().eq("id", id);
      loadSteps();
    }
  };

  editorBox.onclick = (event) => {
    const add = event.target.closest("[data-add]");
    const action = event.target.closest("[data-act]");
    const move = event.target.closest("[data-b]");
    if (!add && !action && !move) return;
    if (action?.dataset.act === "save") return saveStep();
    if (action?.dataset.act === "cancel") { editor = null; editorBox.innerHTML = ""; return; }
    const step = { title: editorBox.querySelector("#step-title").value, position: editorBox.querySelector("#step-position").value,
      max_points: editorBox.querySelector("#step-points").value };
    readEditorInputs();
    if (add) editor.blocks.push({ type: add.dataset.add, value: "" });
    if (move) {
      const i = Number(move.closest(".block-edit").dataset.i);
      if (move.dataset.b === "del") editor.blocks.splice(i, 1);
      else {
        const j = move.dataset.b === "up" ? i - 1 : i + 1;
        if (j >= 0 && j < editor.blocks.length) [editor.blocks[i], editor.blocks[j]] = [editor.blocks[j], editor.blocks[i]];
      }
    }
    renderEditor(step);
  };

  loadSteps();
}
