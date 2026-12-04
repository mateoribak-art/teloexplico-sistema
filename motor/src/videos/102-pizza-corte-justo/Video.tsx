// @ts-nocheck  (apartado: falta voz/tiempos.json; al rescatarlo, sacar esta línea y registrar h102/p102 en Root.tsx)
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/102-pizza-corte-justo/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PizzaCorte, estadoPortadaPizza, type EstadoPizzaCorte } from "../../kit3d/objetos/PizzaCorte";

// Mundo: una pizza de frente sobre fondo oscuro. Se elige un punto que no es el centro, cuatro cortes
// a 45° dan ocho porciones; las alternadas (naranja y crema) suman cada una la mitad. Teorema de la pizza
// (Upton, 1967; Carter y Wagon, 1994). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  justo: r.f(1),
  punto: r.f(2),
  cortes: r.f(3),
  mitad: r.f(4),
  teorema: r.f(5),
  ojo: r.f(6),
  papel: r.f(7),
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

const TODO = { pos: [0, 3.3, 24] as [number, number, number], mira: [0, 3.2, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...TODO },
  { f: E.punto, ...TODO },
  { f: E.punto + 24, pos: [0.4, 3.5, 20], mira: [0.4, 3.5, 0], fov: 36 },
  { f: E.mitad, ...TODO },
  { f: E.ojo, ...TODO },
  { f: DURACION, pos: [0, 3.3, 22], mira: [0, 3.2, 0], fov: 36 },
];

const SPAN = Math.max(30, E.teorema - E.mitad);
const estado = (frame: number): EstadoPizzaCorte => ({
  frame,
  base: k(frame, [[0, 0], [14, 1]]),
  punto: k(frame, [[E.punto, 0], [E.punto + 14, 1]]),
  cortes: k(frame, [[E.cortes, 0], [Math.max(E.cortes + 40, E.mitad - 8), 4]]),
  color: k(frame, [[E.mitad, 0], [E.mitad + 18, 1]]),
  sep: k(frame, [[E.mitad + SPAN * 0.3, 0], [E.mitad + SPAN * 0.45, 1], [E.ojo, 1], [E.ojo + 12, 0]]),
  mitades: k(frame, [[E.mitad + SPAN * 0.6, 0], [E.mitad + SPAN * 0.85, 1], [E.ojo - 2, 1], [E.ojo + 14, 0]]),
  borde: k(frame, [[E.ojo + 4, 0], [E.ojo + 16, 1], [E.papel, 1], [E.papel + 12, 0]]),
  atenuar: k(frame, [[E.ojo, 0], [E.ojo + 10, 0.5], [E.papel - 4, 0.5], [E.papel + 8, 0]]),
});

const DESTACAR = ["torcida", "punto", "cortes", "ocho", "mitad", "teorema", "Upton", "Ojo:", "papel", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["mil novecientos sesenta y siete", "1967"],
  ["cuatro", "4"],
  ["ocho", "8"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.justo, "scratch", 0.4],
  [E.punto + 8, "pop", 0.35],
  [E.cortes + 6, "whoosh", 0.35],
  [E.cortes + 22, "whoosh", 0.3],
  [E.mitad, "sello", 0.4],
  [E.mitad + Math.round(SPAN * 0.85), "ding", 0.45],
  [E.teorema, "pop", 0.35],
  [E.ojo, "pop", 0.35],
  [E.papel, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PizzaCorteJusto3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PizzaCorte e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.justo - 2} x={540} y={300}>
        ¿Pizza <span style={{ color: ACENTO }}>torcida</span> = injusta?
      </Chip>
      <Chip desde={E.justo + 4} hasta={E.punto - 2} x={540} y={300}>
        Un corte torcido <span style={{ color: ACENTO }}>justo</span>
      </Chip>
      <Chip desde={E.punto + 4} hasta={E.cortes - 2} x={540} y={300}>
        Un <span style={{ color: ACENTO }}>punto</span>, no el centro
      </Chip>
      <Chip desde={E.cortes + 4} hasta={E.mitad - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>4</span> cortes · 45° · <span style={{ color: ACENTO }}>8</span> porciones
      </Chip>
      <Chip desde={E.mitad + 4} hasta={E.teorema - 2} x={540} y={300}>
        Cada uno come <span style={{ color: ACENTO }}>½</span>
      </Chip>
      <Chip desde={E.teorema + 4} hasta={E.ojo - 2} x={540} y={300}>
        Upton · <span style={{ color: ACENTO }}>1967</span> · Mathematics Magazine
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.papel - 2} x={540} y={300}>
        Pizza <span style={{ color: ACENTO }}>redonda</span>, punto adentro
      </Chip>
      <Chip desde={E.papel + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Probalo con <span style={{ color: ACENTO }}>papel</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Quién <span style={{ color: ACENTO }}>corta</span> la pizza?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que corta la pizza como le sale" />
      <Audio src={staticFile("102-pizza-corte-justo/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.4, 22], mira: [0, 3.2, 0], fov: 36 }];
export const Portada102: React.FC = () => (
  <Portada arriba="ocho porciones" grande="torcida y justa" sello="TEOREMA" colorSello={C.rojo} numero={102}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PizzaCorte e={estadoPortadaPizza()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
