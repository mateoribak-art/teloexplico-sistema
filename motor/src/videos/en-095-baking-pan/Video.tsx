import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-095-baking-pan/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Moldes, MoldesVacio, type EstadoMoldes } from "../../kit3d/objetos/Moldes";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: dos moldes de horno vistos desde arriba. 9x13 (117 pulgadas cuadradas) y 8x8 (64). La misma masa queda casi el doble de profunda en el chico.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  area: r.f(2),
  doble: r.f(3),
  hondo: r.f(4),
  dos: r.f(5),
  palillo: r.f(6),
  regla: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoMoldes => ({
  ...MoldesVacio,
  frame: f,
  grande: k(f, E.gancho + 14, E.gancho + 36),
  chico: k(f, E.gancho + 2, E.gancho + 24),
  llenar: k(f, E.doble + 6, E.doble + 50),
  desborde: k(f, E.hondo + 10, E.hondo + 40),
  dos: k(f, E.dos + 12, E.dos + 40),
});

const VISTA: Toma = { f: 0, pos: [-0.1, 9.5, 11.5], mira: [-0.1, 0.2, 0], fov: 40 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...VISTA, f: E.golpe },
  { f: E.area, pos: [-0.1, 9.2, 11.8], mira: [-0.1, 0.2, 0], fov: 40 },
  { f: E.doble, pos: [0.0, 8.4, 11.0], mira: [-0.1, 0.2, 0], fov: 40 },
  { f: E.hondo, pos: [-0.8, 6.2, 9.6], mira: [-1.35, 0.3, 0.6], fov: 40 },
  { ...VISTA, f: E.dos },
  { ...VISTA, f: E.palillo },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["nine", "thirteen", "eight-inch", "sixty-four", "seventeen", "twice", "deeper", "twenty-eight", "toothpick", "Save", "Send", "match"];
const CIFRAS: [string, string][] = [
  ["sixty-four", "64"],
  ["one hundred seventeen", "117"],
  ["twenty-eight", "128"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.area + 30, "ding", 0.45],
  [E.doble + 20, "tic", 0.4],
  [E.hondo + 12, "sello", 0.5],
  [E.dos + 14, "ding", 0.45],
  [E.palillo, "pop", 0.4],
  [E.regla, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const MoldesEn095: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Moldes e={estado(frame)} />
        <PisoSombra y={0.001} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.golpe} x={540} y={330}>
        recipe: <span style={{ color: ACENTO }}>9 x 13</span> · you own: 8 x 8
      </Chip>
      <Chip desde={E.golpe} hasta={E.area} x={540} y={330}>
        <span style={{ color: ACENTO }}>not so fast</span>
      </Chip>
      <Chip desde={E.area + 6} hasta={E.doble} x={540} y={330}>
        8 x 8 = <span style={{ color: ACENTO }}>64 sq in</span> · 9 x 13 = <span style={{ color: ACENTO }}>117 sq in</span>
      </Chip>
      <Chip desde={E.doble + 6} hasta={E.hondo} x={540} y={330}>
        same batter · <span style={{ color: ACENTO }}>almost 2x deeper</span>
      </Chip>
      <Chip desde={E.hondo + 6} hasta={E.dos} x={540} y={330} color="#ff5a4d">
        deeper = <span style={{ color: "#ff5a4d" }}>longer bake, spill risk</span>
      </Chip>
      <Chip desde={E.dos + 6} hasta={E.palillo} x={540} y={330} color="#ffb23d">
        2 x 64 = <span style={{ color: "#ffb23d" }}>128 sq in</span> · close match
      </Chip>
      <Chip desde={E.palillo + 6} hasta={E.regla} x={540} y={330}>
        check the middle: <span style={{ color: ACENTO }}>toothpick</span>
      </Chip>
      <Chip desde={E.regla} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this:</span> sides x sides
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330} color="#5fd2ff">
        what size pan <span style={{ color: "#5fd2ff" }}>do you own?</span>
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>multiply the sides, match the area</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who bakes brownies in whatever pan is clean" />
      <Audio src={staticFile("en-095-baking-pan/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.1, 9.5, 11.5], mira: [-0.1, 0.2, 0], fov: 40 }];
export const PortadaEn095: React.FC = () => (
  <Portada arriba="Recipe says 9x13?" grande="Your 8x8 isn't the same" sello="MATH" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Moldes e={{ frame: 40, grande: 1, chico: 1, llenar: 1, desborde: 1, dos: 0 }} />
      <PisoSombra y={0.001} opacidad={0.25} />
    </Estudio>
  </Portada>
);
