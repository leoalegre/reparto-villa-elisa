/** Contador compartido para modales/diálogos apilados: evita liberar scroll mientras otro overlay sigue abierto. */

let lockCount = 0;
let savedScrollY = 0;
let savedPaddingRight = "";

function needsScrollbarWidthPadding(html: HTMLElement): boolean {
  const gutter = getComputedStyle(html).scrollbarGutter.trim();
  if (gutter.includes("stable")) return false;
  return gutter === "" || gutter === "auto" || gutter === "normal";
}

export function lockModalScroll(): void {
  if (lockCount === 0) {
    savedScrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const scrollbarW = Math.max(0, window.innerWidth - html.clientWidth);
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
    if (scrollbarW > 0 && needsScrollbarWidthPadding(html)) {
      savedPaddingRight = body.style.paddingRight;
      body.style.paddingRight = `${scrollbarW}px`;
    }
  }
  lockCount += 1;
}

export function unlockModalScroll(): void {
  if (lockCount <= 0) return;
  lockCount -= 1;
  if (lockCount > 0) return;

  const html = document.documentElement;
  const body = document.body;
  html.style.overflow = "";
  body.style.overflow = "";
  body.style.overscrollBehavior = "";
  body.style.paddingRight = savedPaddingRight;
  savedPaddingRight = "";
  window.scrollTo(0, savedScrollY);
}

/** Solo para tests / recuperación ante estados inconsistentes. */
export function resetModalScrollLockForTests(): void {
  lockCount = 0;
  savedScrollY = 0;
  savedPaddingRight = "";
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  document.body.style.overscrollBehavior = "";
  document.body.style.paddingRight = "";
}
