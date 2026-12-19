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
            Soy ingeniero de software recién graduado, con más de 10 años en electrónica. Desarrollo con Angular y TypeScript, y construyo proyectos de IoT con ESP32. Documento qué funciona, qué falló y qué falta.
          </p>
        </article>
      </div>
    </section>
  );
}
