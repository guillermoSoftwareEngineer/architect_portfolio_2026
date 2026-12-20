import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Kit } from "./modelKit";

// Placa Arduino Uno con geometría propia. Escala: 1 unidad = 10 mm.
// Las posiciones se dan en mm desde la esquina inferior izquierda, con el USB a la izquierda.
const W = 68.6, H = 53.4;
const T = 0.16; // espesor del circuito impreso
const px = (x: number) => (x - W / 2) / 10;
const pz = (y: number) => (H / 2 - y) / 10;

const HOLES = [[14, 2.5], [15.3, 50.7], [66.1, 7.6], [66.1, 35.5]] as const;
// Conectores hembra: x del primer pin, y, y los rótulos de sus pines.
const HEADERS = [
  { x: 18.8, y: 50.8, pins: ["", "", "AREF", "GND", "13", "12", "~11", "~10", "~9", "8"] },
  { x: 45.72, y: 50.8, pins: ["7", "~6", "~5", "4", "~3", "2", "TX", "RX"] },
  { x: 27.94, y: 2.54, pins: ["", "IOREF", "RESET", "3.3V", "5V", "GND", "GND", "VIN"] },
  { x: 50.8, y: 2.54, pins: ["A0", "A1", "A2", "A3", "A4", "A5"] },
];
const PITCH = 2.54;

export function buildArduino({ envMap, color, canvasTexture }: Kit) {
  const g = new THREE.Group();

  // Materiales propios: la opacidad de cada placa se cambia por separado.
  const mat = (hex: number, roughness: number, metalness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color: color(hex), roughness, metalness, transparent: true, envMap, envMapIntensity: 0.4, ...extra });
  const metal = mat(0xd7dbe1, 0.28, 1);
  const gold = mat(0xd9a441, 0.28, 1);
  const dark = mat(0x1b1e24, 0.5, 0.2);
  const plastic = mat(0x14161a, 0.6, 0.1);
  const hollow = mat(0x050608, 0.9, 0);
  const tan = mat(0xb08a5c, 0.6, 0.05);

  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };
  // Caja con medidas y posición en mm; "base" es la altura sobre la placa.
  const boxGeo = (w: number, h: number, d: number, x: number, y: number, base = 0) =>
    new THREE.BoxGeometry(w / 10, h / 10, d / 10).translate(px(x), T + (base + h / 2) / 10, pz(y));
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, base = 0) =>
    add(boxGeo(w, h, d, x, y, base), m);
  const cyl = (r: number, h: number, m: THREE.Material, x: number, y: number, base = 0) =>
    add(new THREE.CylinderGeometry(r / 10, r / 10, h / 10, 32).translate(px(x), T + (base + h / 2) / 10, pz(y)), m);
  // Las piezas repetidas se unen en una sola malla, para dibujar menos veces.
  const merged = (geos: THREE.BufferGeometry[], m: THREE.Material) => {
    const geo = mergeGeometries(geos);
    geos.forEach((q) => q.dispose());
    return add(geo, m);
  };
  const top = (w: number, d: number, tex: THREE.Texture, x: number, y: number, height: number, roughness = 0.6) => {
    const mesh = add(new THREE.PlaneGeometry(w / 10, d / 10), mat(0xffffff, roughness, 0, { map: tex }), px(x), T + height / 10 + 0.002, pz(y));
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };

  /* ---------- Circuito impreso ---------- */
  {
    const s = new THREE.Shape();
    ([[1, 0], [65, 0], [66, 1], [66, 2.5], [68.6, 5.1], [68.6, 37.8], [66, 40.4], [66, 52], [64.6, 53.4], [1, 53.4], [0, 52.4], [0, 1]] as const)
      .forEach(([x, y], i) => (i ? s.lineTo(x - W / 2, y - H / 2) : s.moveTo(x - W / 2, y - H / 2)));
    s.closePath();
    for (const [x, y] of HOLES) s.holes.push(new THREE.Path().absarc(x - W / 2, y - H / 2, 1.6, 0, Math.PI * 2, true));
    const body = add(
      new THREE.ExtrudeGeometry(s, { depth: T * 10, bevelEnabled: false, curveSegments: 20 }).scale(0.1, 0.1, 0.1),
      mat(0x04464f, 0.5, 0.1),
    );
    body.rotation.x = -Math.PI / 2;

    const K = 20; // px por mm
    const tex = canvasTexture(W * K, H * K, (c) => {
      const X = (x: number) => x * K, Y = (y: number) => (H - y) * K;
      c.fillStyle = "#055a64";
      c.fillRect(0, 0, W * K, H * K);

      // Pistas y vías
      const line = (pts: number[][]) => {
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
        c.stroke();
      };
      c.strokeStyle = "#0b7480";
      c.lineJoin = "round";
      c.lineWidth = 0.45 * K;
      for (let i = 0; i < 8; i++) line([[45.72 + i * PITCH, 49], [45.72 + i * PITCH, 42 - i * 0.9], [40 + i * 2, 36 - i * 0.9], [40 + i * 2, 22]]);
      for (let i = 0; i < 6; i++) line([[26.4 + i * PITCH, 49], [26.4 + i * PITCH, 45 - i], [32 + i * 1.1, 39 - i], [32 + i * 1.1, 22]]);
      for (let i = 0; i < 6; i++) line([[50.8 + i * PITCH, 4.5], [50.8 + i * PITCH, 7 + i * 0.5], [47 + i * PITCH, 11 + i * 0.5]]);
      c.lineWidth = 1.1 * K;
      line([[14, 12], [24, 12], [26, 14], [26, 30], [22, 34]]);
      line([[38.1, 4.5], [38.1, 8], [33, 11], [28, 11]]);
      for (let i = 0; i < 34; i++) {
        const x = 18 + ((i * 17.3) % 40), y = 24 + ((i * 7.9) % 21);
        c.fillStyle = "#b9c6c4";
        c.beginPath(); c.arc(X(x), Y(y), 0.38 * K, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#04363d";
        c.beginPath(); c.arc(X(x), Y(y), 0.18 * K, 0, Math.PI * 2); c.fill();
      }

      // Serigrafía: solo rótulos técnicos, sin marcas
      c.strokeStyle = c.fillStyle = "#eef4f4";
      c.lineWidth = 0.22 * K;
      for (const { x, y, pins } of HEADERS) {
        const up = y > H / 2;
        c.strokeRect(X(x - 1.6), Y(y + 1.6), (pins.length - 1) * PITCH * K + 3.2 * K, 3.2 * K);
        c.font = `600 ${1.5 * K}px sans-serif`;
        c.textBaseline = "middle";
        c.textAlign = up ? "right" : "left";
        pins.forEach((name, i) => {
          c.save();
          c.translate(X(x + i * PITCH), Y(up ? y - 2.2 : y + 2.2));
          c.rotate(-Math.PI / 2);
          c.fillText(name, 0, 0);
          c.restore();
        });
      }
      c.textAlign = "center";
      c.font = `600 ${1.9 * K}px sans-serif`;
      c.fillText("DIGITAL (PWM ~)", X(49), Y(42.6));
      c.fillText("POWER", X(37), Y(9.6));
      c.fillText("ANALOG IN", X(57.2), Y(8.8));
      c.font = `600 ${1.5 * K}px sans-serif`;
      for (const [s2, x, y] of [["L", 24.4, 41], ["TX", 24.2, 36.5], ["RX", 24.2, 34], ["ON", 62.6, 41.2], ["RESET", 12.4, 47], ["ICSP", 64.2, 22.4]] as const) c.fillText(s2, X(x), Y(y));
      c.strokeRect(X(29.4), Y(22.4), 36.2 * K, 10.8 * K);
    });
    const faceGeo = new THREE.ShapeGeometry(s, 20);
    const pos = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / H + 0.5);
    faceGeo.scale(0.1, 0.1, 0.1);
    const face = add(faceGeo, mat(0xffffff, 0.5, 0.05, { map: tex }), 0, T + 0.003, 0);
    face.rotation.x = -Math.PI / 2;
  }

  /* ---------- Conector USB tipo B ---------- */
  {
    const x = 1.8, y = 38.1, w = 16, h = 10.9, d = 12, e = 0.6;
    merged([
      boxGeo(w, e, d, x, y, h - e), boxGeo(w, e, d, x, y),
      boxGeo(w, h - 2 * e, e, x, y + d / 2 - e / 2, e), boxGeo(w, h - 2 * e, e, x, y - d / 2 + e / 2, e),
      boxGeo(e, h - 2 * e, d - 2 * e, x + w / 2 - e / 2, y, e),
    ], metal);
    box(1, h - 2 * e, d - 2 * e, hollow, x + 2, y, e);
    box(8.5, 3.2, 5.6, mat(0xd9dce0, 0.6, 0), x - 2.6, y, 3.9);
    merged([-1.3, 1.3].map((k) => boxGeo(7, 0.25, 0.9, x - 2.8, y + k, 7.1)), gold);
  }

  /* ---------- Conector de alimentación ---------- */
  {
    const y = 7.6, axis = 5.6;
    box(4, 11, 9, plastic, 10, y);
    box(10, 5.4, 9, plastic, 3.2, y);
    const tube = (r: number, len: number, x: number, m: THREE.Material, open = false) => {
      const geo = new THREE.CylinderGeometry(r / 10, r / 10, len / 10, 36, 1, open).rotateZ(Math.PI / 2);
      return add(geo, m, px(x), T + axis / 10, pz(y));
    };
    tube(4.4, 10, 3.2, plastic);
    tube(3.1, 0.1, -1.83, hollow);
    tube(1, 1.2, -2.3, metal);
    const ring = add(new THREE.TorusGeometry(0.36, 0.035, 10, 36), dark, px(-1.85), T + axis / 10, pz(y));
    ring.rotation.y = Math.PI / 2;
  }

  /* ---------- Conectores hembra ---------- */
  for (const { x, y, pins } of HEADERS) {
    const n = pins.length, len = n * PITCH, cx = x + ((n - 1) * PITCH) / 2;
    box(len, 8.5, 2.5, plastic, cx, y);
    const tex = canvasTexture(n * 64, 64, (c) => {
      c.fillStyle = "#1a1d22";
      c.fillRect(0, 0, n * 64, 64);
      for (let i = 0; i < n; i++) {
        c.fillStyle = "#2c3138";
        c.fillRect(i * 64 + 13, 13, 38, 38);
        c.fillStyle = "#030405";
        c.fillRect(i * 64 + 18, 18, 28, 28);
        c.fillStyle = "#8d7440";
        c.fillRect(i * 64 + 20, 27, 5, 10);
        c.fillRect(i * 64 + 39, 27, 5, 10);
      }
    });
    top(len, 2.5, tex, cx, y, 8.5);
  }

  /* ---------- Microcontrolador DIP-28 en su zócalo ---------- */
  {
    const x = 47.5, y = 17;
    box(35.6, 3, 9.4, plastic, x, y);
    box(34.8, 3.4, 6.8, mat(0x1d2026, 0.42, 0.15), x, y, 3.6);
    const legs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
      const lx = x + (i - 6.5) * PITCH;
      legs.push(boxGeo(1.3, 0.3, 0.9, lx, y + s * 3.7, 5), boxGeo(0.9, 2.2, 0.3, lx, y + s * 4, 3));
    }
    merged(legs, metal);
    const tex = canvasTexture(1024, 200, (c) => {
      c.fillStyle = "#1f2228";
      c.fillRect(0, 0, 1024, 200);
      c.fillStyle = "#0b0c0f";
      c.beginPath(); c.arc(0, 100, 26, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(52, 158, 11, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#a9afb8";
      c.font = "600 58px 'Fira Code', Consolas, monospace";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("ATMEGA328P", 512, 104);
    });
    top(34.8, 6.8, tex, x, y, 7, 0.45);
  }

  /* ---------- Condensadores electrolíticos ---------- */
  for (const x of [17, 24.4]) {
    const y = 8.2;
    box(6.6, 0.8, 6.6, plastic, x, y);
    cyl(3.1, 5.2, metal, x, y, 0.8);
    // Franja del polo negativo
    const stripe = new THREE.CylinderGeometry(0.314, 0.314, 0.46, 12, 1, true, -0.5, 1);
    add(stripe, dark, px(x), T + 0.34, pz(y));
    const cap = canvasTexture(128, 128, (c) => {
      c.fillStyle = "#c3c8cf";
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = "#23262c";
      c.fillRect(0, 92, 128, 36);
      c.strokeStyle = "#8f959e";
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(64, 20); c.lineTo(64, 84); c.moveTo(32, 52); c.lineTo(96, 52); c.stroke();
    });
    const lid = add(new THREE.CircleGeometry(0.29, 32), mat(0xffffff, 0.35, 0.5, { map: cap }), px(x), T + 0.603, pz(y));
    lid.rotation.x = -Math.PI / 2;
  }

  /* ---------- Cristales, chip USB y regulador ---------- */
  const can = (w: number, d: number, h: number, x: number, y: number) => {
    const r = d / 2, s = new THREE.Shape();
    s.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
    s.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 3, curveSegments: 16 });
    add(geo.scale(0.1, 0.1, 0.1).rotateX(-Math.PI / 2), metal, px(x), T + 0.025, pz(y));
  };
  can(10.4, 4, 3, 17.6, 29);
  box(5, 0.9, 5, dark, 18.2, 38.4);
  box(6.5, 1.7, 3.5, dark, 17.6, 17);
  merged([boxGeo(3, 0.4, 1.8, 17.6, 19.6), ...[-2.3, 0, 2.3].map((k) => boxGeo(0.8, 0.4, 1.8, 17.6 + k, 14.6))], metal);

  /* ---------- Pulsador de reinicio ---------- */
  box(6, 3.2, 6, metal, 6, 49.2);
  cyl(1.7, 1.6, mat(0xb3341f, 0.45, 0), 6, 49.2, 3.2);

  /* ---------- Pines ICSP ---------- */
  {
    const base: THREE.BufferGeometry[] = [], pins: THREE.BufferGeometry[] = [];
    for (const [x0, y0, cols, rows] of [[62.9, 25.2, 2, 3], [17.2, 44, 3, 2]]) {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        base.push(boxGeo(2.4, 2.4, 2.4, x0 + i * PITCH, y0 + j * PITCH));
        pins.push(boxGeo(0.64, 8.2, 0.64, x0 + i * PITCH, y0 + j * PITCH));
      }
    }
    merged(base, plastic);
    merged(pins, gold);
  }

  /* ---------- Resistencias, condensadores pequeños y LED ---------- */
  {
    const ends: THREE.BufferGeometry[] = [], res: THREE.BufferGeometry[] = [], caps: THREE.BufferGeometry[] = [];
    const smd = (x: number, y: number, list: THREE.BufferGeometry[], turn = false) => {
      const b = (w: number, h: number, dx: number) => turn ? boxGeo(1.25, h, w, x, y + dx) : boxGeo(w, h, 1.25, x + dx, y);
      list.push(b(1.2, 0.7, 0));
      ends.push(b(0.4, 0.74, -0.8), b(0.4, 0.74, 0.8));
    };
    for (const [x, y] of [[29, 36], [29, 33.6], [29, 31.2], [44, 27], [55, 27], [58.6, 31.5], [31.5, 26.5]]) smd(x, y, res);
    for (const [x, y] of [[23, 25], [23, 21], [36, 26.6], [50, 26.6], [12.8, 31], [12.8, 27]]) smd(x, y, caps, true);
    merged(res, dark);
    merged(caps, tan);
    for (const [x, y, hex, glow] of [[26.6, 41, 0xf0a030, 0.5], [26.6, 36.5, 0xe8d9a0, 0], [26.6, 34, 0xe8d9a0, 0], [62.6, 38.8, 0x2fc46b, 0.7]]) {
      box(1.3, 0.8, 1.25, mat(hex, 0.3, 0, glow ? { emissive: color(hex), emissiveIntensity: glow } : {}), x, y);
      ends.push(boxGeo(0.4, 0.5, 1.25, x - 0.85, y), boxGeo(0.4, 0.5, 1.25, x + 0.85, y));
    }
    merged(ends, metal);
  }

  return g;
}
