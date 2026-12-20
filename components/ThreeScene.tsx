"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildDevice, type Device } from "./deviceModel";
import { NOTA_DISPOSITIVO, PIEZAS } from "@/lib/dispositivo";
import { clamp01 } from "@/lib/explode";
import { estadoDispositivo, lastPhase, type PhaseType } from "@/lib/escena";

// Los colores de las placas se eligieron sin conversión automática a espacio lineal
// (así funcionaba three.js 0.128). Desactivarla conserva su aspecto.
THREE.ColorManagement.enabled = false;

export default function ThreeScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !canvasRef.current) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isMobile = window.innerWidth <= 768;

    const canvas = canvasRef.current;
    const hideScene = () => {
      canvas.style.display = "none";
      // La etiqueta describe una placa que no se va a ver.
      const hud = document.getElementById("boardHud");
      if (hud) hud.style.display = "none";
      if (labelsRef.current) labelsRef.current.style.display = "none";
      // Muestra la imagen del dispositivo en lugar del modelo (ver globals.css).
      document.documentElement.classList.add("no-3d");
    };

    // Comprobación previa: evita que three.js escriba un error en consola
    // cuando el navegador no ofrece WebGL.
    const probe = document.createElement("canvas");
    const probeCtx = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!probeCtx) {
      hideScene();
      return;
    }
    probeCtx.getExtension("WEBGL_lose_context")?.loseContext();

    // Sin WebGL el constructor lanza un error. Lo atrapamos para que el resto
    // de la página siga funcionando sin la escena 3D.
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      hideScene();
      return;
    }

    // Limitar pixelRatio a 2 en desktop y 1.5 en móvil para óptimo rendimiento
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.4, isMobile ? 15 : 12);

    /* ---------- Iluminación de estudio ---------- */
    // Desde three.js 0.155 las luces usan unidades físicas: π equivale a la intensidad 1 anterior.
    const LIGHT = Math.PI;
    scene.add(new THREE.AmbientLight(0xB8C4D6, 0.4 * LIGHT));
    const key = new THREE.DirectionalLight(0xFFFFFF, 1.1 * LIGHT);
    key.position.set(6, 9, 7);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x8FA3BF, 0.35 * LIGHT);
    fill.position.set(-7, 2, 4);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0x3B82F6, 0.35 * LIGHT);
    rim.position.set(-4, 6, -8);
    scene.add(rim);

    /* ---------- Materiales base (colores reales de hardware) ---------- */
    const M = {
      pcbPi:   new THREE.MeshStandardMaterial({ color: 0x0F8A34, roughness: 0.5,  metalness: 0.15, transparent: true }),
      pcbArdu: new THREE.MeshStandardMaterial({ color: 0x0B7279, roughness: 0.55, metalness: 0.15, transparent: true }),
      metal:   new THREE.MeshStandardMaterial({ color: 0xC9CED6, roughness: 0.32, metalness: 0.92, transparent: true }),
      metalDk: new THREE.MeshStandardMaterial({ color: 0x8A919C, roughness: 0.42, metalness: 0.85, transparent: true }),
      black:   new THREE.MeshStandardMaterial({ color: 0x171A1F, roughness: 0.6,  metalness: 0.25, transparent: true }),
      chip:    new THREE.MeshStandardMaterial({ color: 0x23262B, roughness: 0.45, metalness: 0.4,  transparent: true }),
      gold:    new THREE.MeshStandardMaterial({ color: 0xD2A24C, roughness: 0.28, metalness: 1,   transparent: true }),
      blue:    new THREE.MeshStandardMaterial({ color: 0x1D4ED8, roughness: 0.5,  metalness: 0.3,  transparent: true }),
      tan:     new THREE.MeshStandardMaterial({ color: 0xC89B6A, roughness: 0.6,  metalness: 0.1,  transparent: true }),
      ledG:    new THREE.MeshStandardMaterial({ color: 0x10B981, roughness: 0.3,  metalness: 0.2,  emissive: new THREE.Color(0x10B981), emissiveIntensity: 0.7, transparent: true }),
      ledO:    new THREE.MeshStandardMaterial({ color: 0xF97316, roughness: 0.3,  metalness: 0.2,  emissive: new THREE.Color(0xF97316), emissiveIntensity: 0.6, transparent: true }),
      // módulo OLED de datos
      pcbGauge:    new THREE.MeshStandardMaterial({ color: 0x0c56d6, roughness: 0.55, metalness: 0.08,  transparent: true }),
      silkFrame:   new THREE.MeshStandardMaterial({ color: 0xeef1f6, roughness: 0.55, metalness: 0.05, transparent: true }),
      bezelGauge:  new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.5,  metalness: 0.3,  transparent: true }),
      screenBg:    new THREE.MeshStandardMaterial({ color: 0x030509, roughness: 0.7, metalness: 0, emissive: new THREE.Color(0x050912), emissiveIntensity: 0.3, transparent: true }),
      barBlue:     new THREE.MeshStandardMaterial({ color: 0x2f6fe0, roughness: 0.35, metalness: 0, emissive: new THREE.Color(0x3b82f6), emissiveIntensity: 0.85, transparent: true }),
      barCyan:     new THREE.MeshStandardMaterial({ color: 0x17b8d6, roughness: 0.35, metalness: 0, emissive: new THREE.Color(0x22d3ee), emissiveIntensity: 0.85, transparent: true }),
      barViolet:   new THREE.MeshStandardMaterial({ color: 0x8b6ef0, roughness: 0.35, metalness: 0, emissive: new THREE.Color(0xa78bfa), emissiveIntensity: 0.8, transparent: true }),
    };

    function roundedPCB(w: number, h: number, r: number, mat: THREE.Material, t = 0.16) {
      const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x, y + r);
      s.lineTo(x, y + h - r); s.absarc(x + r, y + h - r, r, Math.PI, Math.PI / 2, true);
      s.lineTo(x + w - r, y + h); s.absarc(x + w - r, y + h - r, r, Math.PI / 2, 0, true);
      s.lineTo(x + w, y + r); s.absarc(x + w - r, y + r, r, 0, -Math.PI / 2, true);
      s.lineTo(x + r, y); s.absarc(x + r, y + r, r, -Math.PI / 2, -Math.PI, true);
      const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 24 });
      const mesh = new THREE.Mesh(g, mat);
      mesh.rotation.x = -Math.PI / 2;
      return mesh;
    }

    function box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Group) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); parent.add(m); return m;
    }

    function cyl(r: number, h: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Group, rx = 0, rz = 0) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat);
      m.rotation.x = rx; m.rotation.z = rz; m.position.set(x, y, z); parent.add(m); return m;
    }

    const T = 0.16;

    function buildPi() {
      const g = new THREE.Group();
      g.add(roundedPCB(8.56, 5.65, 0.4, M.pcbPi));
      [[-3.85, 2.3], [3.85, 2.3], [-3.85, -2.3], [3.85, -2.3]].forEach(([sx, sy]) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 16, 28), M.gold);
        ring.rotation.x = Math.PI / 2; ring.position.set(sx, T + 0.01, -sy); g.add(ring);
      });
      box(5.2, 0.55, 0.55, M.black, 0.6, T + 0.28, -2.45, g);
      for (let i = 0; i < 20; i++) {
        cyl(0.035, 0.4, M.gold, -1.9 + i * 0.264, T + 0.72, -2.32, g);
        cyl(0.035, 0.4, M.gold, -1.9 + i * 0.264, T + 0.72, -2.58, g);
      }
      box(1.6, 1.3, 1.7, M.metal, 2.7, T + 0.62, -2.75, g);
      [-1.9, 0.2].forEach(sx => {
        box(1.55, 1.5, 1.75, M.metal, sx, T + 0.72, -2.75, g);
        box(1.25, 0.18, 0.12, M.blue, sx, T + 0.5, -3.62, g);
        box(1.25, 0.18, 0.12, M.blue, sx, T + 1.05, -3.62, g);
      });
      box(0.75, 0.32, 0.9, M.metalDk, -4.3, T + 0.14, 1.75, g);
      box(0.65, 0.28, 0.75, M.metalDk, -4.3, T + 0.12, 0.55, g);
      box(0.65, 0.28, 0.75, M.metalDk, -4.3, T + 0.12, -0.45, g);
      cyl(0.34, 0.7, M.black, -4.35, T + 0.32, -1.5, g, 0, Math.PI / 2);
      box(1.55, 0.14, 1.55, M.metal, 0.5, T + 0.07, 0.1, g);
      box(1.5, 0.1, 1.5, M.chip, 0.5, T + 0.02, 0.1, g);
      box(1.25, 0.12, 1.05, M.chip, 2.2, T + 0.06, -0.9, g);
      box(0.7, 0.12, 0.7, M.chip, -0.9, T + 0.06, -0.7, g);
      box(1.35, 0.12, 1.15, M.metal, -2.5, T + 0.06, 1.5, g);
      box(1.7, 0.28, 0.3, M.black, -1.2, T + 0.14, 2.1, g);
      box(1.5, 0.22, 0.18, M.tan, -1.2, T + 0.3, 2.1, g);
      box(0.3, 0.28, 1.4, M.black, 3.3, T + 0.14, 0.6, g);
      box(0.5, 0.1, 0.4, M.chip, -0.6, T + 0.05, 1.2, g);
      box(0.4, 0.1, 0.4, M.chip, 1.6, T + 0.05, 1.5, g);
      box(0.5, 0.35, 0.4, M.black, 2.6, T + 0.17, 1.9, g);
      box(1.2, 0.12, 1.1, M.metalDk, 0.4, -0.1, -2.5, g);
      box(0.12, 0.08, 0.12, M.ledG, -3.4, T + 0.04, -1.9, g);
      box(0.12, 0.08, 0.12, M.ledO, -3.1, T + 0.04, -1.9, g);
      return g;
    }

    function buildArduino() {
      const g = new THREE.Group();
      g.add(roundedPCB(6.86, 5.34, 0.35, M.pcbArdu));
      box(1.15, 1.1, 1.65, M.metal, -3.5, T + 0.5, 1.2, g);
      cyl(0.42, 0.95, M.black, -3.45, T + 0.4, -1.3, g, 0, Math.PI / 2);
      box(3.1, 0.3, 0.75, M.black, 0.4, T + 0.15, -1.9, g);
      box(2.6, 0.5, 0.45, M.black, -1.2, T + 0.25, 2.35, g);
      box(1.9, 0.5, 0.45, M.black, 1.6, T + 0.25, 2.35, g);
      box(2.6, 0.5, 0.45, M.black, -1.2, T + 0.25, -2.35, g);
      box(1.9, 0.5, 0.45, M.black, 1.6, T + 0.25, -2.35, g);
      box(0.5, 0.18, 0.28, M.metal, -2.4, T + 0.09, 0.2, g);
      box(0.4, 0.25, 0.4, M.metalDk, -2.6, T + 0.12, 1.9, g);
      box(0.5, 0.3, 0.4, M.black, 2.9, T + 0.15, -1.2, g);
      box(0.14, 0.1, 0.14, M.ledG, -1.9, T + 0.05, 1.6, g);
      box(0.14, 0.1, 0.14, M.ledO, -1.6, T + 0.05, 1.6, g);
      box(0.6, 0.3, 0.5, M.metalDk, -2.5, T + 0.15, -1.3, g);
      cyl(0.18, 0.45, M.black, -1.6, T + 0.22, -1.2, g);
      return g;
    }

    /* ---------- Módulo OLED de Datos (Alta Definición) ---------- */
    const gaugeScreenCanvas = document.createElement('canvas');
    gaugeScreenCanvas.width = 600;
    gaugeScreenCanvas.height = 324;
    const gaugeScreenCtx = gaugeScreenCanvas.getContext('2d');
    const gaugeScreenTex = new THREE.CanvasTexture(gaugeScreenCanvas);
    gaugeScreenTex.minFilter = THREE.LinearFilter;
    gaugeScreenTex.magFilter = THREE.LinearFilter;

    function drawGaugeScreen(t: number) {
      if (!gaugeScreenCtx) return;
      const w = gaugeScreenCanvas.width, h = gaugeScreenCanvas.height;
      const ctx = gaugeScreenCtx;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#03050a';
      ctx.fillRect(0, 0, w, h);

      const barColors = ['#22d3ee', '#3b82f6', '#a78bfa', '#22d3ee', '#3b82f6', '#a78bfa', '#22d3ee'];
      const n = barColors.length;
      const pad = w * 0.09;
      const usableW = w - pad * 2;
      const slot = usableW / n;
      const barW = slot * 0.6;
      const baseline = h * 0.82;
      for (let i = 0; i < n; i++) {
        const bh = (Math.sin(t * 1.7 + i * 0.8) * 0.5 + 0.5) * h * 0.56 + h * 0.07;
        const bx = pad + i * slot + (slot - barW) / 2;
        ctx.fillStyle = barColors[i];
        ctx.shadowColor = barColors[i];
        ctx.shadowBlur = 12;
        ctx.fillRect(bx, baseline - bh, barW, bh);
      }
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(148,197,255,.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pad * 0.55, baseline + 3);
      ctx.lineTo(w - pad * 0.55, baseline + 3);
      ctx.stroke();

      gaugeScreenTex.needsUpdate = true;
    }
    drawGaugeScreen(0);

    function buildGauge() {
      const g = new THREE.Group();
      const W = 2.8, H = 3.0;

      g.add(roundedPCB(W, H, 0.16, M.pcbGauge));

      const screenCz = -0.34;
      const scrW = 1.9, scrH = 0.95;

      const bezelWall = 0.285;
      const bezelH = 0.22;
      const bezelBaseY = T + 0.022;
      const bezelMidY = bezelBaseY + bezelH / 2;
      const outerW = scrW + bezelWall * 2, outerH = scrH + bezelWall * 2;

      box(outerW, bezelH, bezelWall, M.bezelGauge, 0, bezelMidY, screenCz - scrH / 2 - bezelWall / 2, g);
      box(outerW, bezelH, bezelWall, M.bezelGauge, 0, bezelMidY, screenCz + scrH / 2 + bezelWall / 2, g);
      box(bezelWall, bezelH, scrH,   M.bezelGauge, -scrW / 2 - bezelWall / 2, bezelMidY, screenCz, g);
      box(bezelWall, bezelH, scrH,   M.bezelGauge,  scrW / 2 + bezelWall / 2, bezelMidY, screenCz, g);
      box(scrW, 0.02, scrH, M.screenBg, 0, bezelBaseY + 0.01, screenCz, g);

      box(outerW + 0.15, 0.03, outerH + 0.15, M.silkFrame, 0, T + 0.01, screenCz, g);

      const screenMat = new THREE.MeshBasicMaterial({ map: gaugeScreenTex, transparent: true });
      screenMat.userData.base = 1;
      const screenY = bezelBaseY + bezelH - 0.06;
      box(scrW - 0.06, 0.015, scrH - 0.06, screenMat, 0, screenY, screenCz, g);

      const connCz = screenCz + outerH / 2 + 0.1;
      box(1.05, 0.055, 0.16, M.silkFrame, 0, T + 0.05, connCz, g);
      const ribbonCz = connCz + 0.4;
      box(1.0, 0.04, 0.62, M.black, 0, T + 0.028, ribbonCz, g);
      box(0.09, 0.045, 0.62, M.tan, -0.51, T + 0.03, ribbonCz, g);
      box(0.09, 0.045, 0.62, M.tan,  0.51, T + 0.03, ribbonCz, g);

      [[-W / 2 + 0.28, -H / 2 + 0.3], [W / 2 - 0.28, -H / 2 + 0.3], [-W / 2 + 0.28, H / 2 - 0.26], [W / 2 - 0.28, H / 2 - 0.26]].forEach(([sx, sy]) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.032, 16, 24), M.gold);
        ring.rotation.x = Math.PI / 2; ring.position.set(sx, T + 0.02, sy); g.add(ring);
      });

      box(0.95, 0.13, 0.15, M.black, 0, T + 0.065, -H / 2 + 0.22, g);
      for (let i = 0; i < 4; i++) cyl(0.02, 0.3, M.gold, -0.33 + i * 0.22, T + 0.2, -H / 2 + 0.22, g);

      return g;
    }

    /* ---------- Sombra de contacto ---------- */
    const shadowTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 512;
      const x = c.getContext('2d');
      if (!x) return new THREE.Texture();
      const gr = x.createRadialGradient(256, 256, 20, 256, 256, 240);
      gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
      return new THREE.CanvasTexture(c);
    })();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 7),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -3.4;
    scene.add(shadow);

    // Con movimiento reducido o en móvil se muestra su imagen: no hace falta construirlo.
    const device: Device | null = reduceMotion || isMobile ? null : buildDevice(renderer);

    /* ---------- Catálogo de Hardware (0: Pi, 1: Arduino, 2: dispositivo RFID, 3: OLED) ---------- */
    const boards = [
      { id: 'pi',    g: buildPi(),      scale: 1.05, label: 'RASPBERRY PI 5<br>SoC | GPIO 40p | Edge Node' },
      { id: 'ardu',  g: buildArduino(), scale: 1.18, label: 'ARDUINO UNO<br>ATmega328 | E/S | Automatización' },
      { id: 'rfid',  g: device?.root ?? new THREE.Group(), scale: 1, label: `DISPOSITIVO RFID CON ESP32<br>${NOTA_DISPOSITIVO}` },
      { id: 'gauge', g: buildGauge(),   scale: 1.62, label: 'MÓDULO OLED DE DATOS<br>I²C | Bar Graph | Métricas en vivo' },
    ];

    boards.forEach(b => {
      b.g.scale.setScalar(b.scale);
      b.g.visible = false;
      scene.add(b.g);
      b.g.traverse(o => {
        if ((o as THREE.Mesh).isMesh) {
          const mat = (o as THREE.Mesh).material as THREE.Material;
          mat.userData.base ??= 1;
        }
      });
    });

    // Mapeo riguroso de fases según especificación:
    // Hero -> 0 (Raspberry Pi 5) [Derecha]
    // Fase 01 (Origen) -> 1 (Arduino Uno) [Izquierda]
    // Fase 02 (Transformación / Métricas) -> 3 (Módulo OLED) [Derecha]
    // Fase 03 (Misión / IoT & Edge) -> 2 (dispositivo RFID) [Izquierda]
    const phaseBoardMap: Record<string, number> = {
      hero: 0,
      '0': 1,
      '1': 3,
      '2': 2,
    };

    // Posición horizontal en pantalla de cada fase (fracción de 0 a 1)
    const phaseSideFrac: Record<string, number> = {
      hero: 0.72,
      '0': 0.28,
      '1': 0.72,
      '2': 0.28,
    };

    let activePhase: PhaseType = 'hero';
    let localScrollProgress = 0;

    // Opacidades dinámicas para cada una de las 4 placas (Crossfade simultáneo)
    const boardWeights = [1, 0, 0, 0];
    const targetWeights = [1, 0, 0, 0];

    function setPhase(p: PhaseType, progress = 0) {
      activePhase = p;
      localScrollProgress = progress;

      for (let i = 0; i < boards.length; i++) {
        targetWeights[i] = 0;
      }

      if (p !== 'none') {
        const boardIdx = phaseBoardMap[p];
        if (boardIdx !== undefined) {
          targetWeights[boardIdx] = 1;
        }
      }

      updateHud(p);
      wake();
    }

    // Escucha de evento optimizado de fase emitido desde el ScrollTrigger único
    const handlePhaseEvent = (e: Event) => {
      const custom = e as CustomEvent<{ phase: PhaseType; progress?: number }>;
      if (custom.detail) {
        setPhase(custom.detail.phase, custom.detail.progress ?? 0);
      }
    };
    window.addEventListener('3d-phase-update', handlePhaseEvent);

    let mouseX = 0, mouseY = 0, tMouseX = 0, tMouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      tMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      tMouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let viewW = 16;
    function updateViewSize() {
      const dist = camera.position.z;
      const viewH = 2 * Math.tan((camera.fov * Math.PI / 180) / 2) * dist;
      viewW = viewH * camera.aspect;
    }
    updateViewSize();
    function xFrac(f: number) { return (f - 0.5) * viewW; }

    function updateHud(phase: PhaseType) {
      const hud = document.getElementById('boardHud');
      if (!hud) return;
      if (phase === 'none' || isMobile) {
        hud.style.opacity = '0';
        return;
      }
      const boardIdx = phaseBoardMap[phase];
      if (boardIdx === undefined) {
        hud.style.opacity = '0';
        return;
      }
      const label = boards[boardIdx].label.split('<br>');
      hud.innerHTML = '<strong>' + label[0] + '</strong><br>' + label[1];
      hud.style.opacity = '1';

      // Posicionar el HUD en el lado correspondiente de la placa
      const targetSide = phaseSideFrac[phase] ?? 0.72;
      hud.classList.toggle('left', targetSide < 0.5);
    }
    updateHud('hero');
    const hudEl = document.getElementById('boardHud');

    // Mapeo de placa a su posición horizontal en pantalla (fracción 0 a 1)
    // 0: Pi (Hero) -> 0.72 (Derecha)
    // 1: Arduino (Fase 01) -> 0.28 (Izquierda)
    // 2: Dispositivo RFID (Fase 03) -> 0.28 (Izquierda)
    // 3: OLED (Fase 02) -> 0.72 (Derecha)
    const boardPositionsFrac = [0.72, 0.28, 0.28, 0.72];

    /* ---------- Portada: la Raspberry Pi no tapa el texto ---------- */
    // Escala de escritorio de todas las placas; la Pi solo puede reducirse desde aquí.
    const DESKTOP_SCALE = 1.15;
    const MOBILE_SCALE = 0.75;
    const HERO_GAP = 24; // px de separación con el texto y los bordes
    let heroFit = { x: xFrac(boardPositionsFrac[0]), y: 0, s: DESKTOP_SCALE };

    type Rect = { L: number; T: number; R: number; B: number };
    const unionRect = (a: Rect, b: Rect): Rect => ({
      L: Math.min(a.L, b.L), T: Math.min(a.T, b.T), R: Math.max(a.R, b.R), B: Math.max(a.B, b.B),
    });
    const EMPTY: Rect = { L: Infinity, T: Infinity, R: -Infinity, B: -Infinity };

    // Caja en pantalla (px) del texto de un elemento, sin el ancho vacío del bloque.
    function textRect(el: Element | null): Rect {
      let r = EMPTY;
      if (!el) return r;
      const range = document.createRange();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        range.selectNodeContents(n);
        for (const c of Array.from(range.getClientRects())) {
          if (c.width) r = unionRect(r, { L: c.left, T: c.top, R: c.right, B: c.bottom });
        }
      }
      return r;
    }
    const boxRect = (el: Element | null): Rect => {
      if (!el) return EMPTY;
      const c = el.getBoundingClientRect();
      return { L: c.left, T: c.top, R: c.right, B: c.bottom };
    };

    // Zonas libres de la portada: a la derecha de todo el contenido; a la derecha
    // del párrafo y los botones, por debajo del subtítulo; encima o debajo del texto.
    function heroFreeRegions(): Rect[] {
      const hero = document.querySelector('.hero-inner');
      if (!hero) return [];
      const top = [boxRect(hero.querySelector('.badge')), textRect(hero.querySelector('h1'))].reduce(unionRect);
      const lower = [textRect(hero.querySelector('.hero-lead')), ...Array.from(hero.querySelectorAll('.btn')).map(boxRect)].reduce(unionRect);
      const navBottom = boxRect(document.querySelector('nav')).B;
      const minTop = (Number.isFinite(navBottom) ? navBottom : 64) + HERO_GAP;
      const maxBottom = window.innerHeight - 70; // por encima de "Scroll" y de la etiqueta de la placa
      const maxRight = window.innerWidth - HERO_GAP;
      if (isMobile) {
        // En móvil la escena se desplaza con la página: se mide respecto al canvas.
        const offset = canvas.getBoundingClientRect().top;
        return [{ L: HERO_GAP, T: lower.B - offset + HERO_GAP, R: maxRight, B: maxBottom }]
          .filter(r => r.B > r.T);
      }
      return [
        { L: Math.max(top.R, lower.R) + HERO_GAP, T: minTop, R: maxRight, B: maxBottom },
        { L: lower.R + HERO_GAP, T: top.B + HERO_GAP, R: maxRight, B: maxBottom },
        { L: HERO_GAP, T: minTop, R: maxRight, B: top.T - HERO_GAP },
        { L: HERO_GAP, T: lower.B + HERO_GAP, R: maxRight, B: maxBottom },
      ].filter(r => r.R > r.L && r.B > r.T);
    }

    // Caja en pantalla (px) que ocupa la Pi en cualquier ángulo de su giro.
    // Se proyectan las esquinas de la caja de cada pieza, no la de la placa entera:
    // la caja global sobrestima mucho el tamaño por la perspectiva.
    const _v = new THREE.Vector3();
    const piMeshes: THREE.Mesh[] = [];
    boards[0].g.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        piMeshes.push(m);
      }
    });
    function piScreenRect(x: number, y: number, s: number): Rect {
      const g = boards[0].g;
      const saved = { p: g.position.clone(), r: g.rotation.clone(), s: g.scale.x };
      g.position.set(x, y, 0);
      g.scale.setScalar(boards[0].scale * s);
      g.rotation.x = 0.42;
      let r = EMPTY;
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 18) {
        g.rotation.y = a;
        g.updateMatrixWorld(true);
        for (const m of piMeshes) {
          const bb = m.geometry.boundingBox!;
          for (let k = 0; k < 8; k++) {
            _v.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z)
              .applyMatrix4(m.matrixWorld)
              .project(camera);
            const px = (_v.x + 1) / 2 * window.innerWidth;
            const py = (1 - _v.y) / 2 * window.innerHeight;
            r = unionRect(r, { L: px, T: py, R: px, B: py });
          }
        }
      }
      g.position.copy(saved.p); g.rotation.copy(saved.r); g.scale.setScalar(saved.s);
      g.updateMatrixWorld(true);
      return r;
    }

    // En móvil la placa ocupa el espacio reservado bajo los botones (ver .hero en
    // globals.css): el borde inferior de la escena se alinea con el de la portada.
    function placeScene() {
      const wrapper = canvas.parentElement;
      const hero = document.getElementById('hero');
      if (!wrapper) return;
      wrapper.style.top = isMobile && hero
        ? `${Math.max(0, hero.offsetTop + hero.offsetHeight - window.innerHeight)}px`
        : '';
    }

    /* ---------- Fase 03: dispositivo y etiquetas en la mitad libre ---------- */
    type Fit = { x: number; y: number; s: number };
    const deviceMeshes: THREE.Mesh[] = [];
    device?.root.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !m.userData.flat) {
        m.geometry.computeBoundingBox();
        deviceMeshes.push(m);
      }
    });
    // Ajuste en varios momentos de la separación (de armado a separado); entre ellos se interpola.
    const FIT_STEPS = 7;
    let deviceFits: Fit[] = [{ x: 0, y: 0, s: 0.5 }];
    let labelsFit = false;
    let deviceT = 0;
    let deviceFade = 1;
    const labelEls = Array.from(labelsRef.current?.querySelectorAll<HTMLElement>('.device-label') ?? []);
    const labelLines = Array.from(labelsRef.current?.querySelectorAll<SVGPathElement>('path') ?? []);
    const labelPos = PIEZAS.map(() => ({ x: 0, y: 0 }));
    const deviceParts = PIEZAS.map(p => device?.parts.find(q => q.id === p.id));

    function toScreen(v: THREE.Vector3) {
      v.project(camera);
      return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight };
    }

    function deviceRect(f: Fit): Rect {
      const g = boards[2].g;
      g.position.set(f.x, f.y, 0);
      g.scale.setScalar(f.s);
      g.updateMatrixWorld(true);
      let r = EMPTY;
      for (const m of deviceMeshes) {
        const bb = m.geometry.boundingBox!;
        for (let k = 0; k < 8; k++) {
          _v.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z)
            .applyMatrix4(m.matrixWorld);
          const q = toScreen(_v);
          r = unionRect(r, { L: q.x, T: q.y, R: q.x, B: q.y });
        }
      }
      return r;
    }

    // Mayor tamaño que cabe en la zona, centrado en ella.
    function fitIn(rectOf: (f: Fit) => Rect, region: Rect, maxScale: number): Fit {
      const perPx = viewW / window.innerWidth;
      const center = (f: Fit) => {
        for (let it = 0; it < 3; it++) {
          const r = rectOf(f);
          f.x += ((region.L + region.R) / 2 - (r.L + r.R) / 2) * perPx;
          f.y -= ((region.T + region.B) / 2 - (r.T + r.B) / 2) * perPx;
        }
        return rectOf(f);
      };
      let lo: Fit = { x: 0, y: 0, s: 0.05 };
      center(lo);
      let hi = maxScale;
      for (let it = 0; it < 10; it++) {
        const f = { ...lo, s: (lo.s + hi) / 2 };
        const r = center(f);
        if (r.R - r.L <= region.R - region.L && r.B - r.T <= region.B - region.T) lo = f;
        else hi = f.s;
      }
      return lo;
    }

    // Zona libre junto a la tarjeta de una fase (0, 1 o 2), o encima de ella en tabletas.
    function phaseRegion(phase: number) {
      const stage = document.querySelector<HTMLElement>('.journey-stage');
      const col = document.querySelector<HTMLElement>('.journey-content-col');
      const card = document.querySelectorAll<HTMLElement>('.j-stage-card')[phase];
      if (isMobile || !stage || !col || !card) return null;
      const W = window.innerWidth, H = window.innerHeight;
      const navBottom = boxRect(document.querySelector('nav')).B;
      const top = (Number.isFinite(navBottom) ? navBottom : 64) + 16;
      // offsetTop y offsetLeft no incluyen el desplazamiento de la animación de la tarjeta.
      const cardL = stage.getBoundingClientRect().left + col.offsetLeft + card.offsetLeft;
      const cardT = col.offsetTop + card.offsetTop;
      const bottom = H - (H < 500 ? 150 : 100); // por encima del letrero
      const stacked = window.matchMedia('(min-width: 769px) and (max-width: 1023px) and (min-height: 860px)').matches;
      const region: Rect = stacked
        ? { L: 24, T: top, R: W - 24, B: cardT - 48 }
        : card.classList.contains('left')
          ? { L: cardL + card.offsetWidth + 28, T: top, R: W - 24, B: bottom }
          : { L: 24, T: top, R: cardL - 28, B: bottom };
      return { region };
    }

    /* ---------- Fases 01 y 02: la placa cabe completa en cualquier ángulo de su giro ---------- */
    const spinFits: Record<number, Fit> = {};
    // Al girar sobre su eje, cada punto describe un círculo: basta el radio mayor a cada altura.
    function spinProfile(g: THREE.Group) {
      const byHeight = new Map<number, number>();
      g.traverse(o => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.updateMatrix();
        m.geometry.computeBoundingBox();
        const bb = m.geometry.boundingBox!;
        for (let k = 0; k < 8; k++) {
          _v.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).applyMatrix4(m.matrix);
          const y = Math.round(_v.y * 20) / 20;
          byHeight.set(y, Math.max(byHeight.get(y) ?? 0, Math.hypot(_v.x, _v.z)));
        }
      });
      return [...byHeight];
    }
    const spinProfiles: Record<number, [number, number][]> = { 1: spinProfile(boards[1].g), 3: spinProfile(boards[3].g) };

    function spinRect(i: number, f: Fit): Rect {
      const scale = boards[i].scale * f.s;
      let r = EMPTY;
      for (const tilt of [0.36, 0.48]) {
        const c = Math.cos(tilt), n = Math.sin(tilt);
        for (const [y, radius] of spinProfiles[i]) {
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
            const z = radius * Math.sin(a);
            _v.set(f.x + scale * radius * Math.cos(a), f.y + scale * (y * c - z * n), scale * (y * n + z * c));
            const q = toScreen(_v);
            r = unionRect(r, { L: q.x, T: q.y, R: q.x, B: q.y });
          }
        }
      }
      return r;
    }

    function fitSpinningBoards() {
      for (const [phase, i] of [[0, 1], [1, 3]]) {
        const zone = phaseRegion(phase);
        if (!zone) continue;
        const { L, T, R, B } = zone.region;
        const m = 12; // margen para el vaivén y el movimiento del ratón
        spinFits[i] = fitIn(f => spinRect(i, f), { L: L + m, T: T + m, R: R - m, B: B - m }, DESKTOP_SCALE);
      }
    }

    function fitDevice() {
      const zone = phaseRegion(2);
      if (!device || !zone) return;
      const { region } = zone;
      const w = region.R - region.L, h = region.B - region.T;

      labelsFit = w >= 380 && h >= 380;
      // En zonas angostas solo van los nombres, para que el dispositivo se vea más grande.
      const compact = w < 600;
      labelsRef.current?.classList.toggle('compact', compact);
      const colW = compact ? 118 : Math.round(Math.min(220, w * 0.32));
      labelsRef.current?.style.setProperty('--label-w', `${colW}px`);
      const model: Rect = labelsFit ? { ...region, L: region.L + colW + (compact ? 24 : 34) } : region;

      device.set(1);
      const open = fitIn(deviceRect, model, 1.5);
      if (labelsFit) {
        // Alto fijo de cada etiqueta, en el orden vertical de sus piezas ya separadas.
        deviceRect(open);
        const order = PIEZAS.map((_, i) => {
          const part = deviceParts[i]!;
          return { i, y: toScreen(part.g.localToWorld(_v.copy(part.anchor))).y, h: labelEls[i].offsetHeight };
        }).sort((a, b) => a.y - b.y);
        const gap = 10;
        let y = region.T;
        for (const o of order) {
          labelPos[o.i] = { x: region.L, y: Math.max(y, o.y - o.h / 2) };
          y = labelPos[o.i].y + o.h + gap;
        }
        // Centra la columna respecto a las piezas: las etiquetas solo se empujan hacia abajo.
        const drift = order.reduce((sum, o) => sum + labelPos[o.i].y + o.h / 2 - o.y, 0) / order.length;
        const up = Math.min(drift, labelPos[order[0].i].y - region.T);
        for (const o of order) labelPos[o.i].y -= up;
        // Si la columna se sale por abajo, sube lo necesario.
        let limit = region.B;
        for (const o of order.reverse()) {
          labelPos[o.i].y = Math.min(labelPos[o.i].y, limit - o.h);
          limit = labelPos[o.i].y - gap;
        }
        if (limit + gap < region.T - 1) labelsFit = false;
        labelEls.forEach((el, i) => {
          el.style.transform = `translate(${labelPos[i].x}px, ${labelPos[i].y}px)`;
        });
      }
      // Armado usa toda la zona; al separarse deja libre la columna de etiquetas.
      // Nunca crece durante el recorrido, para que el movimiento sea parejo.
      deviceFits = [];
      let cap = open.s * 1.35;
      for (let i = 0; i < FIT_STEPS; i++) {
        const at = i / (FIT_STEPS - 1);
        device.set(at);
        const f = fitIn(deviceRect, { ...region, L: region.L + (model.L - region.L) * clamp01(at / 0.16) }, cap);
        deviceFits.push(f);
        cap = f.s;
      }
      device.set(deviceT);
    }

    function updateLabels(weight: number) {
      const box = labelsRef.current;
      if (!box) return;
      const show = labelsFit && weight > 0.001;
      box.style.opacity = String(deviceFade);
      box.style.visibility = show ? 'visible' : 'hidden';
      if (!show) return;
      deviceParts.forEach((part, i) => {
        if (!part) return;
        const o = clamp01((part.k - 0.45) / 0.4) * weight;
        labelEls[i].style.opacity = String(o);
        labelLines[i].style.opacity = String(o);
        const q = toScreen(part.g.localToWorld(_v.copy(part.anchor)));
        const x = labelPos[i].x + labelEls[i].offsetWidth + 6;
        const y = labelPos[i].y + labelEls[i].offsetHeight / 2;
        labelLines[i].setAttribute('d', `M${x},${y} L${x + 14},${y} L${q.x},${q.y}`);
      });
    }

    // Tramo de scroll en el que se desvanece la Pi: termina antes de que la tarjeta 01 la alcance.
    let heroExit = { from: 0, to: 1 };
    function fitHeroExit() {
      const track = document.getElementById('journey-track');
      const col = document.querySelector<HTMLElement>('.journey-content-col');
      const card = document.querySelector<HTMLElement>('.j-stage-card');
      if (!track || !col || !card) return;
      const pi = piScreenRect(heroFit.x, heroFit.y, heroFit.s);
      const touch = track.offsetTop + col.offsetTop + card.offsetTop - pi.B;
      const to = Math.max(80, Math.min(touch - 40, window.innerHeight * 0.5));
      heroExit = { from: to * 0.3, to };
    }

    function fitHeroBoard() {
      placeScene();
      const heroFrac = isMobile ? 0.5 : boardPositionsFrac[0];
      const maxScale = isMobile ? MOBILE_SCALE : DESKTOP_SCALE;
      heroFit = { x: xFrac(heroFrac), y: 0, s: maxScale };
      // Se mide con la cámara en reposo (sin el vaivén del ratón).
      const camPos = camera.position.clone();
      camera.position.set(0, 1.4, camera.position.z);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld(true);

      const MIN_SCALE = 0.1;
      const regions = heroFreeRegions();
      let best: { s: number; region: Rect } | null = null;
      for (const region of regions) {
        for (let sc = maxScale; sc >= MIN_SCALE; sc -= 0.02) {
          const r = piScreenRect(0, 0, sc);
          if (r.R - r.L <= region.R - region.L && r.B - r.T <= region.B - region.T) {
            if (!best || sc > best.s) best = { s: sc, region };
            break;
          }
        }
      }
      // Si no cabe en ninguna zona, la escala mínima en la zona más grande.
      if (!best && regions.length) {
        const area = (r: Rect) => (r.R - r.L) * (r.B - r.T);
        best = { s: MIN_SCALE, region: regions.reduce((a, b) => (area(b) > area(a) ? b : a)) };
      }
      if (best) {
        const { region } = best;
        let sc = best.s;
        // Centro horizontal: 72 % en escritorio y 50 % en móvil; si no cabe, lo más cerca posible.
        let x = xFrac(heroFrac);
        let y = 0;
        const pxPerUnitX = window.innerWidth / viewW;
        const pxPerUnitY = window.innerHeight / (viewW / camera.aspect);
        // Al moverla, la perspectiva cambia su tamaño: si ya no cabe, se reduce y se recoloca.
        for (;;) {
          for (let it = 0; it < 4; it++) {
            const r = piScreenRect(x, y, sc);
            const w = r.R - r.L, h = r.B - r.T;
            const cx = Math.min(Math.max((r.L + r.R) / 2, region.L + w / 2), region.R - w / 2);
            const cy = Math.min(Math.max((r.T + r.B) / 2, region.T + h / 2), region.B - h / 2);
            x += (cx - (r.L + r.R) / 2) / pxPerUnitX;
            y -= (cy - (r.T + r.B) / 2) / pxPerUnitY;
          }
          const r = piScreenRect(x, y, sc);
          const fits = r.L >= region.L - 1 && r.T >= region.T - 1 && r.R <= region.R + 1 && r.B <= region.B + 1;
          if (fits || sc - 0.02 < MIN_SCALE) break;
          sc -= 0.02;
        }
        heroFit = { x, y, s: sc };
      }
      fitSpinningBoards();
      fitDevice();
      fitHeroExit();

      camera.position.copy(camPos);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld(true);
    }
    fitHeroBoard();
    // Las fuentes web cambian el ancho del texto: se vuelve a medir al cargarlas.
    let disposed = false;
    document.fonts?.ready.then(() => { if (!disposed) fitHeroBoard(); });

    let animFrameId = 0;
    let lastTime = 0;
    let t = 0;

    // El bucle se detiene cuando la escena no se ve. El navegador ya lo pausa
    // por su cuenta si la pestaña está oculta.
    let onScreen = true;
    function wake() {
      if (disposed || animFrameId || !onScreen) return;
      lastTime = performance.now();
      animFrameId = requestAnimationFrame(animate);
    }
    function sleep() {
      cancelAnimationFrame(animFrameId);
      animFrameId = 0;
    }
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake(); else sleep();
    });
    visibility.observe(canvas);

    const handleContextLost = () => {
      sleep();
      disposed = true;
      hideScene();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    function animate(now: number) {
      animFrameId = requestAnimationFrame(animate);

      const dt = Math.min(Math.max(now - lastTime, 0) / 1000, 0.05);
      lastTime = now;
      t += dt;

      mouseX += (tMouseX - mouseX) * 0.04;
      mouseY += (tMouseY - mouseY) * 0.04;

      // Determinar cuál es la placa activa deseada
      let targetBoardIdx = -1;
      if (activePhase !== 'none') {
        const idx = phaseBoardMap[activePhase];
        if (idx !== undefined) targetBoardIdx = idx;
      }

      // Transición secuencial estricta:
      // 1. Primero bajar rápidamente las placas salientes a 0
      let otherBoardsSum = 0;
      for (let i = 0; i < boards.length; i++) {
        if (i !== targetBoardIdx) {
          boardWeights[i] = Math.max(0, boardWeights[i] - dt * 10.0);
          otherBoardsSum += boardWeights[i];
        }
      }

      // 2. Solo cuando las anteriores estén apagadas (< 0.04), elevar la placa entrante
      if (targetBoardIdx >= 0) {
        if (otherBoardsSum < 0.04) {
          boardWeights[targetBoardIdx] = Math.min(1, boardWeights[targetBoardIdx] + dt * 8.0);
        } else {
          // Mantener en 0 mientras la otra termina de desaparecer
          boardWeights[targetBoardIdx] = Math.max(0, boardWeights[targetBoardIdx] - dt * 10.0);
        }
      }

      let totalVisibleWeight = 0;
      let dominantBoardIdx = 0;
      let maxWeight = 0;

      for (let i = 0; i < boards.length; i++) {
        totalVisibleWeight += boardWeights[i];
        if (boardWeights[i] > maxWeight) {
          maxWeight = boardWeights[i];
          dominantBoardIdx = i;
        }
      }

      // Si la escena está oculta y no hay ninguna placa visible, pausamos el render
      if (totalVisibleWeight <= 0.001 && activePhase === 'none') {
        // Un último cuadro vacío y se detiene hasta la próxima fase.
        shadow.material.opacity = 0;
        boards.forEach(b => { b.g.visible = false; });
        canvas.style.opacity = '1';
        updateLabels(0);
        renderer.render(scene, camera);
        sleep();
        return;
      }

      const baseScale = isMobile ? MOBILE_SCALE : DESKTOP_SCALE;

      boards.forEach((b, i) => {
        const w = boardWeights[i];
        if (w <= 0.001) {
          b.g.visible = false;
          return;
        }

        // Cada placa permanece en su respectiva columna fija
        const targetFrac = isMobile ? 0.5 : boardPositionsFrac[i];
        const isHeroPi = i === 0;
        const spin = isMobile ? undefined : spinFits[i];
        const posX = isHeroPi ? heroFit.x : spin ? spin.x : xFrac(targetFrac);

        b.g.visible = true;
        b.g.position.x = posX;
        b.g.position.z = (1 - w) * -0.8;
        // Con prefers-reduced-motion la placa no flota.
        const bob = reduceMotion ? 0 : Math.sin(t * 0.6 + i) * 0.08;
        b.g.position.y = (isHeroPi ? heroFit.y : spin ? spin.y : 0) + bob - (1 - w) * 0.12;
        b.g.scale.setScalar(b.scale * (isHeroPi ? heroFit.s : spin ? spin.s : baseScale));

        const idle = reduceMotion ? 0 : t * 0.12;
        const progressRot = localScrollProgress * Math.PI * 0.4;
        b.g.rotation.y = idle + i * 1.4 + progressRot;
        b.g.rotation.x = 0.42 + Math.sin(localScrollProgress * Math.PI * 2) * 0.06;

        if (i === 2 && device) {
          // Sigue al scroll con suavidad (ver el recorrido en lib/escena.ts).
          if (activePhase === '2') {
            const { separacion, opacidad } = estadoDispositivo(localScrollProgress);
            const ease = 1 - Math.exp(-dt * 9);
            deviceT += (separacion - deviceT) * ease;
            if (Math.abs(separacion - deviceT) < 0.0005) deviceT = separacion;
            deviceFade += (opacidad - deviceFade) * ease;
            if (Math.abs(opacidad - deviceFade) < 0.002) deviceFade = opacidad;
          }
          device.set(deviceT);
          const pos = deviceT * (deviceFits.length - 1);
          const a = deviceFits[Math.floor(pos)], z = deviceFits[Math.ceil(pos)];
          const mix = (p: number, q: number) => p + (q - p) * (pos % 1);
          b.g.position.set(mix(a.x, z.x), mix(a.y, z.y) - (1 - w) * 0.12, (1 - w) * -0.8);
          b.g.scale.setScalar(mix(a.s, z.s));
        }

        if (i === 3 && !reduceMotion) {
          drawGaugeScreen(t);
        }

        // Aplicar opacidad exacta a todos los materiales de la placa
        b.g.traverse(o => {
          if ((o as THREE.Mesh).isMesh) {
            const mesh = o as THREE.Mesh;
            const mat = mesh.material as THREE.Material;
            mat.transparent = true;
            mat.opacity = w * (mat.userData.base ?? 1);
          }
        });
      });

      // Actualizar sombra según la placa activa
      shadow.material.opacity = maxWeight * 0.75;
      shadow.position.x = boards[dominantBoardIdx].g.position.x;
      shadow.scale.setScalar(dominantBoardIdx === 0 ? heroFit.s / DESKTOP_SCALE : (spinFits[dominantBoardIdx]?.s ?? DESKTOP_SCALE) / DESKTOP_SCALE);

      // La Pi y el dispositivo se desvanecen con el scroll. Se aplica al canvas entero
      // para que las piezas no se transparenten unas sobre otras.
      let fade = 1;
      if (boardWeights[0] > 0.001) {
        if (!isMobile && !reduceMotion) fade = 1 - clamp01((window.scrollY - heroExit.from) / (heroExit.to - heroExit.from));
      } else if (boardWeights[2] > 0.001) {
        fade = deviceFade;
      }
      canvas.style.opacity = String(fade);
      if (hudEl && !isMobile && (activePhase === 'hero' || activePhase === '2')) hudEl.style.opacity = String(fade);

      camera.position.x += (mouseX * 0.4 - camera.position.x) * 0.03;
      camera.position.y += (1.4 - mouseY * 0.25 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      updateLabels(boardWeights[2]);
    }
    // Recoge la fase que el scroll ya hubiera enviado antes de cargar la escena.
    setPhase(lastPhase.phase, lastPhase.progress);

    let lastW = window.innerWidth, lastH = window.innerHeight;
    const handleResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      // En móvil, la barra del navegador cambia un poco el alto al desplazarse: no se recalcula.
      if (isMobile && w === lastW && Math.abs(h - lastH) < 150) return;
      lastW = w;
      lastH = h;
      isMobile = w <= 768;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.position.set(0, 1.4, isMobile ? 15 : 12);
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      updateViewSize();
      fitHeroBoard();
      updateHud(activePhase);
      wake();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      sleep();
      visibility.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      window.removeEventListener('3d-phase-update', handlePhaseEvent);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      device?.dispose();
      renderer.dispose();
      boards.forEach(b => {
        b.g.traverse(o => {
          if ((o as THREE.Mesh).isMesh) {
            const mesh = o as THREE.Mesh;
            mesh.geometry.dispose();
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach(m => m.dispose());
            } else {
              mesh.material.dispose();
            }
          }
        });
      });
      shadow.geometry.dispose();
      (shadow.material as THREE.Material).dispose();
      shadowTex.dispose();
      gaugeScreenTex.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} id="hero-canvas" aria-hidden="true" />
      {/* Los lectores de pantalla usan la lista de piezas de la Fase 03. */}
      <div ref={labelsRef} className="device-labels" aria-hidden="true">
        <svg>
          {PIEZAS.map((p) => <path key={p.id} />)}
        </svg>
        {PIEZAS.map((p) => (
          <div key={p.id} className="device-label">
            <strong>{p.nombre}</strong>
            <span>{p.funcion}</span>
          </div>
        ))}
      </div>
    </>
  );
}

