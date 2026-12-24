const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";

export default function DiagnosticoCard() {
  return (
    <article className="p-card">
      <div className="p-head">
        <div>
          <span className="p-ver">Caso de diagnóstico</span>
          <h3>Del error al Hello World: diagnóstico de un ESP32</h3>
        </div>
        <div className="tags">
          <span>ESP-IDF</span>
          <span>VS Code</span>
          <span>ESP32</span>
          <span>Windows</span>
        </div>
      </div>

      <div className="p-body">
        <h4>01 El Problema</h4>
        <p>
          Windows no reconocía la placa. Cuando por fin apareció el puerto, la carga del programa falló siete veces.
        </p>

        <h4>02 El Diagnóstico</h4>
        <p>
          El programa compilaba, así que revisé por separado la conexión, el puerto y el controlador. El nombre del puerto mostraba que Windows usaba un controlador genérico.
        </p>

        <h4>03 El Resultado</h4>
        <p>
          Instalé el controlador del fabricante, reconecté la placa y el programa cargó en el siguiente intento.
        </p>

        <div className="p-links">
          <a className="p-btn demo" href={`${basePath}/build-logs/esp32-diagnostico`}>
            <i className="fas fa-magnifying-glass" />
            Leer el caso
          </a>
          <a className="p-btn logs" href={`${basePath}/build-logs/esp32-guia-esp-idf`}>
            <i className="fas fa-list-ol" />
            Guía paso a paso
          </a>
        </div>
      </div>
    </article>
  );
}
