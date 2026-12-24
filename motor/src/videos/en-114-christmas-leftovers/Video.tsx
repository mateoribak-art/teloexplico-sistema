import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-114-christmas-leftovers/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Sobras, estadoPortadaSobras, type EstadoSobras } from "../../kit3d/objetos/Sobras";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C, display, mono } from "../../kit/marca";

// Your dad was wrong (Christmas Eve): the ham left out overnight. Adapted from 137-sobras-nochebuena.
// World: a platter of ham and rolls; bacteria, the fridge box, the thermometer. Data layer: calendar Dec 24-31.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  dad: r.f(1),
  germs: r.f(2),
  smell: r.w(2, "smell"),
  room: r.f(3),
  twenty: r.w(3, "twenty"),
  usda: r.f(4),
  fridge: r.w(4, "fridge"),
  cooked: r.f(5),
  monday: r.w(5, "Monday"),
  reheat: r.f(6),
  grados: r.w(6, "one"),
  warm: r.w(6, "warm"),
  ojo: r.f(7),
  night: r.w(7, "night"),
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

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 6.5, 13.5], mira: [0, 0.7, 0], fov: 34 },
  { f: E.dad - 4, pos: [0, 6, 12.5], mira: [0, 0.7, 0], fov: 34 },
  // close-up of the germs
  { f: E.germs + 12, pos: [-1.5, 4.6, 9.8], mira: [-0.1, 0.8, 0], fov: 34 },
  { f: E.usda - 2, pos: [-1.2, 4.6, 10.2], mira: [0, 0.8, 0], fov: 34 },
  // whole fridge
  { f: E.usda + 14, pos: [4.5, 5, 16], mira: [0, 1.2, 0], fov: 34 },
  { f: E.cooked + 10, pos: [0, 4.5, 17], mira: [0, 1.2, 0], fov: 34 },
  { f: E.reheat - 4, pos: [-2, 5.5, 16], mira: [0, 1.2, 0], fov: 34 },
  // thermometer
  { f: E.reheat + 12, pos: [0.8, 4, 13.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.ojo - 4, pos: [0.4, 4, 13], mira: [0, 1.6, 0], fov: 34 },
  // overnight, from above
  { f: E.ojo + 14, pos: [0, 11.5, 10.5], mira: [0, 0.4, 0], fov: 34 },
  { f: E.pregunta + 10, pos: [0, 8, 12.5], mira: [0, 0.6, 0], fov: 34 },
  { f: DURACION, pos: [0, 6.5, 13.5], mira: [0, 0.7, 0], fov: 34 },
];

const estado = (frame: number): EstadoSobras => ({
  frame,
  bacterias: k(frame, [
    [E.gancho + 30, 0],
    [E.dad, 0.12],
    [E.germs + 20, 0.3],
    [E.room, 0.35],
    [E.twenty + 20, 0.9],
    [E.reheat, 0.9],
    [E.grados + 20, 0],
    [E.ojo, 0],
    [E.night, 1],
  ]),
  quietas: k(frame, [
    [E.fridge, 0],
    [E.fridge + 12, 1],
    [E.reheat, 1],
    [E.reheat + 8, 0],
  ]),
  heladera: k(frame, [
    [E.usda + 8, 0],
    [E.fridge + 6, 1],
    [E.reheat - 4, 1],
    [E.reheat + 6, 0],
  ]),
  alerta: k(frame, [
    [E.ojo + 10, 0],
    [E.night + 6, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 8, 0],
  ]),
  vapor: k(frame, [
    [E.reheat + 6, 0],
    [E.reheat + 20, 1],
    [E.ojo - 6, 1],
    [E.ojo + 2, 0],
  ]),
  termo: k(frame, [
    [E.reheat + 2, 0],
    [E.reheat + 14, 1],
    [E.ojo - 4, 1],
    [E.ojo + 4, 0],
  ]),
  grados: k(frame, [
    [E.reheat + 10, 0.15],
    [E.grados + 20, 1],
    [E.warm - 4, 1],
    [E.warm + 4, 0.45],
    [E.warm + 16, 1],
  ]),
  hielo: 0,
  sol: 0,
});

const DIAS = [
  ["THU", 24],
  ["FRI", 25],
  ["SAT", 26],
  ["SUN", 27],
  ["MON", 28],
  ["TUE", 29],
  ["WED", 30],
  ["THU", 31],
] as const;

/** Calendar Dec 24-31: from `marcar`, days 24-28 turn green and the rest get crossed out. */
const Almanaque: React.FC<{ desde: number; hasta: number; marcar: number; y?: number }> = ({ desde, hasta, marcar, y = 470 }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [desde, desde + 8, hasta - 8, hasta], [desde === 0 ? 1 : 0, 1, 1, 0], clamp);
  if (v <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, display: "flex", justifyContent: "space-between", opacity: v }}>
      {DIAS.map(([dia, num], i) => {
        const hecho = frame >= marcar + i * 3;
        const bueno = i < 5;
        const color = hecho ? (bueno ? "#4ee08a" : ROJO) : "rgba(255,255,255,0.45)";
        return (
          <div key={num} style={{ width: 108, height: 150, borderRadius: 16, border: `4px solid ${color}`, background: "rgba(10,8,8,0.8)", textAlign: "center", color: "#fff", position: "relative" }}>
            <div style={{ fontFamily: mono, fontSize: 24, marginTop: 12, color }}>{dia}</div>
            <div style={{ fontFamily: display, fontWeight: 900, fontSize: 58 }}>{num}</div>
            {hecho && <div style={{ fontFamily: display, fontWeight: 900, fontSize: 32, lineHeight: 1, color }}>{bueno ? "✓" : "✕"}</div>}
          </div>
        );
      })}
    </div>
  );
};

const DESTACAR = ["ham", "sick", "Dad", "smell", "twenty", "two", "fridge", "Monday", "165", "warm", "night", "Send", "midnight"];
const CIFRAS: [string, string][] = [["one sixty-five", "165 °F"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 40, "tic", 0.35],
  [E.dad, "pop", 0.45],
  [E.germs, "whoosh", 0.35],
  [E.smell, "scratch", 0.35],
  [E.room, "burbuja", 0.45],
  [E.twenty, "boing", 0.35],
  [E.usda, "whoosh", 0.35],
  [E.fridge, "sello", 0.5],
  [E.cooked, "tic", 0.4],
  [E.monday, "ding", 0.4],
  [E.reheat, "whoosh", 0.35],
  [E.grados + 20, "ding", 0.45],
  [E.warm, "boing", 0.35],
  [E.ojo, "whoosh", 0.35],
  [E.night, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const ChristmasHamEn114: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <Sobras e={estado(frame)} us />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Ham out tonight?", "It can make you", "*SICK*"]} hasta={E.dad} />
      <Chip desde={E.dad + 4} hasta={E.germs} x={540} y={340}>
        Dad: “It smells <span style={{ color: ACENTO }}>great!</span>”
      </Chip>
      <Chip desde={E.germs + 6} hasta={E.room} x={540} y={340}>
        Smells fine <span style={{ color: ROJO }}>≠ safe</span>
      </Chip>
      <Chip desde={E.room + 4} hasta={E.usda} x={540} y={340} color={ROJO}>
        Some germs <span style={{ color: ROJO, fontSize: 96 }}>×2</span>
      </Chip>
      <Chip desde={E.twenty} hasta={E.usda} x={540} y={480} color={ROJO}>
        in as little as <span style={{ color: ROJO }}>20 min</span>
      </Chip>
      <Chip desde={E.usda + 4} hasta={E.cooked} x={540} y={340}>
        Fridge within <span style={{ color: ACENTO, fontSize: 96 }}>2 HOURS</span>
      </Chip>
      <Chip desde={E.cooked + 2} hasta={E.reheat} x={540} y={340}>
        Leftovers: <span style={{ color: ACENTO }}>3 to 4 days</span>
      </Chip>
      <Almanaque desde={E.cooked} hasta={E.reheat} marcar={E.cooked + 8} />
      <Chip desde={E.reheat + 4} hasta={E.ojo} x={540} y={340}>
        Reheat to <span style={{ color: "#4ee08a", fontSize: 96 }}>165 °F</span>
      </Chip>
      <Chip desde={E.warm - 24} hasta={E.ojo} x={540} y={480} color={ROJO}>
        Just warm <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        Out all night? <span style={{ color: ROJO }}>Toss it</span>
      </Chip>
      <Chip desde={E.ojo + 24} hasta={E.pregunta} x={540} y={480} color={ROJO}>
        Reheating won’t rescue it
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        Food out overnight? <span style={{ color: ACENTO }}>YES or NO</span>
      </Chip>
      <Fuente3D desde={E.germs} hasta={E.pregunta} texto="USDA FSIS" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to the midnight ham picker"
        guardar="Save: 2 hours · 3-4 days · 165 °F"
        comentar="Food out overnight? Yes or no?"
      />
      <Audio src={staticFile("en-114-christmas-leftovers/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 7.5, 16], mira: [0, 1.6, 0], fov: 34 }];
export const PortadaEn114: React.FC = () => (
  <Portada arriba="ham out all night? tomorrow it can make you" grande="SICK" sello="DAD WAS WRONG" colorSello={C.azul} numero={114}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Sobras e={estadoPortadaSobras()} us />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
