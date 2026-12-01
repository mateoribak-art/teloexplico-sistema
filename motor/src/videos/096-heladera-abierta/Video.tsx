import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/096-heladera-abierta/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { HeladeraAbierta, estadoPortadaHeladeraAbierta, type EstadoHeladeraAbierta } from "../../kit3d/objetos/HeladeraAbierta";

// Mundo: una heladera con la puerta abierta de par en par en una cocina. Azul = el frío que se escapa por adelante;
// naranja = el calor que sale por los costados y arriba hacia la cocina; un cable con rayito (el motor gasta electricidad)
// y un termómetro de la cocina que sube. Fuentes: Physics Van (Universidad de Illinois, 2007), A Moment of Science (Indiana, 2019). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  reves: r.f(1),
  atras: r.f(2),
  motor: r.f(3),
  illinois: r.f(4),
  ojo: r.f(5),
  vent: r.f(6),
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

const ANCHO_T = { pos: [-0.3, 2.3, 14.5] as [number, number, number], mira: [-0.3, 1.7, 0] as [number, number, number], fov: 36 };
const FRIDGE = { pos: [1.6, 2.4, 9.5] as [number, number, number], mira: [1.2, 1.9, 0] as [number, number, number], fov: 36 };
const TERMO = { pos: [-1.1, 2.5, 10.5] as [number, number, number], mira: [-1.2, 2.2, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO_T },
  { f: E.reves, ...ANCHO_T },
  { f: E.atras + 4, ...FRIDGE },
  { f: E.motor + 6, ...FRIDGE },
  { f: E.illinois - 2, ...ANCHO_T },
  { f: E.illinois + 10, ...TERMO },
  { f: E.ojo - 2, ...TERMO },
  { f: E.ojo + 14, ...ANCHO_T },
  { f: E.vent + 6, ...ANCHO_T },
  { f: DURACION, pos: [0.3, 2.6, 13.8], mira: [0.1, 1.7, 0], fov: 36 },
];

const estado = (frame: number): EstadoHeladeraAbierta => ({
  frame,
  puerta: k(frame, [[0, 0.7], [10, 1], [E.vent + 4, 1], [E.vent + 26, 0]]),
  fantasma: k(frame, [[E.atras - 4, 0], [E.atras + 8, 0.7], [E.motor + 40, 0.7], [E.illinois, 0]]),
  frio: k(frame, [[0, 0.7], [E.reves, 1], [E.atras - 4, 1], [E.atras + 12, 0.15], [E.ojo, 0.15], [E.ojo + 6, 0.8], [E.vent, 0.8], [E.vent + 20, 0]]),
  calor: k(frame, [[E.reves + 10, 0], [E.atras + 6, 0.8], [E.illinois, 1], [E.vent + 4, 1], [E.vent + 30, 0.15]]),
  rayo: k(frame, [[E.motor - 2, 0], [E.motor + 8, 1], [E.illinois - 6, 1], [E.illinois + 4, 0]]),
  termo: k(frame, [[E.reves + 4, 0], [E.reves + 18, 1]]),
  cocina: k(frame, [[E.reves + 18, 0.12], [E.illinois + 40, 0.85]]),
  escarcha: 0.6,
});

const DESTACAR = ["al revés", "calor", "electricidad", "Illinois", "puerta", "Ojo:", "ratito", "ventilador", "cerrada", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.reves, "sello", 0.45],
  [E.atras, "whoosh", 0.4],
  [E.motor, "whoosh", 0.35],
  [E.motor + 8, "ding", 0.4],
  [E.illinois, "pop", 0.35],
  [E.ojo, "sello", 0.4],
  [E.vent, "whoosh", 0.3],
  [E.vent + 20, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const HeladeraAbierta3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <HeladeraAbierta e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.reves - 2} x={540} y={300}>
        Puerta <span style={{ color: ACENTO }}>abierta</span> · verano
      </Chip>
      <Chip desde={E.reves + 4} hasta={E.atras - 2} x={540} y={300} color="#ff5a4a">
        La cocina <span style={{ color: "#ff8a7a" }}>se calienta</span>
      </Chip>
      <Chip desde={E.atras + 4} hasta={E.motor - 2} x={540} y={300} color="#ff5a4a">
        El calor sale <span style={{ color: "#ff8a7a" }}>por atrás</span>
      </Chip>
      <Chip desde={E.motor + 4} hasta={E.illinois - 2} x={540} y={300}>
        El motor: <span style={{ color: ACENTO }}>electricidad → calor</span>
      </Chip>
      <Chip desde={E.illinois + 4} hasta={E.ojo - 2} x={540} y={300}>
        Physics Van · <span style={{ color: ACENTO }}>U. de Illinois 2007</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.vent - 2} x={540} y={300} color="#ff5a4a">
        El airecito dura <span style={{ color: "#ff8a7a" }}>un ratito</span>
      </Chip>
      <Chip desde={E.vent + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Ventilador sí · <span style={{ color: ACENTO }}>puerta cerrada</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que usa la heladera como aire acondicionado" />
      <Audio src={staticFile("096-heladera-abierta/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.3, 2.6, 13], mira: [0.2, 1.8, 0], fov: 36 }];
export const Portada096: React.FC = () => (
  <Portada arriba="heladera abierta" grande="no enfría" sello="CALIENTA" colorSello={C.rojo} numero={96}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <HeladeraAbierta e={estadoPortadaHeladeraAbierta()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
