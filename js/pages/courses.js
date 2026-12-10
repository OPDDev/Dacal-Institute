import { COURSES } from "../data/courses.js";
import { BUNDLES } from "../data/bundles.js";
import { icon } from "../data/icons.js";
import { bundleCard } from "../components/bundle-card.js";
import { $, $$, escapeHtml as esc, formatBRL as brl } from "../core/utils.js";

let activeCategory = "Todos";

function render() {
  const categories = ["Todos", ...new Set(COURSES.map((c) => c.category))];
  $("#filters").innerHTML = categories.map((c) =>
    `<button class="${c === activeCategory ? "active" : ""}" data-category="${esc(c)}">${esc(c)}</button>`).join("");
  $("#courses-grid").innerHTML = COURSES.filter((c) => activeCategory === "Todos" || c.category === activeCategory).map((c) =>
    `<a class="card course-card" href="#course/${c.id}"><span class="course-art" aria-hidden="true">${icon(c.id)}</span><span class="card-icon">${icon(c.id)}</span><span class="tag">${esc(c.category)}</span><h3>${esc(c.name)}</h3>
     <p>${esc(c.tagline)}</p><p class="caption">${esc(c.schedule)}</p><div class="price">${brl(c.price)}</div><span class="more">Saiba mais</span></a>`).join("");
  $$("#filters button").forEach((b) => (b.onclick = () => { activeCategory = b.dataset.category; render(); }));
  $("#bundles-grid").innerHTML = BUNDLES.map(bundleCard).join("");
}

export const initCourses = render;
