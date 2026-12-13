import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/124-medialuna-manteca/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Medialunas, estadoPortadaMedialunas } from "../../kit3d/objetos/Medialunas";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Costumbres (debate argentino): bandeja de medialunas con un cartel "MANTECA" y dos bloques de grasa
// (manteca y grasa) que se intercambian: el Código dice "con o sin manteca o grasas comestibles".
// Fuente (solo escrita en pantalla): Código Alimentario Argentino, arts. 596 y 757.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  manteca: r.f(1),
  nodefine: r.f(2),
  conosin: r.f(3),
  declarar: r.f(4),
  asegura: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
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

const MIRA: [number, number, number] = [0, 2.3, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 3.2, 21], mira: MIRA, fov: 34 },
  { f: E.manteca, pos: [-0.8, 3, 17], mira: [-0.6, 2.4, 0], fov: 34 },
  { f: E.nodefine, pos: [0, 3.8, 20], mira: [0, 2.8, 0], fov: 34 },
  { f: E.conosin, pos: [0.4, 3.4, 18], mira: [0.2, 2.4, 0], fov: 34 },
  { f: E.declarar, pos: [0, 3.4, 21], mira: MIRA, fov: 34 },
  { f: E.ojo, pos: [0.3, 2.8, 18], mira: [0, 1.6, 0.5], fov: 34 },
  { f: DURACION, pos: [0, 3.2, 21], mira: MIRA, fov: 34 },
];

const DESTACAR = ["manteca", "grasa", "grasas", "Ojo:", "Guardalo", "Mandáselo", "Código", "Preguntale"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.manteca, "whoosh", 0.35],
  [E.nodefine, "scratch", 0.4],
  [E.conosin, "pop", 0.4],
  [E.conosin + 40, "tic", 0.35],
  [E.declarar, "whoosh", 0.35],
  [E.asegura, "sello", 0.4],
  [E.ojo, "ding", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const MedialunaManteca3D: React.FC = () => {
  const frame = useCurrentFrame();
  const estado = {
    frame,
    bandeja: k(frame, [[0, 1]]),
    manteca: k(frame, [[E.manteca, 0], [E.manteca + 14, 1], [E.nodefine, 1], [E.nodefine + 10, 0.4], [E.conosin, 1]]),
    grasa: k(frame, [[E.conosin + 8, 0], [E.conosin + 22, 1], [E.declarar + 20, 1], [E.asegura, 0]]),
    cartel: k(frame, [[E.manteca, 0], [E.manteca + 14, 1]]),
    duda: k(frame, [[E.nodefine, 0], [E.nodefine + 6, 1], [E.ojo, 1], [E.ojo + 1, 0]]),
    verde: k(frame, [[E.ojo, 0], [E.ojo + 1, 1]]),
    cambio: k(frame, [[E.conosin + 36, 0], [E.conosin + 60, 1]]),
  };
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <Medialunas e={estado} />
      </Estudio>
      <Gancho3D lineas={["Tu medialuna", "de manteca", "quizás NO LLEVA"]} hasta={E.manteca} />
      <Chip desde={E.manteca + 4} hasta={E.nodefine} x={540} y={300}>
        Manteca = crema <span style={{ color: ACENTO }}>láctea</span>
      </Chip>
      <Chip desde={E.nodefine + 4} hasta={E.conosin} x={540} y={300}>
        «Medialuna de manteca»: <span style={{ color: ACENTO }}>sin definición</span>
      </Chip>
      <Chip desde={E.conosin + 4} hasta={E.declarar} x={540} y={300}>
        <span style={{ color: ACENTO }}>Con o sin</span> manteca
      </Chip>
      <Chip desde={E.declarar + 4} hasta={E.asegura} x={540} y={300}>
        Grasa a declarar: <span style={{ color: ACENTO }}>no se pide</span>
      </Chip>
      <Chip desde={E.asegura + 4} hasta={E.ojo} x={540} y={300}>
        ¿Qué grasa lleva? <span style={{ color: ACENTO }}>No está asegurado</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={300}>
        <span style={{ color: ACENTO }}>Preguntale</span> a tu panadería
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={300}>
        Preguntá qué <span style={{ color: ACENTO }}>grasa</span> usan
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿<span style={{ color: ACENTO }}>Grasa</span> o manteca?
      </Chip>
      <Fuente3D desde={E.manteca} hasta={E.ojo} texto="Código Alimentario Argentino, arts. 596 y 757" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que jura que la de manteca se nota"
        guardar="Guardalo: preguntá qué grasa usan"
        comentar="¿Grasa o manteca?"
      />
      <Audio src={staticFile("124-medialuna-manteca/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.2, 20], mira: MIRA, fov: 34 }];
export const Portada124: React.FC = () => (
  <Portada arriba="tu medialuna de manteca" grande="¿LLEVA MANTECA?" sello="PREGUNTALE" colorSello={C.azul} numero={124}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Medialunas e={estadoPortadaMedialunas()} />
    </Estudio>
  </Portada>
);
