import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Reflejos, colores y texturas dibujadas que comparten los modelos detallados.
export function createKit(renderer: THREE.WebGLRenderer) {
  const textures: THREE.Texture[] = [];

  // Los reflejos se aplican solo a los materiales que usan este mapa.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();

  const color = (hex: number) => new THREE.Color(hex).convertSRGBToLinear();

  function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    const ctx = el.getContext("2d");
    if (ctx) draw(ctx);
    const tex = new THREE.CanvasTexture(el);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(tex);
    return tex;
  }

  function dispose() {
    textures.forEach((t) => t.dispose());
    env.dispose();
  }

  return { envMap: env.texture, color, canvasTexture, dispose };
}

export type Kit = ReturnType<typeof createKit>;
