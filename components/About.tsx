export default function About() {
  return (
    <section className="solid" id="about">
      <div className="wrap" style={{ maxWidth: "880px" }}>
        <span className="sec-tag">
          <b>{"//"}</b> Sobre mí
        </span>
        <h2 className="sec-title">
          <span className="tt-w">Desarrollador con</span> <span className="tt-b">método de diagnóstico</span>
        </h2>
        
        <article className="about-block">
          <p>
            Vivo en Soacha, junto a Bogotá. Desarrollo con Angular y TypeScript, programo el ESP32 en C++ y armé este portafolio con Next.js, React y three.js. Me interesan los productos donde el software toca el mundo físico: un dispositivo, una red, una conexión que no siempre está.
          </p>
        </article>
      </div>
    </section>
  );
}
