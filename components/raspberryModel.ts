import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Kit } from "./modelKit";

// Raspberry Pi 5 con geometría propia. Escala: 1 unidad = 10 mm.
// Las posiciones se dan en mm desde la esquina inferior izquierda: los pines GPIO
// quedan arriba y los puertos USB y Ethernet a la derecha.
const W = 85, H = 56;
const T = 0.16; // espesor del circuito impreso
const px = (x: number) => (x - W / 2) / 10;
const pz = (y: number) => (H / 2 - y) / 10;

const HOLES = [[3.5, 3.5], [3.5, 52.5], [61.5, 3.5], [61.5, 52.5]] as const;
const PITCH = 2.54;
const GPIO = { x: 32.5, y: 52.5 };

export function buildRaspberry({ envMap, color, canvasTexture }: Kit) {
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
  const cream = mat(0xcfc8b4, 0.6, 0);
  const blue = mat(0x1450b8, 0.5, 0);

  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };
  // Caja con medidas y posición en mm; "base" es la altura sobre la placa.
  const boxGeo = (w: number, h: number, d: number, x: number, y: number, base = 0) =>
    new THREE.BoxGeometry(w / 10, h / 10, d / 10).translate(px(x), T + (base + h / 2) / 10, pz(y));

  // Las cajas de un mismo material se unen al final en una sola malla, para dibujar menos veces.
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, base = 0) => {
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m)!.push(boxGeo(w, h, d, x, y, base));
  };
  const top = (w: number, d: number, tex: THREE.Texture, x: number, y: number, height: number, roughness = 0.5, metalness = 0) => {
    const mesh = add(new THREE.PlaneGeometry(w / 10, d / 10), mat(0xffffff, roughness, metalness, { map: tex }), px(x), T + height / 10 + 0.002, pz(y));
    mesh.rotation.x = -Math.PI / 2;
  };
  const chipTop = (w: number, d: number, text: string, bg: string, ink: string) =>
    canvasTexture(Math.round(w * 24), Math.round(d * 24), (c) => {
      const cw = c.canvas.width, ch = c.canvas.height;
      c.fillStyle = bg;
      c.fillRect(0, 0, cw, ch);
      c.fillStyle = ink;
      c.font = `600 ${Math.min(ch * 0.2, (cw * 1.2) / text.length)}px 'Fira Code', Consolas, monospace`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, cw / 2, ch / 2);
      c.beginPath();
      c.arc(ch * 0.1, ch * 0.9, ch * 0.035, 0, Math.PI * 2);
      c.fill();
    });

  /* ---------- Circuito impreso ---------- */
  {
    const s = new THREE.Shape(), r = 3, a = W / 2, b = H / 2;
    s.absarc(a - r, b - r, r, 0, Math.PI / 2, false);
    s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false);
    s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
    s.absarc(a - r, -b + r, r, Math.PI * 1.5, Math.PI * 2, false);
    s.closePath();
    for (const [x, y] of HOLES) s.holes.push(new THREE.Path().absarc(x - a, y - b, 1.35, 0, Math.PI * 2, true));
    const body = add(
      new THREE.ExtrudeGeometry(s, { depth: T * 10, bevelEnabled: false, curveSegments: 16 }).scale(0.1, 0.1, 0.1),
      mat(0x0a3d1c, 0.5, 0.1),
    );
    body.rotation.x = -Math.PI / 2;

    const K = 20; // px por mm
    const tex = canvasTexture(W * K, H * K, (c) => {
      const X = (x: number) => x * K, Y = (y: number) => (H - y) * K;
      c.fillStyle = "#07401d";
      c.fillRect(0, 0, W * K, H * K);

      // Pistas
      const line = (...pts: [number, number][]) => {
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
        c.stroke();
      };
      c.strokeStyle = "#0d5a2b";
      c.lineJoin = "round";
      c.lineWidth = 0.32 * K;
      for (let i = 0; i < 20; i++) { // GPIO hacia el controlador de puertos
        const x = 8.4 + i * PITCH, t = 46.5 - Math.abs(i - 14) * 0.45;
        line([x, 50], [x, t], [50 + i * 0.75, t - 2], [50 + i * 0.75, 34]);
      }
      for (let i = 0; i < 8; i++) { // controlador hacia USB y Ethernet
        line([62, 24 + i * 0.8], [65 + i * 0.4, 24 + i * 0.8], [68, 27 + i * 0.8], [70, 27 + i * 0.8]);
        line([55 + i * 0.7, 22], [55 + i * 0.7, 19 - i * 0.5], [66, 13 - i * 0.6]);
      }
      for (let i = 0; i < 14; i++) line([36, 24 + i * 0.85], [39, 24 + i * 0.85]); // memoria
      for (let i = 0; i < 6; i++) { // video y conectores planos
        line([23 + i * 0.7, 21], [23 + i * 0.7, 9]);
        line([29 + i * 0.7, 21], [29 + i * 0.7, 17 - i * 0.6], [37 + i * 0.7, 12 - i * 0.6], [37 + i * 0.7, 8]);
        line([34 + i * 0.5, 20], [46, 18 - i * 0.9]);
        line([6, 24 + i * 0.9], [19, 24 + i * 0.9]);
      }
      c.lineWidth = 1.2 * K; // alimentación
      line([11.2, 8], [11.2, 12]);
      line([15, 14], [20, 18], [20, 21]);

      // Vías
      const via = (x: number, y: number) => {
        c.fillStyle = "#b9b48a";
        c.beginPath(); c.arc(X(x), Y(y), 0.3 * K, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#04240f";
        c.beginPath(); c.arc(X(x), Y(y), 0.14 * K, 0, Math.PI * 2); c.fill();
      };
      for (let i = 0; i < 46; i++) via(8 + ((i * 13.7) % 54), 20 + ((i * 5.3) % 25));
      for (let i = 0; i < 26; i++) { via(8 + i * 2, 55.2); if (i > 6) via(1, 5 + i * 1.8); }

      // Aros metálicos de los orificios
      for (const [x, y] of HOLES) {
        c.fillStyle = "#c9b26a";
        c.beginPath(); c.arc(X(x), Y(y), 2.9 * K, 0, Math.PI * 2); c.fill();
      }

      // Serigrafía: solo rótulos técnicos, sin marcas
      c.strokeStyle = c.fillStyle = "#eef4ee";
      c.lineWidth = 0.2 * K;
      const frame = (w: number, d: number, x: number, y: number) => c.strokeRect(X(x - w / 2), Y(y + d / 2), w * K, d * K);
      frame(52, 6, GPIO.x, GPIO.y);
      frame(18.6, 18.6, 27.5, 29.5);
      frame(13.6, 15.6, 46.4, 31);
      frame(13, 13, 58.4, 28);
      frame(4.6, 19, 47.6, 10.6);
      frame(4.6, 19, 54.4, 10.6);
      frame(4.6, 15, 3.6, 28);
      c.textAlign = "center";
      c.textBaseline = "middle";
      const label = (s2: string, x: number, y: number, size = 1.5, turn = false) => {
        c.save();
        c.translate(X(x), Y(y));
        if (turn) c.rotate(-Math.PI / 2);
        c.font = `600 ${size * K}px sans-serif`;
        c.fillText(s2, 0, 0);
        c.restore();
      };
      label("GPIO", 32.5, 47.6, 1.9);
      label("1", 5.9, 50.6);
      label("40", 59.6, 55);
      label("PWR IN", 11.2, 10.6);
      label("HDMI0", 25.8, 9.9);
      label("HDMI1", 39.2, 9.9);
      label("CAM/DISP 0", 44.2, 10.6, 1.3, true);
      label("CAM/DISP 1", 58, 10.6, 1.3, true);
      label("PCIe", 7.4, 28, 1.5, true);
      label("FAN", 65.6, 46.4, 1.3);
      label("UART", 32.5, 8.6, 1.2);
      label("BAT", 18.4, 8, 1.2);
    });
    const faceGeo = new THREE.ShapeGeometry(s, 16);
    const pos = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / H + 0.5);
    faceGeo.scale(0.1, 0.1, 0.1);
    const face = add(faceGeo, mat(0xffffff, 0.5, 0.05, { map: tex }), 0, T + 0.003, 0);
    face.rotation.x = -Math.PI / 2;
  }

  /* ---------- GPIO de 40 pines ---------- */
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) {
    const x = GPIO.x + (i - 9.5) * PITCH, y = GPIO.y + (s * PITCH) / 2;
    box(2.44, 2.5, 2.5, plastic, x, y);
    box(0.64, 8.5, 0.64, gold, x, y);
  }

  /* ---------- Dos bloques USB y uno Ethernet, con la abertura a la derecha ---------- */
  // Carcasa metálica hueca: techo, base, lados y fondo oscuro.
  const shell = (x: number, y: number, w: number, d: number, h: number, depth: number) => {
    const e = 0.5;
    box(w, e, d, metal, x, y, h - e);
    box(w, e, d, metal, x, y);
    for (const s of [-1, 1]) box(w, h - 2 * e, e, metal, x, y + s * (d / 2 - e / 2), e);
    box(w - depth, h - 2 * e, d - 2 * e, hollow, x - depth / 2, y, e);
    box(e, h, d - 0.02, metal, x - w / 2 - e / 2, y);
    // Interior oscuro, para que la abertura se lea como un hueco
    const ix = x + w / 2 - depth / 2 - 0.2, iw = depth - 0.6;
    box(iw, 0.1, d - 2 * e, hollow, ix, y, e);
    box(iw, 0.1, d - 2 * e, hollow, ix, y, h - e - 0.1);
    for (const s of [-1, 1]) box(iw, h - 2 * e, 0.1, hollow, ix, y + s * (d / 2 - e - 0.05), e);
    // Pestañas de contacto de la carcasa
    for (const s of [-1, 1]) {
      box(5, 0.06, 0.25, dark, x + w / 2 - 4.5, y + s * d * 0.16, h);
      box(5, 0.06, 0.25, dark, x + w / 2 - 4.5, y + s * d * 0.3, h);
      box(5, 0.25, 0.06, dark, x + w / 2 - 4.5, y + s * (d / 2 + 0.03), h * 0.3);
      box(5, 0.25, 0.06, dark, x + w / 2 - 4.5, y + s * (d / 2 + 0.03), h * 0.68);
    }
  };
  for (const [y, tongue] of [[47, plastic], [29.1, blue]] as const) {
    const x = 78.3, w = 17.4, d = 13.1, h = 15.6;
    shell(x, y, w, d, h, 9);
    box(9, 2.4, d - 1, metal, x + w / 2 - 4.5, y, h / 2 - 1.2); // separación entre los dos puertos
    for (const base of [3.4, 11.2]) {
      box(8, 1.5, 10.4, tongue, x + w / 2 - 4.8, y, base);
      for (let i = 0; i < 4; i++) box(6.4, 0.08, 1, gold, x + w / 2 - 4.6, y + (i - 1.5) * 2.4, base - 0.08);
    }
  }
  {
    const x = 77.2, y = 10.25, w = 21.2, d = 16, h = 13.4;
    shell(x, y, w, d, h, 12);
    // Marco frontal: deja la abertura del conector y su muesca
    const fx = x + w / 2 - 0.5;
    box(1, 2.4, d - 1, metal, fx, y, h - 2.9);
    box(1, 1.1, d - 1, metal, fx, y, 0.5);
    for (const s of [-1, 1]) {
      box(1, h - 1, 1.7, metal, fx, y + s * 6.65, 0.5);
      box(1, 2.2, 3, metal, fx, y + s * 4.4, 8.3);
    }
    for (let i = 0; i < 8; i++) box(5, 0.2, 0.5, gold, x + w / 2 - 5, y + (i - 3.5) * 1.1, 2.4);
    box(0.2, 1.5, 2.2, mat(0x2fc46b, 0.3, 0, { emissive: color(0x2fc46b), emissiveIntensity: 0.5 }), x + w / 2 + 0.05, y - 5.4, h - 2.6);
    box(0.2, 1.5, 2.2, mat(0xf0a030, 0.3, 0, { emissive: color(0xf0a030), emissiveIntensity: 0.4 }), x + w / 2 + 0.05, y + 5.4, h - 2.6);
  }

  /* ---------- USB-C y dos micro-HDMI, con la abertura al frente ---------- */
  const port = (x: number, outer: THREE.Shape, inner: THREE.Path, depth: number, front: number) => {
    outer.holes.push(inner);
    const geo = new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 10 });
    add(geo.scale(0.1, 0.1, 0.1), metal, px(x), T, pz(front + depth));
  };
  const capsule = <S extends THREE.Path>(p: S, w: number, h: number, cy: number) => {
    const r = h / 2;
    p.absarc(w / 2 - r, cy, r, -Math.PI / 2, Math.PI / 2, false);
    p.absarc(-w / 2 + r, cy, r, Math.PI / 2, Math.PI * 1.5, false);
    p.closePath();
    return p;
  };
  port(11.2, capsule(new THREE.Shape(), 9, 3.3, 1.65), capsule(new THREE.Path(), 8.2, 2.5, 1.65), 7.4, -1.2);
  box(8, 2.4, 0.4, hollow, 11.2, 4, 0.45);
  box(6.4, 0.7, 4, dark, 11.2, 1.6, 1.3);
  const hdmi = <S extends THREE.Path>(p: S, w: number, b: number, t: number) => {
    p.moveTo(-w / 2, t);
    p.lineTo(-w / 2, b + 0.9);
    p.lineTo(-w / 2 + 0.8, b);
    p.lineTo(w / 2 - 0.8, b);
    p.lineTo(w / 2, b + 0.9);
    p.lineTo(w / 2, t);
    p.closePath();
    return p;
  };
  for (const x of [25.8, 39.2]) {
    port(x, hdmi(new THREE.Shape(), 7, 0, 3.4), hdmi(new THREE.Path(), 6.2, 0.45, 2.95), 8, -1.4);
    box(6, 2.4, 0.4, hollow, x, 4, 0.5);
    box(4.4, 0.7, 4, dark, x, 1.5, 1.5);
  }

  /* ---------- Chip principal con tapa metálica, memoria y controlador de puertos ---------- */
  box(17, 0.9, 17, mat(0x0c4a24, 0.5, 0.1), 27.5, 29.5);
  box(14.6, 1.3, 14.6, metal, 27.5, 29.5, 0.9);
  top(14, 14, chipTop(14, 14, "BCM2712", "#b4b9c1", "#4b515b"), 27.5, 29.5, 2.2, 0.34, 0.6);
  box(12.4, 1.1, 14.4, dark, 46.4, 31);
  top(12.2, 14.2, chipTop(12.2, 14.2, "LPDDR4X", "#1f2228", "#a9afb8"), 46.4, 31, 1.1);
  box(11.6, 1.1, 11.6, dark, 58.4, 28);
  top(11.4, 11.4, chipTop(11.4, 11.4, "RP1", "#1f2228", "#a9afb8"), 58.4, 28, 1.1);

  /* ---------- Módulo inalámbrico, alimentación y chips pequeños ---------- */
  box(12, 1.8, 10, metal, 13.6, 42.2);
  box(12.8, 0.2, 10.8, metal, 13.6, 42.2);
  box(5.4, 0.9, 5.4, dark, 12.4, 16);
  for (const [x, y] of [[18.4, 13.4], [18.4, 17.6], [7.4, 13.6]]) box(3.2, 1.8, 3.2, mat(0x50555e, 0.6, 0.3), x, y);
  box(5, 0.9, 5, dark, 63.4, 17.2);
  box(3.2, 0.9, 2.4, dark, 40, 44.4);
  for (const [x, y] of [[33.6, 42.6], [62.4, 38.6]]) box(3.2, 0.8, 2.5, metal, x, y);

  /* ---------- Conectores planos: dos de cámara o pantalla y uno PCIe ---------- */
  for (const [x, y, len] of [[47.6, 10.6, 18], [54.4, 10.6, 18], [3.6, 28, 14]]) {
    box(2.4, 2.6, len, cream, x, y);
    box(1.2, 2.9, len + 0.8, plastic, x + 1.7, y);
    const n = Math.floor(len / 0.9);
    for (let i = 0; i < n; i++) box(0.9, 0.25, 0.35, metal, x - 1.6, y + (i - (n - 1) / 2) * 0.8);
  }

  /* ---------- Ventilador, consola, batería, botón y estado ---------- */
  box(3.2, 4, 5.6, cream, 66.2, 51.6);
  box(2, 0.1, 4.4, hollow, 66.2, 51.6, 4);
  for (const [x, n] of [[32.5, 3], [18.4, 2]]) {
    box(n + 1.8, 3.4, 3, cream, x, 4.4);
    box(n + 0.8, 0.1, 1.8, hollow, x, 4.4, 3.4);
  }
  box(2.6, 1.8, 4, metal, 0.9, 16.4);
  box(1, 1, 2, plastic, -0.6, 16.4, 0.4);
  box(1.2, 0.8, 1.6, mat(0x2fc46b, 0.3, 0, { emissive: color(0x2fc46b), emissiveIntensity: 0.7 }), 1.2, 11.6);
  // Ranura de la tarjeta de memoria, por debajo
  box(12, 1.4, 12.6, metal, 9.5, 28, -3);

  /* ---------- Resistencias y condensadores pequeños ---------- */
  const smd = (x: number, y: number, m: THREE.Material, turn = false) => {
    const b = (w: number, h: number, q: THREE.Material, dx: number) => turn ? box(0.8, h, w, q, x, y + dx) : box(w, h, 0.8, q, x + dx, y);
    b(0.8, 0.6, m, 0);
    b(0.3, 0.64, metal, -0.55);
    b(0.3, 0.64, metal, 0.55);
  };
  for (let i = 0; i < 7; i++) {
    smd(20.5 + i * 2.3, 18.4, tan, true);
    smd(21 + i * 2.2, 40.6, i % 3 ? tan : dark, true);
    smd(38.2, 22 + i * 1.5, tan);
  }
  for (const [x, y] of [[52, 21.2], [54.4, 21.2], [56.8, 21.2], [59.2, 21.2], [50, 41.6], [52.4, 41.6], [54.8, 41.6], [57.2, 37], [59.6, 37]]) smd(x, y, dark);
  for (const [x, y] of [[8, 20.4], [10.4, 20.4], [12.8, 20.4], [66.4, 37], [66.4, 39.4], [66.4, 20]]) smd(x, y, tan);

  for (const [m, geos] of batches) {
    add(mergeGeometries(geos), m);
    geos.forEach((q) => q.dispose());
  }
  return g;
}
