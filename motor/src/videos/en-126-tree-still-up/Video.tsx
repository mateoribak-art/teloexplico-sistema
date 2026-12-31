import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-126-tree-still-up/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ArbolEnero, estadoPortadaArbolEnero, type EstadoArbolEnero } from "../../kit3d/objetos/ArbolEnero";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// "Your dad was wrong": the Christmas tree can wait till next weekend.
// World: the tree drying in the living room, watered vs. dry, the January slice, a hand on a branch,
// the house and garage, the recycling curb. Sources on screen only.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  riesgo: r.w(0, "getting"),
  papa: r.f(1),
  seca: r.f(2),
  quema: r.f(3),
  enero: r.f(4),
  toca: r.f(5),
  cae: r.w(5, "Needles"),
  fuera: r.w(5, "Get"),
  ojo: r.f(6),
  guarda: r.f(7),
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
/** Presence of an object between two moments. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 3, 0],
    [a + 5, 1],
    [b - 3, 1],
    [b + 2, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.6, 14.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.riesgo + 10, pos: [-1, 2.6, 13], mira: [0, 1.4, 0], fov: 34 },
  { f: E.papa + 12, pos: [1.4, 2.4, 13], mira: [0, 1.4, 0], fov: 34 },
  { f: E.seca - 4, pos: [1, 2.4, 13], mira: [0, 1.4, 0], fov: 34 },
  { f: E.seca + 14, pos: [-1, 1.8, 11], mira: [0, 1.1, 0], fov: 34 },
  { f: E.quema - 4, pos: [-0.6, 2, 11.5], mira: [0, 1.1, 0], fov: 34 },
  { f: E.quema + 12, pos: [0, 2.6, 13.5], mira: [0, 1.1, 0], fov: 34 },
  { f: E.enero - 4, pos: [0, 2.6, 12.5], mira: [0, 1.1, 0], fov: 34 },
  { f: E.enero + 12, pos: [0, 1.8, 13.5], mira: [0, 1.3, 0], fov: 34 },
  { f: E.toca - 4, pos: [0.8, 2.2, 13], mira: [0, 1.3, 0], fov: 34 },
  { f: E.toca + 12, pos: [2.2, 2.2, 11.5], mira: [0.4, 1.1, 0], fov: 34 },
  { f: E.fuera, pos: [0.4, 2.4, 13], mira: [0, 1.3, 0], fov: 34 },
  { f: E.ojo - 4, pos: [0, 2.6, 13.5], mira: [0, 1.2, 0], fov: 34 },
  { f: E.ojo + 12, pos: [1.6, 3.2, 14], mira: [0, 0.9, 0], fov: 34 },
  { f: E.guarda - 4, pos: [0.8, 3.2, 14], mira: [0, 0.9, 0], fov: 34 },
  { f: E.guarda + 12, pos: [-1, 3, 14], mira: [0, 0.9, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [-0.6, 3, 14], mira: [0, 1, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 2.6, 13.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.cta + 12, pos: [-1.2, 2.6, 13], mira: [0, 1.5, 0], fov: 34 },
  { f: DURACION, pos: [0, 2.6, 13], mira: [0, 1.5, 0], fov: 34 },
];

const estado = (frame: number): EstadoArbolEnero => ({
  frame,
  arbol: k(frame, [
    [0, 1],
    [E.quema - 3, 1],
    [E.quema + 3, 0],
    [E.toca - 3, 0],
    [E.toca + 5, 1],
    [E.ojo - 3, 1],
    [E.ojo + 3, 0],
    [E.pregunta - 3, 0],
    [E.pregunta + 5, 1],
  ]),
  seco: k(frame, [
    [E.gancho, 0.25],
    [E.seca, 0.35],
    [E.quema - 8, 1],
    [E.pregunta - 4, 1],
    [E.pregunta, 0.35],
  ]),
  agujas: k(frame, [
    [E.gancho, 0.15],
    [E.seca, 0.2],
    [E.quema - 8, 0.7],
    [E.cae - 2, 0.2],
    [E.cae + 8, 1],
    [E.ojo, 1],
    [E.pregunta, 0.15],
  ]),
  mano: entre(frame, E.toca + 4, E.fuera),
  corazon: k(frame, [
    [E.cta + 6, 0],
    [E.cta + 16, 1],
  ]),
  duelo: entre(frame, E.quema, E.enero),
  llama: k(frame, [
    [E.quema + 8, 0],
    [E.enero - 12, 1],
  ]),
  torta: entre(frame, E.enero, E.toca),
  porcion: k(frame, [
    [E.enero + 6, 0],
    [E.enero + 36, 1],
  ]),
  casa: entre(frame, E.ojo, E.guarda),
  reciclaje: entre(frame, E.guarda, E.pregunta),
  viaje: k(frame, [
    [E.guarda + 14, 0],
    [E.pregunta - 8, 1],
  ]),
});

const DESTACAR = ["riskier", "dad", "wait", "drier", "dry", "faster", "january", "third", "branch", "falling", "out", "garage", "house", "save", "recycling", "yes", "valentines"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.riesgo, "tic", 0.45],
  [E.papa, "pop", 0.4],
  [E.seca, "whoosh", 0.35],
  [E.seca + 30, "tic", 0.4],
  [E.quema, "whoosh", 0.35],
  [E.quema + 14, "error", 0.35],
  [E.enero, "whoosh", 0.35],
  [E.enero + 30, "ding", 0.4],
  [E.toca, "whoosh", 0.35],
  [E.cae, "scratch", 0.35],
  [E.fuera, "sello", 0.5],
  [E.ojo, "whoosh", 0.35],
  [E.ojo + 14, "error", 0.35],
  [E.guarda, "whoosh", 0.35],
  [E.pregunta - 10, "ding", 0.35],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
  [E.cta + 8, "burbuja", 0.5],
];

const VERDE = "#4ee08a";

export const TreeStillUpEn126: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <ArbolEnero e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Tree still up?", "It's getting", "*RISKIER*"]} hasta={E.papa - 4} />
      <Chip desde={E.papa + 2} hasta={E.seca} x={540} y={420}>
        Dad: <span style={{ color: ACENTO }}>"Next weekend."</span>
      </Chip>
      <Chip desde={E.seca + 8} hasta={E.quema} x={540} y={340} color={ROJO}>
        More days inside = <span style={{ color: ROJO }}>DRIER</span>
      </Chip>
      <Chip desde={E.quema + 6} hasta={E.enero} x={300} y={520} color={VERDE}>
        Watered
      </Chip>
      <Chip desde={E.quema + 6} hasta={E.enero} x={790} y={520} color={ROJO}>
        Dry: <span style={{ color: ROJO }}>MUCH FASTER</span>
      </Chip>
      <Chip desde={E.enero + 14} hasta={E.toca} x={540} y={350} color={ROJO}>
        <span style={{ color: ROJO, fontSize: 90 }}>35%</span> in January
      </Chip>
      <Chip desde={E.enero + 24} hasta={E.toca} x={540} y={1280}>
        of home Christmas tree fires
      </Chip>
      <Chip desde={E.toca + 8} hasta={E.cae} x={540} y={340}>
        Touch a <span style={{ color: ACENTO }}>branch</span>
      </Chip>
      <Chip desde={E.cae + 2} hasta={E.fuera} x={540} y={340} color={ROJO}>
        Needles <span style={{ color: ROJO }}>falling?</span>
      </Chip>
      <Chip desde={E.fuera} hasta={E.ojo} x={540} y={340} color={ROJO}>
        <span style={{ color: ROJO, fontSize: 72 }}>GET IT OUT</span>
      </Chip>
      <Chip desde={E.ojo + 8} hasta={E.guarda} x={540} y={340} color={ROJO}>
        No garage ✕ No house wall ✕
      </Chip>
      <Chip desde={E.guarda + 6} hasta={E.pregunta} x={540} y={340} color={VERDE}>
        Dry tree → <span style={{ color: VERDE }}>recycle it ✓</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        Still up? <span style={{ color: VERDE }}>YES</span> or <span style={{ color: ROJO }}>NO</span>
      </Chip>
      <Chip desde={E.cta + 8} hasta={E.fin + 4} x={540} y={340} color={ROJO}>
        Till <span style={{ color: ROJO }}>February 14?</span>
      </Chip>
      <Fuente3D desde={E.seca} hasta={E.quema} texto="NFPA" />
      <Fuente3D desde={E.quema} hasta={E.enero} texto="NIST" />
      <Fuente3D desde={E.enero} hasta={E.toca} texto="NFPA, 2020–2024 fires" />
      <Fuente3D desde={E.toca} hasta={E.pregunta} texto="NFPA" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to the Valentine's tree friend"
        guardar="Save: dry tree? Out. Not the garage"
        comentar="Is your tree still up? Yes or no"
      />
      <Audio src={staticFile("en-126-tree-still-up/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.8, 14], mira: [0, 2, 0], fov: 34 }];
export const PortadaEn126: React.FC = () => (
  <Portada arriba="your tree is still up?" grande="RISKIER" sello="DAD WAS WRONG" colorSello={C.azul} numero={126}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <ArbolEnero e={estadoPortadaArbolEnero()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
