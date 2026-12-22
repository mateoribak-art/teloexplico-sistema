// @ts-nocheck (133 apartado sin voz: no existe su tiempos.json; no está registrado en Root)
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/133-hora-de-cena/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { HoraCena, estadoPortadaHoraCena } from "../../kit3d/objetos/HoraCena";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Costumbres (debate): cinco columnas con reloj y plato, la altura es la hora del pico de cena en restaurantes.
// Chile 18 -> Brasil y Colombia 19 -> México 20 -> Argentina 21 (brilla).
// Fuente: Fudo, "A qué hora come LATAM" (junio 2026), solo escrita en pantalla.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  chile: r.f(1),
  brasil: r.f(2),
  arg: r.f(3),
  unico: r.f(4),
  tres: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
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

const MIRA: [number, number, number] = [0, 1.7, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.6, 21], mira: MIRA, fov: 36 },
  { f: E.chile, pos: [-2.4, 2.4, 15], mira: [-2.6, 2.4, 0], fov: 34 },
  { f: E.brasil, pos: [0, 2.8, 19], mira: MIRA, fov: 34 },
  { f: E.arg, pos: [2.4, 3, 15], mira: [3, 2.6, 0], fov: 34 },
  { f: E.tres, pos: [0, 2.8, 20], mira: MIRA, fov: 36 },
  { f: E.ojo, pos: [0, 2.6, 21], mira: MIRA, fov: 36 },
  { f: DURACION, pos: [0.4, 2.6, 21], mira: MIRA, fov: 36 },
];

const DESTACAR = ["Chile", "Argentina", "seis", "nueve", "Ojo:", "Guardalo", "Mandáselo", "cenás", "cena"];
const CIFRAS: [string, string][] = [
  ["a las seis", "a las 18"],
  ["a las siete", "a las 19"],
  ["a las ocho", "a las 20"],
  ["a las nueve", "a las 21"],
  ["a las diez", "a las 22"],
  ["Tres horas", "3 horas"],
  ["treinta mil", "30.000"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.chile, "whoosh", 0.35],
  [E.chile + 40, "tic", 0.35],
  [E.brasil, "tic", 0.35],
  [E.brasil + 45, "tic", 0.35],
  [E.arg, "scratch", 0.4],
  [E.unico, "pop", 0.4],
  [E.tres, "ding", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const HoraCena3D: React.FC = () => {
  const frame = useCurrentFrame();
  const estado = {
    frame,
    chile: k(frame, [[E.chile, 0], [E.chile + 22, 1]]),
    brasil: k(frame, [[E.brasil, 0], [E.brasil + 20, 1]]),
    colombia: k(frame, [[E.brasil + 12, 0], [E.brasil + 32, 1]]),
    mexico: k(frame, [[E.brasil + 55, 0], [E.brasil + 75, 1]]),
    argentina: k(frame, [[E.arg, 0], [E.arg + 30, 1]]),
    resalta: k(frame, [[E.arg + 25, 0], [E.arg + 40, 1], [E.tres + 40, 1], [E.ojo, 0.4]]),
  };
  return (
    <AbsoluteFill>
      <Estudio fov={36} tono="argentina">
        <Camara tomas={TOMAS} />
        <HoraCena e={estado} />
      </Estudio>
      <Gancho3D lineas={["Cenás a las *NUEVE*", "y creés que", "es normal"]} hasta={E.chile} />
      <Chip desde={E.chile + 4} hasta={E.brasil} x={540} y={300}>
        Chile <span style={{ color: ACENTO }}>18 h</span>
      </Chip>
      <Chip desde={E.brasil + 4} hasta={E.arg} x={540} y={300}>
        Brasil y Colombia <span style={{ color: ACENTO }}>19</span> · México <span style={{ color: ACENTO }}>20</span>
      </Chip>
      <Chip desde={E.arg + 4} hasta={E.unico} x={540} y={300}>
        Argentina <span style={{ color: ACENTO }}>21 h</span>
      </Chip>
      <Chip desde={E.unico + 4} hasta={E.tres} x={540} y={300}>
        Más ventas del día: <span style={{ color: ACENTO }}>a la noche</span>
      </Chip>
      <Chip desde={E.tres + 4} hasta={E.ojo} x={540} y={300}>
        <span style={{ color: ACENTO }}>3 horas</span> más tarde que Chile
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={300}>
        Ventas de <span style={{ color: ACENTO }}>restaurantes</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={300}>
        Chile <span style={{ color: ACENTO }}>18</span> · Argentina <span style={{ color: ACENTO }}>21</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿A qué hora <span style={{ color: ACENTO }}>cenás</span>?
      </Chip>
      <Fuente3D desde={E.chile} hasta={E.ojo} texto="Fudo · junio 2026 · 30.000 restaurantes" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que dice que cenar a las diez es temprano"
        guardar="Guardalo: cena Chile 18 · Argentina 21"
        comentar="¿A qué hora cenás?"
      />
      <Audio src={staticFile("133-hora-de-cena/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 21], mira: MIRA, fov: 36 }];
export const Portada133: React.FC = () => (
  <Portada arriba="cenás a las nueve" grande="¿ES NORMAL?" sello="CENA EN CHILE: PICO 18 H" colorSello={C.azul} numero={133}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <HoraCena e={estadoPortadaHoraCena()} />
    </Estudio>
  </Portada>
);
