export default function Approach() {
  return (
    <section className="solid" id="approach">
      <div className="wrap">
        <span className="sec-tag">
          <b>{"//"}</b> Enfoque
        </span>
        <h2 className="sec-title">
          <span className="tt-w">Cómo</span>{" "}
          <span className="tt-b">trabajo</span>
        </h2>
        <div className="approach-grid">

          {/* Bloque 1 */}
          <article className="a-card">
            <i className="fas fa-layer-group a-icon" />
            <h3>Sigo la señal completa</h3>
            <p>
              Antes de tocar una línea, reviso el camino entero: lector, red, backend y pantalla. Así no arreglo en la pantalla un error que nació en el dispositivo.
            </p>
          </article>

          {/* Bloque 2 */}
          <article className="a-card">
            <i className="fas fa-scale-balanced a-icon" />
            <h3>Uso lo más simple que resuelve</h3>
            <p>
              Elegí Apps Script y Google Sheets porque el volumen era bajo y no justificaba un servidor. Con más dispositivos, el paso siguiente es una base de datos.
            </p>
          </article>

          {/* Bloque 3 */}
          <article className="a-card">
            <i className="fas fa-book-open a-icon" />
            <h3>Escribo lo que falló</h3>
            <p>
              Mis bitácoras cuentan el error, la causa y lo que falta, para que quien llegue después no repita el diagnóstico.
            </p>
          </article>

        </div>
      </div>
    </section>
  );
}
