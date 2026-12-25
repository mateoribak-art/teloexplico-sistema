import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/139-cambio-de-regalo/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { CambioRegalo, portadaCambioRegalo, type EstadoCambioRegalo } from "../../kit3d/objetos/CambioRegalo";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Costumbres (después de Navidad): ¿están obligados a cambiarte el regalo?
// Mundo: la caja con el buzo que quedó chico, el local, el ticket, el almanaque de 30 días,
// el paquete de internet y el buzo fallado. Fuentes solo escritas en pantalla.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  local: r.f(1),
  noObliga: r.w(1, "obliga"),
  prometido: r.f(2),
  cumplir: r.w(2, "cumplir"),
  caba: r.f(3),
  treinta: r.w(3, "treinta"),
  internet: r.f(4),
  diez: r.w(4, "diez"),
  falla: r.f(5),
  seis: r.w(5, "seis"),
  ticket: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (frame: number, pares: [number, number][]) => {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [x, y] of pares) {
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};
/** Visible entre `a` y `b`, con entrada y salida cortas. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 2, 0],
    [a + 7, 1],
    [b - 6, 1],
    [b, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 5.5, 15.5], mira: [0, 2.1, 0], fov: 34 },
  { f: E.local - 4, pos: [1, 4.5, 14.5], mira: [0, 2.1, 0], fov: 34 },
  { f: E.local + 12, pos: [0, 3.6, 16], mira: [0, 1.8, 0], fov: 34 },
  { f: E.prometido - 4, pos: [-2, 3.4, 15], mira: [0, 1.8, 0], fov: 34 },
  { f: E.prometido + 12, pos: [0, 2.6, 14], mira: [0, 1.8, 0], fov: 34 },
  { f: E.caba - 4, pos: [1.5, 2.6, 13], mira: [0, 1.8, 0], fov: 34 },
  { f: E.caba + 12, pos: [-1.5, 3, 15], mira: [0, 2.0, 0], fov: 34 },
  { f: E.internet - 4, pos: [0, 2.4, 14], mira: [0, 2.0, 0], fov: 34 },
  { f: E.internet + 12, pos: [2, 5, 14], mira: [0, 1.7, 0], fov: 34 },
  { f: E.falla - 4, pos: [0.5, 4.5, 13.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.falla + 12, pos: [0, 3, 13], mira: [0, 2.3, 0], fov: 34 },
  { f: E.ticket - 4, pos: [-1, 3, 12.5], mira: [0, 2.3, 0], fov: 34 },
  { f: E.ticket + 12, pos: [0, 2.6, 13], mira: [0, 1.8, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [1, 2.8, 13.5], mira: [0, 1.8, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 6, 15], mira: [0, 2.0, 0], fov: 34 },
  { f: DURACION, pos: [0, 5.5, 15.5], mira: [0, 2.1, 0], fov: 34 },
];

const estado = (frame: number): EstadoCambioRegalo => {
  const inicio = k(frame, [
    [E.local - 6, 1],
    [E.local, 0],
  ]);
  const cierre = k(frame, [
    [E.pregunta - 2, 0],
    [E.pregunta + 7, 1],
  ]);
  return {
    frame,
    regalo: Math.max(inicio, entre(frame, E.falla, E.ticket), cierre),
    abre: k(frame, [
      [0, 0.25],
      [20, 1],
    ]),
    sube: k(frame, [
      [0, 0.55],
      [26, 1],
    ]),
    local: entre(frame, E.local, E.prometido),
    ticket: Math.max(entre(frame, E.prometido, E.caba), entre(frame, E.ticket, E.pregunta)),
    almanaque: entre(frame, E.caba, E.internet),
    dias: k(frame, [
      [E.caba + 8, 0],
      [E.internet - 14, 30],
    ]),
    paquete: entre(frame, E.internet, E.falla),
    vuelta: k(frame, [
      [E.diez, 0],
      [E.diez + 30, 1],
    ]),
    falla: k(frame, [
      [E.falla + 16, 0],
      [E.falla + 26, 1],
      [E.ticket, 1],
      [E.ticket + 2, 0],
    ]),
  };
};

const DESTACAR = ["obligados", "obliga", "cumplir", "30", "10", "6", "ticket", "no", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["treinta", "30"],
  ["diez", "10"],
  ["seis", "6"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 20, "pop", 0.4],
  [E.local, "whoosh", 0.35],
  [E.noObliga, "scratch", 0.4],
  [E.prometido, "whoosh", 0.35],
  [E.cumplir, "ding", 0.45],
  [E.caba, "whoosh", 0.35],
  [E.treinta, "tic", 0.5],
  [E.internet, "whoosh", 0.35],
  [E.diez, "boing", 0.3],
  [E.falla, "whoosh", 0.35],
  [E.falla + 16, "scratch", 0.35],
  [E.seis, "ding", 0.4],
  [E.ticket, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const CambioRegalo3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <CambioRegalo e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["No siempre", "te lo tienen que", "*CAMBIAR*"]} hasta={E.local - 4} />
      <Chip desde={E.local + 4} hasta={E.prometido} x={540} y={340}>
        En un local y <span style={{ color: ACENTO }}>sin falla</span>
      </Chip>
      <Chip desde={E.noObliga - 8} hasta={E.prometido} x={540} y={470} color={ROJO}>
        Ley nacional: <span style={{ color: ROJO }}>NO obliga</span>
      </Chip>
      <Chip desde={E.prometido + 4} hasta={E.caba} x={540} y={340}>
        ¿Cambio en el ticket o cartel?
      </Chip>
      <Chip desde={E.cumplir - 8} hasta={E.caba} x={540} y={470} color={VERDE}>
        Tienen que <span style={{ color: VERDE }}>CUMPLIR ✓</span>
      </Chip>
      <Chip desde={E.caba + 4} hasta={E.internet} x={540} y={340}>
        Comprado en <span style={{ color: ACENTO }}>CABA</span>
      </Chip>
      <Chip desde={E.treinta} hasta={E.internet} x={540} y={470} color={VERDE}>
        <span style={{ color: VERDE, fontSize: 96 }}>30 días</span> desde la compra
      </Chip>
      <Chip desde={E.internet + 4} hasta={E.falla} x={540} y={340}>
        Por internet: <span style={{ color: ACENTO }}>quien compró</span>
      </Chip>
      <Chip desde={E.diez} hasta={E.falla} x={540} y={470} color={VERDE}>
        <span style={{ color: VERDE, fontSize: 96 }}>10 días</span> para arrepentirse
      </Chip>
      <Chip desde={E.falla + 4} hasta={E.ticket} x={540} y={340} color={ROJO}>
        Nuevo y <span style={{ color: ROJO }}>fallado</span>
      </Chip>
      <Chip desde={E.seis} hasta={E.ticket} x={540} y={470} color={VERDE}>
        <span style={{ color: VERDE, fontSize: 96 }}>6 meses</span> de garantía
      </Chip>
      <Chip desde={E.ticket + 4} hasta={E.pregunta} x={540} y={340}>
        Primero: <span style={{ color: ACENTO }}>pedí el ticket</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿No te lo cambiaron? <span style={{ color: VERDE }}>SÍ</span> / <span style={{ color: ROJO }}>NO</span>
      </Chip>
      <Fuente3D desde={E.local} hasta={E.caba} texto="Defensa del Consumidor · Ley 24.240" />
      <Fuente3D desde={E.caba} hasta={E.internet} texto="Ley 3.281 CABA (no perecederos)" />
      <Fuente3D desde={E.internet} hasta={E.ticket} texto="Ley 24.240, arts. 34 y 11" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que le erró al talle"
        guardar="Guardalo: web 10 días · CABA 30 · falla 6 meses"
        comentar="¿Te lo rebotaron: sí o no?"
      />
      <Audio src={staticFile("139-cambio-de-regalo/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 6, 16], mira: [0, 2.6, 0], fov: 34 }];
export const Portada139: React.FC = () => (
  <Portada arriba="el regalo: no siempre lo tienen que" grande="CAMBIAR" sello="OJO" colorSello={C.azul} numero={139}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <CambioRegalo e={portadaCambioRegalo()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
