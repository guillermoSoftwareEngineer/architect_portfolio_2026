"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

// Si el archivo de la escena no carga, la página sigue con la imagen del dispositivo.
function SinEscena() {
  useEffect(() => {
    document.documentElement.classList.add("no-3d");
    const hud = document.getElementById("boardHud");
    if (hud) hud.style.display = "none";
  }, []);
  return null;
}

// three.js se descarga aparte, para que el texto aparezca primero.
const ThreeScene = dynamic(
  () => import("./ThreeScene").catch(() => ({ default: SinEscena })),
  { ssr: false },
);

export default function ThreeBackground() {
  return (
    <>
      <div className="dot-grid" />
      <div className="stage-glow" />
      <div className="scene-wrapper">
        <ThreeScene />
      </div>
      <div className="vignette" />
      <div className="noise" />
    </>
  );
}
