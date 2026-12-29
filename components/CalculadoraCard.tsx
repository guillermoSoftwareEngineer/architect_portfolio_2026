"use client";

import MermaidChart from "./MermaidChart";

const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";
// next.config.ts lo pone en "true" cuando existe public/videos/calculadora-demo.mp4.
const hasVideo = process.env.CALCULADORA_VIDEO === "true";

// Portada del video y versión sin movimiento de la demostración.
const CAPTURA = `${basePath}/images/calculadora-resultado.png`;

// Ocupa el espacio del video hasta que exista.
const DEMO = {
  src: `${basePath}/images/calculadora-demo.webp`,
  alt: "Demostración de la calculadora: un cálculo trifásico, una búsqueda por datos y una lámina de fórmulas con la lupa",
  width: 960,
  height: 600,
};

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
          <span className="p-ver">v1.0 PUBLICADA</span>
          <h3>Calculadora de Sistemas Eléctricos</h3>
        </div>
        <div className="tags">
          <span>Angular</span>
          <span>TypeScript</span>
          <span>KaTeX</span>
          <span>Jasmine</span>
          <span>Karma</span>
        </div>
      </div>

      <div className="p-body">
        <div className="p-media">
          <div className="media-box">
            <div className="media-label">
              <span className="media-dot" />
              <i className={hasVideo ? "fas fa-play" : "fas fa-film"} style={{ fontSize: "0.55rem", color: "inherit" }} />
              <span>{hasVideo ? "Video demo" : "Demostración"}</span>
              {!hasVideo && <span className="zoom-hint">Clic para ampliar</span>}
            </div>
            {hasVideo ? (
              <video controls preload="metadata" poster={CAPTURA}>
                <source src={`${basePath}/videos/calculadora-demo.mp4`} type="video/mp4" />
                Tu navegador no soporta video HTML5.
              </video>
            ) : (
              <MermaidChart
                image={DEMO}
                lupa={false}
                title="Demostración de la calculadora"
                preview={(abrir) => (
                  <button
                    type="button"
                    onClick={abrir}
                    aria-label="Ampliar la demostración de la calculadora"
                    style={{ display: "block", width: "100%", padding: 0, border: 0, background: "none" }}
                  >
                    <picture>
                      <source media="(prefers-reduced-motion: reduce)" srcSet={CAPTURA} />
                      <img src={DEMO.src} alt={DEMO.alt} loading="lazy" className="zoomable-img" style={{ display: "block" }} />
                    </picture>
                  </button>
                )}
              />
            )}
          </div>

          <div className="media-box">
            <div className="media-label">
              <span className="media-dot blue" />
              <i className="fas fa-image" style={{ fontSize: "0.65rem", color: "inherit" }} />
              <span>FÓRMULAS</span>
              <span className="zoom-hint">Clic para ampliar con lupa</span>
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
          En mi trabajo calculaba la carga de UPS trifásicas para las pruebas de control de calidad. Ahí, confundir tensión de línea con tensión de fase, o potencia activa con aparente, lleva a probar el equipo con una carga equivocada.
        </p>

        <h4>02 El Enfoque</h4>
        <p>
          Separé las fórmulas, en TypeScript puro, de la interfaz en Angular. Se puede elegir una ecuación, o usar &quot;Buscar por datos&quot; para ver todo lo que se obtiene con una sola fórmula a partir de los valores conocidos. Cada resultado muestra la fórmula aplicada, y cada módulo indica qué supone.
        </p>

        <h4>03 El Resultado Real</h4>
        <p>
          Reúne 169 fórmulas en cinco módulos, permite elegir las unidades y aplica el signo según el tipo de carga. En &quot;Buscar por datos&quot;, avisa cuando dos fórmulas dan valores que chocan. Entre sus 912 pruebas automáticas, unas comprueban cada fórmula con circuitos resueltos con la ley de Ohm y otras reproducen ejemplos publicados de Kuphaldt, Fiore y OpenStax.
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
