import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { PiezaId } from "@/lib/dispositivo";
import { clamp01, stageProgress } from "@/lib/explode";

const STAGES = 4;
const TOP = 0.42; // cara superior de la protoboard

type Part = {
  id: PiezaId;
  g: THREE.Group;
  home: THREE.Vector3;
  offset: THREE.Vector3;
  stage: number; // -1: no se mueve
  anchor: THREE.Vector3; // punto de la pieza donde llega la línea de su etiqueta
  k: number;
  glow: THREE.MeshStandardMaterial[];
  contact?: THREE.MeshBasicMaterial;
};

// Dispositivo RFID versión 1, con geometría propia. Escala: 1 unidad = 20 mm aprox.
export function buildDevice(renderer: THREE.WebGLRenderer) {
  const root = new THREE.Group();
  const textures: THREE.Texture[] = [];

  // Los reflejos se aplican solo a estos materiales, no a las demás placas.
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

  const parts: Part[] = [];

  function part(id: PiezaId, home: [number, number, number], offset: [number, number, number], stage: number, anchor: [number, number, number]) {
    const g = new THREE.Group();
    g.position.set(...home);
    root.add(g);
    const p: Part = {
      id, g, stage, k: 0, glow: [],
      home: new THREE.Vector3(...home),
      offset: new THREE.Vector3(...offset),
      anchor: new THREE.Vector3(...anchor),
    };
    parts.push(p);

    // Cada pieza crea sus propios materiales: resaltar una no cambia las demás.
    const mat = (hex: number, roughness: number, metalness: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
      const m = new THREE.MeshStandardMaterial({
        color: color(hex), roughness, metalness, transparent: true, envMap: env.texture, envMapIntensity: 0.4, ...extra,
      });
      m.userData.base = extra.opacity ?? 1;
      if (!extra.emissive) {
        m.emissive = color(0x3b82f6);
        m.emissiveIntensity = 0;
        p.glow.push(m);
      }
      return m;
    };
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      g.add(mesh);
      return mesh;
    };
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) =>
      add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
    const cyl = (r: number, h: number, m: THREE.Material, x: number, y: number, z: number, r2 = r) =>
      add(new THREE.CylinderGeometry(r2, r, h, 28), m, x, y, z);
    // Cara superior dibujada (serigrafía, pistas, pantalla)
    const face = (w: number, d: number, tex: THREE.Texture, x: number, y: number, z: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
      const mesh = add(new THREE.PlaneGeometry(w, d), mat(0xffffff, 0.6, 0, { map: tex, ...extra }), x, y, z);
      mesh.rotation.x = -Math.PI / 2;
      return mesh;
    };
    return { p, g, mat, box, cyl, face, add };
  }

  /* ---------- Protoboard ---------- */
  {
    const { box, face, mat } = part("protoboard", [0, 0, 0], [0, 0, 0], -1, [-2.9, TOP, 1.0]);
    const W = 6, D = 2.75;
    box(W, TOP, D, mat(0xa9afb9, 0.75, 0), 0, TOP / 2, 0);
    const tex = canvasTexture(1536, 704, (c) => {
      c.fillStyle = "#b4bac4";
      c.fillRect(0, 0, 1536, 704);
      const step = 25.6;
      c.fillStyle = "#8d95a1";
      c.fillRect(0, 340, 1536, 24);
      const rows = [42, 68, 636, 662, ...[0, 1, 2, 3, 4].flatMap((i) => [188 + i * 28, 404 + i * 28])];
      c.fillStyle = "#2b3038";
      for (const y of rows) for (let x = 38; x < 1510; x += step) c.fillRect(x - 4.5, y - 4.5, 9, 9);
      c.lineWidth = 4;
      for (const [y, s] of [[20, "#2f63c8"], [90, "#c8443c"], [614, "#2f63c8"], [684, "#c8443c"]] as const) {
        c.strokeStyle = s;
        c.beginPath();
        c.moveTo(30, y);
        c.lineTo(1506, y);
        c.stroke();
      }
    });
    face(W, D, tex, 0, TOP + 0.004, 0);
  }

  /* ---------- LCD 16x2 I2C, de pie al fondo ---------- */
  {
    const { g, box, face, mat, cyl } = part("lcd", [-0.75, TOP + 0.18, -1.12], [0, 3.3, 0], 0, [-2, 1.0, 0]);
    const W = 4, H = 1.8;
    const metal = mat(0xd7dbe1, 0.3, 0.95);
    // Se modela acostado y se levanta, con una ligera inclinación hacia atrás.
    const tilt = new THREE.Group();
    box(W, 0.08, H, mat(0x0a5238, 0.5, 0.1), 0, 0, 0);
    box(3.56, 0.3, 1.2, mat(0x15181d, 0.45, 0.4), 0, 0.18, 0.02);
    const tex = canvasTexture(1024, 280, (c) => {
      c.fillStyle = "#173fae";
      c.fillRect(0, 0, 1024, 280);
      c.fillStyle = "rgba(10,25,90,.28)";
      for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) c.fillRect(38 + i * 59.5, 26 + r * 118, 52, 106);
      c.fillStyle = "#f2f7ff";
      c.font = "600 84px 'Fira Code', Consolas, monospace";
      c.textAlign = "center";
      c.textBaseline = "middle";
      // Mensaje de espera del firmware de la versión 1
      ["GTech-READY", "Acerque tarjeta"].forEach((s, r) => {
        for (let i = 0; i < s.length; i++) c.fillText(s[i], 64 + i * 59.5, 80 + r * 118);
      });
    });
    face(3.24, 0.88, tex, 0, 0.335, 0.02, { emissive: new THREE.Color(1, 1, 1), emissiveMap: tex, emissiveIntensity: 0.4, roughness: 0.5 });
    for (const x of [-1.86, 1.86]) for (const z of [-0.78, 0.78]) cyl(0.07, 0.1, metal, x, 0.01, z);
    // Módulo I2C detrás y sus cuatro pines
    box(1.9, 0.2, 0.85, mat(0x15181d, 0.5, 0.2), -0.7, -0.15, 0);
    const gold = mat(0xd9a441, 0.28, 1);
    for (let i = 0; i < 4; i++) box(0.04, 0.04, 0.42, gold, -1.2 + i * 0.127, -0.08, 1.0);
    for (const child of [...g.children]) tilt.add(child);
    tilt.rotation.x = Math.PI / 2 - 0.28;
    tilt.position.y = 0.86;
    g.add(tilt);
  }

  /* ---------- Lector RC522 ---------- */
  {
    const { box, face, mat } = part("rc522", [2.55, TOP + 0.5, -0.3], [-0.9, 2.15, 0], 1, [-1.5, 0.05, 0.6]);
    const W = 3, D = 2;
    box(W, 0.08, D, mat(0x0d3272, 0.5, 0.1), 0, 0, 0);
    const tex = canvasTexture(900, 600, (c) => {
      c.fillStyle = "#0f3880";
      c.fillRect(0, 0, 900, 600);
      c.strokeStyle = "#4672c0";
      c.lineWidth = 7;
      for (let i = 0; i < 4; i++) c.strokeRect(330 + i * 20, 40 + i * 20, 520 - i * 40, 520 - i * 40);
      c.strokeStyle = "#e8eefb";
      c.lineWidth = 6;
      for (const r of [46, 82, 118]) {
        c.beginPath();
        c.arc(590, 372, r, Math.PI * 1.2, Math.PI * 1.8);
        c.stroke();
      }
      c.fillStyle = "#e8eefb";
      c.beginPath();
      c.arc(590, 366, 13, 0, Math.PI * 2);
      c.fill();
      c.font = "600 44px sans-serif";
      c.fillText("RC522", 120, 70);
    });
    face(W, D, tex, 0, 0.043, 0);
    const dark = mat(0x1b1e24, 0.45, 0.2), metal = mat(0xd7dbe1, 0.28, 1), gold = mat(0xd9a441, 0.28, 1);
    box(0.34, 0.08, 0.34, dark, -0.82, 0.08, 0.05);
    box(0.52, 0.14, 0.2, metal, -0.82, 0.11, -0.45);
    for (let i = 0; i < 5; i++) box(0.12, 0.05, 0.07, i % 2 ? dark : metal, -0.5, 0.07, -0.1 + i * 0.16);
    box(0.13, 0.13, 1.1, dark, -1.4, -0.1, 0.05);
    for (let i = 0; i < 8; i++) box(0.035, 0.52, 0.035, gold, -1.4, -0.16, -0.4 + i * 0.127);
  }

  /* ---------- LED verde y rojo ---------- */
  {
    const { cyl, box, mat, add } = part("leds", [-2.1, TOP, 1.02], [-0.2, 0.15, 1.5], 2, [-0.16, 0.42, 0]);
    const metal = mat(0xd7dbe1, 0.28, 1);
    ([[0, 0x12a044], [0.5, 0xd01f1f]] as const).forEach(([x, hex]) => {
      const m = mat(hex, 0.22, 0, { emissive: color(hex), emissiveIntensity: 0.2, opacity: 0.94 });
      cyl(0.16, 0.05, m, x, 0.26, 0);
      cyl(0.135, 0.24, m, x, 0.4, 0);
      add(new THREE.SphereGeometry(0.135, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, x, 0.52, 0);
      box(0.03, 0.34, 0.03, metal, x - 0.06, 0.07, 0);
      box(0.03, 0.34, 0.03, metal, x + 0.06, 0.07, 0);
    });
  }

  /* ---------- Buzzer ---------- */
  {
    const { cyl, box, mat } = part("buzzer", [0.35, TOP, 1.0], [0, 0.15, 1.5], 2, [-0.3, 0.4, 0]);
    const metal = mat(0xd7dbe1, 0.28, 1);
    cyl(0.31, 0.44, mat(0x17191e, 0.4, 0.15), 0, 0.28, 0);
    cyl(0.22, 0.02, mat(0x2a2e36, 0.6, 0.1), 0, 0.508, 0);
    cyl(0.06, 0.012, mat(0x050608, 0.9, 0), 0, 0.525, 0);
    for (const x of [-0.16, 0.16]) box(0.03, 0.3, 0.03, metal, x, -0.02, 0);
  }

  /* ---------- Pulsador ---------- */
  {
    const { cyl, box, mat } = part("pulsador", [1.95, TOP, 1.05], [0.2, 0.15, 1.5], 2, [-0.22, 0.2, 0]);
    const metal = mat(0xd7dbe1, 0.28, 1);
    box(0.46, 0.2, 0.46, mat(0x1b1e24, 0.5, 0.2), 0, 0.14, 0);
    box(0.44, 0.03, 0.44, metal, 0, 0.255, 0);
    cyl(0.14, 0.16, mat(0x1c7a40, 0.45, 0), 0, 0.34, 0);
    for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) box(0.04, 0.26, 0.04, metal, x, -0.02, z);
  }

  /* ---------- ESP32 DevKit ---------- */
  {
    const { box, mat } = part("esp32", [-1.2, TOP + 0.24, 0], [0, 0.95, 0], 3, [-1.38, 0.05, 0.66]);
    const metal = mat(0xd7dbe1, 0.26, 1), gold = mat(0xd9a441, 0.28, 1), dark = mat(0x1b1e24, 0.5, 0.2);
    box(2.75, 0.08, 1.4, mat(0x1c2027, 0.5, 0.15), 0, 0, 0);
    box(1.28, 0.03, 0.9, mat(0x101318, 0.5, 0.1), -0.72, 0.055, 0);
    box(0.88, 0.14, 0.8, metal, -0.48, 0.12, 0);
    // Antena en zigzag
    for (let i = 0; i < 5; i++) box(0.3, 0.012, 0.03, gold, -1.14, 0.077, -0.3 + i * 0.15);
    for (let i = 0; i < 4; i++) box(0.03, 0.012, 0.15, gold, i % 2 ? -1.005 : -1.275, 0.077, -0.225 + i * 0.15);
    box(0.36, 0.15, 0.4, metal, 1.25, 0.11, 0);
    box(0.28, 0.07, 0.28, dark, 0.55, 0.075, 0.1);
    box(0.2, 0.08, 0.14, dark, 0.45, 0.08, -0.25);
    for (const z of [-0.42, 0.42]) {
      box(0.19, 0.08, 0.15, metal, 1.1, 0.08, z);
      box(0.08, 0.05, 0.08, dark, 1.1, 0.14, z);
    }
    for (let i = 0; i < 4; i++) box(0.05, 0.04, 0.09, i % 2 ? gold : metal, 0.2 + i * 0.1, 0.06, 0.36);
    for (const z of [-0.6, 0.6]) {
      box(2.5, 0.12, 0.11, dark, 0, -0.1, z);
      for (let i = 0; i < 15; i++) {
        box(0.035, 0.36, 0.035, gold, -1.15 + i * 0.164, -0.12, z);
        box(0.07, 0.02, 0.07, gold, -1.15 + i * 0.164, 0.045, z);
      }
    }
  }

  /* ---------- Sombras de contacto sobre la protoboard ---------- */
  const softTex = canvasTexture(128, 128, (c) => {
    const gr = c.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, "rgba(0,0,0,.75)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = gr;
    c.fillRect(0, 0, 128, 128);
  });
  const contacts: [PiezaId, number, number, number, number][] = [
    ["lcd", 4.2, 0.6, -0.75, -1.05], ["esp32", 3.1, 1.75, -1.2, 0], ["rc522", 2.2, 2.0, 1.9, -0.3],
    ["leds", 1.0, 0.5, -1.85, 1.04], ["buzzer", 0.95, 0.75, 0.35, 1.0], ["pulsador", 0.75, 0.6, 1.95, 1.07],
  ];
  contacts.forEach(([id, w, d, x, z], i) => {
    const m = new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, TOP + 0.008 + i * 0.001, z);
    mesh.userData.flat = true; // no cuenta al medir el tamaño del dispositivo
    root.add(mesh);
    parts.find((p) => p.id === id)!.contact = m;
  });

  // t: 0 armado, 1 separado
  function set(t: number) {
    for (const p of parts) {
      p.k = p.stage < 0 ? clamp01((t - 0.8) / 0.2) : stageProgress(t, p.stage, STAGES);
      if (p.stage >= 0) p.g.position.copy(p.home).addScaledVector(p.offset, p.k);
      // La pieza que se mueve se resalta un poco.
      const glow = p.stage < 0 ? 0 : Math.sin(p.k * Math.PI) * 0.1;
      for (const m of p.glow) m.emissiveIntensity = glow;
      if (p.contact) p.contact.userData.base = 1 - p.k;
    }
    root.rotation.set(0.42, -0.42 + t * 0.14, 0);
  }
  set(0);

  // Geometrías y materiales los libera la escena al recorrer el grupo.
  function dispose() {
    textures.forEach((t) => t.dispose());
    env.dispose();
  }

  return { root, parts, set, dispose };
}

export type Device = ReturnType<typeof buildDevice>;
