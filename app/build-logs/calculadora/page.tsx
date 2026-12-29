import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MermaidChart from "@/components/MermaidChart";
import { DIAGRAMA_CALCULADORA } from "@/lib/diagramas/calculadora";
import { pageMetadata } from "@/lib/site";

const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";

export const metadata: Metadata = pageMetadata({
  path: "/build-logs/calculadora",
  title: "Bitácora: Calculadora de sistemas eléctricos",
  description: "Bitácora técnica de la calculadora de sistemas eléctricos en Angular: versión 1, fórmulas contrastadas con libros, errores corregidos y aprendizajes.",
});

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
      <div style={{ width: 8, height: 8, flexShrink: 0, borderRadius: "50%", background: "#ef4444" }} />
      <div style={{ width: 8, height: 8, flexShrink: 0, borderRadius: "50%", background: "#f59e0b" }} />
      <div style={{ width: 8, height: 8, flexShrink: 0, borderRadius: "50%", background: "#10b981" }} />
      <span style={{ minWidth: 0, overflowWrap: "anywhere", marginLeft: "0.5rem", fontSize: "0.75rem", color: "var(--dim)", letterSpacing: "0.08em" }}>{title}</span>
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
              En mi trabajo calculaba la potencia aparente y la corriente de UPS trifásicas. Con esos datos definía el porcentaje de carga de las pruebas de control de calidad y revisaba el calibre de los conductores en las tablas de la NTC 2050, la norma que exige el RETIE.
            </p>
            <p>
              En ese tiempo también hacía un curso de Angular y quería construir algo que se usara de verdad. Había visto en internet una imagen circular con las ecuaciones eléctricas y pensé que automatizarlas sería útil para mi trabajo y para estudiantes, técnicos e ingenieros.
            </p>
            <p>
              Al principio resolvía mis cálculos más frecuentes. La versión publicada responde una pregunta más exigente: cómo saber que cada resultado es correcto.
            </p>
          </section>

          {/* SECCIÓN: ESTRUCTURA DEL SISTEMA */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">Estructura</span> <span className="tt-b">del Sistema</span>
            </h2>
            <p>
              Todo el cálculo ocurre en el navegador: no hay backend ni se guarda un historial. Los cinco módulos reúnen 169 fórmulas y suponen valores eficaces, régimen sinusoidal y cargas pasivas.
            </p>
            <p>
              Hay dos formas de calcular. En &quot;Elegir ecuación&quot; se avanza paso a paso: sistema, variable, ecuación y datos. En &quot;Buscar por datos&quot; se escriben los valores conocidos y aparece todo lo que se obtiene con una sola fórmula. Si dos fórmulas dan valores que no se explican con un error del 1 % en cada dato, la aplicación avisa cuáles chocan.
            </p>
            <p>
              Cuando una raíz pierde el signo, como en Q = √(S² − P²), la calculadora pide el tipo de carga: Q es positiva si es inductiva y negativa si es capacitiva.
            </p>

            <MermaidChart
              title="Arquitectura de la calculadora v1.0"
              caption="Diagrama de flujo de datos. Representa la arquitectura actual de la v1.0."
              svg={DIAGRAMA_CALCULADORA}
              chart={`graph LR
  subgraph Interfaz ["CAPA DE INTERFAZ (Angular)"]
    A[Elegir ecuación]
    B[Buscar por datos]
  end

  subgraph Calculo ["CAPA DE CÁLCULO (TypeScript)"]
    A --> C{¿Datos correctos?}
    B --> C
    C -->|Sí| D[Catálogo de 169 fórmulas]
    C -->|No| E[Mensaje para corregir]
  end

  subgraph Resultado ["CAPA DE RESULTADO"]
    D --> F[Valor, unidad y fórmula aplicada]
    D -->|Buscar por datos| G[Aviso si los datos chocan]
  end

  subgraph Salida ["CAPA DE SALIDA"]
    F --> H[Copiar resultado]
    F --> I((Enlace para compartir))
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
              caption="Lámina 1. Fórmulas de corriente continua, monofásica y trifásica."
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
                <strong>La Solución:</strong> Se ajustaron la ruta base, las rutas internas y la página 404 hasta eliminar el bucle.
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                02 Fórmulas que no coincidían con la realidad
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Un compañero de trabajo usó la calculadora y el resultado no fue el esperado. Al calcular la corriente a partir de los kVA faltaba convertir las unidades.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> La fórmula se corrigió y también cambió la forma de manejar las unidades. Todo se calcula en W, VA y VAr; kW, kVA y kVAr solo se eligen para escribir los datos y mostrar el resultado.
              </p>
              <TerminalBlock
                title="Corriente a partir de kVA"
                code={`// Antes: con kVA, el resultado quedaba en kiloamperios
I = kVA / (1.73 * V)

// Ahora: S llega en VA y la raíz de 3 es exacta
I = S / (sqrt(3) * V)`}
              />
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                03 Una referencia con errores
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> La rueda de fórmulas trifásicas que tomé como referencia no aclara si los valores son de línea o de fase. De sus 156 casillas, 15 están mal escritas o no se leen bien. En una de corriente, por ejemplo, el voltaje aparece arriba y abajo de la división.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> Al principio, la calculadora heredó varias de esas fórmulas. Después se comprobó cada casilla con las relaciones básicas, se corrigieron o se dejaron fuera las equivocadas y se dibujaron láminas propias. En trifásico, la calculadora indica en qué condiciones vale cada fórmula.
              </p>
              <MermaidChart
                title="Lámina 2"
                caption="Lámina 2. Trifásico con impedancia. Válido con V e I de línea, carga equilibrada en estrella y R, X, Z por fase."
                image={{
                  src: `${basePath}/images/formulas-electricas-2.svg`,
                  alt: "Lámina 2 de fórmulas eléctricas: trifásico con impedancia, con las ecuaciones de V, I, Z, R, X, P, S, Q, cos φ, sen φ y tg φ, y una lista de errores comunes",
                  width: 2800,
                  height: 1900,
                }}
              />
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                04 Comprobar los resultados con fuentes ajenas
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Si la fórmula y la prueba salen de la misma fuente, las dos pueden repetir el mismo error.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> Las pruebas de los tres módulos de análisis AC reproducen ejemplos resueltos de tres libros. Además, cada una de las 169 fórmulas se compara con circuitos resueltos con la ley de Ohm. La suite completa tiene 912 pruebas automáticas.
              </p>
              <ol className="num-list" style={{ margin: "1.25rem 0 0" }}>
                <li>Tony R. Kuphaldt, <em>Lessons in Electric Circuits</em>, vol. II, <a href="https://www.ibiblio.org/kuphaldt/electricCircuits/AC/AC_11.html" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-soft)" }}>capítulo 11</a>: potencias, impedancia y factor de potencia en monofásico.</li>
                <li>James M. Fiore, <em>AC Electrical Circuit Analysis</em>, <a href="https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/AC_Electrical_Circuit_Analysis%3A_A_Practical_Approach_(Fiore)/09%3A_Polyphase_Power/9.4%3A_Power_Factor_Correction" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-soft)" }}>ejemplo 9.4.1</a>: fórmulas trifásicas con impedancia. La carga del libro está en triángulo, así que se pasa a su estrella equivalente antes de calcular.</li>
                <li>OpenStax, <em>College Physics 2e</em>, ejemplos <a href="https://openstax.org/books/college-physics-2e/pages/23-11-reactance-inductive-and-capacitive" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-soft)" }}>23.10 y 23.11</a>, y <a href="https://openstax.org/books/college-physics-2e/pages/23-12-rlc-series-ac-circuits" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-soft)" }}>23.12 y 23.14</a>: reactancia, impedancia y signo en cargas capacitivas.</li>
              </ol>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                05 Cambiar la notación sin romper los enlaces
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Al principio, la calculadora usaba las unidades (W, VA y VAr) como si fueran variables. Al pasar a P, S y Q, los enlaces ya compartidos podían dejar de abrir su cálculo.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> La aplicación los convierte al abrirlos. Una prueba lo comprueba con 87 enlaces, uno por cada fórmula que tenía antes del cambio.
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                06 Una prueba que fallaba solo a veces
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> El menú cambia de aspecto cuando la página está desplazada, pero ese dato se revisaba después de pintar. Según el momento, la prueba pasaba o fallaba.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> El desplazamiento se lee antes de pintar, y una prueba nueva abre la página ya desplazada.
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                07 Una compilación que dependía de otro servicio
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> La compilación en GitHub falló porque descargaba las tipografías de Google en ese momento.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> Primero dejé que el navegador las cargara. Después las incluí en el proyecto, y ya no se piden a otro sitio.
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                08 Una carga inicial demasiado pesada
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Con las funciones nuevas, la carga inicial llegaba al límite de aviso de 700 kB que tiene el proyecto.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong>{" "}&quot;Buscar por datos&quot; se descarga solo al abrirlo, así que no pesa en la primera visita.
              </p>
            </div>
          </section>

          {/* SECCIÓN: QUÉ APRENDÍ Y QUÉ FALTA */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1rem", color: "var(--text)" }}>
              <span className="tt-w">Qué aprendí</span> <span className="tt-b">y qué falta</span>
            </h2>
            <ol className="num-list">
              <li>Que una fórmula se ejecute sin errores no significa que sea correcta: hay que compararla con un caso conocido.</li>
              <li>Una referencia publicada también puede tener errores: conviene comprobarla antes de copiarla.</li>
              <li>Mostrar la herramienta a otra persona me ayudó a encontrar errores que yo no había visto.</li>
            </ol>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.25rem" }}>
              <CapabilityCard
                title="Versión 1 (publicada)"
                value="169 fórmulas en cinco módulos"
                description="Selector de unidades, tipo de carga, &quot;Buscar por datos&quot; y láminas con lupa. Funciona en el navegador, sin crear una cuenta."
                accentColor="#6366F1"
              />
              <CapabilityCard
                title="Qué falta"
                value="Rueda trifásica y video"
                description="Completar las combinaciones de la rueda que aún no están, estudiar que &quot;Buscar por datos&quot; encadene cálculos mostrando cada paso y grabar el video de demostración."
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

