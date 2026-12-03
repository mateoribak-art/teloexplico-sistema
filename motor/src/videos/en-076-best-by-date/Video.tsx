import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-076-best-by-date/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { EnvaseFecha } from "../../kit3d/objetos/EnvaseFecha";

// Kitchen myths: cartón de leche en la heladera, calendario que pasa la fecha (rojo), tilde verde
// (sigue bien hasta que se echa a perder), lata de fórmula aparte (excepción) y nariz. Fondo oscuro.
// Fuentes: USDA FSIS Food Product Dating, FDA (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  usda: r.f(2),
  calidad: r.f(3),
  seguro: r.f(4),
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
  { f: 0, pos: [0, 2.2, 11.5], mira: [0, 2.2, 0], fov: 34 },
  { f: E.usda + 6, pos: [0, 2.6, 10.3], mira: [0, 2.4, 0], fov: 34 },
  { f: E.seguro + 6, pos: [0, 2.4, 10.6], mira: [0, 2.3, 0], fov: 34 },
  { f: E.ojo + 6, pos: [0.3, 2.3, 11.2], mira: [0.3, 2.2, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [0.3, 2.6, 11.2], mira: [0.3, 2.5, 0], fov: 34 },
  { f: DURACION, pos: [0, 2.2, 11.5], mira: [0, 2.2, 0], fov: 34 },
];

const DESTACAR = ["date", "USDA", "safety", "quality", "safe", "formula", "cold", "forty", "Fahrenheit", "Send"];
const CIFRAS: [string, string][] = [["forty degrees Fahrenheit", "40°F"]];

const efectos: Efecto[] = [
  [E.golpe, "pop", 0.45],
  [E.usda, "ding", 0.45],
  [E.calidad, "whoosh", 0.35],
  [E.seguro, "ding", 0.45],
  [E.ojo, "pop", 0.4],
  [E.guardar, "pop", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const frio = k(frame, [[0, 1]]);
  const pasa = k(frame, [[E.gancho + 8, 0], [E.gancho + 28, 1]]);
  const tache = k(frame, [[E.gancho + 20, 0], [E.gancho + 32, 1], [E.usda, 1], [E.usda + 8, 0]]);
  const tilde = k(frame, [[E.seguro, 0], [E.seguro + 10, 1], [E.ojo, 1], [E.ojo + 8, 0]]);
  const formula = k(frame, [[E.ojo, 0], [E.ojo + 12, 1], [E.guardar, 1], [E.guardar + 8, 0]]);
  const nariz = k(frame, [[E.pregunta, 0], [E.pregunta + 10, 1], [E.cta, 1], [E.cta + 8, 0]]);
  return <EnvaseFecha e={{ frame, frio, pasa, tilde, tache, formula, nariz }} />;
};

export const EnvaseEn076: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={300}>
        Date passed = <span style={{ color: ACENTO }}>toss it</span>?
      </Chip>
      <Chip desde={E.golpe} hasta={E.usda} x={540} y={300}>
        Not what you <span style={{ color: ACENTO }}>think</span>
      </Chip>
      <Chip desde={E.usda} hasta={E.calidad} x={540} y={300}>
        USDA: <span style={{ color: ACENTO }}>not a safety date</span>
      </Chip>
      <Chip desde={E.calidad} hasta={E.seguro} x={540} y={300}>
        "Best by" = <span style={{ color: ACENTO }}>quality</span>
      </Chip>
      <Chip desde={E.seguro} hasta={E.ojo} x={540} y={300}>
        Handled right = <span style={{ color: ACENTO }}>still safe</span> until it spoils
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardar} x={540} y={300}>
        Exception: <span style={{ color: ACENTO }}>infant formula</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={300}>
        Keep it <span style={{ color: ACENTO }}>40°F or below</span> · in doubt, toss
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        Toss on the <span style={{ color: ACENTO }}>date</span> or <span style={{ color: ACENTO }}>check first</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who tosses the milk on the date" />
      <Audio src={staticFile("en-076-best-by-date/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 9.4], mira: [0, 2.4, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.seguro + 20} />;
export const PortadaEn076: React.FC = () => (
  <Portada arriba="kitchen myths" grande={'"Best by" is not an expiration date'} sello="MYTH" colorSello={C.azul} numero={76}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
