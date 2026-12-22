import type { Question } from "../content/questions";

export const maxScore = 100;
export const tiers = [1, 2, 3, 4, 5] as const;

export function tier(q: Question, z: number) {
  const index = q.valid.indexOf(z);
  if (index < 0) return 0;
  const numerator = 10 * q.valid.length * q.weights[index];
  const sum = q.weights.reduce((a, b) => a + b, 0);
  if (numerator >= 15 * sum) return 1;
  if (numerator >= 10 * sum) return 2;
  if (numerator >= 6 * sum) return 3;
  if (numerator >= 3 * sum) return 4;
  return 5;
}

// Differences of rounded boundaries sum to exactly 100, even in a 3-round game.
export function budget(index: number, length: number) {
  const boundary = (n: number) => Math.round(maxScore * n / length);
  return boundary(index + 1) - boundary(index);
}

// Weighted by rarity, relative to the best choice still playable at the start
// of this round. The chosen answer does not affect its own denominator.
export function score(q: Question, z: number, used: number[], cap: number) {
  const level = tier(q, z);
  if (!level || used.includes(z)) return 0;
  const best = Math.max(...q.valid.filter(n => !used.includes(n)).map(n => tier(q, n)));
  return Math.round(cap * level / best);
}
