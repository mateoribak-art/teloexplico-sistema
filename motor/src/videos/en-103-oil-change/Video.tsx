import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-103-oil-change/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { CambioAceite } from "../../kit3d/objetos/CambioAceite";

// Your dad was wrong #4: un auto avanza por la ruta; el poste rojo de 3.000 millas se tacha, aparecen los postes de
// 7.500 y 10.000, el manual del auto aparece adelante con luz verde, y una señal ámbar marca el uso severo.
// Fondo oscuro, tono auto. Fuente: Consumer Reports, KBB, Edmunds (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  regla: r.f(2),
  hoy: r.f(3),
  manual: r.f(4),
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
  { f: 0, pos: [-0.8, 2.2, 21], mira: [-0.8, 0.9, 0.3], fov: 34 },
  { f: E.papa + 6, pos: [-1.5, 1.9, 18], mira: [-1.5, 0.9, 0.3], fov: 34 },
  { f: E.regla + 6, pos: [-1.5, 2.0, 19], mira: [-1.5, 0.9, 0.3], fov: 34 },
  { f: E.hoy + 6, pos: [0.2, 2.2, 22], mira: [0.2, 1.0, 0.3], fov: 34 },
  { f: E.manual + 6, pos: [0.2, 1.8, 19], mira: [0.2, 0.8, 0.9], fov: 34 },
  { f: E.ojo + 6, pos: [1.0, 2.1, 20], mira: [1.0, 0.9, 0.5], fov: 34 },
  { f: E.guardar, pos: [0.2, 2.0, 21], mira: [0.2, 0.8, 0.8], fov: 34 },
  { f: DURACION, pos: [0.2, 2.0, 21], mira: [0.2, 0.8, 0.8], fov: 34 },
];

const DESTACAR = ["wrong", "oil", "three", "thousand", "sticker", "manual", "Save", "Send", "ten"];
const CIFRAS: [string, string][] = [
  ["three thousand", "3,000"],
  ["seven thousand five hundred", "7,500"],
  ["ten thousand", "10,000"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.papa, "whoosh", 0.4],
  [E.regla, "scratch", 0.4],
  [E.hoy, "ding", 0.45],
  [E.manual, "whoosh", 0.35],
  [E.manual + 30, "ding", 0.45],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const carro = k(frame, [[0, 0.25], [E.hoy + 60, 0.55], [E.ojo, 0.7], [DURACION, 0.85]]);
  const pegatina = k(frame, [[2, 0], [12, 1]]);
  const tacha = k(frame, [[E.regla + 4, 0], [E.regla + 14, 1]]);
  const marcas = k(frame, [[E.hoy, 0], [E.hoy + 45, 1]]);
  const manual = k(frame, [[E.manual, 0], [E.manual + 14, 1]]);
  const check = k(frame, [[E.manual + 28, 0], [E.manual + 30, 1]]);
  const alerta = k(frame, [[E.ojo + 2, 0], [E.ojo + 14, 1], [E.guardar, 1], [E.guardar + 10, 0]]);
  const aceite = k(frame, [[0, 0.8], [E.regla, 0.3]]);
  return <CambioAceite e={{ frame, carro, pegatina, tacha, marcas, manual, aceite, check, alerta }} />;
};

export const OilChangeEn103: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="auto">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Oil change", "every *3,000* miles?", "Wasted money."]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.regla} x={540} y={300}>
        Dad: "<span style={{ color: ACENTO }}>3,000</span> miles, like clockwork"
      </Chip>
      <Chip desde={E.regla} hasta={E.hoy} x={540} y={300}>
        An old rule for <span style={{ color: ACENTO }}>older oil</span>
      </Chip>
      <Chip desde={E.hoy + 4} hasta={E.manual} x={540} y={300}>
        Many automakers: <span style={{ color: ACENTO }}>7,500</span> to <span style={{ color: ACENTO }}>10,000</span> miles
      </Chip>
      <Chip desde={E.manual + 4} hasta={E.ojo} x={540} y={300}>
        Real number: <span style={{ color: ACENTO }}>owner's manual</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Towing, short trips, heat, dust: <span style={{ color: ACENTO }}>sooner</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        The <span style={{ color: ACENTO }}>manual</span> beats the sticker
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Dad still says 3,000? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.regla} hasta={E.ojo} texto="Consumer Reports" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who changes oil by the sticker"
        guardar="Save this: the manual beats the sticker"
        comentar="Does your dad still say 3,000? Yes or no."
      />
      <Audio src={staticFile("en-103-oil-change/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.8, 13], mira: [0.2, 1.0, 0.4], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.manual + 45} />;
export const PortadaEn103: React.FC = () => (
  <Portada arriba="oil change" grande="Every 3,000 miles? WASTED money" sello="MYTH?" colorSello={C.azul} numero={103}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
