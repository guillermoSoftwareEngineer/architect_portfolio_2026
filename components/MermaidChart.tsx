"use client";

import { useEffect, useState, useCallback, type ReactNode } from "react";
import { createPortal } from "react-dom";

const LENS_SIZE = 220;   // diámetro en px
const LENS_ZOOM = 2.8;   // ampliación mínima de la lupa
const LENS_WIDTH = 1680; // ancho (px) al que la lupa muestra al menos el dibujo: en celular amplía más
const VISOR_GRANDE = 1042; // ancho mínimo del dibujo en pantallas de más de 1024 px
const VISOR_PAD = 16;    // relleno de la caja del visor
const VISOR_TOP = 52;    // franja de los botones
const VISOR_BOTTOM = 76; // franja del pie
const SCROLL_MARGIN = 12; // px junto a la barra de scroll donde la lupa ya se oculta
const TOUCH_OFFSET = 90;  // px que sube la lupa en pantallas táctiles, para que el dedo no la tape

interface MermaidChartProps {
  /** Código Mermaid. No hace falta si se pasa `image`. */
  chart?: string;
  /** Imagen ya hecha: usa la misma ventana y la misma lupa que un diagrama. */
  image?: { src: string; alt: string; width: number; height: number };
  /** Vista previa propia (por ejemplo, la de una tarjeta); recibe la función que abre la ventana. */
  preview?: (abrir: () => void) => ReactNode;
  /** En false la ventana solo muestra la imagen ampliada, sin lupa ni avisos sobre ella. */
  lupa?: boolean;
  caption?: string;
  title?: string;
}

interface LensState {
  viewX: number;    // posición en viewport (para position:fixed)
  viewY: number;    // centro de la lupa; con el dedo queda por encima del punto tocado
  contentX: number; // posición dentro del contenido SVG (para offset interno)
  contentY: number;
  right: number;    // borde visible del contenido, sin contar las barras de scroll
  bottom: number;
}

export default function MermaidChart({ chart, image, preview, lupa = true, caption, title = "Arquitectura ESP32-RFID v1.0" }: MermaidChartProps) {
  const [svgContent, setSvgContent] = useState<string>("");
  const [error, setError]           = useState<string>("");
  const [loading, setLoading]       = useState(true);
  const [isOpen, setIsOpen]         = useState(false);
  const [hovered, setHovered]       = useState(false);
  const [showLens, setShowLens]     = useState(false);
  const [ancho, setAncho] = useState(0); // ancho del dibujo en el visor, para que quepa completo
  const [lens, setLens] = useState<LensState>({ viewX: 0, viewY: 0, contentX: 0, contentY: 0, right: 0, bottom: 0 });
  const [lupaActiva, setLupaActiva] = useState(lupa);  // solo se puede apagar en las imágenes
  const [tactil, setTactil]         = useState(false); // se usa con el dedo, no con cursor
  const [enScroll, setEnScroll]     = useState(false); // el cursor está sobre una barra de scroll

  // Lo que se muestra en la vista previa, en la ventana y dentro de la lupa.
  const listo = Boolean(image || svgContent);
  const contenido = image
    ? { children: <img src={image.src} alt={image.alt} style={{ display: "block", width: "100%", height: "auto" }} /> }
    : { dangerouslySetInnerHTML: { __html: svgContent } };

  const [, , vbW, vbH] = svgContent.match(/viewBox="([^"]+)"/)?.[1].split(/\s+/).map(Number) ?? [0, 0, 1, 1];
  const proporcion = image ? image.width / image.height : vbW / vbH;
  const zoom = Math.max(LENS_ZOOM, Math.round((LENS_WIDTH / (ancho || LENS_WIDTH)) * 10) / 10);

  /* ── Render Mermaid ── */
  useEffect(() => {
    if (!chart) return;
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "loose",
          fontFamily: "var(--font-mono, monospace)",
          themeVariables: {
            darkMode: true,
            background: "#0F172A",
            primaryColor: "#1E40AF",
            primaryTextColor: "#F8FAFC",
            primaryBorderColor: "#60A5FA",
            lineColor: "#64748B",
            secondaryColor: "#0B1B3A",
            tertiaryColor: "#0A1020",
            clusterBkg: "#0A1020",
            clusterBorder: "#1E3A8A",
            titleColor: "#CBD5E1",
            edgeLabelBackground: "#0A1020",
          },
        });
        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(id, chart);
        if (!cancelled) setSvgContent(svg);
      } catch (err) {
        console.error("Mermaid error:", err);
        if (!cancelled) setError("No se pudo renderizar el diagrama.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, [chart]);

  /* ── Ajustar el dibujo al espacio disponible ──
     Hasta 1024 px de ancho se ve completo. En pantallas más anchas manda el tamaño:
     si son bajas, se recorre hacia abajo con el scroll en vez de encogerse. */
  const ajustar = useCallback(() => {
    const borde = 2 * VISOR_PAD + 2;
    const maxW = document.documentElement.clientWidth - 32 - borde;
    const maxH = window.innerHeight - VISOR_TOP - VISOR_BOTTOM - borde;
    const minimo = window.innerWidth > 1024 ? VISOR_GRANDE : 0;
    setAncho(Math.floor(Math.min(maxW, Math.max(maxH * proporcion, minimo))));
    setShowLens(false);
  }, [proporcion]);

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, [isOpen, ajustar]);

  /* ── ESC cierra ── */
  const closeModal = useCallback(() => {
    setIsOpen(false);
    setShowLens(false);
    setEnScroll(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeModal]);

  /* ── Tracking del mouse o del dedo ── */
  const moverLupa = (caja: HTMLDivElement, x: number, y: number, conDedo = false) => {
    if (!lupaActiva) return;
    const rect = caja.getBoundingClientRect();
    const right  = rect.left + caja.clientLeft + caja.clientWidth;
    const bottom = rect.top + caja.clientTop + caja.clientHeight;

    // Al arrastrar, el dedo puede salirse de la imagen: la lupa espera en el último punto.
    if (conDedo && (x < rect.left || x > right || y < rect.top || y > bottom)) return;

    // Sobre la barra de scroll la lupa se oculta, para que se vea qué se está arrastrando.
    const hayBarraY = caja.scrollHeight > caja.clientHeight;
    const hayBarraX = caja.scrollWidth > caja.clientWidth;
    const sobreBarra = !conDedo && ((hayBarraY && x > right - SCROLL_MARGIN) || (hayBarraX && y > bottom - SCROLL_MARGIN));
    setEnScroll(sobreBarra);
    setShowLens(!sobreBarra);
    if (sobreBarra) return;

    // Coordenada dentro del contenido SVG (independiente del scroll)
    const contentX = (x - rect.left) - caja.clientLeft + caja.scrollLeft - VISOR_PAD;
    const contentY = (y - rect.top)  - caja.clientTop  + caja.scrollTop  - VISOR_PAD;

    setLens({ viewX: x, viewY: conDedo ? y - TOUCH_OFFSET : y, contentX, contentY, right, bottom });
  };

  const alternarLupa = () => {
    setLupaActiva(!lupaActiva);
    setShowLens(false);
  };

  const abrir = () => {
    setTactil(window.matchMedia("(pointer: coarse)").matches);
    ajustar();
    setIsOpen(true);
  };

  const ventana = (
    <>
      {/* ── LIGHTBOX MODAL ── */}
      {isOpen && (
        <div
          onClick={closeModal}
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "rgba(2,6,23,0.93)",
            backdropFilter: "blur(10px)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            padding: `${VISOR_TOP}px 0 ${VISOR_BOTTOM}px`,
            animation: "mfade 0.18s ease",
          }}
        >
          {/* Top bar — solo botón cerrar, sin texto que solape el Navbar */}
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: "absolute", top: 0, right: 0,
              padding: "0.5rem 1rem",
              display: "flex", gap: "0.5rem",
            }}
          >
            {/* Con el dedo, la lupa se queda al soltarla: hay que poder quitarla para ver el dibujo completo. */}
            {lupa && (image || tactil) && (
              <button onClick={alternarLupa} style={lupaBtnStyle}>
                <LupaIcon size={13} />
                {lupaActiva ? "Quitar lupa" : "Usar lupa"}
              </button>
            )}
            <button onClick={closeModal} style={closeBtnStyle}>✕</button>
          </div>

          {/* Dibujo centrado */}
          <div
            className="visor-caja"
            onClick={e => e.stopPropagation()}
            onPointerDown={e => e.pointerType !== "mouse" && moverLupa(e.currentTarget, e.clientX, e.clientY, true)}
            onPointerMove={e => moverLupa(e.currentTarget, e.clientX, e.clientY, e.pointerType !== "mouse")}
            onPointerLeave={e => {
              // Al levantar el dedo la lupa se queda, para poder leerla.
              if (e.pointerType !== "mouse") return;
              setShowLens(false);
              setEnScroll(false);
            }}
            // Mantener el dedo sobre la imagen no debe abrir el menú de guardar.
            onContextMenu={e => tactil && e.preventDefault()}
            // Al usar la rueda el cursor no se mueve, pero el contenido sí: la lupa se actualiza.
            onScroll={e => showLens && !tactil && moverLupa(e.currentTarget, lens.viewX, lens.viewY)}
            style={{
              position: "relative",
              maxWidth: "100%",
              maxHeight: "100%",
              overflowX: "hidden",
              overflowY: "auto",
              // Barra de scroll con los colores del sitio.
              scrollbarColor: "#334155 #0a1120",
              // Con la lupa activa, el dedo la mueve en vez de desplazar la imagen.
              ...(tactil && { touchAction: lupaActiva ? "none" : "auto", userSelect: "none", WebkitTouchCallout: "none" }),
              background: "#0a1120",
              borderRadius: "14px",
              padding: VISOR_PAD,
              border: "1px solid #1E293B",
            }}
          >
            <div className="visor-dibujo" style={{ width: ancho }} {...contenido} />
          </div>

          {/* Hint overlay — desaparece cuando el usuario mueve el mouse */}
          {lupaActiva && !showLens && !enScroll && (
            <div
              style={{
                position: "absolute",
                // Fuera de la caja: en celular el aviso puede ser más alto que el diagrama.
                inset: `${VISOR_TOP}px 0 ${VISOR_BOTTOM}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                animation: "mfade 0.3s ease",
              }}
            >
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.6rem",
                background: "rgba(10,17,32,0.78)",
                border: "1px solid rgba(59,130,246,0.35)",
                borderRadius: "16px",
                padding: "1.1rem 1.6rem",
                backdropFilter: "blur(6px)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
              }}>
                {/* Ícono animado */}
                <div style={{ position: "relative", width: 40, height: 40 }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
                    stroke="#3B82F6" strokeWidth="1.8"
                    style={{ animation: "lupa-pulse 1.8s ease-in-out infinite" }}>
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    <line x1="11" y1="8"  x2="11"    y2="14" />
                    <line x1="8"  y1="11" x2="14"    y2="11" />
                  </svg>
                </div>
                <p style={{
                  margin: 0,
                  color: "#c7d2fe",
                  fontFamily: "monospace",
                  fontSize: "0.82rem",
                  letterSpacing: "0.04em",
                  textAlign: "center",
                  lineHeight: 1.5,
                }}>
                  {tactil ? "Toca y arrastra" : "Mueve el cursor sobre el diagrama"}
                  <br />
                  <span style={{ color: "#3B82F6", fontWeight: 600 }}>{tactil ? "para usar" : "para activar"} la lupa ×{zoom}</span>
                </p>
              </div>
            </div>
          )}

          {/* Pie — hint ESC + metadata */}
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: "absolute", bottom: 0, left: 0, right: 0,
              display: "flex", flexDirection: "column", alignItems: "center", gap: "2px",
              padding: "0.5rem 1rem",
              borderTop: "1px solid rgba(59,130,246,0.15)",
              background: "rgba(15,23,42,0.9)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8", fontFamily: "monospace", fontSize: "0.75rem" }}>
              {lupa && (
                <>
                  <LupaIcon size={12} />
                  {!lupaActiva ? "Lupa desactivada" : tactil ? "Toca y arrastra para usar la lupa" : "Mueve el cursor sobre el diagrama para usar la lupa"}
                  <span style={{ color: "#475569", margin: "0 4px" }}>·</span>
                </>
              )}
              <kbd style={kbdStyle}>ESC</kbd>
              <span style={{ color: "#475569" }}>cierra</span>
            </div>
            <span style={{ color: "#334155", fontFamily: "monospace", fontSize: "0.68rem" }}>
              {title}{lupa && ` | Lupa ×${zoom}`}
            </span>
          </div>
        </div>
      )}

      {/* ── LUPA — position:fixed, fuera del overflow:hidden del modal ── */}
      {isOpen && showLens && (
        <div
          style={{
            position: "fixed",
            // Centro la lupa en el cursor real del viewport
            left: lens.viewX - LENS_SIZE / 2,
            top:  lens.viewY - LENS_SIZE / 2,
            width:  LENS_SIZE,
            height: LENS_SIZE,
            borderRadius: "50%",
            overflow: "hidden",
            // Recorta la lupa donde empieza la barra de scroll, para no taparla.
            clipPath: `inset(-60px ${Math.max(lens.viewX + LENS_SIZE / 2 - lens.right, -60)}px ${Math.max(lens.viewY + LENS_SIZE / 2 - lens.bottom, -60)}px -60px)`,
            border: "2px solid rgba(59,130,246,0.9)",
            boxShadow: [
              "0 0 0 1px rgba(59,130,246,0.3)",
              "0 12px 40px rgba(0,0,0,0.75)",
              "inset 0 2px 8px rgba(0,0,0,0.5)",
            ].join(", "),
            pointerEvents: "none",
            zIndex: 10002,   // por encima del modal (9999)
            background: "#0a1120",
          }}
        >
          {/*
            El cursor está en contentX, contentY dentro del dibujo. Para que ese punto
            quede en el centro de la lupa: izquierda = LENS_SIZE/2 - contentX * zoom.
            El dibujo de la lupa mide lo mismo que el visible (ancho) y scale lo amplía.
          */}
          <div
            className="visor-dibujo"
            style={{
              position: "absolute",
              left: LENS_SIZE / 2 - lens.contentX * zoom,
              top:  LENS_SIZE / 2 - lens.contentY * zoom,
              width: ancho,
              transformOrigin: "0 0",
              transform: `scale(${zoom})`,
            }}
            {...contenido}
          />

          {/* Mira de referencia — solo líneas finas, sin punto sólido */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {/* línea vertical */}
            <div style={{
              position: "absolute",
              left: "50%", top: "calc(50% - 7px)",
              width: 1, height: 14,
              background: "rgba(59,130,246,0.65)",
              transform: "translateX(-50%)",
            }} />
            {/* línea horizontal */}
            <div style={{
              position: "absolute",
              top: "50%", left: "calc(50% - 7px)",
              height: 1, width: 14,
              background: "rgba(59,130,246,0.65)",
              transform: "translateY(-50%)",
            }} />
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* ── PREVIEW CARD ── */}
      {preview ? preview(abrir) : <div style={{ margin: "24px 0" }}>
        <div
          {...(image && {
            role: "button",
            tabIndex: 0,
            "aria-label": `Ampliar: ${image.alt}`,
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              abrir();
            },
          })}
          onClick={() => listo && abrir()}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            background: "#0F172A",
            // El aviso ocupa la franja superior: así no tapa el diagrama.
            padding: listo ? "48px 20px 24px" : "24px 20px",
            borderRadius: "12px",
            border: `1px solid ${hovered && listo ? "#3B82F6" : "#1E293B"}`,
            overflowX: "auto",
            display: "flex",
            justifyContent: "center",
            minHeight: "120px",
            alignItems: "center",
            cursor: listo ? "zoom-in" : "default",
            position: "relative",
            transition: "border-color 0.2s ease",
          }}
        >
          {listo && (
            <div style={{
              position: "absolute", top: 10, right: 12,
              display: "flex", alignItems: "center", gap: 5,
              background: "rgba(59,130,246,0.15)",
              border: "1px solid rgba(59,130,246,0.4)",
              borderRadius: 100,
              padding: "3px 10px 3px 7px",
              fontSize: "0.7rem", color: "#93C5FD",
              fontFamily: "monospace", letterSpacing: "0.05em",
              pointerEvents: "none",
              opacity: hovered ? 1 : 0.5,
              transition: "opacity 0.2s",
            }}>
              <LupaIcon size={12} />
              Clic para ampliar con lupa
            </div>
          )}
          {!image && loading && <span style={{ color: "#64748B", fontFamily: "monospace", fontSize: "0.85rem" }}>Renderizando…</span>}
          {!image && !loading && error && <span style={{ color: "#ef4444", fontFamily: "monospace", fontSize: "0.85rem" }}>{error}</span>}
          {(image || (!loading && !error)) && (
            <div style={{ width: "100%", pointerEvents: "none" }} {...contenido} />
          )}
        </div>
        {caption && (
          <p style={{ fontSize: "0.82rem", color: "var(--dim)", textAlign: "center", fontStyle: "italic", margin: "8px 0 0" }}>
            {caption}
          </p>
        )}
      </div>}

      {/* Va en el body para quedar sobre el menú y no heredar la animación de las tarjetas. */}
      {isOpen && createPortal(ventana, document.body)}

      <style>{`
        /* Mermaid limita el ancho de su SVG; en el visor debe llenar el espacio. */
        .visor-dibujo > svg { display: block; width: 100% !important; max-width: none !important; height: auto !important; }
        @keyframes mfade { from { opacity:0 } to { opacity:1 } }
        @keyframes lupa-pulse {
          0%, 100% { transform: scale(1);   opacity: 0.85; }
          50%       { transform: scale(1.18); opacity: 1;    }
        }
      `}</style>
    </>
  );
}

function LupaIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0 }}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="11" y1="8"  x2="11"    y2="14" />
      <line x1="8"  y1="11" x2="14"    y2="11" />
    </svg>
  );
}

const kbdStyle: React.CSSProperties = {
  background: "rgba(59,130,246,0.15)",
  border: "1px solid rgba(59,130,246,0.3)",
  borderRadius: 4, padding: "0 5px",
  fontFamily: "monospace", fontSize: "0.72rem",
};

const lupaBtnStyle: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 6,
  background: "rgba(59,130,246,0.15)",
  border: "1px solid rgba(59,130,246,0.4)",
  borderRadius: 6, color: "#93C5FD",
  cursor: "pointer", fontFamily: "monospace", fontSize: "0.8rem",
  padding: "3px 10px", lineHeight: 1.5,
};

const closeBtnStyle: React.CSSProperties = {
  background: "rgba(248,113,113,0.1)",
  border: "1px solid rgba(248,113,113,0.3)",
  borderRadius: 6, color: "#f87171",
  cursor: "pointer", fontSize: "0.88rem",
  padding: "3px 10px", lineHeight: 1.5, flexShrink: 0,
};
