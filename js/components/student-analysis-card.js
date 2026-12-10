import { courseName } from "../data/courses.js";
import { escapeHtml as esc } from "../core/utils.js";

export function studentAnalysisCard(analysis) {
  return `<article class="card student-analysis-card">
    <span class="tag">${esc(courseName(analysis.course))}</span>
    <h3>${esc(analysis.student)}</h3>
    <p class="analysis-focus"><b>Foco:</b> ${esc(analysis.focus)}</p>
    <p>${esc(analysis.analysis)}</p>
  </article>`;
}
