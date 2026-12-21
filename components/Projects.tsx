"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import CalculadoraCard from "./CalculadoraCard";

export default function Projects() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [boostActive, setBoostActive] = useState(false);
  const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";

  // Cadena de procesamiento de audio (Web Audio API):
  // El video original promedia -41.4 dB; filtramos graves, pre-amplificamos y limitamos picos
  // para llevar la voz a un nivel claro (~ -14 dB) sin distorsión ni clipping.
  const ensureAudioBoost = () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (!audioCtxRef.current) {
        const ACtx = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
        if (!ACtx) return;
        const ctx = new ACtx();
        const src = ctx.createMediaElementSource(video);

        // 1. Filtro paso alto para eliminar ruido grave que consume rango dinámico
        const highpass = ctx.createBiquadFilter();
        highpass.type = "highpass";
        highpass.frequency.value = 85;

        // 2. Pre-ganancia fuerte (+21.6 dB) para levantar la voz baja
        const preGain = ctx.createGain();
        preGain.gain.value = 12.0;

        // 3. Compresor / limitador para controlar picos sin distorsión
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -22;
        compressor.knee.value = 12;
        compressor.ratio.value = 10;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.22;

        // 4. Ganancia final de salida (+6 dB)
        const makeupGain = ctx.createGain();
        makeupGain.gain.value = 2.0;

        src.connect(highpass);
        highpass.connect(preGain);
        preGain.connect(compressor);
        compressor.connect(makeupGain);
        makeupGain.connect(ctx.destination);

        audioCtxRef.current = ctx;
        setBoostActive(true);
      }
      if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
      }
    } catch {
      if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
      }
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleBoost = () => ensureAudioBoost();
    video.addEventListener("play", handleBoost);
    video.addEventListener("playing", handleBoost);
    video.addEventListener("volumechange", handleBoost);

    return () => {
      video.removeEventListener("play", handleBoost);
      video.removeEventListener("playing", handleBoost);
      video.removeEventListener("volumechange", handleBoost);
    };
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen]);

  return (
    <section className="solid" id="projects">
      <div className="wrap">
        <span className="sec-tag">
          <b>{"//"}</b> Proyectos
        </span>
        <h2 className="sec-title">
          <span className="tt-w">Evidencia de</span> <span className="tt-b">Capacidad</span>
        </h2>
        <p className="sec-lead">Proyectos que puedes probar y revisar.</p>
        
        <div className="proj-grid">
          <article className="p-card">
            <div className="p-head">
              <div>
                <span className="p-ver">v1 · v2 · Simulado en Wokwi</span>
                <h3>Control de acceso RFID con ESP32</h3>
              </div>
              <div className="tags">
                <span>ESP32 (C++)</span>
                <span>Google Apps Script</span>
                <span>Google Sheets</span>
                <span>Python (ReportLab)</span>
                <span>Wokwi</span>
              </div>
            </div>
            
            <div className="p-body">
              <div className="p-media">
                <div className="media-box">
                  <div className="media-label">
                    <span className="media-dot" />
                    <i className="fas fa-play" style={{ fontSize: "0.55rem", color: "inherit" }} />
                    <span>VIDEO DEMO</span>
                    {boostActive && (
                      <span style={{ marginLeft: "auto", fontSize: "0.6rem", color: "var(--accent-soft)", display: "inline-flex", alignItems: "center", gap: "3px" }}>
                        <i className="fas fa-volume-high" /> +27 dB
                      </span>
                    )}
                  </div>
                  <video
                    ref={videoRef}
                    onPlay={ensureAudioBoost}
                    onClick={ensureAudioBoost}
                    crossOrigin="anonymous"
                    controls
                    preload="metadata"
                    poster={`${basePath}/images/system-architecture-es.png`}
                  >
                    <source
                      src={`${basePath}/videos/esp32-rfid-iot-telemetry-demo.mp4`}
                      type="video/mp4"
                    />
                    Tu navegador no soporta video HTML5.
                  </video>
                </div>
                
                <div className="media-box">
                  <div className="media-label">
                    <span className="media-dot blue" />
                    <i className="fas fa-table-cells-large" style={{ fontSize: "0.65rem", color: "inherit" }} />
                    <span>ARQUITECTURA DEL SISTEMA</span>
                    <span className="zoom-hint">— clic para ampliar</span>
                  </div>
                  <img
                    id="archDiagramImg"
                    src={`${basePath}/images/system-architecture-es.png`}
                    alt="Diagrama de arquitectura del sistema ESP32-RFID"
                    loading="lazy"
                    className="zoomable-img"
                    onClick={() => setLightboxOpen(true)}
                  />
                </div>
              </div>
              
              <h4>01 El Desafío</h4>
              <p>
                Un control de acceso que se desconecta sin avisar deja de registrar, y nadie lo nota. Quería registrar cada acceso y saber cuándo el dispositivo deja de responder, sin pagar servidores.
              </p>
              
              <h4>02 El Enfoque</h4>
              <p>
                El ESP32 valida la tarjeta contra una lista local, sin consultar la nube, y envía cada evento con un POST por HTTPS. Google Apps Script verifica un token antes de escribir en Google Sheets.
              </p>
              
              <h4>03 El Resultado Real</h4>
              <p>
                En simulación, el sistema lee la tarjeta, decide el acceso, registra el evento y envía una señal de vida cada 30 segundos. La bitácora cuenta qué se rompió en el camino y cómo lo resolví.
              </p>

              <h4>04 Versión 2</h4>
              <p>
                <a href="https://github.com/guillermoSoftwareEngineer/gtech-device-v2" target="_blank" rel="noopener noreferrer">Corrige lo que la v1 dejaba expuesto.</a> Agrega una cola de eventos en memoria para conservar lecturas durante caídas breves de WiFi, tarjetas guardadas en la flash del ESP32 para que sobrevivan a un reinicio, reconexión con espera exponencial y máquina de estados.
              </p>
              
              <div className="p-links">
                <a
                  className="p-btn demo"
                  href="https://guillermosoftwareengineer.github.io/esp32-rfid-iot-telemetry/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fas fa-play" />
                  Ver panel
                </a>
                <a
                  className="p-btn repo"
                  href="https://github.com/guillermoSoftwareEngineer/esp32-rfid-iot-telemetry"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-github" />
                  GitHub
                </a>
                <a
                  className="p-btn sheets"
                  href="https://docs.google.com/spreadsheets/d/190eHDp5CDBticzez-2B9_Y_5XoW9VuMMkePLNthKp9c/edit?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fas fa-table" />
                  Registros
                </a>
                <a
                  className="p-btn wokwi"
                  href="https://wokwi.com/projects/457408812820048897"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fas fa-microchip" />
                  Wokwi
                </a>
                <a
                  className="p-btn logs"
                  href={`${basePath}/build-logs/esp32-rfid`}
                >
                  <i className="fas fa-sitemap" />
                  Bitácora
                </a>
              </div>
            </div>
          </article>

          <CalculadoraCard />

          {/* Proyectos futuros ocultos temporalmente hasta contar con evidencia visible
          <article className="p-card">
            <div className="p-head">
              <div>
                <span className="p-ver pending">PRÓXIMAMENTE</span>
                <h3>Prácticas de Optimización Serverless Backend</h3>
              </div>
              <div className="tags">
                <span>AWS / GCP</span>
              </div>
            </div>
          </article>

          <article className="p-card">
            <div className="p-head">
              <div>
                <span className="p-ver pending">EN DESARROLLO</span>
                <h3>Automatización de Flujos DevOps / CI-CD</h3>
              </div>
              <div className="tags">
                <span>GitHub Actions</span>
                <span>Docker</span>
              </div>
            </div>
          </article>
          */}
        </div>
      </div>

      {/* Lightbox renderizado fuera de .solid para quedar sobre el navbar */}
      {lightboxOpen && typeof document !== "undefined" && createPortal(
        <div
          className="lightbox open"
          id="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Diagrama de arquitectura ampliado"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="lightbox-close"
            id="lightboxClose"
            aria-label="Cerrar"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
          >
            <i className="fas fa-xmark" />
          </button>
          <img
            id="lightboxImg"
            src={`${basePath}/images/system-architecture-es.png`}
            alt="Diagrama de arquitectura ampliado"
            onClick={(e) => e.stopPropagation()}
          />
        </div>,
        document.body
      )}
    </section>
  );
}
