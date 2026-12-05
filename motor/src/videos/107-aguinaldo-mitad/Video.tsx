import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/107-aguinaldo-mitad/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Aguinaldo, estadoPortadaAguinaldo, type EstadoAguinaldo } from "../../kit3d/objetos/Aguinaldo";

// Mundo: seis barras (julio a diciembre); la más alta se enciende (el mejor mes); una línea la parte al medio y
// nace una barra verde a la derecha: el aguinaldo. Fuentes: Ley de Contrato de Trabajo 20.744 (arts. 121 a 123).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  meses: r.f(1),
  mejor: r.f(2),
  mitad: r.f(3),
  cuota: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const ENTERO = { pos: [0.7, 2.6, 20] as [number, number, number], mira: [0.7, 1.7, 0] as [number, number, number], fov: 36 };
const MEJOR = { pos: [1.35, 2.4, 14] as [number, number, number], mira: [1.35, 1.6, 0] as [number, number, number], fov: 36 };
const AGUI = { pos: [2.6, 2.0, 14] as [number, number, number], mira: [2.6, 1.4, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.mejor - 2, ...ENTERO },
  { f: E.mejor + 14, ...MEJOR },
  { f: E.mitad - 2, ...MEJOR },
  { f: E.mitad + 16, ...AGUI },
  { f: E.ojo - 2, ...AGUI },
  { f: E.ojo + 14, ...ENTERO },
  { f: DURACION, pos: [0.7, 2.6, 19], mira: [0.7, 1.7, 0], fov: 36 },
];

const estado = (frame: number): EstadoAguinaldo => ({
  frame,
  barras: k(frame, [[0, 0.15], [E.gancho + 24, 1]]),
  mejor: k(frame, [[E.mejor, 0], [E.mejor + 10, 1]]),
  mitad: k(frame, [[E.mitad, 0], [E.mitad + 24, 1]]),
});

const DESTACAR = ["aguinaldo", "mitad", "mejor", "dos", "dieciocho", "Ojo:", "proporcional", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [["dieciocho", "18"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "scratch", 0.4],
  [E.meses + 4, "whoosh", 0.35],
  [E.mejor + 6, "ding", 0.4],
  [E.mitad + 8, "sello", 0.4],
  [E.cuota + 4, "pop", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const AguinaldoMitad3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Aguinaldo e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.meses - 2} x={540} y={300}>
        Aguinaldo = <span style={{ color: ACENTO }}>½ de tu mejor mes</span>
      </Chip>
      <Chip desde={E.meses + 4} hasta={E.mejor - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>Julio → Diciembre</span>
      </Chip>
      <Chip desde={E.mejor + 6} hasta={E.mitad - 2} x={540} y={300}>
        El sueldo <span style={{ color: ACENTO }}>más alto</span>
      </Chip>
      <Chip desde={E.mitad + 6} hasta={E.cuota - 2} x={540} y={300}>
        ÷ 2 = <span style={{ color: ACENTO }}>tu aguinaldo</span>
      </Chip>
      <Chip desde={E.cuota + 4} hasta={E.ojo - 2} x={540} y={300}>
        2.ª cuota: hasta el <span style={{ color: ACENTO }}>18/12</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300} color="#ff5a4a">
        Empezaste hace poco: <span style={{ color: "#ff8a7a" }}>proporcional</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        ½ mejor sueldo · <span style={{ color: ACENTO }}>hasta el 18</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que ya gastó el aguinaldo" />
      <Audio src={staticFile("107-aguinaldo-mitad/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.7, 2.6, 17], mira: [0.7, 1.7, 0], fov: 36 }];
export const Portada107: React.FC = () => (
  <Portada arriba="tu aguinaldo" grande="la mitad de tu mejor mes" sello="½" colorSello={C.azul} numero={107}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Aguinaldo e={estadoPortadaAguinaldo()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
