"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";
// next.config.ts lo pone en "true" cuando existe public/videos/calculadora-demo.mp4.
const hasVideo = process.env.CALCULADORA_VIDEO === "true";

const CAPTURA = {
  src: `${basePath}/images/calculadora-resultado.png`,
  alt: "Resultado de la calculadora: 220 V y 10 A en trifásico dan 3.810,51 W, con la fórmula aplicada",
};

export default function CalculadoraCard() {
  const [ampliada, setAmpliada] = useState(false);

  useEffect(() => {
    if (!ampliada) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAmpliada(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [ampliada]);

  return (
    <article className="p-card">
      <div className="p-head">
        <div>
          <span className="p-ver">v1.0 FUNCIONAL</span>
          <h3>Calculadora de sistemas eléctricos</h3>
        </div>
        <div className="tags">
          <span>Angular</span>
          <span>TypeScript</span>
          <span>HTML</span>
          <span>CSS</span>
          <span>GitHub Pages</span>
        </div>
      </div>

      <div className="p-body">
        <div className="p-media">
          <div className="media-box">
            <div className="media-label">
              <span className="media-dot" />
              <i className={hasVideo ? "fas fa-play" : "fas fa-video"} style={{ fontSize: "0.55rem", color: "inherit" }} />
              <span>VIDEO DEMO</span>
            </div>
            {hasVideo ? (
              <video controls preload="metadata">
                <source src={`${basePath}/videos/calculadora-demo.mp4`} type="video/mp4" />
                Tu navegador no soporta video HTML5.
              </video>
            ) : (
              <div className="media-empty">
                <i className="fas fa-video" aria-hidden="true" />
                <span>Video en preparación</span>
              </div>
            )}
          </div>

          <div className="media-box">
            <div className="media-label">
              <span className="media-dot blue" />
              <i className="fas fa-image" style={{ fontSize: "0.65rem", color: "inherit" }} />
              <span>RESULTADO DE UN CÁLCULO</span>
              <span className="zoom-hint">— clic para ampliar</span>
            </div>
            <img
              src={CAPTURA.src}
              alt={CAPTURA.alt}
              loading="lazy"
              className="zoomable-img"
              style={{ objectPosition: "center 88%" }}
              onClick={() => setAmpliada(true)}
            />
          </div>
        </div>

        <h4>01 El Desafío</h4>
        <p>
          Reunir en una sola herramienta las ecuaciones eléctricas que usaba en mi trabajo, como la potencia aparente y la corriente de UPS trifásicas, y calcularlas sin hacerlo a mano.
        </p>

        <h4>02 El Enfoque</h4>
        <p>
          Separé las fórmulas, escritas en TypeScript, de la interfaz en Angular. La persona elige el sistema, la variable y la ecuación, escribe los datos y ve la fórmula aplicada junto al resultado.
        </p>

        <h4>03 El Resultado Real</h4>
        <p>
          Cinco módulos (monofásico, trifásico y tres de análisis AC) con 87 fórmulas. Muestra la fórmula aplicada, convierte unidades y permite copiar el resultado o compartir el cálculo con un enlace.
        </p>

        <h4>04 Versión 2</h4>
        <p>
          En planes: recuperar más ecuaciones de análisis AC, sugerir el calibre del conductor según las tablas del RETIE y agregar conexión delta y cargas desequilibradas.
        </p>

        <div className="p-links">
          <a
            className="p-btn demo"
            href="https://guillermosoftwareengineer.github.io/calculadora2025/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fas fa-play" />
            Ver Live Demo
          </a>
          <a
            className="p-btn repo"
            href="https://github.com/guillermoSoftwareEngineer/calculadora2025"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-github" />
            Repositorio GitHub
          </a>
          <a className="p-btn logs" href={`${basePath}/build-logs/calculadora`}>
            <i className="fas fa-sitemap" />
            Build Logs &amp; Arquitectura
          </a>
        </div>
      </div>

      {ampliada && createPortal(
        <div
          className="lightbox open"
          role="dialog"
          aria-modal="true"
          aria-label="Captura de la calculadora ampliada"
          onClick={() => setAmpliada(false)}
        >
          <button className="lightbox-close" aria-label="Cerrar" onClick={() => setAmpliada(false)}>
            <i className="fas fa-xmark" />
          </button>
          <img
            src={CAPTURA.src}
            alt={CAPTURA.alt}
            onClick={(e) => e.stopPropagation()}
          />
        </div>,
        document.body
      )}
    </article>
  );
}
