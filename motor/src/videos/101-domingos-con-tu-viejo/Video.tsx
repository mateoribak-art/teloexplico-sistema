import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/101-domingos-con-tu-viejo/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { GrillaEncuentros, estadoPortadaGrilla, type EstadoGrilla } from "../../kit3d/objetos/GrillaEncuentros";

// Mundo: una grilla de 234 cuadraditos naranja (13 × 18), cada uno un encuentro con tu viejo.
// Una vez por mes = toda la grilla; una vez por año = solo 19 quedan encendidos. Fuente: INDEC (2019). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  cuenta: r.f(1),
  indec: r.f(2),
  mensual: r.f(3),
  anual: r.f(4),
  ojo: r.f(5),
  sirve: r.f(6),
  domingo: r.f(7),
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

const TODO = { pos: [0, 2.6, 26] as [number, number, number], mira: [0, 2.5, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...TODO },
  { f: E.mensual, ...TODO },
  { f: E.sirve, ...TODO },
  { f: DURACION, pos: [0, 2.6, 22], mira: [0, 2.8, 0], fov: 36 },
];

const estado = (frame: number): EstadoGrilla => ({
  frame,
  n: k(frame, [
    [0, 0],
    [E.gancho + 20, 7],
    [E.cuenta + 20, 30],
    [E.indec + 20, 60],
    [E.mensual, 60],
    [E.mensual + 70, 234],
  ]),
  solo: k(frame, [[E.anual, 0], [E.anual + 22, 1], [E.sirve, 1], [E.sirve + 14, 0]]),
  atenuar: k(frame, [[E.ojo, 0], [E.ojo + 10, 0.5], [E.sirve - 4, 0.5], [E.sirve + 8, 0]]),
});

const DESTACAR = ["domingos", "INDEC", "promedio", "Ojo:", "mes", "año", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["diecinueve coma cinco", "19,5"],
  ["doscientos treinta y cuatro", "234"],
  ["diecinueve", "19"],
  ["sesenta", "60"],
  ["dos mil diecinueve", "2019"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.cuenta, "pop", 0.35],
  [E.indec, "sello", 0.4],
  [E.mensual + 8, "tic", 0.35],
  [E.mensual + 70, "ding", 0.45],
  [E.anual + 4, "whoosh", 0.35],
  [E.anual + 22, "scratch", 0.4],
  [E.ojo, "pop", 0.35],
  [E.sirve, "whoosh", 0.3],
  [E.domingo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const DomingosViejo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <GrillaEncuentros e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.cuenta - 2} x={540} y={300}>
        Menos <span style={{ color: ACENTO }}>domingos</span> de los que creés
      </Chip>
      <Chip desde={E.cuenta + 4} hasta={E.indec - 2} x={540} y={300}>
        Viejo de <span style={{ color: ACENTO }}>60</span> años
      </Chip>
      <Chip desde={E.indec + 4} hasta={E.mensual - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>19,5</span> años más · INDEC 2019
      </Chip>
      <Chip desde={E.mensual + 4} hasta={E.anual - 2} x={540} y={300}>
        1 por mes = <span style={{ color: ACENTO }}>234</span> encuentros
      </Chip>
      <Chip desde={E.anual + 4} hasta={E.ojo - 2} x={540} y={300}>
        1 por año = <span style={{ color: ACENTO }}>19</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.sirve - 2} x={540} y={300}>
        Promedio ≠ <span style={{ color: ACENTO }}>predicción</span>
      </Chip>
      <Chip desde={E.sirve + 4} hasta={E.domingo - 2} x={540} y={300}>
        ¿Cuántas lo ves <span style={{ color: ACENTO }}>de verdad</span>?
      </Chip>
      <Chip desde={E.domingo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Fijá un <span style={{ color: ACENTO }}>domingo</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Cada cuánto ves a tu <span style={{ color: ACENTO }}>viejo</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al hermano que siempre dice: el domingo voy" />
      <Audio src={staticFile("101-domingos-con-tu-viejo/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3, 24], mira: [0, 2.8, 0], fov: 36 }];
export const Portada101: React.FC = () => (
  <Portada arriba="tu viejo, 60 años" grande="234 domingos" sello="INDEC" colorSello={C.rojo} numero={101}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <GrillaEncuentros e={estadoPortadaGrilla()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
