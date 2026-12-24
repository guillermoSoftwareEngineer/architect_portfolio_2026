"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const BARRA = 60;      // alto (px) de la barra de botones; coincide con .visor-barra
const MARGEN = 12;     // aire alrededor de la imagen ampliada
const PASO = 1.5;      // cuánto acerca o aleja cada pulsación
const DESPLAZAR = 80;  // px que avanza cada flecha del teclado
const ARRASTRE = 4;    // px que debe moverse el cursor para contar como arrastre y no como clic

interface ImageLightboxProps {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Ancho al que la imagen cabe completa en la ventana, sin pasar de su tamaño real. */
function anchoInicial(width: number, height: number) {
  const maxW = document.documentElement.clientWidth - 2 * MARGEN;
  const maxH = window.innerHeight - BARRA - 2 * MARGEN;
  return Math.max(1, Math.min(width, maxW, maxH * (width / height)));
}

/** Imagen que se amplía en una ventana: permite acercar, desplazarse y usarla con teclado. */
export default function ImageLightbox({ src, alt, width, height }: ImageLightboxProps) {
  const [abierta, setAbierta] = useState(false);
  const [base, setBase] = useState(width); // ancho con zoom 1
  const [zoom, setZoom] = useState(1);

  const dialogo = useRef<HTMLDialogElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const imagen = useRef<HTMLImageElement>(null);
  const cerrarBtn = useRef<HTMLButtonElement>(null);
  // Punto que debe quedarse quieto al cambiar el zoom: posición en pantalla y fracción de la imagen.
  const ancla = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null);
  // Distancia entre los dedos y zoom al empezar el pellizco; en un ref, porque debe sobrevivir a cada render.
  const pellizco = useRef<{ distancia: number; zoom: number } | null>(null);
  const arrastre = useRef({ activo: false, movido: false, x: 0, y: 0, left: 0, top: 0 });

  // Siempre se puede llegar, como mínimo, al doble del tamaño real.
  const zoomMax = Math.max(3, (2 * width) / base);

  const cambiarZoom = (nuevo: number, x?: number, y?: number) => {
    const c = caja.current?.getBoundingClientRect();
    const i = imagen.current?.getBoundingClientRect();
    if (!c || !i) return;
    const px = x ?? c.left + c.width / 2;
    const py = y ?? c.top + c.height / 2;
    ancla.current = { x: px, y: py, fx: (px - i.left) / i.width, fy: (py - i.top) / i.height };
    setZoom(Math.min(zoomMax, Math.max(1, nuevo)));
  };

  const abrir = () => {
    setBase(anchoInicial(width, height));
    setZoom(1);
    setAbierta(true);
  };

  // close() y no solo setAbierta(false): así el navegador devuelve el foco a la miniatura.
  const cerrar = () => dialogo.current?.close();

  useEffect(() => {
    if (!abierta) return;
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
    cerrarBtn.current?.focus();
    const alRedimensionar = () => {
      setBase(anchoInicial(width, height));
      setZoom(1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("resize", alRedimensionar);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("resize", alRedimensionar);
    };
  }, [abierta, width, height]);

  // Tras cambiar el tamaño, se corrige el scroll para mantener el punto de interés en su sitio.
  useLayoutEffect(() => {
    const a = ancla.current;
    const c = caja.current;
    const i = imagen.current?.getBoundingClientRect();
    ancla.current = null;
    if (!a || !c || !i) return;
    c.scrollLeft += i.left + a.fx * i.width - a.x;
    c.scrollTop += i.top + a.fy * i.height - a.y;
  }, [zoom]);

  // Pellizco y Ctrl + rueda: React registra estos eventos como pasivos y no dejaría cancelarlos.
  useEffect(() => {
    const c = caja.current;
    if (!abierta || !c) return;
    const medir = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

    const alTocar = (e: TouchEvent) => {
      pellizco.current = e.touches.length === 2 ? { distancia: medir(e.touches), zoom } : null;
    };
    const alMover = (e: TouchEvent) => {
      const inicio = pellizco.current;
      if (e.touches.length !== 2 || !inicio) return;
      e.preventDefault();
      cambiarZoom(
        (inicio.zoom * medir(e.touches)) / inicio.distancia,
        (e.touches[0].clientX + e.touches[1].clientX) / 2,
        (e.touches[0].clientY + e.touches[1].clientY) / 2,
      );
    };
    const alRodar = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      cambiarZoom(zoom * Math.exp(-e.deltaY / 200), e.clientX, e.clientY);
    };

    c.addEventListener("touchstart", alTocar, { passive: true });
    c.addEventListener("touchmove", alMover, { passive: false });
    c.addEventListener("wheel", alRodar, { passive: false });
    return () => {
      c.removeEventListener("touchstart", alTocar);
      c.removeEventListener("touchmove", alMover);
      c.removeEventListener("wheel", alRodar);
    };
  });

  const alPulsarTecla = (e: React.KeyboardEvent) => {
    const flechas: Record<string, [number, number]> = {
      ArrowLeft: [-DESPLAZAR, 0],
      ArrowRight: [DESPLAZAR, 0],
      ArrowUp: [0, -DESPLAZAR],
      ArrowDown: [0, DESPLAZAR],
    };
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "+" || e.key === "=") cambiarZoom(zoom * PASO);
    else if (e.key === "-") cambiarZoom(zoom / PASO);
    else if (e.key === "0") cambiarZoom(1);
    else if (flechas[e.key]) caja.current?.scrollBy(...flechas[e.key]);
    else return;
    e.preventDefault();
  };

  // Cierra al pulsar fuera de la imagen, salvo en un botón o al terminar de arrastrar.
  const alPulsar = (e: React.MouseEvent) => {
    const movido = arrastre.current.movido;
    arrastre.current.movido = false;
    if (movido || (e.target as HTMLElement).closest("button")) return;
    const i = imagen.current?.getBoundingClientRect();
    const c = caja.current?.getBoundingClientRect();
    if (!i || !c) return;
    const dentro =
      e.clientX >= i.left && e.clientX <= i.right &&
      e.clientY >= Math.max(i.top, c.top) && e.clientY <= i.bottom;
    if (!dentro) cerrar();
  };

  return (
    <>
      <button type="button" className="captura-btn" onClick={abrir} aria-label={`Ampliar imagen: ${alt}`}>
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
        <span className="captura-lupa" aria-hidden="true">
          <i className="fas fa-magnifying-glass-plus" /> Ampliar
        </span>
      </button>

      {abierta && (
        <dialog
          ref={dialogo}
          className="visor"
          aria-label={`Imagen ampliada: ${alt}`}
          onClose={() => setAbierta(false)}
          onKeyDown={alPulsarTecla}
          onClick={alPulsar}
        >
          <div className="visor-barra">
            <span className="visor-ayuda visor-ayuda-cursor">Teclas + y - para el zoom, flechas o arrastre para moverse, Esc para cerrar</span>
            <span className="visor-ayuda visor-ayuda-tactil">Pellizca para acercar</span>
            <span className="visor-nivel" aria-live="polite">{Math.round((base * zoom * 100) / width)} %</span>
            <button type="button" onClick={() => cambiarZoom(zoom / PASO)} aria-label="Alejar">
              <i className="fas fa-minus" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => cambiarZoom(zoom * PASO)} aria-label="Acercar">
              <i className="fas fa-plus" aria-hidden="true" />
            </button>
            <button type="button" ref={cerrarBtn} onClick={cerrar} aria-label="Cerrar imagen">
              <i className="fas fa-xmark" aria-hidden="true" />
            </button>
          </div>
          <div
            ref={caja}
            className="visor-lienzo"
            onDoubleClick={(e) => cambiarZoom(zoom > 1 ? 1 : Math.max(2, width / base), e.clientX, e.clientY)}
            onPointerDown={(e) => {
              if (e.pointerType !== "mouse" || e.button !== 0) return;
              const c = e.currentTarget;
              arrastre.current = { activo: true, movido: false, x: e.clientX, y: e.clientY, left: c.scrollLeft, top: c.scrollTop };
            }}
            onPointerMove={(e) => {
              const a = arrastre.current;
              if (!a.activo) return;
              const dx = e.clientX - a.x;
              const dy = e.clientY - a.y;
              if (Math.hypot(dx, dy) > ARRASTRE) a.movido = true;
              e.currentTarget.scrollLeft = a.left - dx;
              e.currentTarget.scrollTop = a.top - dy;
            }}
            onPointerUp={() => { arrastre.current.activo = false; }}
            onPointerLeave={() => { arrastre.current.activo = false; }}
          >
            <img ref={imagen} src={src} alt={alt} width={width} height={height} draggable={false} style={{ width: base * zoom }} />
          </div>
        </dialog>
      )}
    </>
  );
}
