import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/093-quemadura-manteca/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Quemadura, estadoPortadaQuemadura, type EstadoQuemadura } from "../../kit3d/objetos/Quemadura";

// Mundo: una mesa con un antebrazo y una zona roja de quemadura. Entra una barra de manteca que se tacha con una cruz roja;
// después una canilla le tira agua fresca a la quemadura con un contador de minutos (hasta 20); la zona se calma, y aparecen
// un anillo y dos ampollas para el "sacá anillos / no revientes". Ilustración.
// Fuentes: NHS (Burns and scalds), UNICEF.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  error: r.f(1),
  nhs: r.f(2),
  agua: r.f(3),
  ya: r.f(4),
  ropa: r.f(5),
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

const ANCHO = { pos: [0, 3.2, 12.5] as [number, number, number], mira: [-0.3, 1.5, 0] as [number, number, number], fov: 36 };
const MANTECA = { pos: [-1.0, 2.5, 9], mira: [-1.1, 1.5, 0.4] as [number, number, number], fov: 36 } as unknown as { pos: [number, number, number]; mira: [number, number, number]; fov: number };
const BRAZO = { pos: [0.5, 3.0, 9.5] as [number, number, number], mira: [0.3, 1.5, 0] as [number, number, number], fov: 36 };
const MANO = { pos: [1.7, 2.8, 10.5] as [number, number, number], mira: [1.5, 1.1, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO },
  { f: E.gancho + 40, ...ANCHO },
  { f: E.error - 2, ...MANTECA },
  { f: E.nhs - 2, ...MANTECA },
  { f: E.nhs + 16, ...ANCHO },
  { f: E.agua - 2, ...ANCHO },
  { f: E.agua + 14, ...BRAZO },
  { f: E.ropa - 2, ...BRAZO },
  { f: E.ropa + 14, ...MANO },
  { f: E.ojo - 2, ...MANO },
  { f: E.ojo + 14, ...ANCHO },
  { f: DURACION, pos: [0.6, 3.4, 11.5], mira: [-0.2, 1.4, 0], fov: 36 },
];

const estado = (frame: number): EstadoQuemadura => ({
  frame,
  rojo: k(frame, [[0, 0], [14, 1]]),
  manteca: k(frame, [[E.gancho + 18, 0], [E.gancho + 34, 1], [E.agua - 4, 1], [E.agua + 6, 0]]),
  cruz: k(frame, [[E.error, 0], [E.error + 10, 1], [E.agua - 4, 1]]),
  agua: k(frame, [[E.agua, 0], [E.agua + 12, 1], [E.ropa - 6, 1], [E.ropa + 4, 0]]),
  fresco: k(frame, [[E.agua + 12, 0], [E.ropa - 6, 1]]),
  detalle: k(frame, [[E.ropa, 0], [E.ropa + 16, 1], [E.ojo + 30, 1]]),
});

const Contador: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.round(k(frame, [[E.agua + 14, 0], [E.ropa - 4, 20]]));
  if (frame < E.agua + 14 || frame >= E.ropa + 6) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 190, color: t >= 20 ? ACENTO : "#9bd6ff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
      {t} min
    </div>
  );
};

const DESTACAR = ["manteca", "Error.", "NHS", "agua", "veinte", "ya", "ampollas", "Ojo:", "guardia", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [["veinte", "20"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.gancho + 34, "pop", 0.35],
  [E.error, "scratch", 0.45],
  [E.error + 10, "sello", 0.4],
  [E.nhs + 4, "ding", 0.4],
  [E.agua, "whoosh", 0.35],
  [E.agua + 14, "tic", 0.35],
  [E.ropa - 4, "ding", 0.5],
  [E.ropa, "pop", 0.35],
  [E.ojo, "sello", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const Quemadura3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Quemadura e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.error - 2} x={540} y={300} color="#ff5a4a">
        Quemadura: <span style={{ color: "#ff8a7a" }}>¿manteca?</span>
      </Chip>
      <Chip desde={E.nhs + 4} hasta={E.agua - 2} x={540} y={300} color="#ff5a4a">
        NHS · <span style={{ color: "#ff8a7a" }}>sin cremas ni manteca</span>
      </Chip>
      <Chip desde={E.agua + 4} hasta={E.ya - 2} x={540} y={300}>
        Agua fresca corriendo · <span style={{ color: ACENTO }}>20 minutos</span>
      </Chip>
      <Contador />
      <Chip desde={E.ya + 4} hasta={E.ropa - 2} x={540} y={300}>
        Cuanto antes · <span style={{ color: ACENTO }}>mejor</span>
      </Chip>
      <Chip desde={E.ropa + 4} hasta={E.ojo - 2} x={540} y={300}>
        Ampollas: <span style={{ color: ACENTO }}>no las revientes</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta - 2} x={540} y={300} color="#ff5a4a">
        Grande, profunda, cara o química: <span style={{ color: "#ff8a7a" }}>guardia</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que corre con la manteca" />
      <Audio src={staticFile("093-quemadura-manteca/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.8, 2.8, 9.5], mira: [-0.9, 1.2, 0], fov: 36 }];
export const Portada093: React.FC = () => (
  <Portada arriba="¿quemadura?" grande="la manteca no" sello="20 MINUTOS" colorSello={C.azul} numero={93}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Quemadura e={estadoPortadaQuemadura()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
