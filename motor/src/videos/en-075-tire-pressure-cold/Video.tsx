import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-075-tire-pressure-cold/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { NeumaticoFrio } from "../../kit3d/objetos/NeumaticoFrio";

// Everyday science #10: neumático translúcido con moléculas de aire que se frenan con el frío,
// manómetro que baja ~1 psi cada 10 °F, luz ámbar del tablero y etiqueta de la puerta. Fondo oscuro.
// Fuentes: AAA, Consumer Reports, NHTSA (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  fisica: r.f(1),
  aire: r.f(2),
  aaa: r.f(3),
  treinta: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 0.2, 11.5], mira: [0, 0.2, 0], fov: 34 },
  { f: E.aire + 6, pos: [0, 0.3, 10.3], mira: [0, 0.2, 0], fov: 34 },
  { f: E.aaa + 6, pos: [0, 0.2, 10], mira: [0, 0, 0], fov: 34 },
  { f: E.ojo + 6, pos: [0, 0.2, 10.5], mira: [0, 0.1, 0], fov: 34 },
  { f: E.guardar + 6, pos: [0, 0.2, 10], mira: [0, 0, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [0, 0.2, 11.5], mira: [0, 0.2, 0], fov: 34 },
  { f: DURACION, pos: [0, 0.2, 11.5], mira: [0, 0.2, 0], fov: 34 },
];

const DESTACAR = ["tire", "physics", "psi", "AAA", "cold", "leak", "gauge", "sticker", "Send", "Yes"];
const CIFRAS: [string, string][] = [
  ["one psi", "1 psi"],
  ["ten degrees", "10°F"],
  ["thirty degree", "30°F"],
  ["three psi", "3 psi"],
];

const efectos: Efecto[] = [
  [E.fisica, "pop", 0.45],
  [E.aire, "whoosh", 0.4],
  [E.aaa, "ding", 0.45],
  [E.treinta, "ding", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardar, "pop", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const aire = k(frame, [[E.aire, 0], [E.aire + 12, 1], [E.guardar, 1], [E.guardar + 10, 0]]);
  const frio = k(frame, [[E.aire + 10, 0], [E.aaa, 1], [E.guardar, 1], [E.guardar + 10, 0]]);
  const psi = k(frame, [[E.aaa, 0], [E.treinta + 40, 1]]);
  const luz = k(frame, [[0, 1], [E.guardar, 1], [E.guardar + 10, 0]]);
  const sticker = k(frame, [[E.guardar + 20, 0], [E.guardar + 34, 1]]);
  return <NeumaticoFrio e={{ frame, frio, aire, psi, luz, sticker }} />;
};

export const NeumaticoEn075: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Chip desde={0} hasta={E.fisica} x={540} y={300}>
        Tire light on = <span style={{ color: ACENTO }}>leak</span>?
      </Chip>
      <Chip desde={E.fisica} hasta={E.aire} x={540} y={300}>
        It's just <span style={{ color: ACENTO }}>physics</span>
      </Chip>
      <Chip desde={E.aire} hasta={E.aaa} x={540} y={300}>
        Cold air = <span style={{ color: ACENTO }}>less pressure</span>
      </Chip>
      <Chip desde={E.aaa} hasta={E.treinta} x={540} y={300}>
        <span style={{ color: ACENTO }}>-10°F</span> = about -1 psi · AAA
      </Chip>
      <Chip desde={E.treinta} hasta={E.ojo} x={540} y={300}>
        <span style={{ color: ACENTO }}>-30°F</span> = around -3 psi
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardar} x={540} y={300}>
        Could be a <span style={{ color: ACENTO }}>real leak</span>: use a gauge
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={300}>
        Monthly · <span style={{ color: ACENTO }}>cold tires</span> · door sticker
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        Tire light this week? <span style={{ color: ACENTO }}>Yes or no?</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend with the light on since November" />
      <Audio src={staticFile("en-075-tire-pressure-cold/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 0.4, 8.6], mira: [0, 0, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.treinta + 30} />;
export const PortadaEn075: React.FC = () => (
  <Portada arriba="winter car tip" grande="Cold weather sets off your tire light" sello="PHYSICS" colorSello={C.azul} numero={75}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
