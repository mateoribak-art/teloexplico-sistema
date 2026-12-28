import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/142-hielo-de-la-bacha/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { estadoPortadaHielera, Hielera, type EstadoHielera } from "../../kit3d/objetos/Hielera";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Cocina (fin de año): el hielo que enfrió las botellas no va al vaso.
// Mundo: la bacha con botellas y hielo, el vaso de fernet y las dos bolsas. Fuentes solo escritas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  mugre: r.w(0, "mugre"),
  viaje: r.f(1),
  manos: r.w(1, "manos"),
  derrite: r.f(2),
  lavando: r.w(2, "lavando"),
  revuelve: r.f(3),
  alcohol: r.f(4),
  nomata: r.w(4, "no"),
  norma: r.f(5),
  prohiben: r.w(5, "prohíben"),
  regla: r.f(6),
  otra: r.w(6, "otra"),
  cuchara: r.f(7),
  nunca: r.w(7, "nunca"),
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
/** Presencia de un objeto entre dos momentos. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 3, 0],
    [a + 5, 1],
    [b - 3, 1],
    [b + 2, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 5.2, 15], mira: [0, 2.1, 0], fov: 34 },
  { f: E.mugre, pos: [0, 4.8, 14], mira: [0, 2, 0], fov: 34 },
  { f: E.viaje - 4, pos: [0.6, 3.6, 12], mira: [0, 1.5, 0], fov: 34 },
  { f: E.viaje + 12, pos: [0, 3, 14], mira: [0, 1.9, 0], fov: 34 },
  { f: E.derrite - 4, pos: [0, 3, 13], mira: [0, 1.7, 0], fov: 34 },
  { f: E.derrite + 12, pos: [0, 2.6, 10.5], mira: [0, 0.9, 0], fov: 34 },
  { f: E.lavando, pos: [-0.8, 2.4, 10], mira: [0, 0.9, 0], fov: 34 },
  { f: E.revuelve + 10, pos: [0.6, 5.5, 11.5], mira: [0, 1.2, 0], fov: 34 },
  { f: E.alcohol - 4, pos: [0.6, 5.5, 11.5], mira: [0, 1.2, 0], fov: 34 },
  { f: E.alcohol + 14, pos: [0.3, 2.4, 10.5], mira: [0.2, 1.3, 0.6], fov: 34 },
  { f: E.norma - 4, pos: [0.3, 2.2, 10], mira: [0.2, 1.3, 0.6], fov: 34 },
  { f: E.norma + 12, pos: [-0.6, 3.6, 12.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.regla - 4, pos: [0, 3.6, 12.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.regla + 12, pos: [0, 3, 13.5], mira: [0, 1.3, 0], fov: 34 },
  { f: E.cuchara - 4, pos: [0, 3, 13.5], mira: [0, 1.3, 0], fov: 34 },
  { f: E.cuchara + 12, pos: [0.6, 3.6, 13.5], mira: [0.1, 1.1, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [0.6, 3.6, 13.5], mira: [0.1, 1.1, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 5, 13], mira: [0, 1.2, 0], fov: 34 },
  { f: DURACION, pos: [0, 4.4, 12], mira: [0, 1.3, 0], fov: 34 },
];

const estado = (frame: number): EstadoHielera => {
  const enBolsas = frame >= E.regla && frame < E.pregunta;
  return {
    frame,
    tina: enBolsas ? entre(frame, 0, E.regla) : frame >= E.pregunta ? entre(frame, E.pregunta, DURACION + 10) : k(frame, [[E.regla - 3, 1], [E.regla + 2, 0]]),
    viaje: entre(frame, E.viaje, E.derrite),
    mugre: k(frame, [
      [0, 0.45],
      [E.mugre, 1],
    ]),
    agua: k(frame, [
      [E.derrite, 0.15],
      [E.revuelve, 0.9],
    ]),
    sucia: k(frame, [
      [E.lavando - 4, 0],
      [E.revuelve, 0.6],
      [E.alcohol, 0.9],
    ]),
    mano: Math.max(entre(frame, E.revuelve, E.alcohol), entre(frame, E.cta, DURACION + 10)),
    vaso: Math.max(
      k(frame, [[E.viaje - 6, 1], [E.viaje + 2, 0]]),
      entre(frame, E.alcohol, E.regla),
      entre(frame, E.pregunta, E.cta),
    ),
    cubo:
      frame < E.alcohol - 5
        ? k(frame, [[8, 0], [E.mugre, 1]])
        : k(frame, [[E.alcohol, 0], [E.alcohol + 14, 1]]),
    bichos: entre(frame, E.alcohol + 10, E.norma),
    quedan: k(frame, [
      [E.alcohol + 24, 0],
      [E.nomata + 8, 1],
    ]),
    veto: entre(frame, E.prohiben, E.regla),
    bolsas: enBolsas ? entre(frame, E.regla, E.pregunta) : 0,
    cuchara: entre(frame, E.cuchara, E.pregunta),
  };
};

const DESTACAR = ["bacha", "mugre", "botellas", "cajas", "góndolas", "manos", "derrite", "lavando", "revuelve", "alcohol", "bacterias", "prohíben", "regla", "bolsa", "cerrada", "cuchara", "nunca", "mano", "Mandáselo", "conservadora"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.mugre, "error", 0.35],
  [E.viaje, "whoosh", 0.35],
  [E.manos, "pop", 0.45],
  [E.derrite, "whoosh", 0.35],
  [E.lavando, "burbuja", 0.45],
  [E.revuelve, "whoosh", 0.35],
  [E.alcohol, "whoosh", 0.35],
  [E.alcohol + 14, "burbuja", 0.4],
  [E.nomata, "scratch", 0.4],
  [E.norma, "whoosh", 0.35],
  [E.prohiben, "sello", 0.45],
  [E.regla, "whoosh", 0.35],
  [E.otra, "ding", 0.45],
  [E.cuchara, "ding", 0.4],
  [E.nunca, "error", 0.35],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const Hielo3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <Hielera e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["¿Hielo de", "la bacha?", "*MUGRE*"]} color={ACENTO} hasta={E.viaje - 4} />
      <Chip desde={E.viaje + 4} hasta={E.manos} x={540} y={340}>
        Antes: <span style={{ color: ACENTO }}>cajas y góndolas</span>
      </Chip>
      <Chip desde={E.manos} hasta={E.derrite} x={540} y={340} color={ROJO}>
        Y <span style={{ color: ROJO }}>muchas manos</span>
      </Chip>
      <Chip desde={E.derrite + 4} hasta={E.revuelve} x={540} y={340}>
        Se derrite y <span style={{ color: ACENTO }}>lava</span>
      </Chip>
      <Chip desde={E.revuelve + 4} hasta={E.alcohol} x={540} y={340} color={ROJO}>
        + cada <span style={{ color: ROJO }}>mano</span>
      </Chip>
      <Chip desde={E.alcohol + 4} hasta={E.nomata} x={540} y={340}>
        ¿El <span style={{ color: ACENTO }}>alcohol</span>?
      </Chip>
      <Chip desde={E.nomata} hasta={E.norma} x={540} y={340} color={ROJO}>
        No mata <span style={{ color: ROJO, fontSize: 76 }}>todo</span>
      </Chip>
      <Chip desde={E.norma + 4} hasta={E.regla} x={540} y={340} color={ROJO}>
        🇺🇸 En bares: <span style={{ color: ROJO }}>prohibido</span>
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.otra} x={540} y={340}>
        1 bolsa: <span style={{ color: "#4aa3ff" }}>enfriar</span>
      </Chip>
      <Chip desde={E.otra} hasta={E.cuchara} x={540} y={340} color={VERDE}>
        2 bolsas: la otra, <span style={{ color: VERDE }}>al vaso</span>
      </Chip>
      <Chip desde={E.cuchara + 4} hasta={E.nunca} x={540} y={340} color={VERDE}>
        Con <span style={{ color: VERDE }}>cuchara ✓</span>
      </Chip>
      <Chip desde={E.nunca} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        Con la mano <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿En tu casa: <span style={{ color: VERDE }}>sí</span> o <span style={{ color: ROJO }}>no</span>?
      </Chip>
      <Fuente3D desde={E.derrite} hasta={E.alcohol} texto="Centre for Food Safety, Hong Kong" />
      <Fuente3D desde={E.alcohol} hasta={E.norma} texto="Gaglio y otros · Food Microbiology 2017" />
      <Fuente3D desde={E.norma} hasta={E.regla} texto="FDA Food Code 3-303.11" />
      <Fuente3D desde={E.regla} hasta={E.pregunta} texto="Centre for Food Safety, Hong Kong" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al de la conservadora"
        guardar="Guardalo: una bolsa enfría, otra va al vaso"
        comentar="¿Sacan hielo de la bacha: sí o no?"
      />
      <Audio src={staticFile("142-hielo-de-la-bacha/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 5.5, 12.5], mira: [0, 1.7, 0], fov: 34 }];
export const Portada142: React.FC = () => (
  <Portada arriba="el hielo de la bacha en tu vaso" grande="MUGRE" sello="¿LO HACÉS?" colorSello={C.azul} numero={142}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Hielera e={estadoPortadaHielera()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
