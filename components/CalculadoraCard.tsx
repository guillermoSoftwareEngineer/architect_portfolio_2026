"use client";

import MermaidChart from "./MermaidChart";

const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";
// next.config.ts lo pone en "true" cuando existe public/videos/calculadora-demo.mp4.
const hasVideo = process.env.CALCULADORA_VIDEO === "true";

// Portada del espacio del video.
const CAPTURA = `${basePath}/images/calculadora-resultado.png`;

const FORMULAS = {
  src: `${basePath}/images/formulas-electricas-1.svg`,
  alt: "Lámina de fórmulas eléctricas: corriente continua, alterna monofásica y trifásica, triángulo de potencias y reactancias",
  width: 2800,
  height: 1900,
};

export default function CalculadoraCard() {
  return (
    <article className="p-card">
      <div className="p-head">
        <div>
          <span className="p-ver">v1 · Demo pública</span>
          <h3>Calculadora eléctrica en Angular</h3>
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
              <span>{hasVideo ? "Video demo" : "Video demo · próximamente"}</span>
            </div>
            {hasVideo ? (
              <video controls preload="metadata" poster={CAPTURA}>
                <source src={`${basePath}/videos/calculadora-demo.mp4`} type="video/mp4" />
                Tu navegador no soporta video HTML5.
              </video>
            ) : (
              // Portada provisional: muestra la parte de los datos.
              <img src={CAPTURA} alt="Pantalla de la calculadora donde se escriben los datos" loading="lazy" style={{ objectPosition: "center 25%" }} />
            )}
          </div>

          <div className="media-box">
            <div className="media-label">
              <span className="media-dot blue" />
              <i className="fas fa-image" style={{ fontSize: "0.65rem", color: "inherit" }} />
              <span>FÓRMULAS</span>
              <span className="zoom-hint">— Clic para ampliar con lupa</span>
            </div>
            <MermaidChart
              image={FORMULAS}
              title="Fórmulas de la calculadora"
              preview={(abrir) => (
                <img src={FORMULAS.src} alt={FORMULAS.alt} loading="lazy" className="zoomable-img" onClick={abrir} />
              )}
            />
          </div>
        </div>

        <h4>01 El Desafío</h4>
        <p>
          Los cálculos eléctricos de mi trabajo se hacían a mano y se repetían.
        </p>

        <h4>02 El Enfoque</h4>
        <p>
          Separé las fórmulas, en TypeScript puro, de la interfaz en Angular. El usuario elige el sistema y la variable, ingresa los datos y ve la fórmula aplicada junto al resultado.
        </p>

        <h4>03 El Resultado Real</h4>
        <p>
          Calcula sistemas monofásicos, trifásicos y análisis AC, convierte unidades y comparte cada cálculo con un enlace.
        </p>

        <div className="p-links">
          <a
            className="p-btn demo"
            href="https://guillermosoftwareengineer.github.io/calculadora2025/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fas fa-play" />
            Probar demo
          </a>
          <a
            className="p-btn repo"
            href="https://github.com/guillermoSoftwareEngineer/calculadora2025"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-github" />
            GitHub
          </a>
          <a className="p-btn logs" href={`${basePath}/build-logs/calculadora`}>
            <i className="fas fa-sitemap" />
            Bitácora
          </a>
        </div>
      </div>
    </article>
  );
}
