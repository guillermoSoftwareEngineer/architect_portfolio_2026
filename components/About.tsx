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
            Soy Ingeniero de Software y vivo en Soacha, junto a Bogotá. Desarrollo con Angular y TypeScript, construyo sistemas IoT con ESP32 e hice este portafolio con Next.js y React. Mis más de 10 años en electrónica me dejaron un criterio: una falla no está resuelta hasta que se comprueba.
          </p>
        </article>
      </div>
    </section>
  );
}
