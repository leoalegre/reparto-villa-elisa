export type FloatingPanelPlacement = "below" | "above";

export type FloatingPanelPos = {
  placement: FloatingPanelPlacement;
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
};

export type ComputeFloatingPanelPosOptions = {
  minWidth?: number;
  preferredMaxHeight?: number;
  minHeight?: number;
  flipThreshold?: number;
  gap?: number;
  margin?: number;
};

const DEFAULT_GAP = 4;
const DEFAULT_MARGIN = 10;
const DEFAULT_PREFERRED_MAX = 320;
const DEFAULT_MIN_HEIGHT = 140;
const DEFAULT_FLIP_THRESHOLD = 180;
const DEFAULT_MIN_WIDTH = 200;

/** Posición fixed para paneles flotantes (portal a body), alineado al trigger. */
export function computeFloatingPanelPos(
  triggerEl: HTMLElement,
  options?: ComputeFloatingPanelPosOptions,
): FloatingPanelPos {
  const gap = options?.gap ?? DEFAULT_GAP;
  const margin = options?.margin ?? DEFAULT_MARGIN;
  const preferredMax = options?.preferredMaxHeight ?? DEFAULT_PREFERRED_MAX;
  const minHeight = options?.minHeight ?? DEFAULT_MIN_HEIGHT;
  const flipThreshold = options?.flipThreshold ?? DEFAULT_FLIP_THRESHOLD;
  const minWidth = options?.minWidth ?? DEFAULT_MIN_WIDTH;

  const r = triggerEl.getBoundingClientRect();
  const left = r.left;
  const width = Math.max(r.width, minWidth);
  const spaceBelow = window.innerHeight - r.bottom - gap - margin;
  const spaceAbove = r.top - gap - margin;
  const openAbove = spaceBelow < flipThreshold && spaceAbove >= spaceBelow;

  if (openAbove) {
    return {
      placement: "above",
      bottom: window.innerHeight - r.top + gap,
      left,
      width,
      maxHeight: Math.min(preferredMax, Math.max(minHeight, spaceAbove)),
    };
  }

  return {
    placement: "below",
    top: r.bottom + gap,
    left,
    width,
    maxHeight: Math.min(preferredMax, Math.max(minHeight, spaceBelow)),
  };
}
