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
          Ingeniero de Software · Frontend e IoT
        </span>
        <h1>
          Guillermo Vásquez
          <span className="role">Encuentro la falla entre el dispositivo y la pantalla.</span>
        </h1>
        <p className="hero-lead">
          Desarrollo aplicaciones web con Angular y TypeScript y conecto el ESP32 con servicios en la nube. Llego con más de 10 años diagnosticando fallas en sistemas de energía críticos, y depuro código con el mismo método.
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
            Escríbeme
          </a>
        </div>
      </div>
      <div className="scroll-cue">Desliza</div>
    </header>
  );
}
