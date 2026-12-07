import { COURSES } from "../data/courses.js";
import { BUNDLES } from "../data/bundles.js";
import { bundleCard } from "../components/bundle-card.js";
import { mountWheel } from "../components/wheel.js";
import { $ } from "../core/utils.js";

const FEATURED_BUNDLES = ["banda-completa", "power-chord", "game-studio"];

export function initHome() {
  $("#stat-courses").textContent = COURSES.length;
  $("#stat-bundles").textContent = BUNDLES.length;
  mountWheel($("#wheel"));
  $("#featured-bundles").innerHTML = BUNDLES.filter((b) => FEATURED_BUNDLES.includes(b.id)).map(bundleCard).join("");
}
