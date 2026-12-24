import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MermaidChart from "@/components/MermaidChart";
import { Interno } from "@/components/Bitacora";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/build-logs/esp32-rfid",
  title: "Build Log: Sistema RFID con ESP32",
  description: "Bitácora técnica de la versión 1 del sistema RFID con ESP32: hardware, firmware y backend.",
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

export default function ESP32BuildLog() {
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
              <i /> Build Log v1.0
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
              Arquitectura Serverless &amp; Edge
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
            Sistema de Telemetría RFID e Ingesta Serverless
          </h1>
        </section>

        {/* CONTENT */}
        <div style={{ display: "flex", flexDirection: "column", gap: "3.5rem" }}>
          
          {/* SECCIÓN: EL ORIGEN */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">El Origen:</span> <span className="tt-b">Cuando el código no es suficiente</span>
            </h2>
            <p>
              Este proyecto nació de un rechazo. Me postulé a una posición técnica y mi perfil no pasó el filtro automático. En lugar de quedarme ahí, decidí demostrar lo que sé hacer con un sistema funcional y documentado. Aquí cuento cómo funciona, qué falló y qué aprendí.
            </p>
            <p>
              Elegí un control de acceso porque tiene un problema concreto: cuando alguien reporta que el lector no responde y no hay datos, toca ir hasta el equipo para saber qué pasó. Quería ver a distancia los accesos y el estado del dispositivo, sin pagar servidores.
            </p>
          </section>

          {/* SECCIÓN: ESTRUCTURA DEL SISTEMA */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">Estructura</span> <span className="tt-b">del Sistema</span>
            </h2>
            <p>
              En lugar de un diseño monolítico, organicé los componentes para que fueran independientes. A continuación, se muestra el flujo de datos desde la lectura del sensor en el Edge hasta la persistencia y visualización en la nube.
            </p>

            <MermaidChart
              caption="Diagrama de flujo de datos renderizado dinámicamente. Representa la arquitectura actual de la v1.0."
              chart={`graph LR
  subgraph Edge ["CAPA EDGE (Dispositivo Físico / Simulación)"]
    A[ESP32 + MFRC522] -->|HTTP POST /exec| B(Lógica Firmware: millis, validación local)
  end

  subgraph Backend ["CAPA SERVERLESS (Middleware)"]
    B --> C{Guard Clause & Token Check}
    C -->|Válido| D[Google Apps Script: doPost]
    C -->|Inválido| E["Respuesta JSON: Unauthorized access (no escribe)"]
  end

  subgraph Data ["CAPA DE DATOS"]
    D -->|Upsert| F[(Google Sheets: Inventario, estado actual por dispositivo)]
    D -->|Append| G[(Google Sheets: Histórico de Accesos/Eventos)]
  end

  subgraph Consumers ["CAPA DE CONSUMO Y ANÁLISIS"]
    F --> H[Dashboard Web HTML/JS]
    G --> I[Script Python Local ReportLab]
    I -->|Genera| J((Reporte PDF Técnico))
  end

  %% Estilos para coherencia visual con el portafolio
  classDef edge fill:#0B1B3A,stroke:#3B82F6,stroke-width:2px,color:#F8FAFC
  classDef backend fill:#1E40AF,stroke:#60A5FA,stroke-width:2px,color:#F8FAFC
  classDef data fill:#05080F,stroke:#3B82F6,stroke-width:1px,color:#F8FAFC
  classDef consumer fill:#172554,stroke:#93C5FD,stroke-width:2px,color:#F8FAFC

  class A,B edge;
  class C,D,E backend;
  class F,G data;
  class H,I,J consumer;`}
            />
          </section>

          {/* SECCIÓN: DESAFÍOS DE INTEGRACIÓN */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">Desafíos de Integración</span> <span className="tt-b">y Soluciones Pragmáticas</span>
            </h2>

            <div style={{
              background: "rgba(16,185,129,0.08)",
              padding: "1.25rem",
              borderRadius: "8px",
              marginBottom: "2rem",
              borderLeft: "4px solid #10B981"
            }}>
              <p style={{ color: "var(--text)", margin: 0, fontSize: "0.95rem", lineHeight: 1.5 }}>
                <strong>Nota sobre este documento:</strong> Esta bitácora describe la v1.0. La versión 2 está en desarrollo.
              </p>
            </div>

            <p style={{ color: "var(--muted)", marginBottom: "2rem" }}>
              Construir un sistema que conecta el mundo físico con la nube nunca es lineal. A continuación, detallo los obstáculos técnicos reales que surgieron durante el desarrollo de la v1.0 y las decisiones de ingeniería que tomé para resolverlos sin recurrir a la sobreingeniería:
            </p>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                01 La ilusión de la conectividad constante
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Si el dispositivo consulta la nube para cada acceso, depende de la red y responde más lento.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> La validación no depende de la nube: el ESP32 compara el UID con una lista de tarjetas guardada en el firmware. Si el WiFi cae, el dispositivo muestra &quot;SIN CONEXION&quot;, hace parpadear el LED rojo e intenta reconectar. En la v1 no lee tarjetas mientras está desconectado y no guarda eventos pendientes; la v2, en desarrollo, incluye una cola en memoria para reducir esa pérdida.
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                02 Latencia y límites en la capa Serverless
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Las herramientas gratuitas como Google Apps Script tienen límites de ejecución y una latencia inicial (cold start) que puede hacer que un POST del ESP32 falle o se agote el tiempo de espera.
              </p>
              <p style={{ color: "var(--text)", margin: "0 0 0.75rem" }}>
                <strong>La Solución:</strong> Apps Script guarda los datos al recibir el POST y luego responde con una redirección 302. Con <code>HTTPC_STRICT_FOLLOW_REDIRECTS</code>, el ESP32 sigue esa redirección con un GET y puede leer la respuesta final. En el backend, un <code>try/catch</code> guarda cualquier excepción en la hoja Logs. La v1 no reintenta envíos fallidos: si un POST falla, el evento se pierde y solo queda el código de respuesta en el monitor serial.
              </p>
              <TerminalBlock 
                title="Seguir la redirección de Apps Script (firmware/esp32-rfid/esp32-rfid.ino)"
                code="http.setFollowRedirects(HTTPC_STRICT_FOLLOW_REDIRECTS);"
              />
              <p style={{ color: "var(--dim)", fontSize: "var(--t-small)", margin: "0.5rem 0 0" }}>
                En el repositorio, el comentario de esta línea aún tiene la explicación anterior; lo corregiré en la próxima actualización.
              </p>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                03 Saber cuándo un equipo dejó de responder
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Si un lector se desconecta, nadie lo nota hasta que alguien intenta entrar. Y si el programa espera 30 segundos con <code>delay()</code> entre una señal y otra, durante ese tiempo no puede leer tarjetas.
              </p>
              <p style={{ color: "var(--text)", margin: "0 0 0.75rem" }}>
                <strong>La Solución:</strong> El ESP32 envía una señal de vida cada 30 segundos y mide ese intervalo con <code>millis()</code>, así sigue leyendo tarjetas entre una señal y la siguiente. Si pasan 2 minutos sin recibir datos, el panel marca el equipo como Offline.
              </p>
              <TerminalBlock 
                title="Señal de vida cada 30 segundos (firmware/esp32-rfid/esp32-rfid.ino)"
                code={`if (millis() - ultimoHeartbeat > INTERVALO_HEARTBEAT) {
  enviarHeartbeat();
  ultimoHeartbeat = millis();
}`}
              />
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                04 Las tarjetas autorizadas viven en el código
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> En la v1, agregar o quitar una tarjeta obliga a cambiar el firmware y volver a cargarlo en el dispositivo.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> Lo acepté para tener una primera versión funcionando, pero no sirve para administrar muchos equipos. Por eso la v2, en desarrollo, guarda las tarjetas en la memoria flash del ESP32.
              </p>
            </div>

            <div>
              <h3 style={{ fontSize: "1.15rem", color: "var(--text)", fontWeight: 600, marginBottom: "0.5rem" }}>
                05 De los datos crudos a la información útil
              </h3>
              <p style={{ color: "var(--dim)", margin: "0 0 0.5rem" }}>
                <strong>El Problema:</strong> Una hoja de cálculo de logs no facilita un diagnóstico rápido o una auditoría técnica.
              </p>
              <p style={{ color: "var(--text)", margin: 0 }}>
                <strong>La Solución:</strong> Desarrollé un script en Python (<code>generate_report.py</code> con ReportLab) que consume el endpoint de datos, procesa los eventos y genera un reporte PDF estructurado con métricas de estado de red, sin necesidad de exponer credenciales directas.
              </p>
            </div>
          </section>

          {/* SECCIÓN: CAPACIDADES VALIDADAS Y HOJA DE RUTA */}
          <section className="about-block">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1rem", color: "var(--text)" }}>
              <span className="tt-w">Qué aprendí</span> <span className="tt-b">y qué falta</span>
            </h2>
            <p style={{ color: "var(--muted)", marginBottom: "2rem", lineHeight: 1.6 }}>
              Los entornos operativos reales no perdonan la sobreingeniería; requieren soluciones pragmáticas y fáciles de mantener.
            </p>

            <ol className="num-list">
              <li>Validar en el dispositivo no basta: también hay que decidir qué hacer sin red.</li>
              <li>Pendiente en la v1: la lógica del pulsador de diagnóstico está invertida.</li>
              <li>Pendiente en la v2: confirmar el envío antes de sacar el evento de la cola.</li>
            </ol>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.25rem" }}>
              <CapabilityCard 
                title="Validación local" 
                value="Sin consultar la nube" 
                description="La decisión de acceso se toma en el ESP32. La cola de eventos sin conexión es parte de la v2, en desarrollo." 
                accentColor="#6366F1"
              />
              <CapabilityCard 
                title="Versión 2 (en desarrollo)" 
                value="Cola offline + EEPROM" 
                description="Sigue usando HTTP. Agrega una cola en memoria de 20 eventos, tarjetas guardadas en EEPROM y reconexión WiFi con espera exponencial." 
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
                  href="https://github.com/guillermoSoftwareEngineer/esp32-rfid-iot-telemetry"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-github" />
                  GitHub
                </a>
                <a
                  className="p-btn wokwi"
                  href="https://wokwi.com/projects/457408812820048897"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fas fa-microchip" />
                  Simulación Wokwi
                </a>
                <a
                  className="p-btn demo"
                  href="https://guillermosoftwareengineer.github.io/esp32-rfid-iot-telemetry/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fas fa-play" />
                  Live Demo
                </a>
              </div>
            </div>
          </section>

          <section className="about-block" id="tutoriales">
            <h2 style={{ fontSize: "var(--t-h2)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text)" }}>
              <span className="tt-w">Tutoriales</span> <span className="tt-b">relacionados</span>
            </h2>
            <p style={{ color: "var(--muted)", marginBottom: "1.25rem", lineHeight: 1.6 }}>
              Dos tutoriales aparte sobre el ESP32, con los pasos y las capturas. No forman parte del firmware de este proyecto.
            </p>
            <ol className="num-list tutoriales">
              <li><Interno href="/build-logs/esp32-diagnostico">Cómo resolví &quot;No serial data received&quot; en Windows</Interno></li>
              <li><Interno href="/build-logs/esp32-guia-esp-idf">Instalar ESP-IDF en VS Code y probar un ESP32</Interno></li>
            </ol>
          </section>

        </div>
      </article>
      
      <Footer />
    </main>
  );
}

