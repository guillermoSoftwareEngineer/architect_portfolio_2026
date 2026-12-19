import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <div className="dot-grid" />
      <div className="stage-glow" />
      <div className="vignette" />
      <div className="noise" />

      <main className="not-found">
        <h1 className="tt-b">404</h1>
        <p>Esta página no existe o cambió de dirección.</p>
        <Link href="/" className="btn btn-primary">
          <i className="fas fa-arrow-left" aria-hidden="true" />
          Volver al portafolio
        </Link>
      </main>
    </>
  );
}
