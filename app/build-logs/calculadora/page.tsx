import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MermaidChart from "@/components/MermaidChart";
import { pageMetadata } from "@/lib/site";

const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";

// Mientras esté oculta, la página 404 no debe mencionarla.
const visible = process.env.CALCULADORA_VISIBLE === "true";

export const metadata: Metadata = visible ? pageMetadata({
  path: "/build-logs/calculadora",
  title: "Bitácora: Calculadora de sistemas eléctricos",
  description: "Bitácora técnica de la calculadora de sistemas eléctricos en Angular: origen, estructura, errores corregidos y versión 2.",
}) : { robots: { index: false } };

const TerminalBlock = ({ title, code, highlight = false }: { title: string; code: string; highlight?: boolean }) => (
  <div style={{
    border: "1px solid var(--border)",
    borderRadius: "10px",
    overflow: "hidden",
    background: "#080c14",
    margin: "1.75rem 0",
    fontFamily: "var(--font-mono)",
    fontSize: "var(--t-small)"
  }}>
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
      padding: "0.6rem 1rem",
      borderBottom: "1px solid var(--border)",
      background: "rgba(15,23,42,.75)"
    }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444" }} />
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f59e0b" }} />
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} />
      <span style={{ marginLeft: "0.5rem", fontSize: "0.75rem", color: "var(--dim)", letterSpacing: "0.08em" }}>{title}</span>
    </div>
    <div style={{ padding: "1.25rem", overflowX: "auto" }}>
      <pre style={{ margin: 0, color: highlight ? "var(--accent-soft)" : "var(--muted)", lineHeight: 1.6 }}>
        <code>{code}</code>
      </pre>
    </div>
  </div>
);

const CapabilityCard = ({ title, value, description, accentColor }: { title: string; value: string; description: string; accentColor: string }) => (
  <div style={{
    background: "var(--card)",
    border: "1px solid var(--border)",
    borderTop: `3px solid ${accentColor}`,
    borderRadius: "12px",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between"
  }}>
    <div>
      <h4 style={{
        color: "var(--dim)",
        fontSize: "var(--t-tag)",
        fontFamily: "var(--font-mono)",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        margin: "0 0 0.5rem"
      }}>
        {title}
      </h4>
      <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text)", margin: "0 0 0.5rem" }}>
        {value}
      </p>
    </div>
    <p style={{ fontSize: "0.95rem", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
      {description}
    </p>
  </div>
);

export default function CalculadoraBuildLog() {
  // Oculta en el sitio publicado hasta que exista el video (ver next.config.ts).
  if (!visible) notFound();

  return (
    <main id="top" style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)" }}>
      <div className="dot-grid" />
      <div className="stage-glow" />
      <div className="vignette" />
      <div className="noise" />
      
      <Navbar />

      <article className="wrap" style={{ maxWidth: "860px", paddingTop: "8rem", paddingBottom: "6rem", position: "relative", zIndex: 10 }}>
        
        {/* HEADER */}
        <section style={{ marginBottom: "3rem" }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              color: "var(--accent-soft)",
              textDecoration: "none",
              fontFamily: "var(--font-mono)",
              fontSize: "var(--t-small)",
              marginBottom: "2rem"
            }}
          >
            <i className="fas fa-arrow-left" /> Volver al Portafolio
          </Link>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1.5rem" }}>
            <span className="badge" style={{ margin: 0 }}>
              <i /> Bitácora v1.0
            </span>
            <span style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--t-tag)",
              color: "var(--accent-soft)",
              border: "1px solid var(--border-hover)",
              borderRadius: "100px",
              padding: "0.3rem 0.8rem",
              background: "rgba(59,130,246,0.1)",
              letterSpacing: "0.08em",
              textTransform: "uppercase"
            }}>
              Angular &amp; Cálculo eléctrico
            </span>
          </div>
          
          <h1 style={{
            fontSize: "clamp(2rem, 3.5vw, 3rem)",
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: "1.5rem",
            color: "var(--text)"
          }}>
            Calculadora de Sistemas Eléctricos
          </h1>
        </section>

        {/* CONTENT */}
        <div style={{ display: "flex", flexDirection: "column", gap: "3.5rem" }}>
          
          {/* SECCIÓN: EL ORIGEN */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">El Origen:</span> <span className="tt-b">Una herramienta para mi trabajo</span>
            </h2>
            <p>
              En mi trabajo calculaba la potencia aparente y la corriente de UPS trifásicas. Con esos datos definía el porcentaje de carga de las pruebas de control de calidad y revisaba el calibre de los conductores en las tablas del RETIE.
            </p>
            <p>
              En ese tiempo también hacía un curso de Angular y quería construir algo que se usara de verdad. Había visto en internet una imagen circular con las ecuaciones eléctricas y pensé que automatizarlas sería útil para mi trabajo y para estudiantes, técnicos e ingenieros.
            </p>
          </section>

          {/* SECCIÓN: ESTRUCTURA DEL SISTEMA */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">Estructura</span> <span className="tt-b">del Sistema</span>
            </h2>
            <p>
              Todo el cálculo ocurre en el navegador: no hay backend ni se guarda un historial.
            </p>

            <MermaidChart
              title="Arquitectura de la calculadora v1.0"
              caption="Diagrama de flujo de datos renderizado dinámicamente. Representa la arquitectura actual de la v1.0."
              chart={`graph LR
  subgraph Interfaz ["CAPA DE INTERFAZ (Angular)"]
    A[Elegir sistema, variable y ecuación] --> B(Escribir los datos)
  end

  subgraph Calculo ["CAPA DE CÁLCULO (TypeScript)"]
    B --> C{¿Datos correctos?}
    C -->|Sí| D[Catálogo de fórmulas]
    C -->|No| E[Mensaje para corregir]
  end

  subgraph Resultado ["CAPA DE RESULTADO"]
    D --> F[Valor y fórmula aplicada]
    F --> G[Conversión de unidades]
  end

  subgraph Salida ["CAPA DE SALIDA"]
    G --> H[Copiar resultado]
    G --> I((Enlace para compartir))
  end

  %% Mismos colores que el diagrama del proyecto RFID
  classDef edge fill:#0B1B3A,stroke:#3B82F6,stroke-width:2px,color:#F8FAFC
  classDef backend fill:#1E40AF,stroke:#60A5FA,stroke-width:2px,color:#F8FAFC
  classDef data fill:#05080F,stroke:#3B82F6,stroke-width:1px,color:#F8FAFC
  classDef consumer fill:#172554,stroke:#93C5FD,stroke-width:2px,color:#F8FAFC

  class A,B edge;
  class C,D,E backend;
  class F,G data;
  class H,I consumer;`}
            />

            <MermaidChart
              title="Lámina 1"
              caption="Lámina 1 · Fórmulas de corriente continua, monofásica y trifásica."
              image={{
                src: `${basePath}/images/formulas-electricas-1.svg`,
                alt: "Lámina 1 de fórmulas eléctricas: ruedas de corriente continua, alterna monofásica y alterna trifásica, triángulo de potencias, reactancia e impedancia, y símbolos con sus unidades",
                width: 2800,
                height: 1900,
              }}
            />
          </section>

          {/* SECCIÓN: DESAFÍOS Y SOLUCIONES */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">Desafíos</span> <span className="tt-b">y Soluciones</span>
            </h2>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                01 Publicar Angular en GitHub Pages
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Al publicar en GitHub Pages, la página 404 redirigía a una ruta inexistente y el sitio entraba en un bucle.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> Hice varios intentos con apoyo de IA, hasta ajustar la ruta base, las rutas internas y la página 404.
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                02 Fórmulas que no coincidían con la realidad
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Un compañero de trabajo usó la calculadora y el resultado no fue el esperado.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> Revisé las fórmulas con ayuda de IA y corregí las que estaban mal. Por ejemplo, al calcular la corriente a partir de los kVA faltaba convertir las unidades.
              </p>
              <TerminalBlock
                title="src/app/calculadora/ac-general.ts — Corriente a partir de kVA"
                code={`// Antes: con kVA, el resultado quedaba en kiloamperios
I = kVA / (1.73 * V)

// Ahora: el resultado queda en amperios
I = 1000 * kVA / (sqrt(3) * V)`}
              />
              <MermaidChart
                title="Lámina 2"
                caption="Lámina 2 · Trifásico con impedancia. Válido con V e I de línea, carga equilibrada en estrella y R, X, Z por fase."
                image={{
                  src: `${basePath}/images/formulas-electricas-2.svg`,
                  alt: "Lámina 2 de fórmulas eléctricas: trifásico con impedancia, con las ecuaciones de V, I, Z, R, X, P, S, Q, cos φ, sen φ y tg φ, y una lista de errores comunes",
                  width: 2800,
                  height: 1900,
                }}
              />
            </div>
          </section>

          {/* SECCIÓN: QUÉ APRENDÍ Y QUÉ FALTA */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1rem", color: "var(--text)" }}>
              <span className="tt-w">Qué aprendí</span> <span className="tt-b">y qué falta</span>
            </h2>
            <ol className="num-list">
              <li>Que una fórmula se ejecute sin errores no significa que sea correcta: hay que compararla con un caso conocido.</li>
              <li>Mostrar la herramienta a otra persona me ayudó a encontrar errores que yo no había visto.</li>
            </ol>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.25rem" }}>
              <CapabilityCard
                title="Versión 1 (publicada)"
                value="Cinco módulos de cálculo"
                description="Monofásico, trifásico y tres de análisis AC. Funciona en el navegador, sin crear una cuenta."
                accentColor="#6366F1"
              />
              <CapabilityCard
                title="Versión 2 (en planes)"
                value="Calibre según el RETIE"
                description="Sugerir el calibre del conductor, recuperar las ecuaciones válidas de análisis AC que salieron al corregir las fórmulas y agregar conexión delta y cargas desequilibradas."
                accentColor="#F59E0B"
              />
            </div>

            <div style={{ marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
              <div>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: "var(--t-small)", color: "var(--text)", margin: "0 0 4px" }}>
                  Autor: Guillermo Vásquez
                </p>
                <p style={{ fontSize: "var(--t-tag)", color: "var(--dim)", margin: 0 }}>
                  Ingeniero de Software
                </p>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <a
                  className="p-btn repo"
                  href="https://github.com/guillermoSoftwareEngineer/calculadora2025"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-github" />
                  GitHub
                </a>
                <a
                  className="p-btn demo"
                  href="https://guillermosoftwareengineer.github.io/calculadora2025/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fas fa-play" />
                  Probar demo
                </a>
              </div>
            </div>
          </section>

        </div>
      </article>
      
      <Footer />
    </main>
  );
}

