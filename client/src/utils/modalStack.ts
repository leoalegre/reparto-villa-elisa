/** Apilamiento automático de modales: z-index escalonado por orden de apertura. */

const MODAL_Z_BASE = 10400;
const MODAL_Z_STEP = 10;
const MODAL_Z_MAX = 10479;

export type ModalLayer = {
  layerId: symbol;
  zIndex: number;
};

const stack: ModalLayer[] = [];

export function registerModalLayer(): ModalLayer {
  const zIndex = Math.min(MODAL_Z_BASE + stack.length * MODAL_Z_STEP, MODAL_Z_MAX);
  const layer: ModalLayer = { layerId: Symbol("modal-layer"), zIndex };
  stack.push(layer);
  return layer;
}

export function unregisterModalLayer(layerId: symbol): void {
  const idx = stack.findIndex((layer) => layer.layerId === layerId);
  if (idx >= 0) stack.splice(idx, 1);
}

export function isTopmostModalLayer(layerId: symbol): boolean {
  return stack.length > 0 && stack[stack.length - 1].layerId === layerId;
}

/** Solo para tests / recuperación ante estados inconsistentes. */
export function resetModalStackForTests(): void {
  stack.length = 0;
}
