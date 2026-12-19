import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/131-mango-gamba-luca-palo/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { EscaleraPlata, estadoPortadaEscaleraPlata, type EstadoEscaleraPlata } from "../../kit3d/objetos/EscaleraPlata";

// Mundo: escalera de cuatro columnas (mango, gamba, luca, palo) sobre un piso oscuro. Cada columna sube cuando la voz
// la nombra y brilla mientras se habla de ella. Fuentes: Billiken, La Nación, Wikipedia.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  mango: r.f(1),
  gamba: r.f(2),
  luca: r.f(3),
  palo: r.f(4),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

type V = [number, number, number];
const ENTERO = { pos: [0, 4.2, 15] as V, mira: [0, 2.0, 0] as V, fov: 40 };
const IZQ = { pos: [-3.2, 2.2, 8.5] as V, mira: [-2.8, 1.0, 0] as V, fov: 38 };
const CENTRO = { pos: [0.4, 2.8, 9.5] as V, mira: [0.4, 1.6, 0] as V, fov: 38 };
const DER = { pos: [3.4, 3.6, 10.5] as V, mira: [3.2, 2.4, 0] as V, fov: 38 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.mango - 2, ...ENTERO },
  { f: E.mango + 12, ...IZQ },
  { f: E.luca - 2, ...CENTRO },
  { f: E.palo - 2, ...DER },
  { f: E.ojo, ...ENTERO },
  { f: DURACION, pos: [0, 4.0, 14], mira: [0, 2.0, 0], fov: 40 },
];

const estado = (frame: number): EstadoEscaleraPlata => ({
  frame,
  mango: k(frame, [[E.mango, 0], [E.mango + 14, 1]]),
  gamba: k(frame, [[E.gamba, 0], [E.gamba + 14, 1]]),
  luca: k(frame, [[E.luca, 0], [E.luca + 14, 1]]),
  palo: k(frame, [[E.palo, 0], [E.palo + 16, 1]]),
  foco:
    frame < E.mango ? 3 : frame < E.gamba ? 1 : frame < E.luca ? 2 : frame < E.palo ? 3 : frame < E.ojo ? 4 : 0,
});

const DESTACAR = ["luca", "mango", "gamba", "palo", "Ojo:", "Guardalo:", "Mandáselo", "millón", "mil", "cien", "uno"];
const CIFRAS: [string, string][] = [
  ["cien pesos", "100 pesos"],
  ["son mil", "son 1.000"],
  ["luca mil", "luca 1.000"],
  ["gamba cien", "gamba 100"],
  ["mango uno", "mango 1"],
  ["un millón", "1.000.000"],
  ["diez veces", "10 veces"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.mango + 6, "pop", 0.4],
  [E.gamba + 2, "pop", 0.4],
  [E.luca + 2, "pop", 0.4],
  [E.palo + 2, "ding", 0.5],
  [E.ojo + 4, "scratch", 0.45],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const MangoGambaLucaPalo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="plata">
        <Camara tomas={TOMAS} />
        <EscaleraPlata e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["«Una luca»", "no son *CIEN*", "pesos"]} hasta={E.mango} />
      <Chip desde={E.mango + 4} hasta={E.gamba} x={540} y={300}>
        Mango · <span style={{ color: ACENTO }}>$1</span>
      </Chip>
      <Chip desde={E.gamba + 4} hasta={E.luca} x={540} y={300}>
        Gamba · <span style={{ color: "#4aa3ff" }}>$100</span>
      </Chip>
      <Chip desde={E.luca + 4} hasta={E.palo} x={540} y={300}>
        Luca · <span style={{ color: "#f2c94c" }}>$1.000</span>
      </Chip>
      <Chip desde={E.palo + 4} hasta={E.ojo} x={540} y={300}>
        Palo · <span style={{ color: "#7bd88f" }}>$1.000.000</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={300} color="#ff5a4a">
        Origen <span style={{ color: "#ff8a7a" }}>sin confirmar</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={300}>
        1 · 100 · <span style={{ color: ACENTO }}>1.000</span> · 1.000.000
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿<span style={{ color: ACENTO }}>Mango, gamba, luca o palo</span>?
      </Chip>
      <Fuente3D desde={E.mango} hasta={E.ojo} texto="Billiken · La Nación" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que dice «son dos lucas» y nunca aclara de qué habla"
        guardar="Guardalo: mango 1, gamba 100, luca 1.000, palo 1.000.000"
        comentar="¿Mango, gamba, luca o palo?"
      />
      <Audio src={staticFile("131-mango-gamba-luca-palo/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 4.0, 14], mira: [0, 2.0, 0], fov: 40 }];
export const Portada131: React.FC = () => (
  <Portada arriba="una luca" grande="¿CUÁNTO ES?" sello="MANGO · GAMBA · PALO" colorSello={C.azul} numero={131}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscaleraPlata e={estadoPortadaEscaleraPlata()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
