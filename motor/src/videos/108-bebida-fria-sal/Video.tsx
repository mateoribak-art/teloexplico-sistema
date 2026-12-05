import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/108-bebida-fria-sal/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Enfriado, estadoPortadaEnfriado, type EstadoEnfriado } from "../../kit3d/objetos/Enfriado";

// Mundo: tres botellas sobre tres barras que miden minutos (ATK, vino): agua+hielo+sal 34, freezer 67, agua+hielo 105.
// Fuentes: America's Test Kitchen (prueba de enfriado de vino), SINTEF.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  forma: r.f(1),
  balde: r.f(2),
  sal: r.f(3),
  atk: r.f(4),
  tiempos: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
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

const ENTERO = { pos: [0, 2.6, 17] as [number, number, number], mira: [0, 1.7, 0] as [number, number, number], fov: 36 };
const SAL = { pos: [-1.6, 1.8, 12] as [number, number, number], mira: [-1.6, 1.3, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.balde - 2, ...ENTERO },
  { f: E.balde + 14, ...SAL },
  { f: E.atk - 2, ...SAL },
  { f: E.atk + 14, ...ENTERO },
  { f: E.ojo + 14, ...ENTERO },
  { f: DURACION, pos: [0, 2.6, 16], mira: [0, 1.7, 0], fov: 36 },
];

const estado = (frame: number): EstadoEnfriado => ({
  frame,
  botellas: k(frame, [[0, 1], [E.gancho + 6, 1]]),
  sal: k(frame, [[E.tiempos, 0], [E.tiempos + 40, 1]]),
  freezer: k(frame, [[E.tiempos + 100, 0], [E.tiempos + 150, 1]]),
  hielo: k(frame, [[E.tiempos + 180, 0], [E.tiempos + 240, 1]]),
  resalta: k(frame, [[E.tiempos + 240, 0], [E.tiempos + 260, 1]]),
});

const DESTACAR = ["sal", "34", "67", "105", "Ojo:", "congelar", "Guardalo", "mandáselo", "freezer"];
const CIFRAS: [string, string][] = [["treinta y cuatro", "34"], ["sesenta y siete", "67"], ["ciento cinco", "105"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "scratch", 0.4],
  [E.forma + 2, "whoosh", 0.35],
  [E.balde + 6, "pop", 0.4],
  [E.sal + 6, "ding", 0.4],
  [E.tiempos + 4, "tic", 0.4],
  [E.tiempos + 100, "tic", 0.4],
  [E.tiempos + 180, "tic", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const BebidaFriaSal3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Enfriado e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.forma - 2} x={540} y={300}>
        Nochebuena: <span style={{ color: ACENTO }}>¿al freezer?</span>
      </Chip>
      <Chip desde={E.forma + 4} hasta={E.balde - 2} x={540} y={300}>
        Hay una forma <span style={{ color: ACENTO }}>más rápida</span>
      </Chip>
      <Chip desde={E.balde + 6} hasta={E.sal - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>Hielo + agua + sal</span>
      </Chip>
      <Chip desde={E.sal + 6} hasta={E.atk - 2} x={540} y={300}>
        La sal: <span style={{ color: ACENTO }}>bajo cero</span>
      </Chip>
      <Chip desde={E.atk + 4} hasta={E.tiempos - 2} x={540} y={300}>
        America's Test Kitchen · <span style={{ color: ACENTO }}>vino</span>
      </Chip>
      <Chip desde={E.tiempos + 10} hasta={E.tiempos + 96} x={540} y={300}>
        Hielo + agua + sal: <span style={{ color: ACENTO }}>34 min</span>
      </Chip>
      <Chip desde={E.tiempos + 104} hasta={E.tiempos + 176} x={540} y={300}>
        Freezer: <span style={{ color: ACENTO }}>67 min</span>
      </Chip>
      <Chip desde={E.tiempos + 184} hasta={E.ojo - 2} x={540} y={300}>
        Hielo + agua, sin sal: <span style={{ color: ACENTO }}>105 min</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300} color="#ff5a4a">
        No la dejes de más: <span style={{ color: "#ff8a7a" }}>se congela</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Hielo + agua + <span style={{ color: ACENTO }}>mucha sal</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que tira todo al freezer" />
      <Audio src={staticFile("108-bebida-fria-sal/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 15], mira: [0, 1.7, 0], fov: 36 }];
export const Portada108: React.FC = () => (
  <Portada arriba="enfriar rápido" grande="no es el freezer" sello="34" colorSello={C.azul} numero={108}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Enfriado e={estadoPortadaEnfriado()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
