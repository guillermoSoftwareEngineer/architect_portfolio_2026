"use client";

export default function Hero() {
  const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      window.scrollTo({
        top: el.offsetTop - 60,
        behavior: "smooth",
      });
    }
  };

  return (
    <header className="hero" id="hero">
      <div className="hero-inner">
        <span className="badge">
          <i />
          Busco mi primer empleo en software
        </span>
        <h1>
          Guillermo Vásquez
          <span className="role">Ingeniero de Software con experiencia en sistemas electrónicos</span>
        </h1>
        <p className="hero-lead">
          Desarrollo aplicaciones web con Angular y TypeScript, y proyectos IoT con ESP32. Mis años en electrónica me ayudan a entender el equipo que hay detrás del código.
        </p>
        <div className="cta-row">
          <a
            className="btn btn-primary"
            href={`${basePath}/#projects`}
            onClick={(e) => handleScrollTo(e, "projects")}
          >
            <i className="fas fa-folder-open" />
            Ver mi proyecto
          </a>
          <a
            className="btn btn-ghost"
            href={`${basePath}/#contact`}
            onClick={(e) => handleScrollTo(e, "contact")}
          >
            Contactarme
          </a>
        </div>
      </div>
      <div className="scroll-cue">Scroll</div>
    </header>
  );
}
