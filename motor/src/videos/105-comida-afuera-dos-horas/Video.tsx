import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/105-comida-afuera-dos-horas/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { MesaComida, estadoPortadaMesa, type EstadoMesaComida } from "../../kit3d/objetos/MesaComida";

// Mundo: una mesa de patio con tres fuentes de comida y el sol arriba. Las bacterias (puntitos verdes)
// se multiplican con el tiempo; al pasar el límite las fuentes se ponen rojas; al final, a la heladera (verde).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  olvido: r.f(1),
  dos: r.f(2),
  una: r.f(3),
  zona: r.f(4),
  tira: r.f(5),
  ojo: r.f(6),
  hora: r.f(7),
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

const TODO = { pos: [0, 5.2, 12] as [number, number, number], mira: [0, 3.2, 0] as [number, number, number], fov: 38 };
const TOMAS: Toma[] = [
  { f: 0, ...TODO },
  { f: E.zona, ...TODO },
  { f: E.tira, pos: [0, 3.8, 10], mira: [0, 2.2, 0], fov: 38 },
  { f: E.hora, ...TODO },
  { f: DURACION, pos: [0, 5, 11.5], mira: [0, 3.2, 0], fov: 38 },
];

const estado = (frame: number): EstadoMesaComida => ({
  frame,
  mesa: k(frame, [[0, 0], [14, 1]]),
  sol: k(frame, [[0, 0], [20, 1], [E.hora, 1], [E.hora + 20, 0.2]]),
  bacterias: k(frame, [[0, 0], [E.olvido, 0.02], [E.zona, 0.2], [E.tira, 1], [E.hora, 1], [E.hora + 25, 0]]),
  alerta: k(frame, [[E.tira, 0], [E.tira + 10, 1], [E.hora, 1], [E.hora + 12, 0]]),
  guardar: k(frame, [[E.hora, 0], [E.hora + 14, 1]]),
});

const DESTACAR = ["dos", "horas", "una", "treinta", "sesenta", "peligro", "tira", "Ojo:", "mirá", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["treinta y dos", "32"],
  ["cuatro", "4"],
  ["sesenta", "60"],
  ["dos horas", "2 horas"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.olvido + 4, "pop", 0.3],
  [E.dos + 4, "tic", 0.35],
  [E.una + 4, "sello", 0.4],
  [E.zona + 4, "whoosh", 0.35],
  [E.tira + 4, "scratch", 0.4],
  [E.ojo, "pop", 0.3],
  [E.hora, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const ComidaAfuera3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <MesaComida e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.olvido - 2} x={540} y={300}>
        Toda la tarde <span style={{ color: ACENTO }}>afuera</span>
      </Chip>
      <Chip desde={E.olvido + 4} hasta={E.dos - 2} x={540} y={300}>
        Se ve igual, <span style={{ color: ACENTO }}>no se nota</span>
      </Chip>
      <Chip desde={E.dos + 4} hasta={E.una - 2} x={540} y={300}>
        Máximo <span style={{ color: ACENTO }}>2 horas</span>
      </Chip>
      <Chip desde={E.una + 4} hasta={E.zona - 2} x={540} y={300}>
        Más de 32 °C: <span style={{ color: ACENTO }}>1 hora</span>
      </Chip>
      <Chip desde={E.zona + 4} hasta={E.tira - 2} x={540} y={300}>
        4 a 60 °C: <span style={{ color: ACENTO }}>zona de peligro</span>
      </Chip>
      <Chip desde={E.tira + 4} hasta={E.ojo - 2} x={540} y={300}>
        Pasó el tiempo: <span style={{ color: ACENTO }}>se tira</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.hora - 2} x={540} y={300}>
        Carnes, aves, huevos, <span style={{ color: ACENTO }}>sobras</span>
      </Chip>
      <Chip desde={E.hora + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Mirá la hora, <span style={{ color: ACENTO }}>a la heladera</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Cuántas <span style={{ color: ACENTO }}>horas</span> en tu casa?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al tío que deja la mesa afuera toda la tarde" />
      <Audio src={staticFile("105-comida-afuera-dos-horas/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 5.2, 12], mira: [0, 3.2, 0], fov: 38 }];
export const Portada105: React.FC = () => (
  <Portada arriba="la mesa de Navidad" grande="máximo 2 horas afuera" sello="LA REGLA" colorSello={C.rojo} numero={105}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <MesaComida e={estadoPortadaMesa()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
