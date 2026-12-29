# Portafolio de Guillermo Vásquez

**[Ver el portafolio](https://guillermosoftwareengineer.github.io/architect_portfolio_2026/)**

Soy Guillermo Vásquez, Ingeniero de Software con experiencia en sistemas electrónicos. Este es el código de mi portafolio, donde muestro mis proyectos y documento cómo los construí.

[![Recorrido por la portada: una Raspberry Pi 5, un módulo OLED y el dispositivo RFID en 3D cambian al bajar por la página](.github/portada.webp)](https://guillermosoftwareengineer.github.io/architect_portfolio_2026/)

## Proyectos

| Proyecto | Qué hace | Más información |
|---|---|---|
| Sistema RFID con ESP32 | Control de acceso con tarjetas simulado en Wokwi, backend en Google Apps Script y registro en Google Sheets | [Bitácora](https://guillermosoftwareengineer.github.io/architect_portfolio_2026/build-logs/esp32-rfid) |
| Calculadora de Sistemas Eléctricos | Resuelve circuitos monofásicos, trifásicos y de corriente alterna, y muestra la fórmula aplicada | [Demo](https://guillermosoftwareengineer.github.io/calculadora2025/) y [bitácora](https://guillermosoftwareengineer.github.io/architect_portfolio_2026/build-logs/calculadora) |

## Tecnologías

| Uso | Herramienta |
|---|---|
| Sitio | Next.js, React y TypeScript |
| Estilos | CSS propio con variables |
| Escena 3D | three.js |
| Animación con scroll | GSAP |
| Diagramas | Mermaid |
| Publicación | GitHub Actions y GitHub Pages |

## Cómo está construido

Las placas electrónicas están modeladas con código: la escena está en `components/ThreeScene.tsx` y cada placa en su archivo `components/*Model.ts`. Si el navegador no tiene WebGL, la página funciona completa sin la escena 3D. Las animaciones respetan la preferencia de movimiento reducido del sistema.

| Carpeta | Contenido |
|---|---|
| `app/` | Páginas, bitácoras y metadatos |
| `components/` | Secciones de la página y escena 3D |
| `content/` | Contenido en MDX |
| `lib/` | Configuración del sitio y utilidades |
| `public/` | Imágenes y videos |

## Desarrollo y publicación

El proyecto necesita Node.js 20.9 o superior.

| Comando | Qué hace |
|---|---|
| `npm ci` | Instala las dependencias |
| `npm run dev` | Abre el entorno de desarrollo |
| `npm run build:gh` | Genera la misma compilación que se publica |

Cada cambio en `main` genera el sitio estático y lo publica en GitHub Pages.

## Contacto

Me puedes escribir a [guillermovasbendev@gmail.com](mailto:guillermovasbendev@gmail.com) o por [LinkedIn](https://www.linkedin.com/in/guillermovasbendev/). El resto de mi código está en [GitHub](https://github.com/guillermoSoftwareEngineer).
