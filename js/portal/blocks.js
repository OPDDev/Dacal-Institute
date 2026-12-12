import { escapeHtml as esc } from "../core/utils.js";

const VIDEO_ID = /^[\w-]{6,20}$/;
let fieldCounter = 0;

// Turns a pasted video link into an embeddable URL. Returns null for unsupported links.
export function embedUrl(raw) {
  try {
    const url = new URL(String(raw).trim());
    if (url.protocol !== "https:") return null;
    const host = url.hostname.replace(/^www\./, "");
    let id = null;
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (host === "youtube.com" || host === "m.youtube.com") {
      id = url.pathname === "/watch" ? url.searchParams.get("v") : url.pathname.split("/")[2];
    }
    if (id && VIDEO_ID.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const vimeoId = url.pathname.split("/").filter(Boolean).pop();
      if (/^\d+$/.test(vimeoId)) return `https://player.vimeo.com/video/${vimeoId}`;
    }
    if (host === "drive.google.com") {
      const match = url.pathname.match(/\/file\/d\/([\w-]+)/);
      if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  } catch { /* invalid URL */ }
  return null;
}

// Plain text with a few conveniences: "## Title", "- item", **bold** and [text](https://link).
function inline(text) {
  return esc(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}

export function formatText(text) {
  return String(text).split(/\n{2,}/).map((chunk) => {
    const lines = chunk.split("\n");
    if (lines.every((l) => l.startsWith("- "))) return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
    if (lines[0].startsWith("## ")) return `<h4>${inline(lines[0].slice(3))}</h4>` + (lines.length > 1 ? `<p>${lines.slice(1).map(inline).join("<br>")}</p>` : "");
    return `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}

function renderField(field, value, readOnly) {
  const id = `field-${++fieldCounter}`;
  const attrs = `id="${id}" data-field="${esc(field.id)}"${readOnly ? " disabled" : ""}`;
  const control = field.kind === "textarea"
    ? `<textarea ${attrs}>${esc(value)}</textarea>`
    : `<input ${attrs} type="${field.kind === "link" ? "url" : "text"}" value="${esc(value)}"${field.kind === "link" ? ' placeholder="https://"' : ""}>`;
  return `<label for="${id}">${esc(field.label)}</label>${control}`;
}

// Renders a step's blocks. answers: { fieldId: value }. readOnly locks the forms.
export function renderBlocks(blocks, answers = {}, { readOnly = false } = {}) {
  return blocks.map((block) => {
    if (block.type === "text") return `<div class="lesson-text">${formatText(block.text)}</div>`;
    if (block.type === "video") {
      const src = embedUrl(block.url);
      return src
        ? `<div class="lesson-video"><iframe src="${esc(src)}" title="Vídeo da etapa" loading="lazy" allowfullscreen
             allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"></iframe></div>`
        : `<p class="msg err">Vídeo indisponível: link não reconhecido.</p>`;
    }
    if (block.type === "form") {
      return `<div class="lesson-form">${block.fields.map((f) => renderField(f, answers[f.id] ?? "", readOnly)).join("")}
        ${readOnly ? "" : `<div class="row compact"><button class="btn" type="button" data-save>Salvar respostas</button></div>`}
        <div class="msg" role="status"></div></div>`;
    }
    return "";
  }).join("");
}
