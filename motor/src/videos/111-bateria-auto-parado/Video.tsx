import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/111-bateria-auto-parado/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { BateriaAuto, estadoPortadaBateriaAuto, type EstadoBateriaAuto } from "../../kit3d/objetos/BateriaAuto";

// Mundo: auto parado con el capó transparente y un medidor de carga. La carga baja de a poco (calor la baja más),
// prenderlo cinco minutos casi no la mueve, manejar veinte a treinta minutos la sube.
// Fuentes: RAC (Reino Unido) y Nationwide (EE. UU., 2020).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  gasta: r.f(1),
  nation: r.f(2),
  calor: r.f(3),
  prender: r.f(4),
  rac: r.f(5),
  manejar: r.f(6),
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

const ENTERO = { pos: [1.9, 2.8, 13.5] as [number, number, number], mira: [1.9, 1.2, 0] as [number, number, number], fov: 40 };
const MOTOR = { pos: [2.6, 2.3, 8.2] as [number, number, number], mira: [2.6, 1.2, 0.3] as [number, number, number], fov: 40 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.gasta - 2, ...ENTERO },
  { f: E.gasta + 16, ...MOTOR },
  { f: E.rac, ...MOTOR },
  { f: E.manejar - 2, ...MOTOR },
  { f: E.manejar + 16, ...ENTERO },
  { f: DURACION, pos: [1.9, 2.8, 13], mira: [1.9, 1.2, 0], fov: 40 },
];

const estado = (frame: number): EstadoBateriaAuto => ({
  frame,
  carga: k(frame, [
    [E.gancho + 20, 1],
    [E.nation + 40, 0.62],
    [E.calor + 40, 0.5],
    [E.prender + 80, 0.46],
    [E.rac + 60, 0.4],
    [E.manejar + 10, 0.4],
    [E.manejar + 150, 0.95],
  ]),
  medidor: k(frame, [[E.gancho + 14, 0], [E.gancho + 34, 1]]),
  capo: k(frame, [[E.gasta, 0], [E.gasta + 16, 1]]),
  rueda: k(frame, [[E.manejar + 4, 0], [E.manejar + 20, 1], [E.ojo, 1], [E.ojo + 10, 0]]),
  vibra: k(frame, [[E.prender + 4, 0], [E.prender + 12, 1], [E.rac - 4, 1], [E.rac + 2, 0]]),
  sol: k(frame, [[E.calor, 0], [E.calor + 12, 1], [E.prender - 2, 1], [E.prender + 10, 0]]),
});

const DESTACAR = ["Nationwide", "calor", "RAC", "veinte", "Ojo:", "Guardalo", "mandáselo", "semanas"];
const CIFRAS: [string, string][] = [
  ["cuatro semanas", "4 semanas"],
  ["cinco minutos", "5 min"],
  ["veinte o treinta minutos", "20-30 min"],
  ["veinte a treinta minutos", "20-30 min"],
];

const efectos: Efecto[] = [
  [E.gancho + 20, "pop", 0.4],
  [E.gasta + 6, "whoosh", 0.35],
  [E.nation + 30, "tic", 0.4],
  [E.calor + 6, "pop", 0.4],
  [E.prender + 6, "tic", 0.4],
  [E.rac + 10, "sello", 0.45],
  [E.manejar + 14, "whoosh", 0.4],
  [E.manejar + 120, "ding", 0.45],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const BateriaAutoParado3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <BateriaAuto e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.gasta - 2} x={540} y={300}>
        Auto parado <span style={{ color: ACENTO }}>semanas</span>
      </Chip>
      <Chip desde={E.gasta + 4} hasta={E.nation - 2} x={540} y={300}>
        Se gasta <span style={{ color: ACENTO }}>apagado</span>
      </Chip>
      <Chip desde={E.nation + 4} hasta={E.calor - 2} x={540} y={300}>
        Nationwide · <span style={{ color: ACENTO }}>4 semanas</span>
      </Chip>
      <Chip desde={E.calor + 4} hasta={E.prender - 2} x={540} y={300} color="#ff5a4a">
        Con <span style={{ color: "#ff8a7a" }}>calor</span>, más rápido
      </Chip>
      <Chip desde={E.prender + 4} hasta={E.rac - 2} x={540} y={300}>
        Prenderlo <span style={{ color: ACENTO }}>5 min</span>
      </Chip>
      <Chip desde={E.rac + 4} hasta={E.manejar - 2} x={540} y={300}>
        RAC: <span style={{ color: ACENTO }}>difícilmente ayude</span>
      </Chip>
      <Chip desde={E.manejar + 4} hasta={E.ojo - 2} x={540} y={300}>
        Manejalo <span style={{ color: ACENTO }}>20-30 min</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300}>
        Cambia según <span style={{ color: ACENTO }}>el auto</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        No solo <span style={{ color: ACENTO }}>prenderlo</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que prende el auto cinco minutos" />
      <Audio src={staticFile("111-bateria-auto-parado/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [1.9, 2.8, 12], mira: [1.9, 1.2, 0], fov: 40 }];
export const Portada111: React.FC = () => (
  <Portada arriba="auto parado" grande="manejalo" sello="🔋" colorSello={C.azul} numero={111}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <BateriaAuto e={estadoPortadaBateriaAuto()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
