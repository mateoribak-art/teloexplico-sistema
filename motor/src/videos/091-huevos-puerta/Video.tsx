import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/091-huevos-puerta/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { HeladeraPuerta, estadoPortadaHeladeraPuerta, type EstadoHeladeraPuerta } from "../../kit3d/objetos/HeladeraPuerta";

// Mundo: una heladera abierta sobre fondo azul noche. La puerta con huevero (error) se tacha, la temperatura de la puerta
// oscila al abrir y cerrar, los huevos pasan al estante del centro y la puerta queda con botellas. Fuente: ANMAT. Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  ahi: r.f(1),
  anmat: r.f(2),
  motivo: r.f(3),
  estantes: r.f(4),
  puerta: r.f(5),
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

const ANCHO = { pos: [3, 2.8, 14] as [number, number, number], mira: [-0.8, 2, 1.5] as [number, number, number], fov: 36 };
const PUERTA = { pos: [4.2, 2.6, 7.8] as [number, number, number], mira: [-2.2, 2.1, 2.2] as [number, number, number], fov: 34 };
const CENTRO = { pos: [0.6, 2.6, 7.5] as [number, number, number], mira: [0, 2.1, 0] as [number, number, number], fov: 34 };
const TOMAS: Toma[] = [
  { f: 0, ...PUERTA },
  { f: E.ahi, ...PUERTA },
  { f: E.anmat + 6, ...ANCHO },
  { f: E.motivo - 2, ...ANCHO },
  { f: E.estantes - 2, ...ANCHO },
  { f: E.estantes + 14, ...CENTRO },
  { f: E.puerta - 2, ...CENTRO },
  { f: E.puerta + 14, ...PUERTA },
  { f: E.ojo - 2, ...PUERTA },
  { f: E.ojo + 12, ...ANCHO },
  { f: DURACION, pos: [3.2, 2.8, 13], mira: [-0.8, 2, 1.5], fov: 36 },
];

const ABIERTA = 2.1;
const estado = (frame: number): EstadoHeladeraPuerta => {
  // en el motivo la puerta se abre y se cierra para mostrar la oscilación
  const oscila = k(frame, [
    [E.motivo, 0],
    [E.motivo + 18, 1],
    [E.motivo + 36, 0],
    [E.motivo + 54, 1],
    [E.estantes - 6, 0],
    [E.estantes - 2, 0],
  ]);
  return {
    frame,
    puerta: ABIERTA - 1.5 * oscila + 0.0 + k(frame, [[E.estantes - 2, 0], [E.estantes + 10, 0]]),
    huevosPuerta: k(frame, [[0, 1], [E.estantes - 4, 1], [E.estantes + 8, 0]]),
    calor: k(frame, [[E.motivo, 0], [E.motivo + 14, 1], [E.estantes - 4, 1], [E.estantes + 4, 0]]),
    cruz: k(frame, [[E.ahi, 0], [E.ahi + 10, 1], [E.estantes - 4, 1], [E.estantes + 4, 0]]),
    huevosCentro: k(frame, [[E.estantes, 0], [E.estantes + 14, 1]]),
    tilde: k(frame, [[E.estantes + 10, 0], [E.estantes + 24, 1], [E.puerta - 4, 1], [E.puerta + 4, 0]]),
    botellas: k(frame, [[E.puerta, 0], [E.puerta + 14, 1]]),
  };
};

const DESTACAR = ["ANMAT", "puerta", "no", "oscilaciones", "temperatura", "centro", "fondo", "hermético", "Ojo:", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.ahi, "scratch", 0.4],
  [E.anmat + 8, "ding", 0.5],
  [E.motivo + 4, "whoosh", 0.35],
  [E.motivo + 18, "tic", 0.35],
  [E.estantes, "whoosh", 0.35],
  [E.estantes + 20, "ding", 0.5],
  [E.puerta, "pop", 0.35],
  [E.ojo, "sello", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const HuevosPuerta3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <HeladeraPuerta e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.ahi - 2} x={540} y={300} color="#ff5a4a">
        Huevos en la puerta: <span style={{ color: "#ff8a7a" }}>¿sí o no?</span>
      </Chip>
      <Chip desde={E.anmat + 4} hasta={E.motivo - 2} x={540} y={300}>
        ANMAT · puerta <span style={{ color: ACENTO }}>no es el mejor lugar</span>
      </Chip>
      <Chip desde={E.motivo + 4} hasta={E.estantes - 2} x={540} y={300}>
        Huevos: <span style={{ color: ACENTO }}>cambios de temperatura</span>
      </Chip>
      <Chip desde={E.estantes + 4} hasta={E.puerta - 2} x={540} y={300}>
        Estante del <span style={{ color: ACENTO }}>centro o del fondo</span>
      </Chip>
      <Chip desde={E.puerta + 4} hasta={E.ojo - 2} x={540} y={300}>
        Puerta: <span style={{ color: ACENTO }}>bebidas, salsas, mermeladas</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta - 2} x={540} y={300} color="#ff5a4a">
        Afuera de la heladera: <span style={{ color: "#ff8a7a" }}>no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que guarda los huevos en la puerta" />
      <Audio src={staticFile("091-huevos-puerta/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [3.4, 2.7, 12], mira: [-0.6, 2, 1.5], fov: 36 }];
export const Portada091: React.FC = () => (
  <Portada arriba="¿huevos en la puerta?" grande="ahí no van" sello="ANMAT" colorSello={C.azul} numero={91}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <HeladeraPuerta e={estadoPortadaHeladeraPuerta()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
