import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/127-facturas-vigilante/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Facturas, estadoPortadaFacturas, type EstadoFacturas } from "../../kit3d/objetos/Facturas";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina (receta "¿de dónde viene la palabra?"): tres facturas en tres pedestales y, sobre cada una, a quién
// se burlaría el nombre (policía, curas, militares). Al final, signos de duda. Fuentes: iProfesional 2026, La Capital.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  anarq: r.f(1),
  enumera: r.f(2),
  huelga: r.f(3),
  protesta: r.f(4),
  ojo: r.f(5),
  pregunta: r.f(6),
  cta: r.f(7),
  fin: r.fin(7),
};
// momentos dentro de la frase de la enumeración (vigilante, fraile, cañoncito)
const V1 = E.enumera + 4;
const V2 = E.enumera + 52;
const V3 = E.enumera + 100;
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

type V = [number, number, number];
const cerca = (x: number): { pos: V; mira: V; fov: number } => ({ pos: [x, 3.6, 12.5], mira: [x, 2.4, 0], fov: 40 });
const ANCHO = { pos: [0, 5, 25] as V, mira: [0, 2.2, 0] as V, fov: 40 };
const TOMAS: Toma[] = [
  { f: 0, ...cerca(-3.2) },
  { f: E.anarq - 4, ...cerca(-3.2) },
  { f: E.anarq + 16, ...ANCHO },
  { f: E.enumera - 4, ...ANCHO },
  { f: V1, ...cerca(-3.2) },
  { f: V2 - 4, ...cerca(-3.2) },
  { f: V2 + 14, ...cerca(0) },
  { f: V3 - 4, ...cerca(0) },
  { f: V3 + 14, ...cerca(3.2) },
  { f: E.huelga - 4, ...cerca(3.2) },
  { f: E.huelga + 18, ...ANCHO },
  { f: DURACION, pos: [0, 5, 31], mira: [0, 1.6, 0], fov: 40 },
];

const estado = (frame: number): EstadoFacturas => ({
  frame,
  f1: 1,
  f2: k(frame, [[E.anarq, 0], [E.anarq + 12, 1]]),
  f3: k(frame, [[E.anarq + 8, 0], [E.anarq + 20, 1]]),
  s1: k(frame, [[V1, 0], [V1 + 10, 1]]),
  s2: k(frame, [[V2, 0], [V2 + 10, 1]]),
  s3: k(frame, [[V3, 0], [V3 + 10, 1]]),
  dudas: k(frame, [[E.ojo, 0], [E.ojo + 14, 1]]),
});

const DESTACAR = ["vigilante", "vigilantes", "policía", "Bola de fraile", "curas", "Cañoncito", "militares", "anarquistas", "Ojo:", "Mandáselo", "huelga", "documentos"];
const CIFRAS: [string, string][] = [["mil ochocientos ochenta y ocho", "1888"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.anarq, "whoosh", 0.35],
  [V1, "pop", 0.4],
  [V2, "pop", 0.4],
  [V3, "pop", 0.4],
  [E.huelga, "tic", 0.4],
  [E.protesta, "ding", 0.4],
  [E.ojo, "scratch", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const Facturas3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  e.s1 = Math.max(e.s1, frame < E.enumera ? 1 : 0);
  return (
    <AbsoluteFill>
      <Estudio tono="argentina">
        <Camara tomas={TOMAS} />
        <Facturas e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Pedís un", "*VIGILANTE*", "y te burlás de la policía"]} hasta={E.anarq} />
      <Chip desde={E.anarq + 4} hasta={V1} x={540} y={300}>
        Versión de los <span style={{ color: ACENTO }}>panaderos anarquistas</span>
      </Chip>
      <Chip desde={V1 + 4} hasta={V2} x={540} y={300}>
        Vigilante = <span style={{ color: "#4f8cff" }}>policía</span>
      </Chip>
      <Chip desde={V2 + 4} hasta={V3} x={540} y={300}>
        Bola de fraile = <span style={{ color: "#f2e7c8" }}>curas</span>
      </Chip>
      <Chip desde={V3 + 4} hasta={E.huelga} x={540} y={300}>
        Cañoncito = <span style={{ color: "#7be04e" }}>militares</span>
      </Chip>
      <Chip desde={E.huelga + 4} hasta={E.protesta} x={540} y={300}>
        Huelga de panaderos · <span style={{ color: ACENTO }}>1888</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={300} color="#ff5a4a">
        Casi sin <span style={{ color: "#ff8a7a" }}>documentos</span> de época
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿Cuál <span style={{ color: ACENTO }}>pedís</span> vos?
      </Chip>
      <Fuente3D desde={E.anarq} hasta={E.ojo} texto="iProfesional, 2026 · La Capital" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que pide una docena de vigilantes"
        guardar="Guardalo: vigilante, fraile, cañoncito: la versión de 1888"
        comentar="¿Cuál pedís?"
      />
      <Audio src={staticFile("127-facturas-vigilante/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 5, 33], mira: [0, 1.6, 0], fov: 40 }];
export const Portada127: React.FC = () => (
  <Portada arriba="vigilante" grande="¿TE BURLÁS DE LA POLICÍA?" sello="LA VERSIÓN" colorSello={C.azul} numero={127}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Facturas e={estadoPortadaFacturas()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
