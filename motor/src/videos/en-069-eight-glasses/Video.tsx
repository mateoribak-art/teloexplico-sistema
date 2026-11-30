import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-069-eight-glasses/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { OchoVasos, type EstadoOchoVasos } from "../../kit3d/objetos/OchoVasos";

// Mundo: una fila de ocho vasos (el mito) que se funde en un tanque de "agua total":
// 80 % bebidas (azul) y 20 % comida (verde). Al final una gota amarilla pulsa: la sed como guía.
// Fuentes: NASEM 2004, Mayo Clinic (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  total: r.f(2),
  comida: r.f(3),
  sed: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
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
  { f: 0, pos: [0, 2.0, 21], mira: [0, 0.6, 0], fov: 34 },
  { f: E.total, pos: [0, 2.6, 20], mira: [0, 1.4, 0], fov: 34 },
  { f: E.comida, pos: [0, 3.0, 19], mira: [0, 2.0, 0], fov: 34 },
  { f: E.sed, pos: [0, 3.0, 20], mira: [0, 2.0, 0], fov: 34 },
  { f: E.ojo, pos: [0, 2.8, 20], mira: [0, 1.8, 0], fov: 34 },
  { f: DURACION, pos: [0, 2.8, 20], mira: [0, 1.8, 0], fov: 34 },
];

const estado = (frame: number): EstadoOchoVasos => ({
  frame,
  vasos: k(frame, [[E.gancho, 0], [E.gancho + 40, 1], [E.total - 10, 1], [E.total + 6, 0]]),
  tanque: k(frame, [[E.total, 0], [E.total + 50, 1]]),
  comida: k(frame, [[E.comida, 0], [E.comida + 30, 1]]),
  sed: k(frame, [[E.sed, 0], [E.sed + 14, 1], [E.ojo - 4, 1], [E.ojo + 8, 0]]),
});

const DESTACAR = ["eight", "National", "total", "twenty", "food", "thirsty", "Heads", "Save", "many"];
const CIFRAS: [string, string][] = [
  ["eleven and a half", "11.5"],
  ["fifteen and a half", "15.5"],
  ["twenty", "20"],
  ["eight", "8"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.golpe, "scratch", 0.4],
  [E.total, "whoosh", 0.35],
  [E.total + 50, "ding", 0.4],
  [E.comida, "pop", 0.4],
  [E.sed, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const EightGlassesEn069: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <OchoVasos e={e} />
        <PisoSombra opacidad={0.3} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={300}>
        <span style={{ color: ACENTO }}>8 glasses</span> a day?
      </Chip>
      <Chip desde={E.golpe} hasta={E.total} x={540} y={300}>
        <span style={{ color: ACENTO }}>No such rule</span>
      </Chip>
      <Chip desde={E.total} hasta={E.comida} x={540} y={300}>
        Total water: <span style={{ color: ACENTO }}>11.5 · 15.5 cups</span>
      </Chip>
      <Chip desde={E.comida} hasta={E.sed} x={540} y={300}>
        <span style={{ color: ACENTO }}>20%</span> comes from food
      </Chip>
      <Chip desde={E.sed} hasta={E.ojo} x={540} y={300}>
        Drink when <span style={{ color: ACENTO }}>thirsty</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardar} x={540} y={300}>
        More in <span style={{ color: ACENTO }}>heat · exercise · sickness</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={300}>
        11.5 · 15.5 cups · <span style={{ color: ACENTO }}>20% from food</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        Your <span style={{ color: ACENTO }}>daily number</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who carries a gallon jug everywhere" />
      <Audio src={staticFile("en-069-eight-glasses/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.2, 19], mira: [0, 1.0, 0], fov: 34 }];
export const PortadaEn069: React.FC = () => (
  <Portada arriba="8 glasses a day?" grande="no such rule" sello="MYTH" colorSello={C.azul} numero={69}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <OchoVasos e={{ frame: 40, vasos: 1, tanque: 0, comida: 0, sed: 0 }} />
    </Estudio>
  </Portada>
);
