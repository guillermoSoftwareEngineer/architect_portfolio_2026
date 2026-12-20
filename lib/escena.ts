export type PhaseType = "hero" | "0" | "1" | "2" | "none";

// La escena 3D se carga después del texto: al montarse lee aquí la última fase
// que envió el scroll, por si la página se abrió a mitad de camino.
export const lastPhase: { phase: PhaseType; progress: number } = { phase: "hero", progress: 0 };

export function dispatchPhase(phase: PhaseType, progress = 0) {
  lastPhase.phase = phase;
  lastPhase.progress = progress;
  window.dispatchEvent(new CustomEvent("3d-phase-update", { detail: { phase, progress } }));
}

// Recorrido de las fases en alturas de pantalla (svh). La suma más 100 es la altura
// de .journey-track en globals.css (518svh).
const FASE_01 = 66;
const FASE_02 = 68;
const ARMADO = 33; // dispositivo armado
const SEPARACION = 91; // las piezas se separan
const QUIETO = 110; // separado y quieto
const SALIDA = 50; // se desvanece

const FASE_03 = ARMADO + SEPARACION + QUIETO + SALIDA;
const TOTAL = FASE_01 + FASE_02 + FASE_03;

export const FIN_FASE_01 = FASE_01 / TOTAL;
export const FIN_FASE_02 = (FASE_01 + FASE_02) / TOTAL;
// Las tarjetas se animan con tiempos pensados para un recorrido de 200svh.
export const ESCALA_TARJETAS = 200 / TOTAL;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// Estado del dispositivo según el avance (0 a 1) de la fase 03.
export function estadoDispositivo(progress: number) {
  const svh = progress * FASE_03;
  return {
    separacion: clamp01((svh - ARMADO) / SEPARACION),
    opacidad: 1 - clamp01((svh - ARMADO - SEPARACION - QUIETO) / SALIDA),
  };
}
