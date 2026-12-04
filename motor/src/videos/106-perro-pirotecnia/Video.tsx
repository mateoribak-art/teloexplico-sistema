import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/106-perro-pirotecnia/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PerroCohetes, estadoPortadaPerroCohetes, type EstadoPerroCohetes } from "../../kit3d/objetos/PerroCohetes";

// Mundo: noche de Nochebuena. Patio con poste y perro atado temblando bajo los cohetes; cruz roja en la cuerda; el perro se
// muda a un cuarto (cama, cortina que se cierra, tele con notas); después sale a pasear con sol, antes de los cohetes.
// Fuentes: RSPCA, PDSA, Humane Society International.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  rspca: r.f(1),
  rincon: r.f(2),
  cortina: r.f(3),
  tele: r.f(4),
  paseo: r.f(5),
  ojo: r.f(6),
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

const PATIO = { pos: [-3.4, 3.2, 15] as [number, number, number], mira: [-3.4, 2.8, 0] as [number, number, number], fov: 36 };
const CUARTO = { pos: [3.6, 3.2, 15] as [number, number, number], mira: [3.6, 2.4, 0] as [number, number, number], fov: 36 };
const VENTANA = { pos: [3.6, 2.8, 11.5] as [number, number, number], mira: [3.6, 2.0, 0] as [number, number, number], fov: 36 };
const TELE = { pos: [5.0, 2.6, 11.5] as [number, number, number], mira: [5.2, 1.8, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...PATIO },
  { f: E.rincon - 2, ...PATIO },
  { f: E.rincon + 14, ...CUARTO },
  { f: E.cortina - 2, ...CUARTO },
  { f: E.cortina + 12, ...VENTANA },
  { f: E.tele - 2, ...VENTANA },
  { f: E.tele + 12, ...TELE },
  { f: E.paseo - 2, ...TELE },
  { f: E.paseo + 14, ...PATIO },
  { f: E.ojo - 2, ...PATIO },
  { f: E.ojo + 14, ...CUARTO },
  { f: DURACION, pos: [3.4, 3.2, 12], mira: [3.4, 2.0, 0], fov: 36 },
];

const estado = (frame: number): EstadoPerroCohetes => ({
  frame,
  fuego: k(frame, [[0, 0.3], [6, 1], [E.paseo - 2, 1], [E.paseo + 6, 0], [E.ojo, 0]]),
  perroX: k(frame, [[0, -3], [E.rincon, -3], [E.rincon + 22, 3.1], [E.paseo, 3.1], [E.paseo + 30, -3], [E.ojo, -3], [E.ojo + 22, 3.1]]),
  atado: k(frame, [[0, 1], [E.rincon - 4, 1], [E.rincon + 6, 0]]),
  prohibido: k(frame, [[E.rspca, 0], [E.rspca + 10, 1], [E.rincon - 4, 1], [E.rincon + 6, 0]]),
  cuarto: k(frame, [[E.rincon - 10, 0], [E.rincon + 6, 1]]),
  cortina: k(frame, [[E.cortina, 0], [E.cortina + 24, 1]]),
  tele: k(frame, [[E.tele, 0], [E.tele + 6, 1]]),
  sol: k(frame, [[E.paseo - 2, 0], [E.paseo + 14, 1], [E.ojo - 2, 1], [E.ojo + 8, 0]]),
  paseo: k(frame, [[E.paseo + 2, 0], [E.paseo + 6, 1], [E.paseo + 28, 1], [E.paseo + 32, 0]]),
});

const DESTACAR = ["atado", "RSPCA", "rincón", "cortinas", "persianas", "tele", "música", "luz", "Ojo:", "veterinario", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "scratch", 0.4],
  [E.rspca + 6, "sello", 0.4],
  [E.rincon + 6, "whoosh", 0.35],
  [E.cortina + 10, "pop", 0.4],
  [E.tele + 4, "ding", 0.4],
  [E.paseo + 4, "whoosh", 0.35],
  [E.ojo, "sello", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PerroPirotecnia3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PerroCohetes e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.rspca - 2} x={540} y={300} color="#ff5a4a">
        Nochebuena: <span style={{ color: "#ff8a7a" }}>perro atado afuera</span>
      </Chip>
      <Chip desde={E.rspca + 4} hasta={E.rincon - 2} x={540} y={300} color="#ff5a4a">
        RSPCA: <span style={{ color: "#ff8a7a" }}>no atado afuera</span>
      </Chip>
      <Chip desde={E.rincon + 12} hasta={E.cortina - 2} x={540} y={300}>
        1 · <span style={{ color: ACENTO }}>rincón seguro</span>
      </Chip>
      <Chip desde={E.cortina + 4} hasta={E.tele - 2} x={540} y={300}>
        2 · <span style={{ color: ACENTO }}>cortinas cerradas</span>
      </Chip>
      <Chip desde={E.tele + 4} hasta={E.paseo - 2} x={540} y={300}>
        3 · <span style={{ color: ACENTO }}>tele o música</span>
      </Chip>
      <Chip desde={E.paseo + 4} hasta={E.ojo - 2} x={540} y={300}>
        4 · <span style={{ color: ACENTO }}>paseo con luz</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta - 2} x={540} y={300} color="#ff5a4a">
        Pánico cada vez: <span style={{ color: "#ff8a7a" }}>veterinario</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que deja al perro atado en el patio" />
      <Audio src={staticFile("106-perro-pirotecnia/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-3.4, 3.0, 9.5], mira: [-3.4, 2.3, 0], fov: 36 }];
export const Portada106: React.FC = () => (
  <Portada arriba="¿cohetes en Nochebuena?" grande="tu perro atado, no" sello="ADENTRO" colorSello={C.azul} numero={106}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PerroCohetes e={estadoPortadaPerroCohetes()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
