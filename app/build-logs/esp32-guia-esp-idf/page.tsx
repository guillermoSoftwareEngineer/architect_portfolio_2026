import { Autor, Bitacora, Captura, Externo, Interno, Seccion, Serie, Tabla } from "@/components/Bitacora";
import { absoluteUrl, pageMetadata, SITE_URL } from "@/lib/site";

const PATH = "/build-logs/esp32-guia-esp-idf";
const CASO = "/build-logs/esp32-diagnostico";
const TITULO = "Guía: instalar ESP-IDF en VS Code y probar un ESP32";
const DESCRIPCION =
  "Instalación de ESP-IDF v6.1.1 en VS Code sobre Windows, controlador CH343SER para el chip CH9102 y primera carga de hello_world en un ESP32, con capturas.";

const ENLACES = {
  controlador: "https://www.wch-ic.com/downloads/CH343SER_ZIP.html",
  instalador: "https://dl.espressif.com/dl/eim/",
  vscode: "https://code.visualstudio.com/",
  esptool: "https://docs.espressif.com/projects/esptool/en/latest/troubleshooting.html",
};

const INDICE = [
  ["extension", "Instalar la extensión"],
  ["esp-idf", "Instalar ESP-IDF"],
  ["proceso", "Qué ocurre al instalar"],
  ["vincular", "Vincular con VS Code"],
  ["placa", "Conectar la placa"],
  ["proyecto", "Crear el proyecto"],
  ["cargar", "Compilar y cargar"],
  ["probar", "Probar"],
  ["problemas", "Si algo falla"],
  ["recursos", "Recursos"],
];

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

export default function GuiaEspIdf() {
  return (
    <Bitacora
      etiqueta="Guía paso a paso"
      tema="ESP-IDF & VS Code"
      titulo={TITULO}
      entrada="Los pasos que seguí para compilar y cargar un primer programa en un ESP32 desde Windows, en el orden en que recomiendo hacerlos."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Seccion id="contenido" blanco="Contenido" azul="de la guía">
        <div role="navigation" aria-label="Contenido de la guía">
          <ol className="num-list indice">
            {INDICE.map(([id, nombre]) => <li key={id}><a href={`#${id}`}>{nombre}</a></li>)}
          </ol>
        </div>
        <Tabla
          titulo="Entorno utilizado"
          columnas={["Componente", "Detalle"]}
          filas={[
            ["Sistema operativo", "Windows"],
            ["Editor", <Externo key="v" href={ENLACES.vscode}>Visual Studio Code</Externo>],
            ["Extensión", "ESP-IDF v2.3.0, de Espressif Systems"],
            ["Framework", <>ESP-IDF v6.1.1, instalado en <code>C:\esp</code></>],
            ["Placa", "ESP32 DevKit con chip USB CH9102"],
            ["Cable", "USB-C a USB-C"],
          ]}
        />
        <p>En algunas capturas eliminé rutas y nombres personales; los espacios vacíos se deben a eso.</p>
      </Seccion>

      <Seccion id="extension" blanco="01 Instalar" azul="la extensión">
        <p>
          Con <Externo href={ENLACES.vscode}>Visual Studio Code</Externo>{" "}instalado, abrí la vista de extensiones y busqué &quot;esp&quot;. La correcta se llama ESP-IDF y la publica Espressif Systems, el fabricante del chip. Conviene fijarse en el editor: hay varias con nombres parecidos.
        </p>
        <Captura id="s02-1-marketplace" />
        <p>
          Mi carpeta estaba en modo restringido y VS Code preguntó si confiaba en ella. Como la carpeta era mía, elegí &quot;Trust Workspace &amp; Install&quot;.
        </p>
        <Captura id="s02-2-confiar-instalar" />
        <p>
          La extensión también avisó de que no había un proyecto ESP-IDF en la carpeta. Es lo esperable si aún no se ha creado ninguno. Pulsé &quot;Activate Anyway&quot;.
        </p>
        <Captura id="s02-3-activate-anyway" />
      </Seccion>

      <Seccion id="esp-idf" blanco="02 Instalar" azul="ESP-IDF">
        <p>
          La extensión no incluye el framework: son dos instalaciones distintas. Abrí la paleta de comandos con <code>Ctrl + Shift + P</code> (también sirve <code>F1</code>) y ejecuté &quot;ESP-IDF: Open ESP-IDF Installation Manager&quot;.
        </p>
        <Captura id="s03-1-comando-instalador" />
        <p>
          El instalador no estaba en mi equipo, así que la extensión preguntó desde dónde descargarlo. Elegí Github. También se puede bajar por separado desde la <Externo href={ENLACES.instalador}>página del instalador de ESP-IDF</Externo>.
        </p>
        <Captura id="s03-2-elegir-github" />
        <p>En la pantalla de bienvenida pulsé &quot;Start Installation&quot;.</p>
        <Captura id="s03-3-bienvenida" />
        <p>
          Antes de empezar, el instalador resume lo que hará: versión v6.1.1, carpeta <code>C:\esp</code>, 3,34 GB y un tiempo estimado de 10 a 45 minutos. Es el momento de comprobar la versión y el espacio en disco.
        </p>
        <Captura id="s03-4-ready-to-install" />
      </Seccion>

      <Seccion id="proceso" blanco="03 Qué ocurre" azul="al instalar">
        <p>El proceso avanza en tres pasos. El último, Installing, se divide en ocho etapas.</p>
        <Tabla
          titulo="Pasos generales de la instalación"
          columnas={["Paso", "Qué hace"]}
          filas={[
            ["1. Download", "Descarga el paquete completo"],
            ["2. Extract", "Descomprime el paquete"],
            ["3. Installing", "Instala ESP-IDF en ocho etapas"],
          ]}
        />
        <Tabla
          titulo="Etapas del paso Installing"
          columnas={["Etapa", "Qué hace"]}
          filas={[
            ["1. Check", "Revisa los requisitos del sistema"],
            ["2. Prerequisites", "Instala las dependencias"],
            ["3. Download", "Obtiene ESP-IDF; en mi caso, lo copió del paquete ya descargado"],
            ["4. Extract", "Extrae los archivos"],
            ["5. Tools", "Instala las herramientas"],
            ["6. Python", "Prepara Python"],
            ["7. Configure", "Configura el entorno"],
            ["8. Complete", "Finaliza la instalación"],
          ]}
        />
        <p>
          Recomiendo desplegar &quot;Installation Log&quot;: si algo se detiene, el registro da más información que la barra de progreso.
        </p>
        <Captura id="s04-1-ocho-etapas" />
        <p>
          Al terminar, el instalador pregunta si se conserva el paquete descargado. &quot;Keep&quot; permite reinstalar o reparar sin volver a descargarlo; &quot;Delete&quot; libera ese espacio. Yo lo conservé.
        </p>
        <Captura id="s04-2-completa" />
      </Seccion>

      <Seccion id="vincular" blanco="04 Vincular" azul="con VS Code">
        <p>
          Falta indicarle a la extensión qué versión debe usar. En la paleta de comandos (<code>Ctrl + Shift + P</code>) ejecuté &quot;ESP-IDF: Select Current ESP-IDF Version&quot;.
        </p>
        <Captura id="s05-1-select-version" />
        <p>
          Apareció una sola opción, la v6.1.1 instalada en <code>C:\esp\v6.1.1\esp-idf</code>.
        </p>
        <Captura id="s05-2-elegir-v611" />
        <p>
          El aviso &quot;ESP-IDF has been configured&quot; confirma el vínculo. En la misma lista seguía &quot;No ESP-IDF Setups found&quot;, que ya había aparecido antes de instalar el framework.
        </p>
        <Captura id="s05-3-configurado" />
      </Seccion>

      <Seccion id="placa" blanco="05 Conectar" azul="la placa">
        <p>
          Aquí recomiendo instalar el controlador, antes de la primera carga. Yo lo hice después de siete intentos fallidos; lo cuento en el <Interno href={CASO}>caso de diagnóstico</Interno>.
        </p>
        <p>
          Mi placa usa un chip CH9102 para comunicarse por USB. Su fabricante, WCH, publica el <Externo href={ENLACES.controlador}>controlador CH343SER</Externo>. Recomiendo descargarlo solo desde esa página: un controlador se instala con permisos elevados en el sistema.
        </p>
        <ol className="num-list">
          <li>Descargar el ZIP desde la página del fabricante y extraerlo.</li>
          <li>Desconectar la placa.</li>
          <li>Abrir <code>SETUP.EXE</code> y comprobar que aparece <code>CH343SER.INF</code>.</li>
          <li>Pulsar &quot;INSTALL&quot; y esperar la confirmación.</li>
          <li>Conectar la placa.</li>
        </ol>
        <Captura id="s06-1-driver-ch343ser" />
        <p>El mensaje indica que el controlador quedó preinstalado, listo para cuando se conecte la placa.</p>
        <Captura id="s06-2-driver-instalado" />
        <p>
          Al conectarla, el Administrador de dispositivos debe mostrar el nombre del chip. En mi equipo apareció como &quot;USB-Enhanced-SERIAL CH9102 (COM5)&quot;. El número de puerto puede cambiar en otro equipo.
        </p>
        <Captura id="s06-3-puerto-ch9102" />
      </Seccion>

      <Seccion id="proyecto" blanco="06 Crear" azul="el proyecto">
        <p>
          Usé <code>hello_world</code>{" "}porque no añade incógnitas: si falla, es poco probable que el problema esté en el código. Desde la guía de la extensión pulsé &quot;ESP-IDF: New Project&quot;.
        </p>
        <Captura id="s07-1-new-project" />
        <p>La extensión pide elegir el framework. Seleccioné el que acababa de instalar.</p>
        <Captura id="s07-2-framework" />
        <p>
          En &quot;ESP-IDF Examples&quot;, dentro de &quot;get-started&quot;, elegí <code>hello_world</code>{" "}y pulsé &quot;Create project using template hello_world&quot;.
        </p>
        <Captura id="s07-3-hello-world" />
        <p>En el formulario usé estos valores:</p>
        <Tabla
          titulo="Valores del formulario de proyecto"
          columnas={["Campo", "Valor"]}
          filas={[
            ["Project Name", <code key="n">hello_world</code>],
            ["Project directory", <code key="d">c:\esp32</code>],
            ["Target", <code key="t">esp32</code>],
            ["Board", "ESP-WROVER-KIT 3.3V"],
            ["Serial port", <code key="s">COM5</code>],
          ]}
        />
        <p>
          En &quot;Board&quot; dejé la opción que ya venía seleccionada; mi placa es un DevKit, no una ESP-WROVER-KIT.
        </p>
        <Captura id="s07-4-formulario" />
        <p>Tras pulsar &quot;Create Project&quot;, la extensión confirmó la ruta y ofreció abrir el proyecto.</p>
        <Captura id="s07-5-creado" />
      </Seccion>

      <Seccion id="cargar" blanco="07 Compilar" azul="y cargar">
        <p>
          Al abrir el proyecto aparecieron tres avisos, de CMake Tools, Dev Containers y ESP-IDF. Se refieren a la configuración del editor; ninguno es un error de compilación. Lo que conviene revisar es la barra inferior: en mi caso, ESP-IDF v6.1.1, COM5 y esp32.
        </p>
        <Captura id="s08-1-proyecto-abierto" />
        <p>
          Desde esa barra, el icono de la llave compila, el del rayo carga el programa y el de la pantalla abre el monitor. Empecé por compilar. La terminal muestra el avance por pasos, aquí 483 de 510.
        </p>
        <Captura id="s08-2-compilando" />
        <p>
          &quot;Build Successful&quot; confirma que el código, el framework y las herramientas funcionan juntos. Todavía no dice nada sobre la placa.
        </p>
        <Captura id="s08-3-build-successful" />
        <p>
          Al iniciar la carga, la extensión pregunta el método. Elegí UART, el que corresponde a una placa conectada por su puerto serie USB. Si termina con &quot;Flash Done&quot;, se puede pasar a la prueba.
        </p>
        <Captura id="s08-4-metodo-uart" />
      </Seccion>

      <Seccion id="probar" blanco="08" azul="Probar">
        <p>Con el programa cargado, abrí el monitor de ESP-IDF:</p>
        <Captura id="s01-1-hello-world" />
        <Tabla
          titulo="Cómo leer la salida del monitor"
          columnas={["Lo que muestra", "Qué significa"]}
          filas={[
            [<code key="1">Hello world!</code>, "El programa se cargó y se está ejecutando"],
            [<code key="2">2 CPU core(s), WiFi/BT/BLE</code>, "El chip informa de dos núcleos y de sus funciones inalámbricas"],
            [<code key="3">silicon revision v3.1</code>, "Revisión del chip"],
            [<code key="4">Restarting in 10 seconds...</code>, "Cuenta regresiva del ejemplo antes de reiniciar"],
            [<>Advertencia amarilla de <code>spi_flash</code></>, "La placa tiene 4 MB de flash y el ejemplo está configurado para 2 MB. No impide que funcione"],
          ]}
        />
        <p>
          Esta prueba confirma la compilación, la carga y la respuesta del chip. No confirma el WiFi ni los pines: que el chip declare WiFi no equivale a haberlo probado.
        </p>
      </Seccion>

      <Seccion id="problemas" blanco="09 Si algo" azul="falla">
        <Tabla
          titulo="Síntomas y soluciones"
          columnas={["Síntoma", "Qué comprobar", "Qué funcionó en mi caso"]}
          filas={[
            [
              <Interno key="a" href={`${CASO}#usb-desconocido`}>La placa enciende, pero Windows muestra &quot;Dispositivo USB desconocido&quot;</Interno>,
              "Si la entrada cambia al desconectar la placa",
              "Girar 180° el conector del lado del ESP32 y reconectar",
            ],
            [
              <Interno key="b" href={`${CASO}#no-serial-data-received`}>Hay puerto COM, pero la carga falla con &quot;No serial data received&quot;</Interno>,
              "Si el puerto aparece con un nombre genérico o con el del chip",
              "Instalar CH343SER y reconectar la placa",
            ],
          ]}
        />
        <p>
          Para otros errores de carga, la <Externo href={ENLACES.esptool}>guía de solución de problemas de esptool</Externo> recoge otras causas y qué revisar.
        </p>
      </Seccion>

      <Seccion id="recursos" blanco="10" azul="Recursos">
        <Tabla
          titulo="Recursos"
          columnas={["Recurso", "Enlace"]}
          filas={[
            ["Controlador CH343SER para el CH9102 (WCH, fabricante)", ENLACES.controlador],
            ["Instalador de ESP-IDF (Espressif)", ENLACES.instalador],
            ["Visual Studio Code", ENLACES.vscode],
            ["Solución de problemas de esptool", ENLACES.esptool],
          ].map(([nombre, url]) => [nombre, <Externo key={url} href={url}>{url}</Externo>])}
        />
      </Seccion>

      <Serie anterior={[CASO, "Error No serial data received en ESP32: cómo lo resolví en Windows"]} />
      <Autor />
    </Bitacora>
  );
}
