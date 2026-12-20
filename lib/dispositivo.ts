// Piezas del dispositivo RFID (hardware/BOM.md, versión 1), en el orden en que se separan.
// Las usan las etiquetas 3D y la lista en texto.
export const PIEZAS = [
  { id: "lcd", nombre: "LCD 16x2 I2C", funcion: "Muestra el estado" },
  { id: "rc522", nombre: "Lector RC522", funcion: "Lee la tarjeta RFID" },
  { id: "leds", nombre: "LED verde y rojo", funcion: "Indican acceso permitido o denegado" },
  { id: "buzzer", nombre: "Buzzer", funcion: "Aviso sonoro" },
  { id: "pulsador", nombre: "Pulsador", funcion: "Botón de entrada" },
  { id: "esp32", nombre: "ESP32 DevKit", funcion: "Procesa la lectura y envía el evento por WiFi" },
  { id: "protoboard", nombre: "Protoboard", funcion: "Base del montaje" },
] as const;

export type PiezaId = (typeof PIEZAS)[number]["id"];

export const NOTA_DISPOSITIVO = "Vista ilustrativa basada en la lista de materiales. No incluye cables ni resistencias.";
