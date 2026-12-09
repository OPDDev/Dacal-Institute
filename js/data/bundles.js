import { courseById } from "./courses.js";

// discount is a fraction (0.15 = 15% off the sum of the courses). color is the theme of the bundle.
export const BUNDLES = [
  { id: "guitar-toque-sem-cifras", name: "Guitarra + Teoria Musical (Toque sem Cifras)",
    icon: "🎸", color: "#d7132b", discount: 0.0625, schedule: "1h30 presencial",
    tagline: "Combine guitarra e teoria musical em um pacote com desconto promocional.",
    courseIds: ["guitar", "music-theory"] },
];

export const bundleById = (id) => BUNDLES.find((b) => b.id === id);
export const bundlesWithCourse = (courseId) => BUNDLES.filter((b) => b.courseIds.includes(courseId));

export function bundleTotals(bundle) {
  const full = bundle.courseIds.reduce((sum, id) => sum + courseById(id).price, 0);
  const price = Math.round(full * (1 - bundle.discount));
  return {
    full,
    price,
    saving: full - price,
    percent: (bundle.discount * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 }),
  };
}
