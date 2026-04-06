/** Turn score + coach note into friendly UI copy (no raw JSON). */
export function humanScoreHeadline(score: number): string {
  if (score >= 90) return "Outstanding — that’s scroll-stopping material.";
  if (score >= 80) return "Great! You nailed a tight, compelling opening.";
  if (score >= 70) return "Nice work — your hook has real momentum.";
  if (score >= 60) return "Solid start — a few tweaks could sharpen it further.";
  if (score >= 40) return "You’re on the right track — keep distilling the promise.";
  return "Keep going — try a clearer payoff or curiosity beat in line one.";
}

export function humanScoreSubline(score: number): string {
  if (score >= 80) {
    return "Strength shows across attention, curiosity, and clarity in your line.";
  }
  if (score >= 60) {
    return "You’re covering the main ingredients; tightening the payoff will help.";
  }
  return "Focus on one bold claim, one clear question, or one vivid image up front.";
}
