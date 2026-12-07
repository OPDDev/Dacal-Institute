import { courseById } from "../data/courses.js";
import { bundleTotals } from "../data/bundles.js";
import { escapeHtml as esc, formatBRL as brl } from "../core/utils.js";

export function bundleCard(b) {
  const t = bundleTotals(b);
  return `<a class="bundle-card" style="--c:${b.color}" href="#bundle/${b.id}">
    <span class="icon" aria-hidden="true">${b.icon}</span><h3>${esc(b.name)}</h3><p>${esc(b.tagline)}</p>
    <div class="chips">${b.courseIds.map((id) => `<span class="chip">${esc(courseById(id).name)}</span>`).join("")}</div>
    <span class="save">Economize ${brl(t.saving)} (${t.percent}%)</span>
    <div class="price"><span class="old">${brl(t.full)}</span> ${brl(t.price)}</div></a>`;
}
