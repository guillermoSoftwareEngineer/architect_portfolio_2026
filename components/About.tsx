export default function About() {
  return (
    <section className="solid" id="about">
      <div className="wrap" style={{ maxWidth: "880px" }}>
        <span className="sec-tag">
          <b>{"//"}</b> Sobre mí
        </span>
        <h2 className="sec-title">
          <span className="tt-w">Mi Filosofía</span> <span className="tt-b">de Ingeniería</span>
        </h2>
        
        <article className="about-block">
          <p>
            Soy Guillermo Vásquez, Ingeniero de Software. Antes de dedicarme al software pasé más de una década en la electrónica, diagnosticando sistemas de energía que protegen operaciones críticas.
          </p>
          <p>
            Ahí descubrí lo que me mueve: entender cómo funcionan las cosas por dentro. Esa curiosidad me llevó a la Ingeniería de Software, donde hoy desarrollo aplicaciones web y proyectos IoT.
          </p>
          <p>
            Mi punto fuerte es ver el sistema completo: entiendo tanto el hardware como el software que lo controla, y abordo cada problema con el hábito de planificar antes de ejecutar.
          </p>
          <p>
            Me interesan especialmente la inteligencia artificial y los sistemas que conectan el mundo físico con el digital.
          </p>
        </article>
      </div>
    </section>
  );
}
