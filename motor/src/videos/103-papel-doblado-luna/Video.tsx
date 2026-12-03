import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/103-papel-doblado-luna/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PapelDoblado, estadoPortadaPapel, type EstadoPapel } from "../../kit3d/objetos/PapelDoblado";

// Mundo: una pila de hojas sobre la Tierra, a escala lineal. Cada doblez duplica el grosor (0,1 mm × 2^n):
// durante casi todo el conteo la pila es invisible y en los últimos dobleces pasa la Luna (384.400 km).
// Con 42 dobleces: unos 440.000 km. Récord real: 12 (Gallivan, 2002). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  calc: r.f(1),
  grosor: r.f(2),
  duplica: r.f(3),
  pila: r.f(4),
  luna: r.f(5),
  ojo: r.f(6),
  probar: r.f(7),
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

const TODO = { pos: [1.1, 4.6, 24] as [number, number, number], mira: [1.1, 4.4, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...TODO },
  { f: E.duplica, ...TODO },
  { f: DURACION, pos: [1.1, 4.6, 22], mira: [1.1, 4.4, 0], fov: 36 },
];

const estado = (frame: number): EstadoPapel => ({
  frame,
  n: k(frame, [
    [0, 0],
    [E.duplica, 0],
    [E.duplica + 60, 5],
    [E.pila, 5],
    [E.luna - 4, 41],
    [E.luna + 14, 42],
    [E.ojo - 2, 42],
    [E.ojo + 16, 12],
  ]),
  tierra: k(frame, [[0, 0], [12, 1]]),
  luna: k(frame, [[6, 0], [22, 1]]),
});

const nTexto = (frame: number) => Math.round(estado(frame).n);

const DESTACAR = ["Luna", "cuarenta", "duplica", "NASA", "Ojo:", "doce", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["cuarenta y dos", "42"],
  ["cero coma uno", "0,1"],
  ["cuatrocientos cuarenta mil", "440.000"],
  ["trescientos ochenta y cuatro mil", "384.400"],
  ["dos mil dos", "2002"],
  ["doce", "12"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.calc + 4, "pop", 0.3],
  [E.grosor + 4, "tic", 0.3],
  [E.duplica + 4, "tic", 0.35],
  [E.pila, "whoosh", 0.35],
  [E.luna + 14, "ding", 0.5],
  [E.luna, "sello", 0.35],
  [E.ojo, "scratch", 0.4],
  [E.probar, "pop", 0.35],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PapelLuna3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  const n = nTexto(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PapelDoblado e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.calc - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>42</span> dobleces = la Luna
      </Chip>
      <Chip desde={E.calc + 4} hasta={E.grosor - 2} x={540} y={300}>
        Es <span style={{ color: ACENTO }}>una cuenta</span>
      </Chip>
      <Chip desde={E.grosor + 4} hasta={E.duplica - 2} x={540} y={300}>
        Una hoja: <span style={{ color: ACENTO }}>0,1 mm</span>
      </Chip>
      <Chip desde={E.duplica + 4} hasta={E.pila - 2} x={540} y={300}>
        Cada doblez <span style={{ color: ACENTO }}>×2</span>
      </Chip>
      <Chip desde={E.pila + 4} hasta={E.luna - 2} x={540} y={300}>
        42 dobleces ≈ <span style={{ color: ACENTO }}>440.000 km</span>
      </Chip>
      <Chip desde={E.luna + 4} hasta={E.ojo - 2} x={540} y={300}>
        Luna: <span style={{ color: ACENTO }}>384.400 km</span> · NASA
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.probar - 2} x={540} y={300}>
        Récord real: <span style={{ color: ACENTO }}>12</span> · Gallivan 2002
      </Chip>
      <Chip desde={E.probar + 4} hasta={E.pregunta - 2} x={540} y={300}>
        ¿Hasta dónde <span style={{ color: ACENTO }}>llegás</span>?
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Cuántos <span style={{ color: ACENTO }}>dobleces</span>?
      </Chip>
      {frame > E.duplica - 6 && frame < E.pregunta && (
        <div
          style={{
            position: "absolute",
            left: 560,
            top: 1060,
            fontFamily: "sans-serif",
            fontWeight: 900,
            fontSize: 74,
            color: "#fff",
            textShadow: "0 4px 18px rgba(0,0,0,0.6)",
          }}
        >
          <span style={{ color: ACENTO }}>{n}</span> dobleces
        </div>
      )}
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que dice que con una hoja no se llega a ningún lado" />
      <Audio src={staticFile("103-papel-doblado-luna/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [1.2, 4.8, 24], mira: [1.0, 4.4, 0], fov: 36 }];
export const Portada103: React.FC = () => (
  <Portada arriba="42 dobleces" grande="llegás a la Luna" sello="LA CUENTA" colorSello={C.rojo} numero={103}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PapelDoblado e={estadoPortadaPapel()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
