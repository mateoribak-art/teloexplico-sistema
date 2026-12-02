import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/097-persianas-verano/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { VentanaSol, estadoPortadaVentanaSol, type EstadoVentanaSol } from "../../kit3d/objetos/VentanaSol";

// Mundo: corte lateral de una pieza con una ventana; afuera el sol (o la luna), adentro el calor en naranja.
// Persiana azul que baja; de noche, aire fresco azul que entra con la ventana abierta.
// Fuentes: Departamento de Energía de EE. UU. (Energy Saver), PNNL. Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  reves: r.f(1),
  vidrio: r.f(2),
  doe: r.f(3),
  cifra: r.f(4),
  ojo: r.f(5),
  regla: r.f(6),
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

const ANCHO_T = { pos: [0.4, 2.8, 17] as [number, number, number], mira: [0.4, 2.7, 0] as [number, number, number], fov: 36 };
const VENT = { pos: [-0.6, 3.0, 11] as [number, number, number], mira: [-0.4, 2.8, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO_T },
  { f: E.reves, ...ANCHO_T },
  { f: E.vidrio + 4, ...VENT },
  { f: E.doe - 2, ...VENT },
  { f: E.cifra, ...ANCHO_T },
  { f: E.ojo + 6, ...ANCHO_T },
  { f: DURACION, pos: [0.8, 2.9, 16], mira: [0.5, 2.7, 0], fov: 36 },
];

const estado = (frame: number): EstadoVentanaSol => ({
  frame,
  sol: k(frame, [[0, 0.8], [8, 1], [E.ojo - 2, 1], [E.ojo + 8, 0], [E.regla, 0], [E.regla + 10, 1]]),
  persiana: k(frame, [[0, 0], [E.doe, 0], [E.doe + 24, 1], [E.ojo + 4, 1], [E.ojo + 20, 0], [E.regla - 2, 0], [E.regla + 6, 1]]),
  calor: k(frame, [[E.reves, 0.1], [E.vidrio + 10, 1], [E.doe, 1], [E.doe + 30, 0.15], [E.ojo + 4, 0.15]]),
  luna: k(frame, [[E.ojo, 0], [E.ojo + 14, 1], [E.regla - 2, 1], [E.regla + 8, 0]]),
  abierta: k(frame, [[E.ojo + 12, 0], [E.ojo + 26, 1], [E.regla, 1], [E.regla + 8, 0]]),
  fresco: k(frame, [[E.ojo + 18, 0], [E.ojo + 34, 1], [E.regla - 2, 1], [E.regla + 6, 0]]),
});

const DESTACAR = ["al revés", "sol", "cortinas", "Departamento", "ahorraron", "Ojo:", "de noche", "cerradas", "abiertas", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["quince", "15"],
  ["veinticinco por ciento", "25 %"],
  ["tres de la tarde", "15:00"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.reves, "sello", 0.45],
  [E.vidrio, "whoosh", 0.4],
  [E.doe, "whoosh", 0.35],
  [E.doe + 24, "ding", 0.4],
  [E.cifra, "pop", 0.4],
  [E.ojo, "sello", 0.4],
  [E.ojo + 26, "whoosh", 0.3],
  [E.regla, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PersianasVerano3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <VentanaSol e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.reves - 2} x={540} y={300}>
        Verano · <span style={{ color: ACENTO }}>15:00</span>
      </Chip>
      <Chip desde={E.reves + 4} hasta={E.vidrio - 2} x={540} y={300} color="#ff5a4a">
        Lo estás <span style={{ color: "#ff8a7a" }}>metiendo</span>
      </Chip>
      <Chip desde={E.vidrio + 4} hasta={E.doe - 2} x={540} y={300} color="#ff5a4a">
        El sol cruza <span style={{ color: "#ff8a7a" }}>el vidrio</span>
      </Chip>
      <Chip desde={E.doe + 4} hasta={E.cifra - 2} x={540} y={300}>
        Dpto. de Energía EE. UU. · <span style={{ color: ACENTO }}>cortinas cerradas</span>
      </Chip>
      <Chip desde={E.cifra + 4} hasta={E.ojo - 2} x={540} y={300}>
        Ahorro al enfriar · <span style={{ color: ACENTO }}>15 a 25 %</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.regla - 2} x={540} y={300}>
        Abrir sí · <span style={{ color: ACENTO }}>de noche</span>
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.pregunta - 2} x={540} y={300}>
        De día <span style={{ color: ACENTO }}>cerrado</span> · de noche abierto
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que abre todo a las tres de la tarde" />
      <Audio src={staticFile("097-persianas-verano/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.4, 2.8, 16], mira: [0.4, 2.7, 0], fov: 36 }];
export const Portada097: React.FC = () => (
  <Portada arriba="ventanas en verano" grande="cerralas" sello="DE DÍA" colorSello={C.rojo} numero={97}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <VentanaSol e={estadoPortadaVentanaSol()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
