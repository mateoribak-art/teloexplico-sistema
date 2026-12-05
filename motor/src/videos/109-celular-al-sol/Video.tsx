import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/109-celular-al-sol/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { CelularSol, estadoPortadaCelularSol, type EstadoCelularSol } from "../../kit3d/objetos/CelularSol";

// Mundo: celular parado al sol con un termómetro al costado (verde 0 a 35 °C, línea en 35); sube más en la cabina de un auto.
// Fuente: Apple Soporte, "Si tu iPhone o iPad se calienta o se enfría demasiado".

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  bateria: r.f(1),
  rango: r.f(2),
  auto: r.f(3),
  carga: r.f(4),
  vida: r.f(5),
  ojo: r.f(6),
  aviso: r.f(7),
  guardalo: r.f(8),
  pregunta: r.f(9),
  cta: r.f(10),
  fin: r.fin(10),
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

const ENTERO = { pos: [-0.3, 2.6, 17] as [number, number, number], mira: [-0.3, 2.1, 0] as [number, number, number], fov: 36 };
const TERMO = { pos: [-1.2, 1.8, 12] as [number, number, number], mira: [-1.2, 1.4, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.rango - 2, ...ENTERO },
  { f: E.rango + 14, ...TERMO },
  { f: E.auto - 2, ...TERMO },
  { f: E.auto + 14, ...ENTERO },
  { f: DURACION, pos: [-0.3, 2.6, 16], mira: [-0.3, 2.1, 0], fov: 36 },
];

const estado = (frame: number): EstadoCelularSol => ({
  frame,
  sol: k(frame, [[0, 0], [8, 1]]),
  termo: k(frame, [[E.rango, 0], [E.rango + 14, 1]]),
  nivel: k(frame, [
    [E.rango + 10, 0.12],
    [E.rango + 60, 0.44],
    [E.auto, 0.44],
    [E.auto + 50, 0.9],
    [E.aviso, 0.9],
    [E.aviso + 60, 0.28],
  ]),
  auto: k(frame, [[E.auto - 4, 0], [E.auto + 14, 1], [E.aviso - 2, 1], [E.aviso + 14, 0]]),
  alerta: k(frame, [[E.carga - 2, 0], [E.carga + 12, 1], [E.aviso + 20, 0]]),
  bateria: k(frame, [[E.bateria, 0], [E.bateria + 12, 1], [E.ojo, 1], [E.ojo + 14, 0]]),
  vida: k(frame, [[E.vida, 0], [E.vida + 70, 1]]),
  sombra: k(frame, [[E.aviso + 10, 0], [E.aviso + 40, 1]]),
});

const DESTACAR = ["batería", "35", "cero", "auto", "Ojo:", "sombra", "Guardalo", "mandáselo", "tablero"];
const CIFRAS: [string, string][] = [["treinta y cinco", "35"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "scratch", 0.4],
  [E.bateria + 2, "whoosh", 0.35],
  [E.rango + 6, "pop", 0.4],
  [E.auto + 6, "tic", 0.4],
  [E.carga + 6, "sello", 0.4],
  [E.vida + 4, "tic", 0.4],
  [E.ojo, "pop", 0.4],
  [E.aviso + 30, "ding", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const CelularAlSol3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <CelularSol e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.bateria - 2} x={540} y={300}>
        Celular <span style={{ color: ACENTO }}>al sol</span>
      </Chip>
      <Chip desde={E.bateria + 4} hasta={E.rango - 2} x={540} y={300}>
        Te puede gastar la <span style={{ color: ACENTO }}>batería</span>
      </Chip>
      <Chip desde={E.rango + 6} hasta={E.auto - 2} x={540} y={300}>
        Apple · aire de <span style={{ color: ACENTO }}>0 a 35 °C</span>
      </Chip>
      <Chip desde={E.auto + 4} hasta={E.carga - 2} x={540} y={300} color="#ff5a4a">
        Auto estacionado: <span style={{ color: "#ff8a7a" }}>se pasa</span>
      </Chip>
      <Chip desde={E.carga + 4} hasta={E.vida - 2} x={540} y={300} color="#ff5a4a">
        Carga <span style={{ color: "#ff8a7a" }}>frenada</span>
      </Chip>
      <Chip desde={E.vida + 4} hasta={E.ojo - 2} x={540} y={300} color="#ff5a4a">
        Batería: <span style={{ color: "#ff8a7a" }}>para siempre</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.aviso - 2} x={540} y={300}>
        Es lo que dice <span style={{ color: ACENTO }}>Apple</span>
      </Chip>
      <Chip desde={E.aviso + 4} hasta={E.guardalo - 2} x={540} y={300}>
        Apagalo y a la <span style={{ color: ACENTO }}>sombra</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Ni en el auto, ni <span style={{ color: ACENTO }}>mucho sol</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que lo deja en el tablero" />
      <Audio src={staticFile("109-celular-al-sol/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.3, 2.6, 15], mira: [-0.3, 2.1, 0], fov: 36 }];
export const Portada109: React.FC = () => (
  <Portada arriba="celular al sol" grande="0 a 35 °C" sello="35" colorSello={C.azul} numero={109}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <CelularSol e={estadoPortadaCelularSol()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
