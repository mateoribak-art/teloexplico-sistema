import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/128-me-cayo-la-ficha/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { FichaTelefono, estadoPortadaFicha, type EstadoFicha } from "../../kit3d/objetos/FichaTelefono";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina (receta "¿de dónde viene el dicho?"): teléfono público de ficha; la ficha grande gira, la chica cae por
// la ranura, se enciende la luz de línea y la lamparita de la idea. Fuentes: Billiken, MDZ.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  antes: r.f(1),
  fichas: r.f(2),
  pasos: r.f(3),
  secree: r.f(4),
  ojo: r.f(5),
  pregunta: r.f(6),
  cta: r.f(7),
  fin: r.fin(7),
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
const ANCHO = { pos: [0.6, 3.4, 19] as V, mira: [0.6, 3.4, 0] as V, fov: 40 };
const FICHA_G = { pos: [2.0, 3.6, 12] as V, mira: [2.0, 3.6, 0] as V, fov: 40 };
const SLOT = { pos: [0.4, 4.2, 13] as V, mira: [0.4, 4.2, 0] as V, fov: 40 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO },
  { f: E.fichas - 4, ...ANCHO },
  { f: E.fichas + 14, ...FICHA_G },
  { f: E.pasos - 4, ...FICHA_G },
  { f: E.pasos + 14, ...SLOT },
  { f: E.secree - 4, ...SLOT },
  { f: E.secree + 14, pos: [0, 4.4, 17], mira: [0, 4.2, 0], fov: 40 },
  { f: DURACION, pos: [0, 4.2, 20], mira: [0, 3.8, 0], fov: 40 },
];

const estado = (frame: number): EstadoFicha => ({
  frame,
  tel: 1,
  grande: k(frame, [[E.fichas, 0], [E.fichas + 12, 1], [E.pasos - 6, 1], [E.pasos, 0]]),
  cae: k(frame, [[E.pasos + 20, 0], [E.pasos + 70, 1]]),
  linea: k(frame, [[E.pasos + 68, 0], [E.pasos + 72, 1]]),
  idea: k(frame, [[E.secree + 20, 0], [E.secree + 32, 1], [E.ojo, 1], [E.ojo + 6, 0]]),
  duda: k(frame, [[E.ojo + 6, 0], [E.ojo + 20, 1]]),
});

const DESTACAR = ["ficha", "fichas", "cospeles", "monedas", "teléfono", "Ojo:", "Mandáselo", "documentada", "línea"];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.antes, "whoosh", 0.35],
  [E.fichas, "pop", 0.4],
  [E.pasos + 20, "tic", 0.4],
  [E.pasos + 70, "ding", 0.5],
  [E.secree + 20, "pop", 0.45],
  [E.ojo + 4, "scratch", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const FichaTel3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="argentina">
        <Camara tomas={TOMAS} />
        <FichaTelefono e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Decís", "*ME CAYÓ LA FICHA*", "y no sabés qué ficha"]} hasta={E.antes} />
      <Chip desde={E.antes + 4} hasta={E.fichas} x={540} y={300}>
        Teléfono <span style={{ color: ACENTO }}>público</span> de antes
      </Chip>
      <Chip desde={E.fichas + 4} hasta={E.pasos} x={540} y={300}>
        Ficha = <span style={{ color: ACENTO }}>cospel</span>, no moneda
      </Chip>
      <Chip desde={E.pasos + 4} hasta={E.secree} x={540} y={300}>
        Cae la ficha → <span style={{ color: "#4cff7a" }}>se abre la línea</span>
      </Chip>
      <Chip desde={E.secree + 4} hasta={E.ojo} x={540} y={300}>
        Se cree que viene de <span style={{ color: ACENTO }}>ahí</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={300} color="#ff5a4a">
        Explicación <span style={{ color: "#ff8a7a" }}>no documentada</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿Llamaste con <span style={{ color: ACENTO }}>ficha</span>?
      </Chip>
      <Fuente3D desde={E.fichas} hasta={E.ojo} texto="Billiken · MDZ" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que dice «me cayó la ficha»"
        guardar="Guardalo: cae la ficha, se abre la línea, entendés"
        comentar="¿Llamaste con ficha?"
      />
      <Audio src={staticFile("128-me-cayo-la-ficha/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.4, 4, 20], mira: [0.4, 3.6, 0], fov: 40 }];
export const Portada128: React.FC = () => (
  <Portada arriba="el dicho" grande="¿QUÉ FICHA CAYÓ?" sello="DE DÓNDE VIENE" colorSello={C.azul} numero={128}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <FichaTelefono e={estadoPortadaFicha()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
