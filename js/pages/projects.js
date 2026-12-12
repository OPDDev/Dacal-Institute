import { PROJECTS } from "../data/projects.js";
import { $, escapeHtml as esc } from "../core/utils.js";

export function initProjects() {
  $("#projects-grid").innerHTML = PROJECTS.map((p) => `<article class="card"><h3>${esc(p.name)}</h3>
    <p class="lead-dark card-text">${esc(p.description)}</p>
    <div class="row compact"><a class="btn btn-outline" href="${esc(p.docsUrl)}">Documentação</a><a class="btn" href="${esc(p.downloadUrl)}">Baixar</a></div></article>`).join("");
}
