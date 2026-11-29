import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/090-sandia-vino/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { SandiaVino, estadoPortadaSandiaVino, type EstadoSandiaVino } from "../../kit3d/objetos/SandiaVino";

// Mundo: una copa de vino tinto sobre fondo azul noche. La porción de sandía cae adentro, sale el tilde (mito, no mortal),
// aparece un estómago al costado (no es un vaso). Fuente: Chequeado 2014/2019. Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  verso: r.f(1),
  cheq: r.f(2),
  cohen: r.f(3),
  origen: r.f(4),
  monasterio: r.f(5),
  ojo: r.f(6),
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

const ANCHO = { pos: [0.8, 2.8, 16] as [number, number, number], mira: [0.8, 1.9, 0] as [number, number, number], fov: 36 };
const COPA = { pos: [-0.9, 2.6, 7.5] as [number, number, number], mira: [-0.9, 2.0, 0] as [number, number, number], fov: 34 };
const ESTOMAGO = { pos: [2.4, 2.4, 10.5] as [number, number, number], mira: [2.4, 1.8, 0] as [number, number, number], fov: 34 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO },
  { f: E.verso, ...ANCHO },
  { f: E.cheq + 6, ...COPA },
  { f: E.cohen - 2, ...COPA },
  { f: E.cohen + 14, ...ESTOMAGO },
  { f: E.origen - 2, ...ESTOMAGO },
  { f: E.origen + 12, ...COPA },
  { f: E.monasterio - 2, ...COPA },
  { f: E.monasterio + 12, ...ANCHO },
  { f: E.ojo + 10, ...ANCHO },
  { f: DURACION, pos: [0.9, 2.8, 15], mira: [0.8, 1.9, 0], fov: 36 },
];

const estado = (frame: number): EstadoSandiaVino => ({
  frame,
  cae: k(frame, [
    [E.gancho + 20, 0],
    [E.gancho + 50, 1],
    [E.origen, 1],
  ]),
  mezcla: k(frame, [[E.cheq, 0], [E.cheq + 30, 1]]),
  estomago: k(frame, [[E.cohen + 6, 0], [E.cohen + 26, 1], [E.origen + 4, 1], [E.origen + 16, 0]]),
  tilde: k(frame, [[E.cheq + 14, 0], [E.cheq + 28, 1], [E.cohen - 4, 1], [E.cohen + 4, 0]]),
});

const DESTACAR = ["morís", "verso", "Chequeado", "mito", "mortal", "ácido", "pepsina", "versión", "monasterio", "Ojo:", "Mandáselo"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 50, "pop", 0.4],
  [E.verso, "scratch", 0.4],
  [E.cheq + 14, "ding", 0.5],
  [E.cohen + 8, "whoosh", 0.35],
  [E.origen, "tic", 0.4],
  [E.monasterio, "whoosh", 0.35],
  [E.ojo, "sello", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const SandiaVino3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <SandiaVino e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.verso - 2} x={540} y={300} color="#ff5a4a">
        Sandía + vino = <span style={{ color: "#ff8a7a" }}>¿te morís?</span>
      </Chip>
      <Chip desde={E.cheq + 4} hasta={E.cohen - 2} x={540} y={300}>
        Chequeado · <span style={{ color: ACENTO }}>mito</span>
      </Chip>
      <Chip desde={E.cohen + 4} hasta={E.origen - 2} x={540} y={300}>
        Estómago: <span style={{ color: ACENTO }}>ácido + pepsina</span>
      </Chip>
      <Chip desde={E.origen + 4} hasta={E.monasterio - 2} x={540} y={300}>
        Origen: <span style={{ color: ACENTO }}>una versión</span>
      </Chip>
      <Chip desde={E.monasterio + 4} hasta={E.ojo - 2} x={540} y={300}>
        Origen exacto: <span style={{ color: ACENTO }}>no se sabe</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta - 2} x={540} y={300} color="#ff5a4a">
        Una sandía entera + <span style={{ color: "#ff8a7a" }}>2 litros</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que no te deja tomar vino con sandía" />
      <Audio src={staticFile("090-sandia-vino/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.8, 10], mira: [0, 1.9, 0], fov: 36 }];
export const Portada090: React.FC = () => (
  <Portada arriba="¿sandía con vino?" grande="es un mito" sello="DATO" colorSello={C.azul} numero={90}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <SandiaVino e={estadoPortadaSandiaVino()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
