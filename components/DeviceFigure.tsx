import { NOTA_DISPOSITIVO, PIEZAS } from "@/lib/dispositivo";

// Imagen y lista del dispositivo RFID. Se ven en celular, sin WebGL y con movimiento
// reducido; con el modelo 3D quedan solo para lectores de pantalla (ver globals.css).
export default function DeviceFigure() {
  const basePath = process.env.__NEXT_ROUTER_BASEPATH || "";
  return (
    <figure className="device-figure">
      <img
        src={`${basePath}/images/dispositivo-rfid-separado.webp`}
        alt="Dispositivo RFID separado en sus piezas: pantalla LCD, lector RC522, ESP32, LED verde y rojo, buzzer y pulsador sobre una protoboard"
        width={1000}
        height={1121}
        loading="lazy"
      />
      <figcaption>
        <strong>Dispositivo RFID con ESP32</strong>
        <span>{NOTA_DISPOSITIVO}</span>
      </figcaption>
      <ol className="num-list">
        {PIEZAS.map((p) => (
          <li key={p.id}>
            <strong>{p.nombre}:</strong> {p.funcion}
          </li>
        ))}
      </ol>
    </figure>
  );
}
