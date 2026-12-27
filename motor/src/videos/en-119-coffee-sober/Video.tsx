import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-119-coffee-sober/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { CafeSobrio, estadoPortadaCafe, type EstadoCafe } from "../../kit3d/objetos/CafeSobrio";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// New Year's Eve, "Your dad was wrong": coffee does not sober anyone up.
// World: one person seen from the inside; two meters (awake vs. judgment) show that they don't move together.
// Source: NIAAA, on screen only.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  despierto: r.f(1),
  juicio: r.f(2),
  panza: r.f(3),
  veredicto: r.f(4),
  ducha: r.f(5),
  tiempo: r.w(5, "Only"),
  ojo: r.f(6),
  viaje: r.w(6, "Get"),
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

const MIRA: [number, number, number] = [0, 0.7, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 1.7, 23], mira: [0, 1.6, 0], fov: 34 },
  { f: E.despierto - 6, pos: [0, 1.7, 22.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.despierto + 8, pos: [0, 0.8, 18], mira: MIRA, fov: 34 },
  { f: E.panza - 4, pos: [0, 0.8, 18], mira: MIRA, fov: 34 },
  { f: E.panza + 14, pos: [0.8, 0.6, 13], mira: [0, 0.4, 0], fov: 34 },
  { f: E.veredicto - 4, pos: [0.5, 0.7, 13], mira: [0, 0.5, 0], fov: 34 },
  { f: E.veredicto + 12, pos: [-0.5, 0.9, 18], mira: MIRA, fov: 34 },
  { f: E.ducha + 12, pos: [0.4, 1.3, 19.5], mira: [0, 1.1, 0], fov: 34 },
  { f: E.ojo + 12, pos: [-0.6, 0.8, 18], mira: MIRA, fov: 34 },
  { f: E.pregunta + 10, pos: [0.6, 1, 17], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 0.9, 19], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoCafe => ({
  frame,
  taza: k(frame, [
    [E.gancho + 6, 0],
    [E.gancho + 40, 1],
    [E.despierto + 14, 1],
    [E.despierto + 28, 0],
    [E.veredicto, 0],
    [E.veredicto + 14, 0.7],
    [E.veredicto + 40, 0],
    [E.pregunta, 0],
    [E.pregunta + 14, 0.5],
  ]),
  ojos: k(frame, [
    [E.despierto, 0.15],
    [E.despierto + 14, 1],
  ]),
  medidores: k(frame, [
    [E.despierto - 8, 0],
    [E.despierto + 4, 1],
    [E.panza - 4, 1],
    [E.panza + 6, 0],
  ]),
  despierto: k(frame, [
    [E.despierto, 0.2],
    [E.despierto + 30, 0.92],
  ]),
  juicio: k(frame, [
    [E.despierto, 0.2],
    [E.juicio + 6, 0.2],
    [E.juicio + 16, 0.26],
    [E.juicio + 30, 0.18],
  ]),
  estomago: k(frame, [
    [E.panza, 0],
    [E.panza + 12, 1],
    [E.veredicto - 4, 1],
    [E.veredicto + 6, 0],
  ]),
  ducha: k(frame, [
    [E.ducha - 2, 0],
    [E.ducha + 10, 1],
    [E.tiempo - 4, 1],
    [E.tiempo + 4, 0],
  ]),
  reloj: k(frame, [
    [E.tiempo - 2, 0],
    [E.tiempo + 8, 1],
    [E.ojo - 4, 1],
    [E.ojo + 4, 0],
  ]),
  hora: k(frame, [
    [E.tiempo, 0],
    [E.ojo, 5],
  ]),
  llaves: k(frame, [
    [E.ojo, 0],
    [E.ojo + 10, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 4, 0],
  ]),
  tachado: k(frame, [
    [E.ojo + 36, 0],
    [E.ojo + 46, 1],
  ]),
  taxi: k(frame, [
    [E.viaje - 4, 0],
    [E.viaje + 16, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 6, 0],
  ]),
});

const DESTACAR = ["drunk", "awake", "judgment", "coordination", "blood", "wrong", "time", "ride", "trick", "coffee"];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 38, "burbuja", 0.45],
  [E.despierto, "whoosh", 0.35],
  [E.despierto + 30, "ding", 0.4],
  [E.juicio + 6, "boing", 0.45],
  [E.panza, "whoosh", 0.35],
  [E.panza + 30, "burbuja", 0.4],
  [E.veredicto + 4, "sello", 0.45],
  [E.ducha, "whoosh", 0.35],
  [E.tiempo, "tic", 0.45],
  [E.tiempo + 22, "tic", 0.45],
  [E.ojo, "pop", 0.4],
  [E.ojo + 36, "sello", 0.45],
  [E.viaje, "latigo", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Rotulo: React.FC<{ x: number; texto: string; color: string }> = ({ x, texto, color }) => (
  <div style={{ position: "absolute", left: x - 140, width: 280, top: 650, textAlign: "center", color, fontSize: 40, fontWeight: 800, fontFamily: "sans-serif", textShadow: "0 3px 10px #000" }}>{texto}</div>
);

export const CoffeeSoberEn119: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <CafeSobrio e={estado(frame)} />
      </Estudio>
      {frame >= E.despierto && frame < E.panza && (
        <>
          <Rotulo x={160} texto="AWAKE" color="#4ee07a" />
          <Rotulo x={920} texto="JUDGMENT" color="#ff7a5c" />
        </>
      )}
      <Gancho3D lineas={["Coffee like Dad", "and your friend", "is still *DRUNK*"]} hasta={E.despierto} />
      <Chip desde={E.despierto + 4} hasta={E.juicio} x={540} y={300}>
        Feels <span style={{ color: ACENTO }}>wide awake</span>
      </Chip>
      <Chip desde={E.juicio + 4} hasta={E.panza} x={540} y={300}>
        Judgment: <span style={{ color: ACENTO }}>not fixed</span>
      </Chip>
      <Chip desde={E.panza + 4} hasta={E.veredicto} x={540} y={300}>
        Still <span style={{ color: ACENTO }}>reaching the blood</span>
      </Chip>
      <Chip desde={E.veredicto + 4} hasta={E.ducha} x={540} y={300}>
        Coffee: <span style={{ color: ACENTO }}>does not sober up</span>
      </Chip>
      <Chip desde={E.ducha + 4} hasta={E.tiempo} x={540} y={300}>
        Cold shower: <span style={{ color: ACENTO }}>no</span>
      </Chip>
      <Chip desde={E.tiempo + 4} hasta={E.ojo} x={540} y={300}>
        Only <span style={{ color: ACENTO }}>time</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={300}>
        Been drinking? <span style={{ color: ACENTO }}>No keys</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Your house trick? <span style={{ color: ACENTO }}>One word</span>
      </Chip>
      <Fuente3D desde={E.despierto} hasta={E.pregunta} texto="NIAAA" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to your black coffee friend"
        guardar="Save: only time sobers. Get a ride"
        comentar="Your sober-up trick? One word"
      />
      <Audio src={staticFile("en-119-coffee-sober/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1, 21], mira: [0, 1, 0], fov: 34 }];
export const PortadaEn119: React.FC = () => (
  <Portada arriba="coffee like dad and your friend is still" grande="DRUNK" sello="DAD WAS WRONG" colorSello={C.azul} numero={119}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <CafeSobrio e={estadoPortadaCafe()} />
    </Estudio>
  </Portada>
);
