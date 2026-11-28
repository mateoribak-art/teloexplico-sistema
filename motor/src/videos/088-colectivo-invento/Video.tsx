import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/088-colectivo-invento/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Colectivo, estadoPortadaColectivo, type EstadoColectivo } from "../../kit3d/objetos/Colectivo";

// Mundo: una línea de tiempo con el jitney de Los Ángeles (1914) a la izquierda y el primer colectivo porteño (1928) a la derecha.
// Después el recorrido fijo con tres paradas. Fuentes: La Nación, Infobae, Saturday Evening Post.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  fecha: r.f(1),
  taxistas: r.f(2),
  recorrido: r.f(3),
  ojo: r.f(4),
  nuestro: r.f(5),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const ANCHO = { pos: [0, 2.6, 12.5] as [number, number, number], mira: [0, 0.7, 0.8] as [number, number, number], fov: 38 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO },
  { f: E.fecha, ...ANCHO },
  { f: E.fecha + 8, pos: [0.5, 1.8, 9], mira: [0.6, 0.5, 0.6], fov: 38 },
  { f: E.recorrido + 6, pos: [0, 2.4, 9.5], mira: [0, 0.3, 0.2], fov: 38 },
  { f: E.ojo + 6, pos: [-0.5, 1.8, 9], mira: [-0.6, 0.5, 0.6], fov: 38 },
  { f: E.nuestro + 6, ...ANCHO },
  { f: E.guardar + 6, pos: [0.4, 1.9, 9.5], mira: [0.6, 0.4, 0.8], fov: 38 },
  { f: DURACION, ...ANCHO },
];

const estado = (frame: number): EstadoColectivo => ({
  frame,
  linea: k(frame, [[0, 0.5], [20, 1]]),
  bus: k(frame, [[0, 0.3], [18, 1]]),
  pasajeros: k(frame, [[E.recorrido, 0], [E.recorrido + 30, 1]]),
  ruta: k(frame, [[E.recorrido + 20, 0], [E.recorrido + 60, 1], [E.ojo - 4, 1], [E.ojo + 6, 0]]),
  jitney: k(frame, [[E.ojo, 0], [E.ojo + 24, 1]]),
  fecha: k(frame, [[E.guardar, 0], [E.guardar + 12, 1]]),
});

const DESTACAR = ["colectivo", "veinticuatro", "taxistas", "jitneys", "Ojo:", "nuestro", "Colectivero", "sesenta", "Mandáselo", "Los", "Ángeles"];
const CIFRAS: [string, string][] = [
  ["mil novecientos veintiocho", "1928"],
  ["mil novecientos catorce", "1914"],
  ["cinco centavos", "5 centavos"],
  ["veinticuatro", "24"],
  ["sesenta", "60"],
];

const efectos: Efecto[] = [
  [E.gancho, "whoosh", 0.3],
  [E.fecha, "scratch", 0.4],
  [E.taxistas, "pop", 0.35],
  [E.recorrido, "tic", 0.35],
  [E.ojo, "whoosh", 0.3],
  [E.nuestro, "sello", 0.4],
  [E.guardar, "ding", 0.5],
  [E.pregunta, "pop", 0.35],
];

export const ColectivoInvento3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Colectivo e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.fecha - 2} x={540} y={300}>
        ¿Invento <span style={{ color: ACENTO }}>argentino</span>?
      </Chip>
      <Chip desde={E.fecha + 4} hasta={E.taxistas - 2} x={540} y={300}>
        Buenos Aires · <span style={{ color: ACENTO }}>24/9/1928</span>
      </Chip>
      <Chip desde={E.taxistas + 4} hasta={E.recorrido - 2} x={540} y={300}>
        Lo armaron <span style={{ color: ACENTO }}>taxistas</span>
      </Chip>
      <Chip desde={E.recorrido + 4} hasta={E.ojo - 2} x={540} y={300}>
        Primera Junta → <span style={{ color: ACENTO }}>Lacarra</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.nuestro - 2} x={540} y={300} color="#ff5a4a">
        Los Ángeles · <span style={{ color: "#ff8a7a" }}>1914 · 5 centavos</span>
      </Chip>
      <Chip desde={E.nuestro + 4} hasta={E.guardar - 2} x={540} y={300}>
        No de cero, pero <span style={{ color: ACENTO }}>nuestro</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta - 2} x={540} y={300}>
        📌 <span style={{ color: ACENTO }}>24 de septiembre</span> · Día del Colectivero
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Qué <span style={{ color: ACENTO }}>línea</span> tomás?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que se queja del sesenta" />
      <Audio src={staticFile("088-colectivo-invento/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 12.5], mira: [0, 0.7, 0.8], fov: 38 }];
export const Portada088: React.FC = () => (
  <Portada arriba="el colectivo" grande="¿Invento argentino?" sello="MEDIO VERDAD" colorSello={C.azul} numero={88}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Colectivo e={estadoPortadaColectivo()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
