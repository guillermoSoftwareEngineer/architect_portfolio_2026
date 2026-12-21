# Portafolio de Guillermo Vásquez

Soy Guillermo Vásquez, Ingeniero de Software con experiencia en sistemas electrónicos. Este es el código de mi portafolio, donde muestro mis proyectos y documento cómo los construí.

**[Ver el sitio](https://guillermosoftwareengineer.github.io/architect_portfolio_2026/)**

![Portada del portafolio](public/og-image.png)

## Qué encontrarás

- **Sistema RFID con ESP32:** control de acceso con tarjetas simulado en Wokwi, backend en Google Apps Script y registro en Google Sheets.
- **[Bitácora del proyecto](https://guillermosoftwareengineer.github.io/architect_portfolio_2026/build-logs/esp32-rfid):** decisiones, problemas, límites conocidos y diferencias con la versión 2.

## Tecnologías

| Uso | Herramienta |
|---|---|
| Sitio | Next.js, React y TypeScript |
| Estilos | CSS propio con variables |
| Escena 3D | three.js |
| Animación con scroll | GSAP |
| Diagramas | Mermaid |
| Publicación | GitHub Actions y GitHub Pages |

## Detalles de la implementación

- Las placas electrónicas están modeladas con código: la escena está en `components/ThreeScene.tsx` y cada placa en su archivo `components/*Model.ts`.
- Si el navegador no tiene WebGL, la página funciona completa sin la escena 3D.
- Las animaciones respetan la preferencia de movimiento reducido del sistema.

## Ejecutarlo en local

Necesitas Node.js 20.9 o superior.

```bash
git clone https://github.com/guillermoSoftwareEngineer/architect_portfolio_2026.git
cd architect_portfolio_2026
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Publicación

Cada `push` a `main` genera el sitio estático y lo publica en GitHub Pages. Para comprobar antes la misma compilación:

```bash
npm run build:gh
```

## Estructura

```text
app/          Páginas, bitácoras y metadatos
components/   Secciones de la página y escena 3D
content/      Contenido en MDX
lib/          Configuración del sitio y utilidades
public/       Imágenes y videos
```

## Contacto

[LinkedIn](https://www.linkedin.com/in/guillermovasbendev/) · [GitHub](https://github.com/guillermoSoftwareEngineer) · [guillermovasbendev@gmail.com](mailto:guillermovasbendev@gmail.com)
