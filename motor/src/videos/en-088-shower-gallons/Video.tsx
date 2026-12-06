import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-088-shower-gallons/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Ducha, estadoPortadaDucha, type EstadoDucha } from "../../kit3d/objetos/Ducha";

// Mundo: un baño con una ducha que tira un chorro. Delante, cinco jarras de 5 galones (las del dispenser de agua)
// se llenan de a una (contador de galones hasta 25). Con el cabezal WaterSense (2 gpm) quedan 4 llenas (20 galones).
// Fuente: EPA WaterSense (2.5 gpm estándar, 2.0 gpm máximo con sello). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  epa: r.f(2),
  jarras: r.f(3),
  ocho: r.f(4),
  ws: r.f(5),
  ojo: r.f(6),
  regla: r.f(7),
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

const ANCHO_T = { pos: [0, 3.0, 12.5] as [number, number, number], mira: [0, 2.2, 0] as [number, number, number], fov: 36 };
const FILA = { pos: [0, 2.2, 12.8] as [number, number, number], mira: [0, 1.6, 0.4] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO_T },
  { f: E.epa, ...ANCHO_T },
  { f: E.jarras - 2, ...ANCHO_T },
  { f: E.jarras + 16, ...FILA },
  { f: E.ws + 20, ...FILA },
  { f: E.ojo, ...ANCHO_T },
  { f: DURACION, pos: [0.4, 3.2, 11.8], mira: [0, 2.0, 0], fov: 36 },
];

const FIN_JARRAS = E.jarras + 100;

const estado = (frame: number): EstadoDucha => ({
  frame,
  agua: k(frame, [[0, 0], [10, 1]]),
  bidones: k(frame, [[E.jarras + 8, 0], [FIN_JARRAS, 5], [E.ws + 20, 5], [E.ws + 50, 4]]),
  vis: k(frame, [[E.jarras, 0], [E.jarras + 12, 1]]),
  balde: 0,
  nivel: 0,
});

const Galones: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < E.jarras + 8 || frame >= E.ojo) return null;
  const g = frame < E.ws ? Math.round(k(frame, [[E.jarras + 8, 0], [FIN_JARRAS, 25]])) : Math.round(k(frame, [[E.ws + 20, 25], [E.ws + 50, 20]]));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 190, color: g >= 25 || g === 20 ? ACENTO : "#9bd6ff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
      {g} gal
    </div>
  );
};

const DESTACAR = ["twenty-five", "gallons", "five", "eight", "two", "Save", "Send", "minutes", "times"];
const CIFRAS: [string, string][] = [["twenty-five", "25"], ["twenty", "20"], ["ten", "10"], ["eight", "8"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.epa + 10, "pop", 0.4],
  [E.jarras + 8, "tic", 0.4],
  [FIN_JARRAS, "ding", 0.5],
  [E.ocho, "pop", 0.4],
  [E.ws, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.regla, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const ShowerGallonsEn088: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Ducha e={estado(frame)} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.golpe} x={540} y={330}>
        10-minute shower = <span style={{ color: ACENTO }}>no big deal?</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.epa} x={540} y={330}>
        <span style={{ color: ACENTO }}>25 gallons</span>
      </Chip>
      <Chip desde={E.epa + 6} hasta={E.jarras} x={540} y={330}>
        standard head: <span style={{ color: ACENTO }}>2.5 gal/min</span> · EPA
      </Chip>
      <Chip desde={E.jarras + 4} hasta={E.ocho} x={540} y={330}>
        5 jugs × <span style={{ color: ACENTO }}>5 gal</span>
      </Chip>
      <Chip desde={E.ocho + 6} hasta={E.ws} x={540} y={330}>
        8 min = 20 gal · <span style={{ color: ACENTO }}>save 5</span>
      </Chip>
      <Chip desde={E.ws + 6} hasta={E.ojo} x={540} y={330} color="#5fd2ff">
        WaterSense: <span style={{ color: "#5fd2ff" }}>2.0 gal/min max</span>
      </Chip>
      <Chip desde={E.ojo + 6} hasta={E.regla} x={540} y={330} color="#ffb23d">
        standard head, full flow · <span style={{ color: "#ffb23d" }}>yours may use less</span>
      </Chip>
      <Chip desde={E.regla} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this:</span> minutes × gal/min
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330} color="#5fd2ff">
        how many <span style={{ color: "#5fd2ff" }}>minutes</span> is your shower?
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>minutes × gal/min</span>
      </Chip>
      <Galones />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who stays in until the hot water runs out" />
      <Audio src={staticFile("en-088-shower-gallons/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.0, 12.5], mira: [0, 2.2, 0], fov: 36 }];
export const PortadaEn088: React.FC = () => (
  <Portada arriba="A 10-minute shower" grande="is 25 gallons" sello="MATH" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Ducha e={estadoPortadaDucha()} />
    </Estudio>
  </Portada>
);
