import type { ReactNode } from "react";
import Link from "next/link";
import Footer from "./Footer";
import ImageLightbox from "./ImageLightbox";
import Navbar from "./Navbar";
import { CAPTURAS, type CapturaId } from "@/lib/capturasEsp32";

const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";

/** Marco común de las páginas del caso ESP32: mismos fondos, ancho y cabecera que las demás bitácoras. */
export function Bitacora({ etiqueta, tema, titulo, entrada, children }: {
  etiqueta: string;
  tema: string;
  titulo: string;
  entrada: string;
  children: ReactNode;
}) {
  return (
    <main id="top" style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)" }}>
      <div className="dot-grid" />
      <div className="stage-glow" />
      <div className="vignette" />
      <div className="noise" />

      <Navbar />

      <article className="wrap bitacora">
        <header>
          <Link href="/" className="bitacora-volver">
            <i className="fas fa-arrow-left" aria-hidden="true" /> Volver al Portafolio
          </Link>
          <div className="bitacora-etiquetas">
            <span className="badge"><i /> {etiqueta}</span>
            <span className="bitacora-tema">{tema}</span>
          </div>
          <h1>{titulo}</h1>
          <p className="bitacora-entrada">{entrada}</p>
        </header>
        {children}
      </article>

      <Footer />
    </main>
  );
}

/** Bloque con el título en dos tonos, como en el resto del sitio. */
export function Seccion({ id, blanco, azul, children }: { id: string; blanco: string; azul: string; children: ReactNode }) {
  return (
    <section className="about-block" id={id}>
      <h2><span className="tt-w">{blanco}</span> <span className="tt-b">{azul}</span></h2>
      {children}
    </section>
  );
}

export function Captura({ id, pie }: { id: CapturaId; pie?: string }) {
  const [width, height, alt] = CAPTURAS[id];
  return (
    <figure className="captura" style={{ maxWidth: width }}>
      <ImageLightbox src={`${basePath}/images/esp32/${id}.webp`} alt={alt} width={width} height={height} />
      {pie && <figcaption>{pie}</figcaption>}
    </figure>
  );
}

/** En celular cada fila se apila como una ficha; los "role" conservan la tabla para el lector de pantalla. */
export function Tabla({ titulo, columnas, filas }: { titulo: string; columnas: string[]; filas: ReactNode[][] }) {
  return (
    <table className="tabla" role="table" aria-label={titulo}>
      <thead role="rowgroup">
        <tr role="row">{columnas.map((c) => <th key={c} role="columnheader" scope="col">{c}</th>)}</tr>
      </thead>
      <tbody role="rowgroup">
        {filas.map((fila, f) => (
          <tr key={f} role="row">
            {fila.map((celda, c) => <td key={c} role="cell" data-columna={columnas[c]}><span>{celda}</span></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Terminal({ titulo, children }: { titulo: string; children: string }) {
  return (
    <div className="terminal">
      <div className="terminal-barra" aria-hidden="true"><b /><b /><b /><span>{titulo}</span></div>
      <pre><code>{children}</code></pre>
    </div>
  );
}

export function Externo({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

/** Enlace a otra página del sitio. Es un <a> normal, como en las tarjetas: evita precargas que fallan en el export. */
export function Interno({ href, children }: { href: string; children: ReactNode }) {
  return <a href={`${basePath}${href}`}>{children}</a>;
}

/** Navegación entre las dos partes. Usa role y no <nav>, porque globals.css reserva "nav" para el menú fijo. */
export function Serie({ anterior, siguiente }: { anterior?: [string, string]; siguiente?: [string, string] }) {
  return (
    <div className="serie" role="navigation" aria-label="Partes de este caso">
      {anterior && (
        <a href={`${basePath}${anterior[0]}`} rel="prev">
          <small><i className="fas fa-arrow-left" aria-hidden="true" /> Anterior</small>{anterior[1]}
        </a>
      )}
      {siguiente && (
        <a href={`${basePath}${siguiente[0]}`} rel="next" className="serie-siguiente">
          <small>Siguiente <i className="fas fa-arrow-right" aria-hidden="true" /></small>{siguiente[1]}
        </a>
      )}
    </div>
  );
}

export function Autor() {
  return (
    <div className="bitacora-autor">
      <p>Autor: Guillermo Vásquez</p>
      <small>Ingeniero de Software</small>
      <p className="bitacora-enlaces">
        <Interno href="/#about">Conoce mi perfil</Interno>
        <Interno href="/#projects">Ver mis proyectos</Interno>
        <Interno href="/build-logs/esp32-rfid">Bitácora: control de acceso RFID con ESP32</Interno>
      </p>
    </div>
  );
}
