// @ts-nocheck (apartado: sin voz ni registro en Root)
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/116-luces-arbolito/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { LucesArbol, estadoPortadaLucesArbol, type EstadoLucesArbol } from "../../kit3d/objetos/LucesArbol";

// Mundo: dos arbolitos con luces (las de siempre vs led) y una barra de costo al lado de cada uno.
// Fuente: Alliance to Save Energy (ejemplo: 12 h por día, 40 días).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  depende: r.f(2),
  doe: r.f(3),
  ejemplo: r.f(4),
  incand: r.f(5),
  led: r.f(6),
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
const ENTERO = { pos: [0, 2.0, 21] as V, mira: [0, 1.7, 0] as V, fov: 36 };
const IZQ = { pos: [-2.6, 2.0, 11] as V, mira: [-2.6, 1.6, 0] as V, fov: 36 };
const DER = { pos: [2.6, 1.8, 11] as V, mira: [2.6, 1.3, 0] as V, fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.doe - 2, ...ENTERO },
  { f: E.doe + 18, pos: [0, 2.0, 17], mira: [0, 1.6, 0], fov: 36 },
  { f: E.incand - 2, pos: [0, 2.0, 17], mira: [0, 1.6, 0], fov: 36 },
  { f: E.incand + 16, ...IZQ },
  { f: E.led - 2, ...IZQ },
  { f: E.led + 16, ...DER },
  { f: E.ojo - 2, ...DER },
  { f: E.ojo + 16, ...ENTERO },
  { f: DURACION, pos: [0, 2.0, 15], mira: [0, 1.7, 0], fov: 36 },
];

const estado = (frame: number): EstadoLucesArbol => ({
  frame,
  luces: k(frame, [[0, 1], [E.depende, 1]]),
  barras: k(frame, [[E.ejemplo, 0], [E.incand + 20, 1]]),
  foco: k(frame, [[E.incand, -1], [E.led - 2, -1], [E.led + 6, 1], [E.ojo, 0]]),
});

const DESTACAR = ["luces", "factura", "led", "noventa por ciento menos", "diez dólares", "veintisiete centavos","Ojo:", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["noventa por ciento", "90 %"],
  ["doce horas", "12 h"],
  ["cuarenta días", "40 días"],
  ["diez dólares", "10 dólares"],
  ["veintisiete centavos", "27 centavos"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.golpe, "scratch", 0.45],
  [E.depende, "pop", 0.4],
  [E.doe, "whoosh", 0.35],
  [E.ejemplo, "tic", 0.4],
  [E.incand + 4, "ding", 0.45],
  [E.led + 4, "ding", 0.45],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const LucesArbolito3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <LucesArbol e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300}>
        Luces <span style={{ color: ACENTO }}>toda la noche</span>
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.depende - 2} x={540} y={300}>
        ¿Te suben la <span style={{ color: ACENTO }}>luz</span>?
      </Chip>
      <Chip desde={E.depende + 4} hasta={E.doe - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>Depende</span> de cuáles
      </Chip>
      <Chip desde={E.doe + 4} hasta={E.ejemplo - 2} x={540} y={300}>
        Alliance to Save Energy · <span style={{ color: ACENTO }}>hasta 90 % menos</span>
      </Chip>
      <Chip desde={E.ejemplo + 4} hasta={E.incand - 2} x={540} y={300}>
        12 h por día · <span style={{ color: ACENTO }}>40 días</span>
      </Chip>
      <Chip desde={E.incand + 4} hasta={E.led - 2} x={540} y={300}>
        De siempre · <span style={{ color: "#ff7a1a" }}>unos 10 dólares</span>
      </Chip>
      <Chip desde={E.led + 4} hasta={E.ojo - 2} x={540} y={300}>
        Led · <span style={{ color: "#3ddc84" }}>0,27 dólares</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300}>
        Precios de EE. UU. · <span style={{ color: ACENTO }}>vale la proporción</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Led: <span style={{ color: ACENTO }}>hasta 90 % menos</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Led o <span style={{ color: ACENTO }}>de siempre</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que deja el arbolito prendido toda la noche" />
      <Audio src={staticFile("116-luces-arbolito/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.0, 15], mira: [0, 1.7, 0], fov: 36 }];
export const Portada116: React.FC = () => (
  <Portada arriba="¿te suben la luz?" grande="LED" sello="🎄" colorSello={C.azul} numero={116}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <LucesArbol e={estadoPortadaLucesArbol()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
