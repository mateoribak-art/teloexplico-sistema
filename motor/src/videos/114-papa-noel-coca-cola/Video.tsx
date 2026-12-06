import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/114-papa-noel-coca-cola/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PapaNoel, estadoPortadaPapaNoel, type EstadoPapaNoel } from "../../kit3d/objetos/PapaNoel";

// Mundo: un Papá Noel de frente, cartelitos de antes a la izquierda, línea de tiempo con la marca de 1931 y un pincel.
// Fuentes: The Coca-Cola Company (historia de los Santas de Haddon Sundblom), Snopes.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  coca: r.f(2),
  snopes: r.f(3),
  origen: r.f(4),
  m1931: r.f(5),
  popular: r.f(6),
  ojo: r.f(7),
  guardalo: r.f(8),
  pregunta: r.f(9),
  cta: r.f(10),
  fin: r.fin(10),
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

const ENTERO = { pos: [0, 2.0, 15] as [number, number, number], mira: [0, 1.6, 0] as [number, number, number], fov: 36 };
const ANTES = { pos: [-2.5, 1.5, 10] as [number, number, number], mira: [-2.5, 1.2, 0] as [number, number, number], fov: 36 };
const LINEA = { pos: [0.8, 1.6, 14] as [number, number, number], mira: [0.8, 1.2, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.snopes - 2, ...ENTERO },
  { f: E.snopes + 16, ...ANTES },
  { f: E.origen - 2, ...ANTES },
  { f: E.origen + 14, ...ENTERO },
  { f: E.m1931 - 2, ...ENTERO },
  { f: E.m1931 + 16, ...LINEA },
  { f: E.popular - 2, ...LINEA },
  { f: E.popular + 16, ...ENTERO },
  { f: DURACION, pos: [0, 2.0, 14], mira: [0, 1.6, 0], fov: 36 },
];

const estado = (frame: number): EstadoPapaNoel => ({
  frame,
  santa: k(frame, [[0, 0], [10, 1]]),
  rojo: k(frame, [[0, 1], [E.golpe, 1]]),
  viejos: k(frame, [[E.snopes, 0], [E.snopes + 18, 1]]),
  linea: k(frame, [[E.origen, 0], [E.origen + 30, 1]]),
  m1931: k(frame, [[E.m1931, 0], [E.m1931 + 14, 1]]),
  brillo: k(frame, [[E.popular, 0], [E.popular + 16, 1], [E.ojo, 0.4]]),
});

const DESTACAR = ["Coca-Cola", "rojo", "Snopes", "mil novecientos treinta y uno", "Ojo:", "popularizaron", "Guardalo", "mandáselo", "Papá Noel"];
const CIFRAS: [string, string][] = [["mil novecientos treinta y uno", "1931"]];

const efectos: Efecto[] = [
  [E.golpe, "scratch", 0.45],
  [E.coca, "pop", 0.4],
  [E.snopes + 6, "sello", 0.4],
  [E.origen, "whoosh", 0.35],
  [E.m1931 + 6, "ding", 0.45],
  [E.popular + 4, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PapaNoelCocaCola3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PapaNoel e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300}>
        ¿Rojo por <span style={{ color: ACENTO }}>Coca-Cola</span>?
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.coca - 2} x={540} y={300} color="#ff5a4a">
        Es un <span style={{ color: "#ff8a7a" }}>mito</span>
      </Chip>
      <Chip desde={E.coca + 4} hasta={E.snopes - 2} x={540} y={300}>
        Ya era <span style={{ color: ACENTO }}>rojo</span>
      </Chip>
      <Chip desde={E.snopes + 4} hasta={E.origen - 2} x={540} y={300}>
        Snopes · <span style={{ color: ACENTO }}>antes de 1931</span>
      </Chip>
      <Chip desde={E.origen + 4} hasta={E.m1931 - 2} x={540} y={300}>
        ¿De dónde <span style={{ color: ACENTO }}>sale</span>?
      </Chip>
      <Chip desde={E.m1931 + 4} hasta={E.popular - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>1931</span> · Haddon Sundblom
      </Chip>
      <Chip desde={E.popular + 4} hasta={E.ojo - 2} x={540} y={300}>
        Lo <span style={{ color: ACENTO }}>popularizó</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300}>
        No lo <span style={{ color: ACENTO }}>inventó</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        El rojo ya <span style={{ color: ACENTO }}>existía</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que dice que Papá Noel es rojo por Coca-Cola" />
      <Audio src={staticFile("114-papa-noel-coca-cola/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.0, 12], mira: [0, 1.6, 0], fov: 36 }];
export const Portada114: React.FC = () => (
  <Portada arriba="¿rojo por Coca-Cola?" grande="mito" sello="🎅" colorSello={C.azul} numero={114}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PapaNoel e={estadoPortadaPapaNoel()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
