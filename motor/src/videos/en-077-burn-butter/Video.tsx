// @ts-nocheck (apartado: sin voz; al rescatar, sacar esto y registrar en Root.tsx)
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-077-burn-butter/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Quemadura, estadoPortadaQuemadura, type EstadoQuemadura } from "../../kit3d/objetos/Quemadura";

// Adaptación de 093-quemadura-manteca: antebrazo con zona roja, barra de manteca tachada, canilla con contador (10 min),
// y al final el "heads up". Fondo oscuro. Fuentes: Mayo Clinic (Burns: First aid; Treating burns), American Red Cross.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  mayo: r.f(2),
  agua: r.f(3),
  frio: r.f(4),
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

const ANCHO = { pos: [0, 3.2, 12.5] as [number, number, number], mira: [-0.3, 1.5, 0] as [number, number, number], fov: 36 };
const MANTECA = { pos: [-1.0, 2.5, 9] as [number, number, number], mira: [-1.1, 1.5, 0.4] as [number, number, number], fov: 36 };
const BRAZO = { pos: [0.5, 3.0, 9.5] as [number, number, number], mira: [0.3, 1.5, 0] as [number, number, number], fov: 36 };
const MANO = { pos: [1.7, 2.8, 10.5] as [number, number, number], mira: [1.5, 1.1, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO },
  { f: E.gancho + 40, ...ANCHO },
  { f: E.golpe - 2, ...MANTECA },
  { f: E.mayo + 30, ...MANTECA },
  { f: E.mayo + 50, ...ANCHO },
  { f: E.agua - 2, ...ANCHO },
  { f: E.agua + 14, ...BRAZO },
  { f: E.frio + 10, ...BRAZO },
  { f: E.ojo - 2, ...BRAZO },
  { f: E.ojo + 14, ...MANO },
  { f: E.guardar - 2, ...MANO },
  { f: E.guardar + 14, ...ANCHO },
  { f: DURACION, pos: [0.6, 3.4, 11.5], mira: [-0.2, 1.4, 0], fov: 36 },
];

const estado = (frame: number): EstadoQuemadura => ({
  frame,
  rojo: k(frame, [[0, 0], [14, 1]]),
  manteca: k(frame, [[E.gancho + 18, 0], [E.gancho + 34, 1], [E.agua - 4, 1], [E.agua + 6, 0]]),
  cruz: k(frame, [[E.golpe, 0], [E.golpe + 10, 1], [E.agua - 4, 1]]),
  agua: k(frame, [[E.agua, 0], [E.agua + 12, 1], [E.ojo - 6, 1], [E.ojo + 4, 0]]),
  fresco: k(frame, [[E.agua + 12, 0], [E.frio, 1]]),
  detalle: k(frame, [[E.ojo, 0], [E.ojo + 16, 1], [E.pregunta, 1]]),
});

const Contador: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.round(k(frame, [[E.agua + 14, 0], [E.frio - 4, 15]]));
  if (frame < E.agua + 14 || frame >= E.ojo - 4) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 190, color: t >= 15 ? ACENTO : "#9bd6ff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
      {t} min
    </div>
  );
};

const DESTACAR = ["butter", "backwards.", "Red", "cool", "fifteen", "ice", "Heads", "Save", "Send"];
const CIFRAS: [string, string][] = [["ten to fifteen", "10 to 15"], ["three", "3"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.gancho + 34, "pop", 0.35],
  [E.golpe, "scratch", 0.45],
  [E.golpe + 10, "sello", 0.4],
  [E.mayo + 4, "ding", 0.4],
  [E.agua, "whoosh", 0.35],
  [E.agua + 14, "tic", 0.35],
  [E.frio - 4, "ding", 0.5],
  [E.ojo, "sello", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const QuemaduraEn077: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio fov={36}>
        <Camara tomas={TOMAS} />
        <Quemadura e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300} color="#ff5a4a">
        Burn: <span style={{ color: "#ff8a7a" }}>grab the butter?</span>
      </Chip>
      <Chip desde={E.mayo + 4} hasta={E.agua - 2} x={540} y={300} color="#ff5a4a">
        Red Cross · <span style={{ color: "#ff8a7a" }}>no butter or oil</span>
      </Chip>
      <Chip desde={E.agua + 4} hasta={E.frio - 2} x={540} y={300}>
        Cool running water · <span style={{ color: ACENTO }}>10 to 15 min</span>
      </Chip>
      <Contador />
      <Chip desde={E.frio + 4} hasta={E.ojo - 2} x={540} y={300}>
        Cool, <span style={{ color: ACENTO }}>not cold</span> · no ice
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar - 2} x={540} y={300} color="#ff5a4a">
        Deep, over 3 in, face, hands, feet, groin: <span style={{ color: "#ff8a7a" }}>get help</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Save: <span style={{ color: ACENTO }}>cool water, 10 to 15 min</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        What did <span style={{ color: ACENTO }}>your family</span> use?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who reaches for the butter" />
      <Audio src={staticFile("en-077-burn-butter/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.8, 2.8, 9.5], mira: [-0.9, 1.2, 0], fov: 36 }];
export const PortadaEn077: React.FC = () => (
  <Portada arriba="burned your hand?" grande="skip the butter" sello="COOL WATER" colorSello={C.azul} numero={77}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Quemadura e={estadoPortadaQuemadura()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
