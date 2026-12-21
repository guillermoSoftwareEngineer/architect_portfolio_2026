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
          Disponible para proyectos de frontend e IoT
        </span>
        <h1>
          Guillermo Vásquez
          <span className="role">Ingeniero de Software con experiencia en sistemas electrónicos</span>
        </h1>
        <p className="hero-lead">
          Construyo software que entiende el hardware donde se ejecuta. Desarrollo aplicaciones web con Angular y TypeScript y sistemas IoT con ESP32, convirtiendo limitaciones físicas y de presupuesto en soluciones funcionales.
        </p>
        <div className="cta-row">
          <a
            className="btn btn-primary"
            href={`${basePath}/#projects`}
            onClick={(e) => handleScrollTo(e, "projects")}
          >
            <i className="fas fa-folder-open" />
            Ver proyectos
          </a>
          <a
            className="btn btn-ghost"
            href={`${basePath}/#contact`}
            onClick={(e) => handleScrollTo(e, "contact")}
          >
            Hablemos de Ingeniería
          </a>
        </div>
      </div>
      <div className="scroll-cue">Scroll</div>
    </header>
  );
}
