import { Autor, Bitacora, Captura, Externo, Interno, Seccion, Serie, Tabla, Terminal } from "@/components/Bitacora";
import { absoluteUrl, pageMetadata, SITE_URL } from "@/lib/site";

const PATH = "/build-logs/esp32-diagnostico";
const GUIA = "/build-logs/esp32-guia-esp-idf";
const TITULO = "Error No serial data received en ESP32: cómo lo resolví en Windows";
const DESCRIPCION =
  "Tutorial para un ESP32 que Windows no reconoce o que falla al cargar con \"No serial data received\": qué revisar, en qué orden y qué funcionó en mi caso.";

export const metadata = pageMetadata({ path: PATH, title: TITULO, description: DESCRIPCION, type: "article" });

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: TITULO,
  description: DESCRIPCION,
  url: absoluteUrl(PATH),
  inLanguage: "es",
  author: { "@type": "Person", name: "Guillermo Vásquez", url: SITE_URL },
};

export default function DiagnosticoEsp32() {
  return (
    <Bitacora
      etiqueta="Tutorial"
      tema="ESP-IDF & ESP32"
      titulo={TITULO}
      entrada="El programa compilaba, pero no llegaba a la placa. Estos son los pasos que seguí para encontrar dónde se cortaba la comunicación, por si te ocurre lo mismo."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Seccion id="resumen" blanco="El caso" azul="en 30 segundos">
        <Tabla
          titulo="Resumen del caso"
          columnas={["Etapa", "Qué pasó"]}
          filas={[
            ["Problema", "Windows no reconocía la placa. Después, con el puerto ya visible, la carga falló siete veces."],
            ["Diagnóstico", "La compilación terminaba bien. Separé alimentación, conexión, puerto y controlador, y vi que Windows usaba un controlador genérico."],
            ["Solución", "Reconecté el cable con el conector girado, instalé el controlador del fabricante y volví a conectar la placa."],
            ["Resultado", "El programa cargó en el siguiente intento y el ESP32 respondió \"Hello world!\"."],
          ]}
        />
        <Captura id="s01-1-hello-world" pie="El resultado: el ESP32 arranca, se identifica y responde por el puerto serie." />
      </Seccion>

      <Seccion id="contexto" blanco="El punto" azul="de partida">
        <p>
          Quería dejar listo un entorno de desarrollo para ESP32 en Windows: VS Code, la extensión ESP-IDF v2.3.0, ESP-IDF v6.1.1 y una placa DevKit con chip USB CH9102, conectada con un cable USB-C a USB-C.
        </p>
        <p>
          Para probarlo usé <code>hello_world</code>, el ejemplo más simple. Si algo fallaba, era poco probable que el problema estuviera en el código.
        </p>
        <Captura id="s01-2-placa-esp32" pie="La placa encendía desde el principio. Eso solo probaba que recibía energía." />
      </Seccion>

      <Seccion id="diagnostico" blanco="El diagnóstico," azul="paso a paso">
        <h3 id="usb-desconocido">01 Windows no reconocía la placa</h3>
        <p>
          <strong>El Problema:</strong>{" "}La placa encendía, pero el Administrador de dispositivos mostraba &quot;Dispositivo USB desconocido (Error de solicitud de descriptor de dispositivo)&quot; y ningún puerto nuevo.
        </p>
        <Captura id="s10-1-usb-desconocido" />
        <p>
          <strong>La Prueba:</strong> Desconecté la placa para comprobar que esa entrada era la mía. Pasó a verse en gris: lo era.
        </p>
        <Captura id="s10-2-placa-desconectada" />
        <p>
          <strong>La Solución:</strong> Giré 180° el conector USB-C del lado del ESP32 y lo conecté de nuevo. Windows detectó un puerto serie, COM5. No sé si lo resolvió el giro o el simple hecho de reconectar, porque no los probé por separado.
        </p>
        <Captura id="s10-3-com5-detectado" />

        <h3 id="no-serial-data-received">02 Había puerto, pero la carga fallaba</h3>
        <p>
          <strong>El Problema:</strong>{" "}El proyecto compilaba sin errores, pero al cargarlo aparecía &quot;Flash task failed&quot;. La terminal daba el detalle:
        </p>
        <Terminal titulo="Terminal de ESP-IDF: error al cargar">{`Serial port COM5:
Connecting......................................
ERROR: A fatal error occurred: Failed to connect to ESP32: No serial data received.`}</Terminal>
        <p>
          El equipo intentaba conectarse por COM5 y el chip no respondía. Probé con los botones BOOT y EN, sin éxito. En total, la carga falló siete veces.
        </p>
        <Captura id="s10-4-flash-failed" />
        <p>
          <strong>La Pista:</strong> La <Externo href="https://docs.espressif.com/projects/esptool/en/latest/troubleshooting.html">guía de esptool</Externo> asocia este error sobre todo con el hardware, pero advierte que los fallos de carga también pueden venir del controlador o del sistema operativo. Como los botones no habían cambiado nada, revisé el controlador. El nombre del puerto mostraba la diferencia:
        </p>
        <Tabla
          titulo="Nombre del puerto y resultado de la carga"
          columnas={["Momento", "Nombre en Windows", "Carga"]}
          filas={[
            ["Antes de CH343SER", "Dispositivo serie USB (COM5)", "Siete intentos fallidos"],
            ["Después de CH343SER y de reconectar", "USB-Enhanced-SERIAL CH9102 (COM5)", "Correcta en el siguiente intento"],
          ]}
        />
        <p>
          El número era el mismo. Si solo hubiera mirado &quot;COM5&quot;, no habría visto el cambio.
        </p>
        <Captura id="s06-3-puerto-ch9102" />
        <p>
          <strong>La Solución:</strong> Instalé el <Externo href="https://www.wch-ic.com/downloads/CH343SER_ZIP.html">controlador CH343SER</Externo>{" "}desde la página de WCH, el fabricante del chip, y reconecté la placa. El siguiente intento terminó en &quot;Flash Done&quot;.
        </p>
        <Captura id="s10-5-flash-done" pie="Siete &quot;Flash task failed&quot; seguidos de &quot;Flash Done&quot;." />
      </Seccion>

      <Seccion id="alcance" blanco="Qué puedo afirmar" azul="y qué no">
        <p>
          Instalar el controlador fue lo que lo resolvió en mi caso, pero no lo presento como causa demostrada: también reconecté la placa. Para separar las dos cosas tendría que volver al controlador genérico y repetir la carga. No hice esa prueba.
        </p>
        <p>
          El mensaje &quot;Hello world!&quot; confirma la compilación, la carga y la respuesta del chip. No confirma el WiFi ni los pines, que necesitan sus propias pruebas.
        </p>
      </Seccion>

      <Seccion id="aprendizaje" blanco="Qué" azul="aprendí">
        <ol className="num-list">
          <li>Encender, ser detectada por Windows y aceptar un programa son tres comprobaciones distintas. Superar una no garantiza la siguiente.</li>
          <li>Que el código compile no dice nada sobre la comunicación con el dispositivo.</li>
          <li>Conviene leer el nombre completo del puerto, no solo su número.</li>
          <li>Cambiar dos cosas a la vez resuelve el problema, pero deja sin demostrar la causa.</li>
        </ol>
        <p>
          La instalación completa está en la <Interno href={GUIA}>guía paso a paso</Interno>, con el controlador antes de la primera carga.
        </p>
      </Seccion>

      <Serie siguiente={[GUIA, "Guía: instalar ESP-IDF en VS Code y probar un ESP32"]} />
      <Autor />
    </Bitacora>
  );
}
