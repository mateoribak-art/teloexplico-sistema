import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/100-ola-de-calor/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { OlaCalor, estadoPortadaOla, type EstadoOla } from "../../kit3d/objetos/OlaCalor";

// Mundo: tres fichas (día 1, 2, 3) con una barra de máxima y una de mínima cada una y una línea de umbral.
// Naranja = pasa el umbral, azul = no llega. Fuente: Min. de Salud / SMN (vía Infobae 30/12/2025). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  regla: r.f(1),
  tres: r.f(2),
  ba: r.f(3),
  dic: r.f(4),
  ojo: r.f(5),
  ciudad: r.f(6),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const IZQ = { pos: [-1.2, 2.6, 20] as [number, number, number], mira: [-1.2, 2.5, 0] as [number, number, number], fov: 36 };
const TODO = { pos: [0, 2.6, 25] as [number, number, number], mira: [0, 2.5, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...IZQ },
  { f: E.regla, ...IZQ },
  { f: E.tres + 10, ...TODO },
  { f: E.dic, ...TODO },
  { f: E.dic + 20, pos: [0.8, 2.6, 22], mira: [0.8, 2.5, 0], fov: 36 },
  { f: E.ojo, pos: [0.8, 2.6, 22], mira: [0.8, 2.5, 0], fov: 36 },
  { f: E.ciudad, ...TODO },
  { f: DURACION, pos: [0, 2.6, 19], mira: [0, 2.5, 0], fov: 36 },
];

const estado = (frame: number): EstadoOla => ({
  frame,
  vis: [
    k(frame, [[0, 0], [8, 1]]),
    k(frame, [[E.tres, 0], [E.tres + 8, 1]]),
    k(frame, [[E.tres + 8, 0], [E.tres + 16, 1]]),
  ],
  maxT: [
    k(frame, [[0, 14], [14, 38]]),
    k(frame, [[E.tres, 14], [E.tres + 16, 36]]),
    k(frame, [[E.tres + 8, 14], [E.tres + 24, 35]]),
  ],
  minT: [
    k(frame, [[0, 12], [14, 19], [E.tres + 4, 19], [E.tres + 20, 24]]),
    k(frame, [[E.tres, 12], [E.tres + 16, 25]]),
    k(frame, [[E.tres + 8, 12], [E.tres + 24, 24], [E.dic + 10, 24], [E.dic + 30, 21.8]]),
  ],
  umbral: k(frame, [[E.ba - 4, 0], [E.ba + 10, 1]]),
  umbralMax: 32.3,
  umbralMin: 22,
  atenuar: k(frame, [[E.ojo, 0], [E.ojo + 10, 1], [E.ciudad - 4, 1], [E.ciudad + 6, 0]]),
});

const DESTACAR = ["tres días", "máxima", "mínima", "Ojo:", "alerta", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["treinta y dos coma tres", "32,3"],
  ["veintidós", "22"],
  ["veintiuno coma ocho", "21,8"],
  ["dos mil veinticinco", "2025"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.regla, "sello", 0.4],
  [E.tres, "pop", 0.35],
  [E.tres + 16, "ding", 0.4],
  [E.ba + 6, "whoosh", 0.35],
  [E.dic + 28, "scratch", 0.4],
  [E.ojo, "pop", 0.35],
  [E.ciudad, "whoosh", 0.35],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const OlaDeCalor3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <OlaCalor e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.regla - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>1 día</span> de calor ≠ ola
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.tres - 2} x={540} y={300}>
        La regla del <span style={{ color: ACENTO }}>SMN</span>
      </Chip>
      <Chip desde={E.tres + 4} hasta={E.ba - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>3 días</span> seguidos · máx y mín
      </Chip>
      <Chip desde={E.ba + 4} hasta={E.dic - 2} x={540} y={300}>
        Máx <span style={{ color: ACENTO }}>32,3</span> · mín <span style={{ color: ACENTO }}>22</span> °C
      </Chip>
      <Chip desde={E.dic + 4} hasta={E.ojo - 2} x={540} y={300} color="#4a8bff">
        29/12/2025 · mín <span style={{ color: "#8ab4ff" }}>21,8 °C</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.ciudad - 2} x={540} y={300}>
        Alerta ≠ <span style={{ color: ACENTO }}>ola</span>
      </Chip>
      <Chip desde={E.ciudad + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Cada ciudad, <span style={{ color: ACENTO }}>su umbral</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿A cuántos <span style={{ color: ACENTO }}>°C</span> dormiste?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que grita ola de calor el primer día" />
      <Audio src={staticFile("100-ola-de-calor/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 19], mira: [0, 2.5, 0], fov: 36 }];
export const Portada100: React.FC = () => (
  <Portada arriba="ola de calor" grande="tres días" sello="SMN" colorSello={C.rojo} numero={100}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <OlaCalor e={estadoPortadaOla()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
