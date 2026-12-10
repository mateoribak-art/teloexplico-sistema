import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-097-premium-gas/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { BombaPremium } from "../../kit3d/objetos/BombaPremium";

// Your dad was wrong #1: surtidor con botones 87/89/93; el botón premium se prende, aparece un cilindro de motor
// (el octanaje alto ayuda a resistir el "knock"), la pila de billetes crece (plata de más) y al final
// "required" = premium. Fondo oscuro, tono auto. Fuentes: FTC, AAA 2016, Consumer Reports (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  octano: r.f(2),
  nada: r.f(3),
  tests: r.f(4),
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
  { f: 0, pos: [0, 1.6, 16], mira: [0, 1.2, 0], fov: 34 },
  { f: E.papa + 6, pos: [-0.5, 1.8, 14], mira: [-0.4, 1.4, 0], fov: 34 },
  { f: E.octano + 6, pos: [0.3, 1.5, 14.5], mira: [0.3, 1.2, 0], fov: 34 },
  { f: E.tests + 6, pos: [0, 1.5, 15.5], mira: [0, 1.0, 0], fov: 34 },
  { f: E.ojo + 6, pos: [-0.4, 1.8, 14.5], mira: [-0.4, 1.4, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [0, 1.6, 16], mira: [0, 1.2, 0], fov: 34 },
  { f: DURACION, pos: [0, 1.6, 16], mira: [0, 1.2, 0], fov: 34 },
];

const DESTACAR = ["wrong", "premium", "octane", "knocking", "billions", "required", "recommended", "regular", "Send", "Save"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.papa, "whoosh", 0.4],
  [E.octano, "pop", 0.45],
  [E.nada, "scratch", 0.35],
  [E.tests, "ding", 0.45],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const boton = frame < E.papa ? 3 : frame < E.guardar ? 3 : 1;
  const motor = k(frame, [[E.octano, 0], [E.octano + 12, 1], [E.ojo, 1], [E.ojo + 10, 0]]);
  const chispa = Math.max(0, Math.sin(frame * 0.35)) * motor;
  const dinero = k(frame, [[0, 0.1], [E.papa, 0.2], [E.tests, 0.2], [E.tests + 40, 1], [E.ojo, 1], [E.ojo + 10, 0]]);
  const check = k(frame, [[E.guardar + 10, 0], [E.guardar + 14, 1]]);
  return <BombaPremium e={{ frame, boton, motor, dinero, chispa, check }} />;
};

export const PremiumEn097: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="auto">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Your dad was *WRONG*", "about premium gas"]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.octano} x={540} y={300}>
        "Premium protects <span style={{ color: ACENTO }}>any engine</span>"
      </Chip>
      <Chip desde={E.octano} hasta={E.nada} x={540} y={300}>
        Higher octane = resists <span style={{ color: ACENTO }}>knocking</span>
      </Chip>
      <Chip desde={E.nada} hasta={E.tests} x={540} y={300}>
        Engine doesn't need it = <span style={{ color: ACENTO }}>nothing extra</span>
      </Chip>
      <Chip desde={E.tests} hasta={E.ojo} x={540} y={300}>
        AAA 2016: <span style={{ color: ACENTO }}>$2.1B a year</span> wasted
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Manual says <span style={{ color: ACENTO }}>required</span>? Pay for it
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        <span style={{ color: ACENTO }}>Required</span> = premium · otherwise regular
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Regular or premium? <span style={{ color: ACENTO }}>One word</span>
      </Chip>
      <Fuente3D desde={E.tests} hasta={E.ojo} texto="AAA, 2016 · fueleconomy.gov · Consumer Reports" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who always hits premium"
        guardar="Save this: 'required' = premium, otherwise regular"
        comentar="Regular or premium? One word."
      />
      <Audio src={staticFile("en-097-premium-gas/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.6, 10], mira: [0, 1.2, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.tests + 40} />;
export const PortadaEn097: React.FC = () => (
  <Portada arriba="at the pump" grande="Your dad was WRONG about premium gas" sello="MYTH?" colorSello={C.azul} numero={97}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
