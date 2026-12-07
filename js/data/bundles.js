import { courseById } from "./courses.js";

// discount is a fraction (0.15 = 15% off the sum of the courses). color is the theme of the bundle.
export const BUNDLES = [
  { id: "power-chord", name: "Power Chord", icon: "🎸", color: "#d7132b", discount: 0.15,
    tagline: "Toque o que você entende: guitarra com teoria desde o primeiro dia.",
    courseIds: ["guitar", "music-theory"] },
  { id: "groove-master", name: "Groove Master", icon: "🥁", color: "#9d0b30", discount: 0.15,
    tagline: "Fique na cozinha da banda com pegada e base teórica.",
    courseIds: ["bass", "music-theory"] },
  { id: "roda-de-violao", name: "Roda de Violão", icon: "🔥", color: "#d9480f", discount: 0.15,
    tagline: "Acompanhe qualquer música e saiba por que ela funciona.",
    courseIds: ["acoustic-guitar", "music-theory"] },
  { id: "banda-completa", name: "Banda Completa", icon: "🎤", color: "#7a0c1f", discount: 0.25,
    tagline: "Guitarra, baixo, violão e teoria: o pacote para virar músico de verdade.",
    courseIds: ["guitar", "bass", "acoustic-guitar", "music-theory"] },
  { id: "tecnico-raiz", name: "Técnico Raiz", icon: "🛠️", color: "#c2185b", discount: 0.15,
    tagline: "Do uso do computador ao conserto: saia pronto para trabalhar.",
    courseIds: ["computing", "pc-repair"] },
  { id: "game-studio", name: "Game Studio", icon: "🎮", color: "#e11d48", discount: 0.15,
    tagline: "Programe o jogo e crie os personagens e cenários em 3D.",
    courseIds: ["gamedev", "blender"] },
  { id: "mundo-3d", name: "Mundo 3D", icon: "🧊", color: "#b4231a", discount: 0.15,
    tagline: "Projete no SketchUp e dê vida às cenas no Blender.",
    courseIds: ["sketchup", "blender"] },
];

export const bundleById = (id) => BUNDLES.find((b) => b.id === id);
export const bundlesWithCourse = (courseId) => BUNDLES.filter((b) => b.courseIds.includes(courseId));

export function bundleTotals(bundle) {
  const full = bundle.courseIds.reduce((sum, id) => sum + courseById(id).price, 0);
  const price = Math.round(full * (1 - bundle.discount));
  return { full, price, saving: full - price, percent: Math.round(bundle.discount * 100) };
}
