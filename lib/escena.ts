export type PhaseType = "hero" | "0" | "1" | "2" | "none";

// La escena 3D se carga después del texto: al montarse lee aquí la última fase
// que envió el scroll, por si la página se abrió a mitad de camino.
export const lastPhase: { phase: PhaseType; progress: number } = { phase: "hero", progress: 0 };

export function dispatchPhase(phase: PhaseType, progress = 0) {
  lastPhase.phase = phase;
  lastPhase.progress = progress;
  window.dispatchEvent(new CustomEvent("3d-phase-update", { detail: { phase, progress } }));
}
