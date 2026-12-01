import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/094-ducha-bidones/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Ducha, estadoPortadaDucha, type EstadoDucha } from "../../kit3d/objetos/Ducha";

// Mundo: un baño con una ducha que tira un chorro. Delante aparecen cinco bidones de 20 litros que se llenan de a uno
// (contador de litros hasta 100); después un balde de 10 litros bajo el chorro que se llena en un minuto (contador de segundos).
// Fuente: ERAS (Presidencia de la Nación). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  bid: r.f(1),
  eras: r.f(2),
  rango: r.f(3),
  balde: r.f(4),
  cuenta: r.f(5),
  ojo: r.f(6),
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

const ANCHO_T = { pos: [0, 3.0, 12.5] as [number, number, number], mira: [0, 2.2, 0] as [number, number, number], fov: 36 };
const FILA = { pos: [0, 2.2, 12.8] as [number, number, number], mira: [0, 1.6, 0.4] as [number, number, number], fov: 36 };
const BALDE = { pos: [0.3, 2.6, 8.6] as [number, number, number], mira: [0, 1.7, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO_T },
  { f: E.gancho + 40, ...ANCHO_T },
  { f: E.bid - 2, ...ANCHO_T },
  { f: E.bid + 16, ...FILA },
  { f: E.eras + 20, ...FILA },
  { f: E.rango - 2, ...FILA },
  { f: E.rango + 14, ...ANCHO_T },
  { f: E.balde - 2, ...ANCHO_T },
  { f: E.balde + 14, ...BALDE },
  { f: E.ojo - 2, ...BALDE },
  { f: E.ojo + 14, ...ANCHO_T },
  { f: DURACION, pos: [0.4, 3.2, 11.8], mira: [0, 2.0, 0], fov: 36 },
];

const FIN_BID = E.bid + 70;
const FIN_CUENTA = E.cuenta + 66;

const estado = (frame: number): EstadoDucha => ({
  frame,
  agua: k(frame, [[0, 0], [10, 1]]),
  bidones: k(frame, [[E.bid + 8, 0], [FIN_BID, 5]]),
  vis: k(frame, [[E.bid, 0], [E.bid + 12, 1], [E.balde - 6, 1], [E.balde + 4, 0]]),
  balde: k(frame, [[E.balde - 2, 0], [E.balde + 10, 1], [E.ojo + 40, 1], [E.pregunta, 0]]),
  nivel: k(frame, [[E.cuenta + 2, 0], [FIN_CUENTA, 1]]),
});

const Litros: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < E.bid + 8 || frame >= E.rango - 2) return null;
  const l = Math.round(k(frame, [[E.bid + 8, 0], [FIN_BID, 100]]));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 190, color: l >= 100 ? ACENTO : "#9bd6ff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
      {l} L
    </div>
  );
};

const Segundos: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < E.cuenta + 2 || frame >= E.ojo - 2) return null;
  const s = Math.round(k(frame, [[E.cuenta + 2, 0], [FIN_CUENTA, 60]]));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 190, color: s >= 60 ? ACENTO : "#9bd6ff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
      {s} s
    </div>
  );
};

const DESTACAR = ["cien", "bidones", "ERAS", "caudal", "balde", "minuto", "diez", "Ojo:", "rango", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [["cien", "100"], ["cinco", "5"], ["veinte", "20"], ["cincuenta", "50"], ["diez", "10"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.bid, "whoosh", 0.35],
  [E.bid + 12, "tic", 0.35],
  [FIN_BID, "ding", 0.5],
  [E.eras + 4, "ding", 0.4],
  [E.rango, "pop", 0.35],
  [E.balde, "whoosh", 0.35],
  [E.cuenta + 2, "tic", 0.35],
  [FIN_CUENTA, "ding", 0.5],
  [E.ojo, "sello", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const Ducha3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Ducha e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.bid - 2} x={540} y={300}>
        Ducha de 5 min · <span style={{ color: ACENTO }}>hasta 100 L</span>
      </Chip>
      <Litros />
      <Chip desde={E.bid + 4} hasta={E.eras - 2} x={540} y={300}>
        5 bidones de <span style={{ color: ACENTO }}>20 L</span>
      </Chip>
      <Chip desde={E.eras + 4} hasta={E.rango - 2} x={540} y={300}>
        ERAS · <span style={{ color: ACENTO }}>50 a 100 litros</span>
      </Chip>
      <Chip desde={E.rango + 4} hasta={E.balde - 2} x={540} y={300}>
        ¿Abajo o <span style={{ color: ACENTO }}>arriba</span> del rango?
      </Chip>
      <Chip desde={E.balde + 4} hasta={E.cuenta - 2} x={540} y={300}>
        Balde de <span style={{ color: ACENTO }}>10 litros</span>
      </Chip>
      <Segundos />
      <Chip desde={E.cuenta + 70} hasta={E.ojo - 2} x={540} y={300}>
        1 minuto = <span style={{ color: ACENTO }}>10 L por minuto</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta - 2} x={540} y={300} color="#ff5a4a">
        Es un rango: <span style={{ color: "#ff8a7a" }}>cada ducha da distinto</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que se queda veinte minutos bajo el agua" />
      <Audio src={staticFile("094-ducha-bidones/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 10.5], mira: [0, 2.0, 0], fov: 36 }];
export const Portada094: React.FC = () => (
  <Portada arriba="tu ducha de 5 min" grande="cinco bidones" sello="100 LITROS" colorSello={C.azul} numero={94}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Ducha e={estadoPortadaDucha()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
