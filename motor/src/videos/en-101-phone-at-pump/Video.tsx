import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-101-phone-at-pump/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { SurtidorEstatica } from "../../kit3d/objetos/SurtidorEstatica";

// Your dad was wrong #3: surtidor con un celular arriba (se tacha: ningún incidente documentado por PEI),
// una persona se desliza en el asiento (chispitas de estática), camina hasta el pico y salta la chispa.
// Fondo oscuro, tono auto. Fuente: Petroleum Equipment Institute (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  nada: r.f(2),
  estatica: r.f(3),
  alfombra: r.f(4),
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
  { f: 0, pos: [0.4, 2.4, 20], mira: [0.4, 2.3, 0], fov: 34 },
  { f: E.papa + 6, pos: [-0.8, 3.0, 14.5], mira: [-1.1, 2.8, 0], fov: 34 },
  { f: E.nada + 6, pos: [-0.8, 3.0, 14], mira: [-1.1, 2.9, 0], fov: 34 },
  { f: E.estatica + 6, pos: [0.5, 2.1, 19.5], mira: [0.5, 1.9, 0], fov: 34 },
  { f: E.alfombra + 20, pos: [-0.1, 1.7, 15.5], mira: [-0.1, 1.3, 0], fov: 34 },
  { f: E.ojo + 6, pos: [0.4, 2.2, 19.5], mira: [0.4, 2.0, 0], fov: 34 },
  { f: DURACION, pos: [0.4, 2.2, 19.5], mira: [0.4, 2.0, 0], fov: 34 },
];

const DESTACAR = ["wrong", "static", "phone", "never", "Save", "Send", "ignite"];
const CIFRAS: [string, string][] = [["two hundred", "~200"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.papa, "whoosh", 0.4],
  [E.nada, "scratch", 0.4],
  [E.estatica, "ding", 0.45],
  [E.alfombra, "whoosh", 0.35],
  [E.alfombra + 40, "pop", 0.5],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const celu = k(frame, [[0, 0], [10, 1]]);
  const tacho = k(frame, [[E.nada + 4, 0], [E.nada + 14, 1], [E.ojo, 1], [E.ojo + 10, 0]]);
  const asiento = k(frame, [[E.estatica, 0], [E.estatica + 40, 1]]);
  const estatica = k(frame, [[E.estatica, 0], [E.estatica + 15, 1], [E.ojo, 1], [E.ojo + 10, 0.4]]);
  const llega = k(frame, [[E.alfombra, 0], [E.alfombra + 40, 1]]);
  const chispa = frame > E.alfombra + 38 ? (0.65 + 0.35 * Math.sin((frame - E.alfombra - 38) * 0.5)) * k(frame, [[E.alfombra + 38, 1], [E.ojo, 1], [E.ojo + 10, 0]]) : 0;
  const check = k(frame, [[E.guardar + 10, 0], [E.guardar + 14, 1]]);
  return <SurtidorEstatica e={{ frame, celu, tacho, asiento, estatica, llega, chispa, check }} />;
};

export const PhonePumpEn101: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="auto">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Scared of the", "*WRONG* thing", "at the pump?"]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.nada} x={540} y={300}>
        Dad: "A phone call can <span style={{ color: ACENTO }}>blow up</span> the station"
      </Chip>
      <Chip desde={E.nada} hasta={E.estatica} x={540} y={300}>
        Fires caused by a phone: <span style={{ color: ACENTO }}>none documented</span>
      </Chip>
      <Chip desde={E.estatica} hasta={E.alfombra} x={540} y={300}>
        Reported fires linked to static: <span style={{ color: ACENTO }}>almost 200</span>
      </Chip>
      <Chip desde={E.alfombra + 4} hasta={E.ojo} x={540} y={300}>
        Static can <span style={{ color: ACENTO }}>ignite</span> gasoline vapors
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Still: <span style={{ color: ACENTO }}>skip distractions</span> at the pump
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Engine off · no smoking · <span style={{ color: ACENTO }}>never re-enter</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Did dad say the phone rule? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.nada} hasta={E.ojo} texto="Petroleum Equipment Institute (PEI)" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who makes everyone pocket the phone"
        guardar="Save this: never re-enter the car while fueling"
        comentar="Did your dad say the phone rule? Yes or no."
      />
      <Audio src={staticFile("en-101-phone-at-pump/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.8, 13], mira: [0.2, 1.4, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.alfombra + 45} />;
export const PortadaEn101: React.FC = () => (
  <Portada arriba="at the pump" grande="You're scared of the WRONG thing" sello="MYTH?" colorSello={C.azul} numero={101}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
