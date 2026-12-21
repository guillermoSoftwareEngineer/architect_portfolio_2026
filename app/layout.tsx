import type { Metadata } from "next";
import "./globals.css";
import { SITE_URL, SITE_TITLE, SITE_DESCRIPTION, pageMetadata } from "@/lib/site";

const jsonLdPerson = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Guillermo Vásquez",
  "jobTitle": "Ingeniero de Software",
  "description": SITE_DESCRIPTION,
  "url": SITE_URL,
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Soacha",
    "addressCountry": "CO"
  },
  "sameAs": [
    "https://www.linkedin.com/in/guillermovasbendev",
    "https://github.com/guillermoSoftwareEngineer"
  ]
};

const jsonLdWebSite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Portafolio Técnico - Guillermo Vásquez",
  "url": SITE_URL,
};

const homeMetadata = pageMetadata({
  path: "/",
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
});

export const metadata: Metadata = {
  ...homeMetadata,
  // URL completa con basePath: las rutas relativas se resuelven con esta base.
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    template: "%s | Guillermo Vásquez",
    default: SITE_TITLE,
  },
  icons: {
    icon: "/architect_portfolio_2026/images/favicon.png",
    shortcut: "/architect_portfolio_2026/images/favicon.png",
    apple: "/architect_portfolio_2026/images/favicon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&family=Fira+Code:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdPerson) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
