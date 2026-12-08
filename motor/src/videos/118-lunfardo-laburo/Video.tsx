import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/118-lunfardo-laburo/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { RutaPalabras, estadoPortadaRutaPalabras, type EstadoRutaPalabras } from "../../kit3d/objetos/RutaPalabras";

// Mundo: un mapa-ruta con Buenos Aires (obelisco) a la derecha; fichas de colores viajan desde Italia (azul)
// y España (naranja). Fuentes: Wikipedia (Lunfardo), Billiken, Lifeder, RAE.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  lavorare: r.f(2),
  nacio: r.f(3),
  lombardo: r.f(4),
  chamuyo: r.f(5),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

type V = [number, number, number];
const ENTERO = { pos: [0, 12, 22] as V, mira: [0, 0.6, 0.2] as V, fov: 40 };
const BA = { pos: [1.6, 6, 13] as V, mira: [2.4, 1.0, 0.2] as V, fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.nacio - 2, ...ENTERO },
  { f: E.nacio + 14, ...BA },
  { f: E.lombardo - 2, ...BA },
  { f: E.lombardo + 14, ...ENTERO },
  { f: DURACION, pos: [0, 11, 20], mira: [0, 0.6, 0.2], fov: 40 },
];

const estado = (frame: number): EstadoRutaPalabras => ({
  frame,
  ba: k(frame, [[0, 1]]),
  arcoItalia: k(frame, [[E.golpe, 0], [E.golpe + 25, 1]]),
  fichaLaburo: k(frame, [[E.lavorare, 0], [E.lavorare + 60, 1]]),
  arcoEspana: k(frame, [[E.chamuyo, 0], [E.chamuyo + 25, 1]]),
  fichaChamuyo: k(frame, [[E.chamuyo + 20, 0], [E.chamuyo + 80, 1]]),
  fichaLunfardo: k(frame, [[E.nacio + 10, 0], [E.nacio + 40, 1], [E.chamuyo - 2, 1], [E.chamuyo + 10, 0]]),
  pregunta: k(frame, [[E.pregunta, 0], [E.pregunta + 12, 1]]),
});

const DESTACAR = ["laburo", "Laburo", "italiano", "lunfardo", "lombardo", "chamuyo", "caló", "Ojo:", "Guardalo", "mandáselo", "Mandáselo", "español"];
const CIFRAS: [string, string][] = [["diecinueve", "XIX"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.golpe, "scratch", 0.45],
  [E.lavorare + 4, "whoosh", 0.35],
  [E.nacio + 10, "pop", 0.4],
  [E.lombardo + 4, "tic", 0.4],
  [E.chamuyo + 4, "whoosh", 0.35],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const Lunfardo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <RutaPalabras e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300}>
        ¿De qué idioma es <span style={{ color: ACENTO }}>laburo</span>?
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.lavorare - 2} x={540} y={300}>
        Laburo · <span style={{ color: ACENTO }}>italiano</span>
      </Chip>
      <Chip desde={E.lavorare + 4} hasta={E.nacio - 2} x={540} y={300}>
        lavorare = <span style={{ color: ACENTO }}>trabajar</span>
      </Chip>
      <Chip desde={E.nacio + 4} hasta={E.lombardo - 2} x={540} y={300}>
        Río de la Plata · <span style={{ color: ACENTO }}>siglo XIX</span>
      </Chip>
      <Chip desde={E.lombardo + 4} hasta={E.chamuyo - 2} x={540} y={300}>
        Lunfardo ← <span style={{ color: ACENTO }}>lombardo</span> · Lombardía
      </Chip>
      <Chip desde={E.chamuyo + 4} hasta={E.ojo - 2} x={540} y={300}>
        Chamuyo ← <span style={{ color: "#ff9a3c" }}>caló</span> · España
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300} color="#ff5a4a">
        Muchos orígenes <span style={{ color: "#ff8a7a" }}>discutidos</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Laburo <span style={{ color: ACENTO }}>italiano</span> · Chamuyo <span style={{ color: "#ff9a3c" }}>caló</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Qué palabra <span style={{ color: ACENTO }}>tuya</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que dice que habla español puro" />
      <Audio src={staticFile("118-lunfardo-laburo/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 11, 19], mira: [0, 0.6, 0.2], fov: 40 }];
export const Portada118: React.FC = () => (
  <Portada arriba="laburo" grande="NO ES DE ACÁ" sello="🇮🇹" colorSello={C.azul} numero={118}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <RutaPalabras e={estadoPortadaRutaPalabras()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
