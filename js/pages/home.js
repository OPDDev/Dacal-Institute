import { BUNDLES } from "../data/bundles.js";
import { bundleCard } from "../components/bundle-card.js";
import { mountWheel } from "../components/wheel.js";
import { $ } from "../core/utils.js";

const FEATURED_BUNDLES = ["guitar-toque-sem-cifras"];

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
}
