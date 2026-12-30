/**
 * Calcula la posición del cursor tras sanitizar un input controlado,
 * para que no salte al final cuando se eliminan caracteres inválidos.
 */
export function getCaretAfterSanitize(prev: string, next: string, caret: number): number {
  if (prev === next) return caret;
  if (caret <= 0) return 0;

  const removedBeforeCaret = countRemovedChars(prev, next, caret);
  return Math.max(0, caret - removedBeforeCaret);
}

function countRemovedChars(prev: string, next: string, caret: number): number {
  let pi = 0;
  let ni = 0;
  let removed = 0;

  while (pi < caret && pi < prev.length) {
    if (ni < next.length && prev[pi] === next[ni]) {
      pi++;
      ni++;
      continue;
    }
    removed++;
    pi++;
  }

  return removed;
}
