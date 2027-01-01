import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-128-habit-21-days/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Habito, estadoPortadaHabito, type EstadoHabito } from "../../kit3d/objetos/Habito";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// New Year's resolutions: does a habit really take 21 days?
// World: a wall of 66 day tiles; inside view of the cue -> brain path that thickens with repetition.
// Source: Lally et al. 2010 (European Journal of Social Psychology), on screen only.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  pronto: r.w(0, "quit"),
  auto: r.f(1),
  repe: r.f(2),
  cafe: r.w(2, "coffee"),
  londres: r.f(3),
  tipico: r.f(4),
  sesenta: r.w(4, "sixty"),
  rango: r.f(5),
  ocho: r.w(5, "eighteen"),
  tope: r.w(5, "projected"),
  ojo: r.f(6),
  perdido: r.w(6, "missing"),
  guardar: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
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
// aparece en a, se va en b
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a, 0],
    [a + 9, 1],
    [b - 5, 1],
    [b, 0],
  ]);

const MIRA: [number, number, number] = [0, 1.2, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0.6, 1.4, 25], mira: [0, 1.5, 0], fov: 34 },
  { f: E.pronto, pos: [-0.2, 1.6, 23.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.auto + 8, pos: [0.4, 1.4, 20], mira: [0, 1.0, 0], fov: 34 },
  { f: E.repe + 14, pos: [-1.6, 1.0, 18], mira: [0, 0.8, 0], fov: 34 },
  { f: E.londres + 10, pos: [0.5, 1.4, 23], mira: MIRA, fov: 34 },
  { f: E.tipico + 10, pos: [-0.6, 1.4, 23], mira: MIRA, fov: 34 },
  { f: E.sesenta + 16, pos: [0.4, -0.2, 22], mira: [0, 1.1, 0], fov: 34 },
  { f: E.rango + 12, pos: [0, 1.4, 21], mira: [0, 1.0, 0], fov: 34 },
  { f: E.ojo + 12, pos: [0.8, 1.4, 23], mira: MIRA, fov: 34 },
  { f: E.perdido + 14, pos: [0.3, 1.8, 21], mira: [0, 1.3, 0], fov: 34 },
  { f: E.guardar + 14, pos: [-0.6, 1.4, 23], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0.4, 1.2, 22], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoHabito => {
  const enMuro1 = frame < E.auto;
  const enMuro2 = frame >= E.tipico && frame < E.rango;
  const dias = enMuro1
    ? k(frame, [
        [0, 17],
        [24, 21],
      ])
    : enMuro2
      ? k(frame, [
          [E.tipico, 0],
          [E.sesenta + 10, 66],
        ])
      : frame < E.guardar
        ? k(frame, [
            [E.ojo, 22],
            [E.guardar, 50],
          ])
        : k(frame, [
            [E.guardar, 30],
            [E.guardar + 50, 66],
          ]);
  return {
    frame,
    muro: frame < E.auto ? 1 : enMuro2 ? entre(frame, E.tipico, E.rango) : frame >= E.ojo ? k(frame, [[E.ojo, 0], [E.ojo + 9, 1]]) : 0,
    dias,
    muroY: enMuro1 ? 1.2 : 1.75,
    marca21: enMuro1 ? k(frame, [[20, 0], [26, 1]]) : 0,
    perdido: frame >= E.ojo && frame < E.guardar ? k(frame, [[E.perdido - 2, 0], [E.perdido + 6, 1]]) : 0,
    meta: frame >= E.tipico ? k(frame, [[E.sesenta + 10, 0], [E.sesenta + 18, 1]]) : 0,
    bucle: entre(frame, E.auto, E.londres),
    repes: k(frame, [
      [E.auto, 0],
      [E.repe, 0.15],
      [E.londres - 6, 1],
    ]),
    gente: entre(frame, E.londres, E.tipico) > 0 ? k(frame, [[E.londres, 0.01], [E.londres + 50, 1], [E.tipico - 5, 1], [E.tipico, 0]]) : 0,
    rango: entre(frame, E.rango, E.ojo),
    marcas: k(frame, [
      [E.ocho - 2, 0],
      [E.ocho + 7, 1],
      [E.tope - 2, 1],
      [E.tope + 7, 2],
      [E.tope + 30, 2],
      [E.tope + 39, 3],
    ]),
  };
};

const DESTACAR = ["twenty", "quit", "autopilot", "cue", "ninety", "sixty", "eighteen", "projected", "missing", "two", "Send"];
const CIFRAS: [string, string][] = [
  ["two hundred fifty four", "254"],
  ["twenty one day", "21-day"],
  ["ninety six", "96"],
  ["sixty six", "66"],
  ["eighteen", "18"],
];

const efectos: Efecto[] = [
  [2, "pop", 0.45],
  [E.pronto, "sello", 0.45],
  [E.auto, "whoosh", 0.4],
  [E.repe, "tic", 0.4],
  [E.cafe, "burbuja", 0.45],
  [E.cafe + 30, "pop", 0.35],
  [E.londres, "whoosh", 0.4],
  [E.londres + 40, "tic", 0.4],
  [E.tipico, "latigo", 0.4],
  [E.sesenta + 10, "ding", 0.5],
  [E.rango, "whoosh", 0.4],
  [E.ocho, "pop", 0.45],
  [E.tope, "pop", 0.45],
  [E.tope + 32, "tic", 0.4],
  [E.ojo, "whoosh", 0.35],
  [E.perdido, "sello", 0.45],
  [E.guardar, "whoosh", 0.35],
  [E.guardar + 50, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const HabitDaysEn128: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="salud">
        <Camara tomas={TOMAS} />
        <Habito e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["21-day habit?", "You could", "*QUIT* early"]} hasta={E.auto} />
      <Chip desde={E.auto + 4} hasta={E.repe} x={540} y={300}>
        Habit = <span style={{ color: ACENTO }}>autopilot</span>
      </Chip>
      <Chip desde={E.repe + 4} hasta={E.londres} x={540} y={300}>
        Same cue → <span style={{ color: ACENTO }}>repeat</span>
      </Chip>
      <Chip desde={E.londres + 4} hasta={E.tipico} x={540} y={300}>
        <span style={{ color: ACENTO }}>96 people</span> · 12 weeks
      </Chip>
      <Chip desde={E.sesenta} hasta={E.rango} x={540} y={300}>
        Typical: <span style={{ color: ACENTO }}>66 days</span>
      </Chip>
      <Chip desde={E.ocho} hasta={E.ojo} x={540} y={300}>
        18 to <span style={{ color: ROJO }}>254 days (projected)</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.perdido} x={540} y={300}>
        One <span style={{ color: ACENTO }}>small study</span>
      </Chip>
      <Chip desde={E.perdido} hasta={E.guardar} x={540} y={300}>
        1 missed day: <span style={{ color: ACENTO }}>still OK</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Same cue · daily · <span style={{ color: ACENTO }}>~2 months</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Last resolution: <span style={{ color: ACENTO }}>how long?</span>
      </Chip>
      <Fuente3D desde={E.londres} hasta={E.guardar} texto="Lally et al., 2010 · London" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to whoever quits by February"
        guardar="Save: same cue, daily, ~2 months"
        comentar="Your last resolution lasted...?"
      />
      <Audio src={staticFile("en-128-habit-21-days/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.4, 1.2, 22], mira: [0, 1.0, 0], fov: 34 }];
export const PortadaEn128: React.FC = () => (
  <Portada arriba="21-day habit rule? you could" grande="QUIT" sello="TOO SOON" colorSello={C.azul} numero={128}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Habito e={estadoPortadaHabito()} />
    </Estudio>
  </Portada>
);
