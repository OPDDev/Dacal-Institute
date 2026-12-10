import { BUNDLES } from "../data/bundles.js";
import { STUDENT_ANALYSES } from "../data/student-analyses.js";
import { COURSES } from "../data/courses.js";
import { bundleCard } from "../components/bundle-card.js";
import { studentAnalysisCard } from "../components/student-analysis-card.js";
import { initStudentAnalysisCarousel } from "../components/student-analysis-carousel.js";
import { mountWheel } from "../components/wheel.js";
import { $ } from "../core/utils.js";

const FEATURED_BUNDLES = ["guitar-toque-sem-cifras"];
let parallaxFramePending = false;

function updateHeroParallax() {
  if (parallaxFramePending) return;
  parallaxFramePending = true;
  requestAnimationFrame(() => {
    const hero = $("#app .hero");
    if (hero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const scrolled = Math.max(0, -hero.getBoundingClientRect().top);
      hero.style.setProperty("--hero-parallax-y", `${scrolled * 0.5}px`);
    }
    parallaxFramePending = false;
  });
}

window.addEventListener("scroll", updateHeroParallax, { passive: true });

function renderStudentAnalyses() {
  const grid = $("#student-analyses-grid");
  if (!grid) return;
  grid.innerHTML = COURSES.map((course) => {
    const analysis = STUDENT_ANALYSES.find((item) => item.course === course.id);
    return analysis ? studentAnalysisCard(analysis) : "";
  }).join("")
    || `<p class="caption">As análises dos alunos serão publicadas aqui.</p>`;
}

function revealSectionsOnScroll() {
  const sections = document.querySelectorAll("#app .scroll-reveal");
  if (!sections.length || !("IntersectionObserver" in window)
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let remaining = sections.length;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("reveal-pending");
      observer.unobserve(entry.target);
      remaining -= 1;
    });
    if (!remaining) observer.disconnect();
  }, { threshold: 0.12 });

  sections.forEach((section) => {
    section.classList.add("reveal-pending");
    observer.observe(section);
  });
}

export function initHome() {
  revealSectionsOnScroll();
  mountWheel($("#wheel"));
  $("#featured-bundles").innerHTML = BUNDLES.filter((b) => FEATURED_BUNDLES.includes(b.id)).map(bundleCard).join("");
  renderStudentAnalyses();
  initStudentAnalysisCarousel($("#student-analyses-grid"));
  updateHeroParallax();
}
