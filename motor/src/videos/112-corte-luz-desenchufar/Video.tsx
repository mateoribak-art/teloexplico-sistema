import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/112-corte-luz-desenchufar/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { CorteLuz, estadoPortadaCorteLuz, type EstadoCorteLuz } from "../../kit3d/objetos/CorteLuz";

// Mundo: pared con tomacorriente, enchufe, lámpara y medidor de tensión. Se corta la luz, vuelve con picos,
// se desenchufa, se espera unos minutos y aparece el protector de tensión.
// Fuente: CADIEEL (nota de mercado.com.ar, 20/1/2026).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  vuelve: r.f(1),
  cadieel: r.f(2),
  espera: r.f(3),
  riesgo: r.f(4),
  protector: r.f(5),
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

const ENTERO = { pos: [0, 2.0, 19] as [number, number, number], mira: [0, 1.7, 0] as [number, number, number], fov: 36 };
const ENCHUFE = { pos: [0, 1.5, 10] as [number, number, number], mira: [0, 1.3, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.cadieel - 2, ...ENTERO },
  { f: E.cadieel + 16, ...ENCHUFE },
  { f: E.espera - 2, ...ENCHUFE },
  { f: E.espera + 14, ...ENTERO },
  { f: DURACION, pos: [0, 2.0, 18], mira: [0, 1.7, 0], fov: 36 },
];

const estado = (frame: number): EstadoCorteLuz => {
  const pico = k(frame, [[E.vuelve + 6, 0], [E.vuelve + 24, 1], [E.riesgo + 50, 1], [E.protector, 0]]);
  const base = k(frame, [[0, 1], [E.gancho + 62, 1], [E.gancho + 70, 0], [E.vuelve + 6, 0], [E.vuelve + 24, 1.05]]);
  const tension = base + pico * (0.22 + Math.sin(frame * 0.9) * 0.1);
  return {
    frame,
    luz: k(frame, [[0, 1], [E.gancho + 62, 1], [E.gancho + 66, 0], [E.riesgo + 60, 0], [E.riesgo + 66, 1]]),
    enchufe: k(frame, [[E.cadieel + 30, 0], [E.cadieel + 58, 1]]),
    tension: pico > 0.01 || frame < E.protector ? tension : k(frame, [[E.protector, 1.05], [E.protector + 20, 0.95]]),
    medidor: 1,
    protector: k(frame, [[E.protector, 0], [E.protector + 14, 1]]),
    espera: k(frame, [[E.espera, 0], [E.espera + 70, 1], [E.riesgo + 70, 1], [E.riesgo + 80, 0]]),
  };
};

const DESTACAR = ["CADIEEL", "desenchufarlos", "minutos", "picos", "Ojo:", "protectores", "Guardalo", "mandáselo", "luz"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 62, "scratch", 0.45],
  [E.vuelve + 18, "sello", 0.45],
  [E.cadieel + 40, "pop", 0.4],
  [E.espera + 4, "tic", 0.4],
  [E.riesgo + 4, "whoosh", 0.35],
  [E.protector + 6, "ding", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const CorteLuzDesenchufar3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <CorteLuz e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.vuelve - 2} x={540} y={300}>
        Se corta la <span style={{ color: ACENTO }}>luz</span>
      </Chip>
      <Chip desde={E.vuelve + 4} hasta={E.cadieel - 2} x={540} y={300} color="#ff5a4a">
        Vuelve con <span style={{ color: "#ff8a7a" }}>picos de tensión</span>
      </Chip>
      <Chip desde={E.cadieel + 4} hasta={E.espera - 2} x={540} y={300}>
        CADIEEL · <span style={{ color: ACENTO }}>desenchufá</span>
      </Chip>
      <Chip desde={E.espera + 4} hasta={E.riesgo - 2} x={540} y={300}>
        Esperá <span style={{ color: ACENTO }}>unos minutos</span>
      </Chip>
      <Chip desde={E.riesgo + 4} hasta={E.protector - 2} x={540} y={300}>
        Baja el <span style={{ color: ACENTO }}>riesgo</span>
      </Chip>
      <Chip desde={E.protector + 4} hasta={E.ojo - 2} x={540} y={300}>
        Protector de <span style={{ color: ACENTO }}>tensión</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300}>
        Recomendación, <span style={{ color: ACENTO }}>no garantía</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Desenchufá y <span style={{ color: ACENTO }}>esperá</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que prende todo apenas vuelve la luz" />
      <Audio src={staticFile("112-corte-luz-desenchufar/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.0, 15], mira: [0, 1.7, 0], fov: 36 }];
export const Portada112: React.FC = () => (
  <Portada arriba="se corta la luz" grande="desenchufá" sello="⚡" colorSello={C.azul} numero={112}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <CorteLuz e={estadoPortadaCorteLuz()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
