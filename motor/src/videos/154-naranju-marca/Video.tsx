import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/154-naranju-marca/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Naranju, estadoPortadaNaranju, type EstadoNaranju } from "../../kit3d/objetos/Naranju";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Naranjú es una marca. Mundo: la mesa azul con el juguito en sachet.
// Mecanismo: de un sachet a seis sabores, el freezer de kiosco, la fábrica que cierra y vuelve a abrir.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  estas: r.w(0, "estás"),
  marca: r.w(0, "marca"),
  ojo: r.f(1),
  naranja: r.w(1, "naranja"),
  sabores: r.f(2),
  manzana: r.w(2, "manzana"),
  anana: r.w(2, "ananá"),
  frutilla: r.w(2, "frutilla"),
  lima: r.w(2, "lima"),
  cola: r.w(2, "cola"),
  clasico: r.f(3),
  ochenta: r.w(3, "ochenta"),
  fabrica: r.f(4),
  matanza: r.w(4, "matanza"),
  anio: r.f(5),
  cerro: r.w(5, "cerró"),
  coope: r.f(6),
  cooperativa: r.w(6, "cooperativa"),
  producir: r.w(6, "producir"),
  pregunta: r.f(7),
  sabor: r.w(7, "sabor"),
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
/** aparece en `desde` y se va en `hasta` */
const entre = (frame: number, desde: number, hasta: number) =>
  k(frame, [
    [desde - 4, 0],
    [desde + 5, 1],
    [hasta - 5, 1],
    [hasta + 2, 0],
  ]);

const MIRA: [number, number, number] = [0, 2.1, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.8, 14.5], mira: [0, 2.5, 0], fov: 34 },
  { f: E.marca, pos: [0.4, 2.6, 12.6], mira: [0, 2.4, 0], fov: 34 },
  { f: E.ojo + 10, pos: [-0.5, 2.8, 11.6], mira: MIRA, fov: 34 },
  { f: E.sabores + 14, pos: [0, 2.8, 15], mira: MIRA, fov: 34 },
  { f: E.cola, pos: [0.4, 2.6, 13.8], mira: MIRA, fov: 34 },
  { f: E.clasico + 14, pos: [-0.5, 4, 14], mira: MIRA, fov: 34 },
  { f: E.ochenta + 8, pos: [0.3, 3.6, 12.8], mira: MIRA, fov: 34 },
  { f: E.fabrica + 16, pos: [0.6, 3.4, 15.5], mira: [0, 2.4, 0], fov: 34 },
  { f: E.cerro, pos: [0, 2.6, 13.6], mira: [0, 2.2, 0], fov: 34 },
  { f: E.cooperativa, pos: [-0.5, 3.4, 15], mira: [0, 2.3, 0], fov: 34 },
  { f: E.producir + 6, pos: [0.4, 3, 13.8], mira: [0, 2.2, 0], fov: 34 },
  { f: E.pregunta + 14, pos: [0, 2.8, 13.6], mira: MIRA, fov: 34 },
  { f: E.sabor + 12, pos: [0.3, 2.7, 12.4], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 2.8, 14], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoNaranju => ({
  frame,
  grande: k(frame, [
    [E.sabores - 6, 1],
    [E.sabores + 2, 0],
    [E.cta - 4, 0],
    [E.cta + 5, 1],
  ]),
  color: 0,
  fila: frame < E.clasico - 4
    ? k(frame, [
        [E.sabores - 2, 0],
        [E.sabores + 6, 1],
        [E.manzana, 1],
        [E.manzana + 7, 2],
        [E.anana, 2],
        [E.anana + 7, 3],
        [E.frutilla, 3],
        [E.frutilla + 7, 4],
        [E.lima, 4],
        [E.lima + 7, 5],
        [E.cola - 2, 5],
        [E.cola + 5, 6],
      ])
    : 0,
  freezer: entre(frame, E.clasico, E.fabrica),
  fabrica: entre(frame, E.fabrica, E.pregunta),
  persiana: k(frame, [
    [E.cerro - 12, 0],
    [E.cerro + 4, 1],
    [E.cooperativa - 2, 1],
    [E.cooperativa + 16, 0],
  ]),
  gente: entre(frame, E.coope + 10, E.pregunta),
  salen: entre(frame, E.producir - 6, E.pregunta),
  duelo: entre(frame, E.pregunta, E.cta),
});

const DESTACAR = ["naranjú", "marca", "naranja", "cola", "ochenta", "Matanza", "cerró", "cooperativa", "juguito", "sabor", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["dos mil diecinueve", "2019"],
  ["ochenta", "80"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.estas, "whoosh", 0.35],
  [E.marca, "ding", 0.5],
  [E.ojo, "scratch", 0.35],
  [E.naranja, "pop", 0.45],
  [E.sabores, "whoosh", 0.35],
  [E.manzana, "pop", 0.45],
  [E.anana, "pop", 0.45],
  [E.frutilla, "pop", 0.45],
  [E.lima, "pop", 0.45],
  [E.cola, "ding", 0.45],
  [E.clasico, "whoosh", 0.35],
  [E.ochenta, "tic", 0.5],
  [E.fabrica, "whoosh", 0.4],
  [E.matanza, "pop", 0.45],
  [E.anio, "tic", 0.45],
  [E.cerro - 8, "latigo", 0.45],
  [E.coope, "whoosh", 0.35],
  [E.cooperativa, "ding", 0.5],
  [E.producir, "burbuja", 0.5],
  [E.pregunta, "pop", 0.45],
  [E.sabor, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const Naranju3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <Naranju e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Ojo si decís", "*NARANJÚ*", "a todo juguito"]} hasta={E.estas - 2} y={200} color={ACENTO} />
      <Chip desde={E.estas + 8} hasta={E.ojo} x={540} y={400}>
        Naranjú = <span style={{ color: ACENTO, fontSize: 72 }}>una marca</span>
      </Chip>
      <Chip desde={E.naranja - 12} hasta={E.sabores} x={540} y={400} color={ROJO}>
        No siempre <span style={{ color: ROJO }}>de naranja</span>
      </Chip>
      <Chip desde={E.manzana} hasta={E.anana} x={540} y={400}>
        <span style={{ color: "#8fe04a" }}>Manzana</span>
      </Chip>
      <Chip desde={E.anana} hasta={E.frutilla} x={540} y={400}>
        <span style={{ color: "#ffd93b" }}>Ananá</span>
      </Chip>
      <Chip desde={E.frutilla} hasta={E.lima} x={540} y={400}>
        <span style={{ color: "#ff6f88" }}>Frutilla</span>
      </Chip>
      <Chip desde={E.lima} hasta={E.cola} x={540} y={400}>
        <span style={{ color: "#c8f76a" }}>Lima limón</span>
      </Chip>
      <Chip desde={E.cola} hasta={E.clasico} x={540} y={400}>
        ¡Y de <span style={{ color: ACENTO }}>cola</span>!
      </Chip>
      <Chip desde={E.clasico + 8} hasta={E.fabrica} x={540} y={400}>
        Verano de los <span style={{ color: ACENTO, fontSize: 82 }}>80</span>
      </Chip>
      <Chip desde={E.matanza} hasta={E.anio} x={540} y={400}>
        <span style={{ color: ACENTO }}>La Matanza</span>, Buenos Aires
      </Chip>
      <Chip desde={E.anio + 3} hasta={E.coope} x={540} y={400} color={ROJO}>
        <span style={{ color: ROJO, fontSize: 82 }}>2019</span>: cierra
      </Chip>
      <Chip desde={E.cooperativa} hasta={E.pregunta} x={540} y={400} color="#4ee07a">
        <span style={{ color: "#4ee07a" }}>✓</span> Cooperativa: vuelve
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.sabor - 4} x={540} y={400}>
        ¿<span style={{ color: ACENTO }}>Naranjú</span> o <span style={{ color: "#ff6f88" }}>juguito</span>?
      </Chip>
      <Chip desde={E.sabor - 2} hasta={E.cta} x={540} y={400}>
        ¿De qué <span style={{ color: ACENTO }}>sabor</span>?
      </Chip>
      <Fuente3D desde={E.estas} hasta={E.sabores} texto="Wikipedia, «Hielito»" />
      <Fuente3D desde={E.sabores} hasta={E.anio} texto="Canal 26 y Zonales, 2026" />
      <Fuente3D desde={E.anio} hasta={E.pregunta} texto="Zonales, 2026" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que siempre te pedía un poquito"
        guardar="Guardalo para la próxima discusión"
        comentar="¿Naranjú o juguito? ¿Qué sabor?"
      />
      <Audio src={staticFile("154-naranju-marca/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.8, 15], mira: [0, 2.1, 0], fov: 34 }];
export const Portada154: React.FC = () => (
  <Portada arriba="ojo si decís" grande="NARANJÚ" sello="A TODO JUGUITO" colorSello={C.azul} numero={154}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Naranju e={estadoPortadaNaranju()} />
    </Estudio>
  </Portada>
);
