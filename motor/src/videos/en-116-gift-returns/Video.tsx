import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-116-gift-returns/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { CambioRegalo, portadaCambioRegalo, type EstadoCambioRegalo } from "../../kit3d/objetos/CambioRegalo";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Returns after Christmas: does the store have to take the gift back?
// World: the box with the sweater that doesn't fit, the store, the gift receipt and the 30-day calendar.
// Adapted from 139-cambio-de-regalo with US rules.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  politica: r.f(1),
  plazo: r.w(1, "deadline"),
  ley: r.f(2),
  talle: r.w(2, "wrong"),
  hoy: r.f(3),
  fecha: r.w(3, "deadline"),
  tags: r.f(4),
  sin: r.f(5),
  credito: r.w(5, "credit"),
  ny: r.f(6),
  treinta: r.w(6, "thirty"),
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
/** Visible between `a` and `b`, with a short entry and exit. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 2, 0],
    [a + 7, 1],
    [b - 6, 1],
    [b, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 5.5, 15.5], mira: [0, 2.1, 0], fov: 34 },
  { f: E.politica - 4, pos: [1, 4.5, 14.5], mira: [0, 2.1, 0], fov: 34 },
  { f: E.politica + 12, pos: [0, 3.6, 16], mira: [0, 1.8, 0], fov: 34 },
  { f: E.ley - 4, pos: [-2, 3.4, 15], mira: [0, 1.8, 0], fov: 34 },
  { f: E.ley + 12, pos: [1.5, 3, 14], mira: [0, 1.8, 0], fov: 34 },
  { f: E.hoy - 4, pos: [1.5, 2.6, 13.5], mira: [0, 1.8, 0], fov: 34 },
  { f: E.hoy + 12, pos: [0, 2.6, 14], mira: [0, 1.8, 0], fov: 34 },
  { f: E.tags - 4, pos: [-1, 3, 14], mira: [0, 1.9, 0], fov: 34 },
  { f: E.tags + 12, pos: [0.5, 4.5, 13.5], mira: [0, 2.0, 0], fov: 34 },
  { f: E.sin - 4, pos: [0, 4, 13.5], mira: [0, 2.0, 0], fov: 34 },
  { f: E.sin + 12, pos: [-1, 2.8, 13], mira: [0, 1.8, 0], fov: 34 },
  { f: E.ny - 4, pos: [0, 2.8, 14], mira: [0, 1.9, 0], fov: 34 },
  { f: E.ny + 12, pos: [-1.5, 3, 15.5], mira: [0, 2.0, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [0, 2.6, 15], mira: [0, 2.0, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [1, 4.5, 15.5], mira: [0, 2.0, 0], fov: 34 },
  { f: DURACION, pos: [0, 5.5, 15.5], mira: [0, 2.1, 0], fov: 34 },
];

const estado = (frame: number): EstadoCambioRegalo => {
  const inicio = k(frame, [
    [E.politica - 6, 1],
    [E.politica, 0],
  ]);
  const cierre = k(frame, [
    [E.cta - 2, 0],
    [E.cta + 7, 1],
  ]);
  return {
    frame,
    regalo: Math.max(inicio, entre(frame, E.tags, E.sin), cierre),
    abre: k(frame, [
      [0, 0.25],
      [20, 1],
    ]),
    sube: k(frame, [
      [0, 0.55],
      [26, 1],
    ]),
    local: Math.max(entre(frame, E.politica, E.plazo), entre(frame, E.ley, E.hoy), entre(frame, E.pregunta, E.cta)),
    ticket: Math.max(entre(frame, E.hoy, E.fecha), entre(frame, E.sin, E.ny)),
    almanaque: Math.max(entre(frame, E.plazo, E.ley), entre(frame, E.fecha, E.tags), entre(frame, E.ny, E.pregunta)),
    dias:
      frame < E.ny
        ? k(frame, [
            [E.plazo, 8],
            [E.ley, 16],
            [E.fecha, 18],
            [E.tags, 28],
          ])
        : k(frame, [
            [E.treinta, 0],
            [E.treinta + 45, 30],
          ]),
    paquete: 0,
    vuelta: 0,
    falla: 0,
  };
};

const DESTACAR = ["stuck", "policy", "deadline", "No", "federal", "wrong", "receipt", "tags", "box", "credit", "lowest", "York", "30", "proof", "Send"];
const CIFRAS: [string, string][] = [["thirty", "30"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 20, "pop", 0.4],
  [E.politica, "whoosh", 0.35],
  [E.plazo, "tic", 0.5],
  [E.ley, "whoosh", 0.35],
  [E.talle, "scratch", 0.4],
  [E.hoy, "sello", 0.45],
  [E.fecha, "tic", 0.5],
  [E.tags, "whoosh", 0.35],
  [E.sin, "pop", 0.45],
  [E.credito, "boing", 0.3],
  [E.ny, "whoosh", 0.35],
  [E.treinta, "ding", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const GiftReturnsEn116: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="plata">
        <Camara tomas={TOMAS} />
        <CambioRegalo e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Wrong size?", "You could be", "*STUCK*"]} hasta={E.politica - 4} />
      <Chip desde={E.politica + 4} hasta={E.ley} x={540} y={340}>
        Each store sets <span style={{ color: ACENTO }}>its own policy</span>
      </Chip>
      <Chip desde={E.ley + 4} hasta={E.hoy} x={540} y={340} color={ROJO}>
        <span style={{ color: ROJO }}>No federal law:</span> wrong size
      </Chip>
      <Chip desde={E.hoy + 4} hasta={E.tags} x={540} y={340}>
        Ask for the <span style={{ color: ACENTO }}>gift receipt</span>
      </Chip>
      <Chip desde={E.fecha - 4} hasta={E.tags} x={540} y={470} color={VERDE}>
        Check the <span style={{ color: VERDE }}>deadline</span>
      </Chip>
      <Chip desde={E.tags + 4} hasta={E.sin} x={540} y={340} color={VERDE}>
        <span style={{ color: VERDE }}>Tags + box + ID</span>
      </Chip>
      <Chip desde={E.sin + 4} hasta={E.ny} x={540} y={340} color={ROJO}>
        No receipt: often <span style={{ color: ROJO }}>store credit</span>
      </Chip>
      <Chip desde={E.credito + 6} hasta={E.ny} x={540} y={470}>
        at <span style={{ color: ACENTO }}>lowest price</span>
      </Chip>
      <Chip desde={E.ny + 4} hasta={E.pregunta} x={540} y={340}>
        New York, <span style={{ color: ACENTO }}>no posted policy</span>
      </Chip>
      <Chip desde={E.treinta} hasta={E.pregunta} x={540} y={495} color={VERDE}>
        <span style={{ color: VERDE, fontSize: 96 }}>30 days</span>
      </Chip>
      <Chip desde={E.treinta + 12} hasta={E.pregunta} x={540} y={640}>
        unused, undamaged + proof
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        Return refused? <span style={{ color: VERDE }}>YES</span> / <span style={{ color: ROJO }}>NO</span>
      </Chip>
      <Fuente3D desde={E.politica} hasta={E.sin} texto="Washington State Attorney General" />
      <Fuente3D desde={E.sin} hasta={E.ny} texto="FTC" />
      <Fuente3D desde={E.ny} hasta={E.pregunta} texto="New York Department of State" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to whoever bought the wrong size"
        guardar="Save: gift receipt, deadline, tags, ID"
        comentar="Return refused? Yes or no?"
      />
      <Audio src={staticFile("en-116-gift-returns/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 6, 16], mira: [0, 2.6, 0], fov: 34 }];
export const PortadaEn116: React.FC = () => (
  <Portada arriba="wrong size? you could be" grande="STUCK" sello="GIFT RETURNS" colorSello={C.azul} numero={116}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <CambioRegalo e={portadaCambioRegalo()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
