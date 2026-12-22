import type { Metadata } from "next";

/** Única dirección oficial del sitio (GitHub Pages, con basePath incluido). */
export const SITE_URL = "https://guillermosoftwareengineer.github.io/architect_portfolio_2026";

export const SITE_NAME = "Guillermo Vásquez Portafolio";
export const SITE_TITLE = "Guillermo Vásquez | Ingeniero de Software";
export const SITE_DESCRIPTION =
  "Construyo soluciones que entienden tanto el hardware que las ejecuta como el software que las orquesta. Arquitecturas funcionales, eficientes y de bajo costo operativo, preparadas para escalar.";

/**
 * Devuelve la URL absoluta de una ruta del sitio.
 * Se arma a mano (no con metadataBase) para no perder /architect_portfolio_2026.
 */
export function absoluteUrl(path = "/"): string {
  const clean = path.replace(/^\/+/, "");
  // La portada lleva "/" final: es la dirección a la que GitHub Pages redirige.
  return `${SITE_URL}/${clean}`;
}

export const OG_IMAGE = {
  url: absoluteUrl("og-image.png"),
  width: 1200,
  height: 630,
  alt: "Guillermo Vásquez — Ingeniero de Software",
};

/**
 * Metadatos por página: URL canónica y Open Graph propios.
 * Open Graph se reemplaza completo entre segmentos, por eso se repite la imagen.
 */
export function pageMetadata({
  path,
  title,
  description,
  type = "website",
}: {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
}): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "es_ES",
      type,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
