import { COURSES, courseById } from "../data/courses.js";
import { icon } from "../data/icons.js";
import { escapeHtml as esc } from "../core/utils.js";

// Order of the keys around the circle of fifths, clockwise from the top.
const NOTES = ["C", "G", "D", "A", "E", "B", "F♯", "D♭", "A♭", "E♭", "B♭", "F"];
const RADIUS = 34; // distance of the courses from the center, in % of the wheel
const NOTE_RADIUS = 51.5;

const pointAt = (radius, degrees) => {
  const rad = (degrees * Math.PI) / 180;
  return { x: 50 + radius * Math.cos(rad), y: 50 + radius * Math.sin(rad) };
};

export function mountWheel(root) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const notes = NOTES.map((note, i) => {
    const p = pointAt(NOTE_RADIUS, -90 + i * 30);
    return `<text class="wheel-note" x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="central">${note}</text>`;
  }).join("");

  const nodes = COURSES.map((c, i) => {
    const p = pointAt(RADIUS, -90 + i * (360 / COURSES.length));
    return `<button class="wheel-node" data-id="${c.id}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(c.name)}">
      ${icon(c.id)}<span class="wheel-label">${esc(c.name)}</span></button>`;
  }).join("");

  root.innerHTML = `<svg class="wheel-bg" viewBox="-6 -6 112 112" aria-hidden="true">
    <circle cx="50" cy="50" r="49"/><circle class="note-margin" cx="50" cy="50" r="54.5"/>
    <circle class="dash" cx="50" cy="50" r="${RADIUS}"/>
    ${notes}</svg>
    ${nodes}<div class="wheel-center" aria-live="polite"></div>`;

  const center = root.querySelector(".wheel-center");
  const buttons = [...root.querySelectorAll(".wheel-node")];
  const noteElements = [...root.querySelectorAll(".wheel-note")];

  function select(id) {
    const c = courseById(id);
    buttons.forEach((b) => b.classList.toggle("active", b.dataset.id === id));
    center.innerHTML = `<span class="tag">${esc(c.category)}</span><h3>${esc(c.name)}</h3>
      <p>${esc(c.tagline)}</p><a class="btn" href="#course/${c.id}">Saiba mais</a>`;
  }

  buttons.forEach((b) => {
    const choose = () => select(b.dataset.id);
    b.addEventListener("mouseenter", choose);
    b.addEventListener("focus", choose);
    b.addEventListener("click", () => {
      window.location.hash = `#course/${b.dataset.id}`;
    });
  });

  if (!reduceMotion) {
    const startTime = performance.now();
    let lastFrame = 0;
    function animateNotes(timestamp) {
      if (!root.isConnected) return;
      if (timestamp - lastFrame >= 1000 / 30) {
        const rotation = ((timestamp - startTime) / 60000) * 360;
        noteElements.forEach((note, i) => {
          const p = pointAt(NOTE_RADIUS, -90 + i * 30 + rotation);
          note.setAttribute("x", p.x.toFixed(3));
          note.setAttribute("y", p.y.toFixed(3));
        });
        lastFrame = timestamp;
      }
      requestAnimationFrame(animateNotes);
    }
    requestAnimationFrame(animateNotes);
  }

  select(COURSES[0].id);
}
