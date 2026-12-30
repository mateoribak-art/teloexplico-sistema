import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-125-midnight-grapes/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Uvas, estadoPortadaUvas, type EstadoUvas } from "../../kit3d/objetos/Uvas";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Cocina (New Year's Eve): las doce uvas de medianoche.
// Mundo: el plato con las doce, el reloj de las doce, la garganta chiquita en corte, la uva cortada en cuatro
// y la mesa con el chico sentado y un grande al lado. Fuentes solo escritas en pantalla.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  doce: r.f(1),
  carrera: r.w(1, "racing"),
  garganta: r.f(2),
  tapon: r.w(2, "plug"),
  risa: r.f(3),
  tragos: r.w(3, "drinks"),
  regla: r.f(4),
  cuatro: r.w(4, "quarters"),
  largo: r.w(4, "lengthwise"),
  sentados: r.f(5),
  masticar: r.w(5, "chew"),
  ojo: r.f(6),
  llamar: r.w(6, "call"),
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

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 7, 13], mira: [0, 0.9, 0], fov: 34 },
  { f: E.doce - 4, pos: [0, 6.4, 12], mira: [0, 0.9, 0], fov: 34 },
  // el reloj de las doce
  { f: E.doce + 12, pos: [0, 2.8, 14.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.garganta - 4, pos: [0.6, 2.8, 14], mira: [0, 1.6, 0], fov: 34 },
  // la garganta en corte
  { f: E.garganta + 12, pos: [0, 4, 14], mira: [0, 1.7, 0], fov: 34 },
  { f: E.risa - 4, pos: [-1, 3.6, 12.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.risa + 12, pos: [1.5, 3, 14.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.regla - 4, pos: [0.6, 2.8, 14], mira: [0, 1.6, 0], fov: 34 },
  // el corte, desde arriba
  { f: E.regla + 12, pos: [0, 5.5, 13], mira: [0, 1.3, 0], fov: 34 },
  { f: E.sentados - 4, pos: [0, 10, 10.5], mira: [0, 1.1, 0], fov: 34 },
  // la mesa
  { f: E.sentados + 12, pos: [0, 4, 15.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.ojo - 4, pos: [1.5, 4, 14.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.ojo + 12, pos: [-2.5, 3.6, 13], mira: [-0.3, 1.6, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [-1.5, 4, 14], mira: [0, 1.5, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 9, 11.5], mira: [0, 0.6, 0], fov: 34 },
  { f: DURACION, pos: [0, 7, 13], mira: [0, 0.9, 0], fov: 34 },
];

const estado = (frame: number): EstadoUvas => ({
  frame,
  plato: k(frame, [
    [E.doce - 4, 1],
    [E.doce + 4, 0],
    [E.pregunta, 0],
    [E.pregunta + 8, 1],
  ]),
  reloj: k(frame, [
    [E.doce, 0],
    [E.doce + 10, 1],
    [E.garganta - 4, 1],
    [E.garganta + 2, 0],
    [E.risa, 0],
    [E.risa + 8, 1],
    [E.regla - 4, 1],
    [E.regla + 2, 0],
  ]),
  garganta: k(frame, [
    [E.garganta, 0],
    [E.garganta + 10, 1],
    [E.risa - 4, 1],
    [E.risa + 2, 0],
  ]),
  baja: k(frame, [
    [E.garganta + 8, 0],
    [E.tapon + 8, 1],
  ]),
  uva: k(frame, [
    [E.regla, 0],
    [E.regla + 8, 1],
    [E.sentados - 4, 1],
    [E.sentados + 2, 0],
  ]),
  corte: k(frame, [
    [E.regla + 10, 0],
    [E.cuatro + 4, 1],
  ]),
  abre: k(frame, [
    [E.cuatro + 2, 0],
    [E.cuatro + 16, 0.8],
  ]),
  semillas: 0,
  mesa: k(frame, [
    [E.sentados, 0],
    [E.sentados + 10, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 4, 0],
  ]),
});

const DESTACAR = ["choke", "twelve", "racing", "round", "plug", "cork", "laughing", "drinks", "four", "quarters", "lengthwise", "chew", "race", "nine", "Send"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 40, "pop", 0.35],
  [E.doce, "whoosh", 0.35],
  [E.doce + 30, "tic", 0.45],
  [E.carrera, "boing", 0.3],
  [E.garganta, "whoosh", 0.35],
  [E.tapon + 8, "scratch", 0.4],
  [E.risa, "whoosh", 0.35],
  [E.tragos, "pop", 0.4],
  [E.regla, "sello", 0.5],
  [E.cuatro + 2, "tic", 0.5],
  [E.largo, "ding", 0.4],
  [E.sentados, "whoosh", 0.35],
  [E.masticar, "pop", 0.4],
  [E.ojo, "sello", 0.45],
  [E.llamar, "ding", 0.4],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const GrapesEn125: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <Uvas e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Your 12 grapes", "could *CHOKE*", "someone"]} hasta={E.doce - 4} />
      <Chip desde={E.doce + 4} hasta={E.garganta} x={540} y={340}>
        <span style={{ color: ACENTO, fontSize: 96 }}>12</span> grapes · <span style={{ color: ACENTO, fontSize: 96 }}>12</span> chimes
      </Chip>
      <Chip desde={E.garganta + 4} hasta={E.tapon} x={540} y={340}>
        Round · smooth · <span style={{ color: ACENTO }}>soft</span>
      </Chip>
      <Chip desde={E.tapon} hasta={E.risa} x={540} y={340} color={ROJO}>
        Can plug like a <span style={{ color: ROJO }}>CORK</span>
      </Chip>
      <Chip desde={E.risa + 4} hasta={E.regla} x={540} y={340} color={ROJO}>
        Laughing + talking
      </Chip>
      <Chip desde={E.tragos} hasta={E.regla} x={540} y={480}>
        + a few drinks
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.sentados} x={540} y={340}>
        Under <span style={{ color: ACENTO, fontSize: 96 }}>4</span> years old
      </Chip>
      <Chip desde={E.cuatro} hasta={E.sentados} x={540} y={480} color={VERDE}>
        Quarters, <span style={{ color: VERDE }}>lengthwise</span>
      </Chip>
      <Chip desde={E.sentados + 4} hasta={E.ojo} x={540} y={340} color={VERDE}>
        Sit up <span style={{ color: VERDE }}>✓</span> Racing <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.masticar} hasta={E.ojo} x={540} y={480}>
        Chew each one
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        Can't cough, talk or breathe?
      </Chip>
      <Chip desde={E.llamar} hasta={E.pregunta} x={540} y={480} color={ROJO}>
        Call <span style={{ color: ROJO, fontSize: 96 }}>911</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        12 grapes: <span style={{ color: VERDE }}>YES</span> or <span style={{ color: ROJO }}>NO</span>?
      </Chip>
      <Fuente3D desde={E.garganta} hasta={E.pregunta} texto="CDC · USDA · Seattle Children's · MedlinePlus" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the grape buyer"
        guardar="Save: under 4, quarter lengthwise"
        comentar="12 grapes: yes or no?"
      />
      <Audio src={staticFile("en-125-midnight-grapes/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 8, 14], mira: [0, 2.1, 0], fov: 34 }];
export const PortadaEn125: React.FC = () => (
  <Portada arriba="your midnight grapes can" grande="CHOKE" sello="CUT THEM" colorSello={C.azul} numero={125}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Uvas e={estadoPortadaUvas()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
