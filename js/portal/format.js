export const formatPoints = (n) => Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 1 });

// "7,5 / 10 pts", "– / 10 pts", or "" when the step has no practical content.
export function pointsLabel(step, state) {
  if (step.max_points == null) return "";
  const got = state?.score == null ? "–" : formatPoints(state.score);
  return `${got} / ${formatPoints(step.max_points)} pts`;
}
