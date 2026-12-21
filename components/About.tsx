export default function About() {
  return (
    <section className="solid" id="about">
      <div className="wrap" style={{ maxWidth: "880px" }}>
        <span className="sec-tag">
          <b>{"//"}</b> Sobre mí
        </span>
        <h2 className="sec-title">
          <span className="tt-w">Quién</span> <span className="tt-b">soy</span>
        </h2>
        
        <article className="about-block">
          <p>
            Soy Ingeniero de Software recién graduado y vivo en Bogotá, Colombia. Desarrollo con Angular y TypeScript, hice un proyecto IoT con ESP32 y construí este portafolio con Next.js y React. Antes trabajé más de 10 años en electrónica.
          </p>
        </article>
      </div>
    </section>
  );
}
