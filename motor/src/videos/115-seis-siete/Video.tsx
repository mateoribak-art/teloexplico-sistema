import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/115-seis-siete/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { SeisSiete, estadoPortadaSeisSiete, type EstadoSeisSiete } from "../../kit3d/objetos/SeisSiete";

// Mundo: disco de vinilo (la canción), pelota de básquet y un jugador de 6 pies 7 pulgadas con su regla.
// Fuentes: Dictionary.com (Palabra del Año 2025), Merriam-Webster, CBS News.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  normal: r.f(2),
  cancion: r.f(3),
  basquet: r.f(4),
  palabra: r.f(5),
  merriam: r.f(6),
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

type V = [number, number, number];
const ENTERO = { pos: [0, 1.8, 20] as V, mira: [0, 1.1, 0] as V, fov: 36 };
const DISCO = { pos: [-1.9, 1.5, 7] as V, mira: [-1.9, 1.3, 0] as V, fov: 36 };
const JUGADOR = { pos: [1.6, 1.4, 8] as V, mira: [1.6, 1.0, 0] as V, fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.cancion - 2, ...ENTERO },
  { f: E.cancion + 16, ...DISCO },
  { f: E.basquet - 2, ...DISCO },
  { f: E.basquet + 16, ...JUGADOR },
  { f: E.palabra - 2, ...JUGADOR },
  { f: E.palabra + 16, ...ENTERO },
  { f: DURACION, pos: [0, 1.8, 14], mira: [0, 1.1, 0], fov: 36 },
];

const estado = (frame: number): EstadoSeisSiete => ({
  frame,
  disco: k(frame, [[E.cancion - 4, 0], [E.cancion + 12, 1]]),
  pelota: k(frame, [[0, 0], [10, 1]]),
  jugador: k(frame, [[E.basquet, 0], [E.basquet + 24, 1]]),
  brillo: k(frame, [[E.palabra, 0], [E.palabra + 16, 1], [E.ojo, 0.3]]),
});

const DESTACAR = ["seis siete", "nada", "Skrilla", "LaMelo Ball", "palabra del año", "Merriam-Webster", "sin sentido", "Ojo:", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["seis siete", "6-7"],
  ["seis pies y siete pulgadas", "6 pies 7 pulgadas"],
  ["dos mil veinticuatro", "2024"],
  ["dos mil veinticinco", "2025"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.golpe, "scratch", 0.45],
  [E.normal, "pop", 0.4],
  [E.cancion, "whoosh", 0.35],
  [E.basquet, "whoosh", 0.35],
  [E.palabra + 4, "ding", 0.45],
  [E.merriam + 4, "sello", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const SeisSiete3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <SeisSiete e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>6-7</span>
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.normal - 2} x={540} y={300}>
        ¿Qué <span style={{ color: ACENTO }}>significa</span>?
      </Chip>
      <Chip desde={E.normal + 4} hasta={E.cancion - 2} x={540} y={300}>
        Significa <span style={{ color: ACENTO }}>nada</span>
      </Chip>
      <Chip desde={E.cancion + 4} hasta={E.basquet - 2} x={540} y={300}>
        Skrilla · <span style={{ color: ACENTO }}>diciembre 2024</span>
      </Chip>
      <Chip desde={E.basquet + 4} hasta={E.palabra - 2} x={540} y={300}>
        LaMelo Ball · <span style={{ color: ACENTO }}>6 pies 7 pulgadas</span>
      </Chip>
      <Chip desde={E.palabra + 4} hasta={E.merriam - 2} x={540} y={300}>
        Palabra del año · <span style={{ color: ACENTO }}>2025</span>
      </Chip>
      <Chip desde={E.merriam + 4} hasta={E.ojo - 2} x={540} y={300}>
        Merriam-Webster · <span style={{ color: ACENTO }}>sin sentido</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300}>
        Definición <span style={{ color: ACENTO }}>clara</span>: ninguna
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        No te perdiste <span style={{ color: ACENTO }}>nada</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Quién te lo <span style={{ color: ACENTO }}>dice</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que no entiende el seis siete" />
      <Audio src={staticFile("115-seis-siete/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.8, 13], mira: [0, 1.1, 0], fov: 36 }];
export const Portada115: React.FC = () => (
  <Portada arriba="¿qué significa?" grande="6-7" sello="🏀" colorSello={C.azul} numero={115}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <SeisSiete e={estadoPortadaSeisSiete()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
