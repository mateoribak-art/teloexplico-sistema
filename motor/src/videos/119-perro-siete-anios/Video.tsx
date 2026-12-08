import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/119-perro-siete-anios/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PerroEdad, estadoPortadaPerroEdad, type EstadoPerroEdad } from "../../kit3d/objetos/PerroEdad";

// Mundo: un perro sentado y cuatro barras (años de perro) con la edad humana de la guía AVMA (15, 24, 29, 34)
// delante de barras rojas fantasma con el mito x7. Fuentes: AVMA, UC Davis School of Veterinary Medicine.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  primero: r.f(2),
  segundo: r.f(3),
  cuenta: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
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

type V = [number, number, number];
const ENTERO = { pos: [-0.6, 4, 15] as V, mira: [-0.6, 1.7, 0] as V, fov: 42 };
const BARRAS = { pos: [0.1, 3.6, 12.5] as V, mira: [0.1, 1.7, 0.2] as V, fov: 40 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.primero - 2, ...ENTERO },
  { f: E.primero + 14, ...BARRAS },
  { f: E.ojo - 2, ...BARRAS },
  { f: E.ojo + 14, ...ENTERO },
  { f: DURACION, pos: [-0.6, 3.8, 14], mira: [-0.6, 1.7, 0], fov: 42 },
];

const estado = (frame: number): EstadoPerroEdad => ({
  frame,
  mito: k(frame, [[E.gancho + 10, 0], [E.gancho + 40, 1], [E.primero - 2, 1], [E.primero + 20, 0.35]]),
  b1: k(frame, [[E.primero + 6, 0], [E.primero + 30, 1]]),
  b2: k(frame, [[E.segundo + 4, 0], [E.segundo + 28, 1]]),
  b3: k(frame, [[E.segundo + 50, 0], [E.segundo + 70, 1]]),
  b4: k(frame, [[E.cuenta + 2, 0], [E.cuenta + 26, 1]]),
  resalta: k(frame, [[E.cuenta + 20, 0], [E.cuenta + 40, 1]]),
  ladra: k(frame, [[E.pregunta, 0], [E.pregunta + 10, 1], [E.cta, 1], [E.cta + 10, 0]]),
});

const DESTACAR = ["siete", "mito", "quince", "nueve", "cinco", "Ojo:", "Guardalo", "mandáselo", "Mandáselo", "treinta", "cuatro", "AVMA"];
const CIFRAS: [string, string][] = [
  ["veintiocho", "28"],
  ["quince", "15"],
  ["nueve", "9"],
  ["cinco", "5"],
  ["treinta y cuatro", "34"],
  ["cuarenta y nueve", "49"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.golpe, "scratch", 0.45],
  [E.primero + 8, "tic", 0.4],
  [E.segundo + 6, "tic", 0.4],
  [E.cuenta + 4, "whoosh", 0.35],
  [E.cuenta + 28, "ding", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PerroEdad3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PerroEdad e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300}>
        4 años × 7 = <span style={{ color: "#ff5a4a" }}>28</span>
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.primero - 2} x={540} y={300} color="#ff5a4a">
        ×7 · <span style={{ color: "#ff8a7a" }}>mito</span>
      </Chip>
      <Chip desde={E.primero + 4} hasta={E.segundo - 2} x={540} y={300}>
        1.er año = <span style={{ color: ACENTO }}>15</span> humanos
      </Chip>
      <Chip desde={E.segundo + 4} hasta={E.cuenta - 2} x={540} y={300}>
        2.º <span style={{ color: ACENTO }}>+9</span> · luego <span style={{ color: ACENTO }}>+5</span> por año
      </Chip>
      <Chip desde={E.cuenta + 4} hasta={E.ojo - 2} x={540} y={300}>
        15 + 9 + 5 + 5 = <span style={{ color: ACENTO }}>34</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300} color="#ff5a4a">
        Guía <span style={{ color: "#ff8a7a" }}>aproximada</span> · perro mediano
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>15</span> · <span style={{ color: ACENTO }}>9</span> · <span style={{ color: ACENTO }}>5</span> por año
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Cuántos años tiene <span style={{ color: ACENTO }}>tu perro</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que dice que su perro tiene cuarenta y nueve" />
      <Audio src={staticFile("119-perro-siete-anios/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.6, 3.8, 13.5], mira: [-0.6, 1.7, 0], fov: 42 }];
export const Portada119: React.FC = () => (
  <Portada arriba="tu perro" grande="NO ES ×7" sello="🐶" colorSello={C.azul} numero={119}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PerroEdad e={estadoPortadaPerroEdad()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
