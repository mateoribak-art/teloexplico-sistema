import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/092-pavimento-perro/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PavimentoPerro, estadoPortadaPavimentoPerro, type EstadoPavimentoPerro } from "../../kit3d/objetos/PavimentoPerro";

// Mundo: una losa de asfalto al sol con un perro de costado. El asfalto se pone naranja (52 °C con 25 °C de aire), el perro
// levanta la pata, una mano apoya el dorso siete segundos con un contador y al final entra un parche de pasto. Ilustración.
// Fuentes: Vets Now (2017), The Kennel Club.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  temp: r.f(1),
  minuto: r.f(2),
  prueba: r.f(3),
  duele: r.f(4),
  pasto: r.f(5),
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

const ANCHO = { pos: [0.2, 3.0, 13] as [number, number, number], mira: [0, 1.0, 0.3] as [number, number, number], fov: 36 };
const PERRO = { pos: [-1.3, 1.8, 8.5] as [number, number, number], mira: [-1.4, 1.0, 0] as [number, number, number], fov: 36 };
const MANO = { pos: [1.7, 2.2, 8] as [number, number, number], mira: [1.7, 0.4, 0.3] as [number, number, number], fov: 36 };
const PASTO = { pos: [0.2, 3.0, 11] as [number, number, number], mira: [0, 0.6, 0.8] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...PERRO },
  { f: E.temp - 2, ...PERRO },
  { f: E.temp + 14, ...ANCHO },
  { f: E.minuto - 2, ...ANCHO },
  { f: E.minuto + 12, ...PERRO },
  { f: E.prueba - 2, ...PERRO },
  { f: E.prueba + 12, ...MANO },
  { f: E.duele - 2, ...MANO },
  { f: E.duele + 14, ...ANCHO },
  { f: E.pasto - 2, ...ANCHO },
  { f: E.pasto + 14, ...PASTO },
  { f: E.ojo - 2, ...PASTO },
  { f: E.ojo + 12, ...ANCHO },
  { f: DURACION, pos: [0.8, 3.2, 11], mira: [0, 1.2, 0], fov: 36 },
];

const estado = (frame: number): EstadoPavimentoPerro => ({
  frame,
  sol: k(frame, [[0, 0], [10, 1]]),
  calor: k(frame, [[0, 0.3], [E.temp + 16, 1], [E.pasto + 20, 1]]),
  mano: k(frame, [[E.prueba, 0], [E.prueba + 20, 1], [E.pasto - 4, 1], [E.pasto + 8, 0]]),
  patas: k(frame, [[E.minuto, 0], [E.minuto + 20, 1], [E.pasto + 6, 1], [E.pasto + 22, 0]]),
  pasto: k(frame, [[E.pasto, 0], [E.pasto + 16, 1]]),
});

const Contador: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.max(0, Math.min(7, Math.floor((frame - (E.prueba + 20)) / 14)));
  return (
    <>
      {t >= 0 && frame >= E.prueba + 20 && frame < E.pasto - 2 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 200, color: t >= 7 ? "#ff5a4a" : ACENTO, textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
          {t} s
        </div>
      )}
    </>
  );
};

const DESTACAR = ["asfalto", "cincuenta", "minuto", "dorso", "siete", "pasto", "Ojo:", "veterinario", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["veinticinco", "25"],
  ["cincuenta y dos", "52"],
  ["siete", "7"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.temp + 6, "ding", 0.5],
  [E.minuto, "scratch", 0.4],
  [E.prueba + 12, "whoosh", 0.35],
  [E.prueba + 20, "tic", 0.35],
  [E.prueba + 20 + 98, "ding", 0.5],
  [E.pasto, "whoosh", 0.35],
  [E.ojo, "sello", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PavimentoPerro3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PavimentoPerro e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.temp - 2} x={540} y={300} color="#ff5a4a">
        Asfalto al sol: <span style={{ color: "#ff8a7a" }}>¿cuánto quema?</span>
      </Chip>
      <Chip desde={E.temp + 4} hasta={E.minuto - 2} x={540} y={300}>
        Aire 25 °C · asfalto <span style={{ color: ACENTO }}>hasta 52 °C</span>
      </Chip>
      <Chip desde={E.minuto + 4} hasta={E.prueba - 2} x={540} y={300} color="#ff5a4a">
        A 52 °C la piel: <span style={{ color: "#ff8a7a" }}>1 minuto</span>
      </Chip>
      <Chip desde={E.prueba + 4} hasta={E.duele - 2} x={540} y={300}>
        Dorso de la mano · <span style={{ color: ACENTO }}>7 segundos</span>
      </Chip>
      <Contador />
      <Chip desde={E.duele + 4} hasta={E.pasto - 2} x={540} y={300} color="#ff5a4a">
        Si te duele a vos: <span style={{ color: "#ff8a7a" }}>a él también</span>
      </Chip>
      <Chip desde={E.pasto + 4} hasta={E.ojo - 2} x={540} y={300}>
        Pasto · <span style={{ color: ACENTO }}>mañana temprano o noche</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta - 2} x={540} y={300} color="#ff5a4a">
        Patas rojas o ampollas: <span style={{ color: "#ff8a7a" }}>veterinario</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que saca al perro a la siesta" />
      <Audio src={staticFile("092-pavimento-perro/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.4, 2.8, 9.5], mira: [-0.6, 1.1, 0], fov: 36 }];
export const Portada092: React.FC = () => (
  <Portada arriba="¿asfalto al sol?" grande="le quema las patas" sello="7 SEGUNDOS" colorSello={C.azul} numero={92}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PavimentoPerro e={estadoPortadaPavimentoPerro()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
