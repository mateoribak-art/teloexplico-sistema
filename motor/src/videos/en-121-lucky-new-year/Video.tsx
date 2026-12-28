import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-121-lucky-new-year/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { MesaSuerte, estadoPortadaSuerte, type EstadoSuerte } from "../../kit3d/objetos/MesaSuerte";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// New Year's Day lucky food: black-eyed peas vs. pork and sauerkraut.
// World: one holiday table; each food turns into what it stands for.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  sur: r.f(1),
  coins: r.w(1, "coins"),
  greens: r.w(1, "collard"),
  corn: r.f(2),
  gold: r.w(2, "gold"),
  penn: r.f(3),
  pig: r.f(4),
  forward: r.w(4, "forward"),
  ojo: r.f(5),
  pregunta: r.f(6),
  cta: r.f(7),
  seconds: r.w(7, "seconds"),
  fin: r.fin(7),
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
/** Presence of an object between two moments. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 3, 0],
    [a + 5, 1],
    [b - 3, 1],
    [b + 2, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 4.4, 12], mira: [0, 1.5, 0], fov: 34 },
  { f: E.sur - 4, pos: [0, 5, 10.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.sur + 12, pos: [-0.6, 3.6, 13.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.greens - 4, pos: [0.6, 3.2, 13], mira: [0, 1.6, 0], fov: 34 },
  { f: E.corn - 4, pos: [0.4, 3, 13], mira: [0, 1.6, 0], fov: 34 },
  { f: E.penn - 4, pos: [-0.5, 3.4, 12.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.penn + 12, pos: [0, 4.8, 11.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.pig - 4, pos: [0, 4.6, 11.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.pig + 12, pos: [0, 2.8, 14.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.ojo - 4, pos: [0.8, 2.8, 14], mira: [0, 1.7, 0], fov: 34 },
  { f: E.ojo + 12, pos: [0, 2.4, 11.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [0.4, 2.6, 12], mira: [0, 1.7, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 4.2, 13], mira: [0, 1.6, 0], fov: 34 },
  { f: DURACION, pos: [0, 3.8, 12.5], mira: [0, 1.6, 0], fov: 34 },
];

const estado = (frame: number): EstadoSuerte => ({
  frame,
  peas: k(frame, [
    [E.sur - 3, 1],
    [E.sur + 3, 0],
  ]),
  coins: entre(frame, E.sur, E.greens),
  greens: entre(frame, E.greens, E.corn),
  corn: entre(frame, E.corn, E.penn),
  kraut: entre(frame, E.penn, E.pig),
  pig: entre(frame, E.pig, E.ojo),
  walk: k(frame, [
    [E.pig + 4, 0],
    [E.ojo - 4, 1],
  ]),
  wallet: entre(frame, E.ojo, E.pregunta),
  duel: k(frame, [
    [E.pregunta - 3, 0],
    [E.pregunta + 5, 1],
  ]),
  seconds: k(frame, [
    [E.seconds - 8, 0],
    [E.seconds + 8, 1],
  ]),
});

const DESTACAR = ["money", "skip", "south", "peas", "coins", "greens", "paper", "gold", "pork", "sauerkraut", "pig", "forward", "tradition", "bank", "seconds"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 45, "pop", 0.35],
  [E.sur, "whoosh", 0.35],
  [E.coins, "ding", 0.45],
  [E.greens, "whoosh", 0.35],
  [E.greens + 30, "ding", 0.35],
  [E.corn, "pop", 0.4],
  [E.gold, "ding", 0.45],
  [E.penn, "scratch", 0.4],
  [E.penn + 30, "pop", 0.35],
  [E.pig, "boing", 0.35],
  [E.forward, "ding", 0.4],
  [E.ojo, "whoosh", 0.35],
  [E.ojo + 30, "error", 0.3],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
  [E.seconds, "boing", 0.35],
];

const VERDE = "#4ee08a";
const ORO = "#f2c23a";

export const LuckyNewYearEn121: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <MesaSuerte e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Want money in", "the new year?", "*DON'T SKIP*"]} hasta={E.sur - 4} />
      <Chip desde={E.sur + 4} hasta={E.greens} x={540} y={340} color={ORO}>
        Black-eyed peas = <span style={{ color: ORO }}>coins</span>
      </Chip>
      <Chip desde={E.greens + 4} hasta={E.corn} x={540} y={340} color={VERDE}>
        Collards = <span style={{ color: VERDE }}>paper money</span>
      </Chip>
      <Chip desde={E.corn + 4} hasta={E.penn} x={540} y={340} color={ORO}>
        Cornbread = <span style={{ color: ORO }}>gold</span>
      </Chip>
      <Chip desde={E.penn + 8} hasta={E.pig} x={540} y={340}>
        Pennsylvania Dutch: <span style={{ color: ACENTO }}>pork + kraut</span>
      </Chip>
      <Chip desde={E.pig + 8} hasta={E.ojo} x={540} y={340} color={VERDE}>
        Pig roots <span style={{ color: VERDE }}>forward →</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        Tradition, <span style={{ color: ROJO }}>not a forecast</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        <span style={{ color: VERDE }}>PEAS</span> or <span style={{ color: ROJO }}>PORK</span>?
      </Chip>
      <Fuente3D desde={E.sur} hasta={E.penn} texto="Food Network · NC State Extension" />
      <Fuente3D desde={E.penn} hasta={E.ojo} texto="Billy Penn · Visit Pennsylvania" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to the friend who takes seconds"
        guardar="Save: peas, greens, cornbread"
        comentar="Peas or pork?"
      />
      <Audio src={staticFile("en-121-lucky-new-year/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 4.6, 13.5], mira: [0, 2.2, 0], fov: 34 }];
export const PortadaEn121: React.FC = () => (
  <Portada arriba="want money in the new year?" grande="PEAS OR PORK?" sello="DON'T SKIP" colorSello={C.azul} numero={121}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <MesaSuerte e={estadoPortadaSuerte()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
