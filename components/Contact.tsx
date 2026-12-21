export default function Contact() {
  return (
    <section className="solid contact" id="contact">
      <div className="wrap">
        <span className="sec-tag">Disponible · Soacha (Bogotá)</span>
        <h2>
          <span className="tt-w">¿Tu producto vive entre</span> <span className="tt-b">un dispositivo y una pantalla?</span>
        </h2>
        <p>
          Busco sumarme a un equipo como desarrollador frontend con Angular, de IoT con ESP32 o de integración hardware-software. Puedes revisar mi código y mis bitácoras antes de escribirme.
        </p>
        <div className="socials">
          <a
            className="li"
            href="https://www.linkedin.com/in/guillermovasbendev"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <i className="fab fa-linkedin-in" />
          </a>
          <a
            className="gh"
            href="https://github.com/guillermoSoftwareEngineer"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <i className="fab fa-github" />
          </a>
          <a
            className="em"
            href="mailto:guillermovasbendev@gmail.com"
            aria-label="Email"
          >
            <i className="fas fa-envelope" />
          </a>
        </div>
        
        <a className="btn btn-primary" href="mailto:guillermovasbendev@gmail.com">
          <i className="fas fa-paper-plane" />
          Escríbeme
        </a>

        <p className="contact-email">
          <a href="mailto:guillermovasbendev@gmail.com">guillermovasbendev@gmail.com</a>
        </p>
      </div>
    </section>
  );
}
