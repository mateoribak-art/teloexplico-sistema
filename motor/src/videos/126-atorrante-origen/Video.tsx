import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/126-atorrante-origen/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Atorrante, estadoPortadaAtorrante, type EstadoAtorrante } from "../../kit3d/objetos/Atorrante";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina (receta "¿de dónde viene la palabra?"): tres pedestales, una versión por cada uno (caño, café, volcán).
// La cámara va de una a otra y al final se abre y aparecen tres signos de pregunta. Fuente: Billiken (2023).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  canos: r.f(1),
  marca: r.f(2),
  sinDoc: r.f(3),
  cafe: r.f(4),
  napo: r.f(5),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

type V = [number, number, number];
const cerca = (x: number): { pos: V; mira: V; fov: number } => ({ pos: [x, 3.6, 12.5], mira: [x, 1.3, 0], fov: 40 });
const ANCHO = { pos: [0, 5, 33] as V, mira: [0, 1.4, 0] as V, fov: 40 };
const TOMAS: Toma[] = [
  { f: 0, ...cerca(-3.2) },
  { f: E.marca, ...cerca(-3.2) },
  { f: E.cafe - 4, ...cerca(-3.2) },
  { f: E.cafe + 14, ...cerca(0) },
  { f: E.napo - 4, ...cerca(0) },
  { f: E.napo + 14, ...cerca(3.2) },
  { f: E.ojo - 4, ...cerca(3.2) },
  { f: E.ojo + 18, ...ANCHO },
  { f: DURACION, pos: [0, 5, 31], mira: [0, 1.4, 0], fov: 40 },
];

const estado = (frame: number): EstadoAtorrante => ({
  frame,
  v1: 1,
  v2: k(frame, [[E.cafe - 8, 0], [E.cafe + 6, 1]]),
  v3: k(frame, [[E.napo - 8, 0], [E.napo + 6, 1]]),
  sinDoc: k(frame, [[E.sinDoc, 0], [E.sinDoc + 12, 1]]),
  dudas: k(frame, [[E.ojo, 0], [E.ojo + 14, 1]]),
});

const DESTACAR = ["atorrante", "atorrando", "atorrar", "A. Torrant", "caños", "café", "napolitano", "Ojo:", "Mandáselo", "torrar", "incierto", "confirme"];
const CIFRAS: [string, string][] = [["mil ochocientos ochenta", "1880"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.canos, "whoosh", 0.35],
  [E.marca, "tic", 0.4],
  [E.sinDoc, "scratch", 0.45],
  [E.cafe, "whoosh", 0.35],
  [E.napo, "whoosh", 0.35],
  [E.ojo, "sello", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const Atorrante3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="argentina">
        <Camara tomas={TOMAS} />
        <Atorrante e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Decís", "*ATORRANTE*", "y no sabés qué es"]} hasta={E.canos} />
      <Chip desde={E.canos + 4} hasta={E.marca} x={540} y={300}>
        Versión 1 · <span style={{ color: ACENTO }}>los caños</span>
      </Chip>
      <Chip desde={E.marca + 4} hasta={E.sinDoc} x={540} y={300}>
        Hacia <span style={{ color: ACENTO }}>1880</span> · «A. Torrant»
      </Chip>
      <Chip desde={E.sinDoc + 4} hasta={E.cafe} x={540} y={300} color="#ff5a4a">
        Sin <span style={{ color: "#ff8a7a" }}>documento</span>
      </Chip>
      <Chip desde={E.cafe + 4} hasta={E.napo} x={540} y={300}>
        Versión 2 · <span style={{ color: "#c58b5a" }}>torrar café</span>
      </Chip>
      <Chip desde={E.napo + 4} hasta={E.ojo} x={540} y={300}>
        Versión 3 · <span style={{ color: "#7be04e" }}>atorrar</span> (napolitano)
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={300} color="#ff5a4a">
        Ninguna <span style={{ color: "#ff8a7a" }}>confirmada</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿Insulto o <span style={{ color: ACENTO }}>cariño</span>?
      </Chip>
      <Fuente3D desde={E.canos} hasta={E.ojo} texto="Billiken, 2023" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que jura saber el origen"
        guardar="Guardalo: 3 versiones, ninguna comprobada"
        comentar="¿Insulto o cariño?"
      />
      <Audio src={staticFile("126-atorrante-origen/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 5, 33], mira: [0, 1.4, 0], fov: 40 }];
export const Portada126: React.FC = () => (
  <Portada arriba="atorrante" grande="NADIE SABE POR QUÉ" sello="3 VERSIONES" colorSello={C.azul} numero={126}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Atorrante e={estadoPortadaAtorrante()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
