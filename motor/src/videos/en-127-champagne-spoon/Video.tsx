import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-127-champagne-spoon/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ChampagneCuchara, estadoPortadaCuchara, type EstadoCuchara } from "../../kit3d/objetos/ChampagneCuchara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// New Year's Day: does a spoon keep leftover champagne fizzy?
// World: one open bottle seen from the inside; gas leaves through the neck, spoon or not.
// Source: Scientific American (Zare, Stanford; CIVC), on screen only.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  gas: r.f(1),
  sinCorcho: r.f(2),
  abierto: r.f(3),
  prueba: r.f(4),
  nada: r.w(4, "No"),
  presion: r.f(5),
  ojo: r.f(6),
  guardar: r.f(7),
  heladera: r.w(7, "straight"),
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

const ENTERO: [number, number, number] = [0, 0.5, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0.4, 1.3, 25], mira: [0, 0.95, 0], fov: 34 },
  { f: E.gas - 4, pos: [0.3, 1.2, 23], mira: [0, 0.85, 0], fov: 34 },
  { f: E.gas + 10, pos: [-0.8, 0.5, 19], mira: [0, 0.5, 0], fov: 34 },
  { f: E.sinCorcho + 10, pos: [0.8, 2, 17.5], mira: [0, 1.1, 0], fov: 34 },
  { f: E.abierto + 8, pos: [0.4, 3.6, 10], mira: [0, 2.2, 0], fov: 34 },
  { f: E.prueba - 4, pos: [0.2, 3.4, 10.5], mira: [0, 2.1, 0], fov: 34 },
  { f: E.prueba + 14, pos: [0, 1, 21], mira: ENTERO, fov: 34 },
  { f: E.presion + 14, pos: [0, 0.6, 18.5], mira: [0, 0.2, 0], fov: 34 },
  { f: E.ojo + 14, pos: [-1.2, 0.8, 21], mira: [0, 0.1, 0], fov: 34 },
  { f: E.guardar + 12, pos: [0.6, 1.6, 20], mira: [0, 0.3, 0], fov: 34 },
  { f: E.pregunta + 10, pos: [-0.8, 1, 20], mira: ENTERO, fov: 34 },
  { f: DURACION, pos: [0, 0.9, 20], mira: ENTERO, fov: 34 },
];

const estado = (frame: number): EstadoCuchara => ({
  frame,
  cuchara: 1,
  fuga: k(frame, [
    [E.gancho, 1],
    [E.gas - 4, 1],
    [E.gas + 6, 0.25],
    [E.sinCorcho, 0.25],
    [E.sinCorcho + 10, 1],
  ]),
  doble: k(frame, [
    [E.prueba, 0],
    [E.prueba + 16, 1],
    [E.ojo - 4, 1],
    [E.ojo + 10, 0],
  ]),
  medidor: k(frame, [
    [E.presion, 0],
    [E.presion + 10, 1],
    [E.ojo - 6, 1],
    [E.ojo, 0],
  ]),
  baja: k(frame, [
    [E.presion + 18, 0],
    [E.presion + 80, 0.75],
  ]),
  frio: k(frame, [
    [E.ojo, 0],
    [E.ojo + 20, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 8, 0],
  ]),
  tapon: k(frame, [
    [E.guardar, 0],
    [E.guardar + 22, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 8, 0],
  ]),
  corcho: k(frame, [
    [E.prueba - 4, 1],
    [E.prueba + 6, 0],
    [E.pregunta, 0],
    [E.pregunta + 10, 1],
  ]),
});

const DESTACAR = ["spoon", "gas", "escaping", "open", "fizz", "lost", "cold", "stopper", "Yes", "Send"];
const CIFRAS: [string, string][] = [["twenty six hours", "26 hours"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 40, "burbuja", 0.4],
  [E.gas, "whoosh", 0.35],
  [E.gas + 30, "burbuja", 0.45],
  [E.sinCorcho, "whoosh", 0.35],
  [E.sinCorcho + 40, "tic", 0.4],
  [E.abierto, "latigo", 0.4],
  [E.prueba, "whoosh", 0.4],
  [E.prueba + 60, "tic", 0.4],
  [E.nada, "sello", 0.45],
  [E.presion, "pop", 0.4],
  [E.presion + 60, "tic", 0.4],
  [E.ojo, "ding", 0.4],
  [E.guardar + 20, "sello", 0.45],
  [E.heladera, "whoosh", 0.3],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const ChampagneSpoonEn127: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <ChampagneCuchara e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Trusting a spoon?", "Your bubbly is", "going *FLAT*"]} hasta={E.gas} />
      <Chip desde={E.gas + 4} hasta={E.sinCorcho} x={540} y={300}>
        Bubbles = <span style={{ color: ACENTO }}>dissolved gas</span>
      </Chip>
      <Chip desde={E.sinCorcho + 4} hasta={E.abierto} x={540} y={300}>
        No cork: <span style={{ color: ACENTO }}>gas escapes</span>
      </Chip>
      <Chip desde={E.abierto + 4} hasta={E.prueba} x={540} y={300} color={ROJO}>
        The neck is <span style={{ color: ROJO }}>still open</span>
      </Chip>
      <Chip desde={E.prueba + 4} hasta={E.nada} x={540} y={300}>
        Blind test · <span style={{ color: ACENTO }}>26 hours cold</span>
      </Chip>
      <Chip desde={E.nada} hasta={E.presion} x={540} y={300} color={ROJO}>
        Spoon: <span style={{ color: ROJO }}>no extra fizz</span>
      </Chip>
      <Chip desde={E.prueba + 16} hasta={E.ojo} x={300} y={480}>
        Spoon
      </Chip>
      <Chip desde={E.prueba + 16} hasta={E.ojo} x={780} y={480}>
        No spoon
      </Chip>
      <Chip desde={E.presion + 4} hasta={E.ojo} x={540} y={300}>
        Pressure: <span style={{ color: ACENTO }}>both dropped alike</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Cold holds <span style={{ color: ACENTO }}>more gas</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Stopper + <span style={{ color: ACENTO }}>fridge</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        The spoon thing? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.prueba} hasta={E.pregunta} texto="Scientific American" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to whoever put the spoon in"
        guardar="Save: stopper on, into the fridge"
        comentar="The spoon thing? Yes or no?"
      />
      <Audio src={staticFile("en-127-champagne-spoon/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.4, 1.2, 21], mira: [0, 0.7, 0], fov: 34 }];
export const PortadaEn127: React.FC = () => (
  <Portada arriba="trusting a spoon? your bubbly is going" grande="FLAT" sello="NEW YEAR'S LEFTOVERS" colorSello={C.azul} numero={127}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <ChampagneCuchara e={estadoPortadaCuchara()} />
    </Estudio>
  </Portada>
);
