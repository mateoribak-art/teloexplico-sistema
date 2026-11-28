import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/087-siesta-nasa/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Siesta, estadoPortadaSiesta, type EstadoSiesta } from "../../kit3d/objetos/Siesta";

// Mundo: un avión de vuelo largo y una línea de tiempo de 40 minutos de descanso; el tramo dormido (unos 26 min) se llena.
// Después una segunda línea con la banda verde de 20 a 30 min. Fuentes: NASA Ames, Rosekind y otros, 1994 (NTRS); Sleep Foundation.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  numero: r.f(1),
  pilotos: r.f(2),
  vuelo: r.f(3),
  aterrizar: r.f(4),
  receta: r.f(5),
  ojo: r.f(6),
  alarma: r.f(7),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const ANCHO = { pos: [0, 2.4, 9] as [number, number, number], mira: [0, 1.2, 0.5] as [number, number, number], fov: 38 };
const BARRA = { pos: [0, 1.8, 7.6] as [number, number, number], mira: [0, 0.3, 1.8] as [number, number, number], fov: 38 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO },
  { f: E.numero, ...ANCHO },
  { f: E.pilotos + 6, pos: [-1.5, 2.8, 8], mira: [-1, 2.6, -1.5], fov: 38 },
  { f: E.vuelo + 6, ...BARRA },
  { f: E.aterrizar - 2, ...BARRA },
  { f: E.aterrizar + 10, pos: [1.2, 2.6, 8.5], mira: [0.5, 2.2, 0], fov: 38 },
  { f: E.receta + 6, ...BARRA },
  { f: E.ojo + 6, pos: [0, 1.9, 7.8], mira: [0, 0.3, 2.2], fov: 38 },
  { f: E.alarma + 6, pos: [0, 1.8, 7.4], mira: [0, 0.3, 2.4], fov: 38 },
  { f: DURACION, ...ANCHO },
];

const estado = (frame: number): EstadoSiesta => ({
  frame,
  avion: k(frame, [[0, 0.5], [20, 1]]),
  barra: k(frame, [[E.vuelo, 0], [E.vuelo + 24, 1]]),
  sueno: k(frame, [[E.vuelo + 30, 0], [E.vuelo + 75, 1]]),
  regla: k(frame, [[E.ojo + 40, 0], [E.ojo + 70, 1]]),
  resalta: k(frame, [[E.receta, 0], [E.receta + 12, 1], [E.ojo - 4, 1], [E.ojo + 6, 0]]),
});

const DESTACAR = ["NASA", "veintiséis", "pilotos", "cuarenta", "alertas", "receta", "Ojo:", "veinte", "treinta", "siesta", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["veintiséis", "26"],
  ["cuarenta", "40"],
  ["seis minutos", "6 min"],
  ["treinta", "30"],
  ["veinte", "20"],
];

const efectos: Efecto[] = [
  [E.gancho, "whoosh", 0.3],
  [E.numero, "scratch", 0.4],
  [E.pilotos + 10, "whoosh", 0.3],
  [E.vuelo, "tic", 0.35],
  [E.vuelo + 75, "ding", 0.5],
  [E.aterrizar, "pop", 0.35],
  [E.receta, "sello", 0.4],
  [E.ojo + 70, "ding", 0.5],
  [E.alarma, "pop", 0.35],
  [E.pregunta, "pop", 0.35],
];

export const SiestaNasa3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Siesta e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.numero - 2} x={540} y={300}>
        Siesta NASA · <span style={{ color: ACENTO }}>26 min</span>
      </Chip>
      <Chip desde={E.numero + 4} hasta={E.pilotos - 2} x={540} y={300} color="#ff5a4a">
        No sale de <span style={{ color: "#ff8a7a" }}>probar</span> duraciones
      </Chip>
      <Chip desde={E.pilotos + 4} hasta={E.vuelo - 2} x={540} y={300}>
        Pilotos · <span style={{ color: ACENTO }}>vuelo largo</span>
      </Chip>
      <Chip desde={E.vuelo + 2} hasta={E.aterrizar - 2} x={540} y={300}>
        Descanso <span style={{ color: ACENTO }}>40 min</span> · durmieron ~26
      </Chip>
      <Chip desde={E.aterrizar + 4} hasta={E.receta - 2} x={540} y={300}>
        NASA Ames · <span style={{ color: ACENTO }}>1994</span>
      </Chip>
      <Chip desde={E.receta + 4} hasta={E.ojo - 2} x={540} y={300} color="#ff5a4a">
        26 min = lo que durmieron, <span style={{ color: "#ff8a7a" }}>no una receta</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.alarma - 2} x={540} y={300}>
        Sleep Foundation · <span style={{ color: ACENTO }}>20 a 30 min</span>
      </Chip>
      <Chip desde={E.alarma + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Alarma a los <span style={{ color: ACENTO }}>20</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Hacés <span style={{ color: ACENTO }}>siesta</span>? Sí o no
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que duerme la siesta con alarma de la NASA" />
      <Audio src={staticFile("087-siesta-nasa/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.4, 9], mira: [0, 1.2, 0.5], fov: 38 }];
export const Portada087: React.FC = () => (
  <Portada arriba="la siesta de la NASA" grande="26 minutos" sello="MITO" colorSello={C.azul} numero={87}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Siesta e={estadoPortadaSiesta()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
