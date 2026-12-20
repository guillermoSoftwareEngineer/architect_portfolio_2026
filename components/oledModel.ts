import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Kit } from "./modelKit";

// Módulo OLED de 0,96 pulgadas (128 × 64, I²C) con geometría propia. Escala: 1 unidad = 10 mm.
// Las posiciones se dan en mm desde la esquina inferior izquierda, con los pines arriba.
const W = 27.3, H = 27.8;
const T = 0.12; // espesor del circuito impreso
const px = (x: number) => (x - W / 2) / 10;
const pz = (y: number) => (H / 2 - y) / 10;

const HOLES = [[2, 2], [25.3, 2], [2, 25.8], [25.3, 25.8]] as const;
const PINS = ["GND", "VCC", "SCL", "SDA"];
const pinX = (i: number) => W / 2 + (i - 1.5) * 2.54;
const NOTCH = 13; // ancho del rebaje por donde la cinta pasa hacia atrás
const LEAN = 1.32; // la placa se levanta casi vertical para mirar al frente

const COLS = 128, ROWS = 64;
const CELL = 8; // px de textura por cada píxel de la pantalla
const PIXEL_ON = "#d3ebff";
const BARS = 7;

export function buildOled({ envMap, color, canvasTexture }: Kit) {
  const root = new THREE.Group();
  const g = new THREE.Group();
  g.rotation.x = LEAN;
  root.add(g);

  // Materiales propios: la opacidad de cada placa se cambia por separado.
  const mat = (hex: number, roughness: number, metalness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color: color(hex), roughness, metalness, transparent: true, envMap, envMapIntensity: 0.4, ...extra });
  const metal = mat(0xd7dbe1, 0.28, 1);
  const gold = mat(0xd9a441, 0.28, 1);
  const dark = mat(0x1b1e24, 0.5, 0.2);
  const tan = mat(0xb08a5c, 0.6, 0.05);
  const flex = mat(0x7a4310, 0.42, 0.1, { side: THREE.DoubleSide });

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
  // Las piezas repetidas se unen en una sola malla, para dibujar menos veces.
  const merged = (geos: THREE.BufferGeometry[], m: THREE.Material) => {
    add(mergeGeometries(geos), m);
    geos.forEach((q) => q.dispose());
  };
  // Cara horizontal a una altura dada
  const plane = (w: number, d: number, m: THREE.Material, x: number, y: number, height: number) => {
    const mesh = add(new THREE.PlaneGeometry(w / 10, d / 10), m, px(x), T + height / 10, pz(y));
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };

  /* ---------- Circuito impreso ---------- */
  {
    const s = new THREE.Shape(), r = 1, a = W / 2, b = H / 2, n = NOTCH / 2;
    s.moveTo(-a + r, -b);
    s.lineTo(-n, -b);
    s.lineTo(-n, -b + 1.3);
    s.lineTo(n, -b + 1.3);
    s.lineTo(n, -b);
    s.lineTo(a - r, -b);
    s.absarc(a - r, -b + r, r, -Math.PI / 2, 0, false);
    s.absarc(a - r, b - r, r, 0, Math.PI / 2, false);
    s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false);
    s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
    s.closePath();
    for (const [x, y] of HOLES) s.holes.push(new THREE.Path().absarc(x - a, y - b, 1.1, 0, Math.PI * 2, true));
    const body = add(
      new THREE.ExtrudeGeometry(s, { depth: T * 10, bevelEnabled: false, curveSegments: 12 }).scale(0.1, 0.1, 0.1),
      mat(0x05143f, 0.5, 0.1),
    );
    body.rotation.x = -Math.PI / 2;

    const K = 40; // px por mm
    const tex = canvasTexture(Math.round(W * K), Math.round(H * K), (c) => {
      const X = (x: number) => x * K, Y = (y: number) => (H - y) * K;
      c.fillStyle = "#061d59";
      c.fillRect(0, 0, W * K, H * K);

      // Pistas: de los pines a los lados y, abajo, hacia la cinta
      const line = (...pts: [number, number][]) => {
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
        c.stroke();
      };
      c.strokeStyle = "#123a8c";
      c.lineJoin = "round";
      c.lineWidth = 0.28 * K;
      line([pinX(0), 26.2], [pinX(0) - 1.6, 24.6], [4.4, 24.6], [3.2, 23.4], [0.7, 22], [0.7, 5], [3.4, 3.6], [6, 3.6]);
      line([pinX(1), 26.2], [pinX(1) - 1, 27.3], [5, 27.3], [4.2, 26.4]);
      line([pinX(2), 26.2], [pinX(2) + 1, 27.3], [22.4, 27.3], [23.1, 26.4]);
      line([pinX(3), 26.2], [pinX(3) + 1.6, 24.6], [22.9, 24.6], [24.1, 23.4], [26.6, 22], [26.6, 5], [23.9, 3.6], [21.3, 3.6]);
      for (let i = 0; i < 3; i++) {
        line([4.2, 1.2 + i * 0.7], [6.4, 1.2 + i * 0.7]);
        line([20.9, 1.2 + i * 0.7], [23.1, 1.2 + i * 0.7]);
      }
      for (const [x, y] of [[4.6, 24.6], [6, 27.3], [21.3, 27.3], [22.7, 24.6], [4.3, 3.6], [23, 3.6]]) {
        c.fillStyle = "#b8c0cc";
        c.beginPath(); c.arc(X(x), Y(y), 0.26 * K, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#051238";
        c.beginPath(); c.arc(X(x), Y(y), 0.12 * K, 0, Math.PI * 2); c.fill();
      }

      // Orificios metalizados y contactos de los pines
      c.fillStyle = "#c9b26a";
      for (const [x, y] of HOLES) { c.beginPath(); c.arc(X(x), Y(y), 1.75 * K, 0, Math.PI * 2); c.fill(); }
      PINS.forEach((_, i) => { c.beginPath(); c.arc(X(pinX(i)), Y(26.2), 0.85 * K, 0, Math.PI * 2); c.fill(); });

      // Serigrafía: solo los rótulos de los pines
      c.fillStyle = "#f2f6ff";
      c.font = `600 ${0.95 * K}px sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      PINS.forEach((name, i) => c.fillText(name, X(pinX(i)), Y(24.35)));
    });
    const faceGeo = new THREE.ShapeGeometry(s, 12);
    const pos = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / H + 0.5);
    faceGeo.scale(0.1, 0.1, 0.1);
    const face = add(faceGeo, mat(0xffffff, 0.5, 0.05, { map: tex }), 0, T + 0.003, 0);
    face.rotation.x = -Math.PI / 2;
  }

  /* ---------- Cuatro pines acodados, soldados por el frente ---------- */
  merged(PINS.map((_, i) => boxGeo(0.64, 0.64, 9.4, pinX(i), 30.4, -2.8)), gold);
  box(10.2, 2.5, 2.5, dark, W / 2, 26.6, -3.8);
  merged(PINS.map((_, i) => new THREE.ConeGeometry(0.062, 0.09, 18).translate(px(pinX(i)), T + 0.045, pz(26.2))), metal);

  /* ---------- Pantalla: cristal negro y repisa inferior con su controlador ---------- */
  const glass = { x: W / 2, y: 15.3, w: 26.7, d: 15.8, h: 1.5 };
  // Brillo contenido: el reflejo no debe tapar el gráfico.
  const black = new THREE.MeshPhysicalMaterial({ color: color(0x040507), roughness: 0.3, metalness: 0, specularIntensity: 0.12, transparent: true, envMap, envMapIntensity: 1 });
  box(glass.w, glass.h, glass.d, black, glass.x, glass.y, 0.1);
  box(glass.w, 0.8, 3, black, W / 2, 6.1, 0.1);
  box(13, 0.35, 1.1, dark, W / 2, 6.3, 0.9);

  // Reflejo suave en diagonal
  {
    const tex = canvasTexture(256, 152, (c) => {
      const gr = c.createLinearGradient(0, 0, 200, 152);
      gr.addColorStop(0, "rgba(190,215,255,.2)");
      gr.addColorStop(0.42, "rgba(190,215,255,.05)");
      gr.addColorStop(0.43, "rgba(190,215,255,0)");
      c.fillStyle = gr;
      c.fillRect(0, 0, 256, 152);
    });
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    plane(glass.w, glass.d, m, glass.x, glass.y, glass.h + 0.16).renderOrder = 2;
  }

  /* ---------- Cinta flexible: sale del cristal y pasa por el rebaje hacia atrás ---------- */
  {
    const w = 12, top = 1, back = -T * 10 - 0.5, edge = 1.1, r = (top - back) / 2;
    const tex = canvasTexture(480, 160, (c) => {
      c.fillStyle = "#8a4e14";
      c.fillRect(0, 0, 480, 160);
      c.fillStyle = "#b9772c";
      for (let i = 0; i < 28; i++) c.fillRect(14 + i * 16.4, 0, 7, 160);
    });
    plane(w, 4.2, mat(0xffffff, 0.42, 0.1, { map: tex }), W / 2, edge + 2.1, top);
    const bend = new THREE.CylinderGeometry(r / 10, r / 10, w / 10, 20, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2);
    add(bend, flex, 0, T + (top - r) / 10, pz(edge));
  }

  /* ---------- Resistencias y condensadores pequeños ---------- */
  {
    const ends: THREE.BufferGeometry[] = [], res: THREE.BufferGeometry[] = [], caps: THREE.BufferGeometry[] = [];
    for (const [x, y, list] of [[5.1, 1.3, res], [5.1, 2.7, caps], [22.2, 1.3, res], [22.2, 2.7, caps], [6, 25.9, caps], [21.3, 25.9, res]] as const) {
      list.push(boxGeo(0.9, 0.5, 0.8, x, y));
      ends.push(boxGeo(0.3, 0.54, 0.8, x - 0.6, y), boxGeo(0.3, 0.54, 0.8, x + 0.6, y));
    }
    merged(res, dark);
    merged(caps, tan);
    merged(ends, metal);
  }

  /* ---------- Imagen de la pantalla: 128 × 64 píxeles de un solo color ---------- */
  // A la GPU sube una imagen mediana, suficiente para bordes limpios; la rejilla que separa
  // los píxeles es fija.
  const small = document.createElement("canvas");
  small.width = COLS;
  small.height = ROWS;
  const ctx = small.getContext("2d", { willReadFrequently: true });
  const medium = document.createElement("canvas");
  medium.width = COLS * 4;
  medium.height = ROWS * 4;
  const mctx = medium.getContext("2d", { willReadFrequently: true });
  const screen = new THREE.CanvasTexture(medium);
  screen.colorSpace = THREE.SRGBColorSpace;
  screen.minFilter = THREE.LinearFilter;
  screen.generateMipmaps = false;
  const grid = canvasTexture(COLS * CELL, ROWS * CELL, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, COLS * CELL, ROWS * CELL);
    c.fillStyle = "#000";
    for (let x = 0; x < COLS; x++) c.fillRect(x * CELL, 0, 2, ROWS * CELL);
    for (let y = 0; y < ROWS; y++) c.fillRect(0, y * CELL, COLS * CELL, 2);
  });
  grid.colorSpace = THREE.NoColorSpace;
  // Se suma a la luz del cristal: los píxeles apagados dejan ver el reflejo.
  const lit = new THREE.MeshBasicMaterial({ map: screen, alphaMap: grid, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  plane(21.74, 10.87, lit, glass.x, 15.9, glass.h + 0.13).renderOrder = 1;

  let shown = "";
  // Barras decorativas: no representan ningún dato.
  function draw(t: number) {
    if (!ctx || !mctx) return;
    const base = ROWS - 6;
    const heights = Array.from({ length: BARS }, (_, i) => Math.round((Math.sin(t * 1.1 + i * 0.8) * 0.5 + 0.5) * 38 + 8));
    const key = heights.join();
    if (key === shown) return; // la imagen solo cambia cuando una barra gana o pierde un píxel
    shown = key;

    ctx.clearRect(0, 0, COLS, ROWS);
    ctx.fillStyle = PIXEL_ON;
    for (let y = base - 48; y < base; y += 12) for (let x = 4; x < COLS - 4; x += 4) ctx.fillRect(x, y, 1, 1);
    heights.forEach((h, i) => {
      ctx.clearRect(8 + i * 17 - 1, base - h - 1, 12, h + 1);
      ctx.fillRect(8 + i * 17, base - h, 10, h);
    });
    ctx.fillRect(3, base + 1, COLS - 6, 1);
    mctx.clearRect(0, 0, medium.width, medium.height);
    mctx.imageSmoothingEnabled = false;
    mctx.drawImage(small, 0, 0, medium.width, medium.height);
    screen.needsUpdate = true;
  }
  draw(0);

  // Las demás texturas las libera el kit.
  return { root, draw, dispose: () => screen.dispose() };
}
