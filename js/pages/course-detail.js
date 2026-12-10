import { courseById } from "../data/courses.js";
import { bundlesWithCourse, bundleTotals } from "../data/bundles.js";
import { STUDENT_ANALYSES } from "../data/student-analyses.js";
import { studentAnalysisCard } from "../components/student-analysis-card.js";
import { initStudentAnalysisCarousel } from "../components/student-analysis-carousel.js";
import { $, escapeHtml as esc, formatBRL as brl, whatsappLink } from "../core/utils.js";

export function initCourseDetail(id) {
  const course = courseById(id);
  if (!course) return false;
  $("#cd-name").textContent = course.name;
  $("#cd-category").textContent = course.category;
  $("#cd-tagline").textContent = course.tagline;
  $("#cd-schedule").textContent = course.schedule;
  $("#cd-teacher").textContent = course.teacher;
  $("#cd-price").textContent = brl(course.price);
  $("#cd-buy").href = whatsappLink("Olá! Quero contratar o curso de " + course.name);

  const bundles = bundlesWithCourse(id);
  $("#cd-bundles-box").classList.toggle("hidden", !bundles.length);
  $("#cd-bundles").innerHTML = bundles.map((b) => {
    const t = bundleTotals(b);
    return `<a class="mini-bundle" style="--c:${b.color}" href="#bundle/${b.id}"><b>${b.icon} ${esc(b.name)}</b><span>${brl(t.price)} (${t.percent}% de desconto)</span></a>`;
  }).join("");

  const analyses = STUDENT_ANALYSES.filter((analysis) => analysis.course === id);
  $("#cd-analyses-grid").innerHTML = analyses.map(studentAnalysisCard).join("")
    || `<p class="caption">Ainda não há análises para este curso.</p>`;
  initStudentAnalysisCarousel($("#cd-analyses-grid"));
}
