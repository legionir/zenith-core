// packages/errors/src/levenshtein.ts
//
// Shared Levenshtein distance — single implementation used by
// `findClosestMatch` (error-factories-b) and by `@zenith/compiler`
// (template-typecheck suggestions) through `@zenith/errors/internal`.
//
// Kept in its own module (NOT re-exported by the public barrel) so the
// public `@zenith/errors` surface does not gain an internal helper.

/**
 * محاسبه Levenshtein distance بین دو رشته.
 *
 * Shared with `@zenith/compiler` (template-typecheck suggestions) through
 * `@zenith/errors/internal` so the distance has a single implementation.
 * @internal
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0]![j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i]![j] = matrix[i - 1]![j - 1]!;
      } else {
        matrix[i]![j] = Math.min(
          matrix[i - 1]![j - 1]! + 1, // substitution
          matrix[i]![j - 1]! + 1, // insertion
          matrix[i - 1]![j]! + 1, // deletion
        );
      }
    }
  }

  return matrix[b.length]![a.length]!;
}
