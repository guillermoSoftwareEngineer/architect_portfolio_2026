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
        <p className="sec-lead">
          Tres hábitos que aplico en cada proyecto.
        </p>
        <div className="approach-grid">

          {/* Bloque 1 */}
          <article className="a-card">
            <i className="fas fa-layer-group a-icon" />
            <h3>Sigo el dato completo</h3>
            <p>
              Reviso el recorrido desde la lectura del sensor hasta lo que ve el usuario en pantalla.
            </p>
          </article>

          {/* Bloque 2 */}
          <article className="a-card">
            <i className="fas fa-scale-balanced a-icon" />
            <h3>Empiezo simple</h3>
            <p>
              Prefiero una versión pequeña que funcione a una grande sin terminar.
            </p>
          </article>

          {/* Bloque 3 */}
          <article className="a-card">
            <i className="fas fa-book-open a-icon" />
            <h3>Cuento lo que falló</h3>
            <p>
              En mis bitácoras explico los errores, lo que aprendí y lo que falta.
            </p>
          </article>

        </div>
      </div>
    </section>
  );
}
