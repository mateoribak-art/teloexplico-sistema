import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/120-filtro-aire/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { FiltroAire, estadoPortadaFiltro, type EstadoFiltro } from "../../kit3d/objetos/FiltroAire";

// Mundo: un split en la pared; su filtro de malla sale, se ve con polvo (gris), frena el aire; limpio se ve azul.
// Cuatro cubos de meses para la regla "una vez por mes". Fuente: ENERGY STAR (EPA/DOE).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  primero: r.f(2),
  segundo: r.f(3),
  cuenta: r.f(4),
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

type V = [number, number, number];
const ENTERO = { pos: [0, 3.0, 16] as V, mira: [0, 1.7, 0] as V, fov: 44 };
const CERCA = { pos: [0, 2.6, 13] as V, mira: [0, 1.6, 1] as V, fov: 42 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.primero - 2, ...ENTERO },
  { f: E.primero + 14, ...CERCA },
  { f: E.ojo - 2, ...CERCA },
  { f: E.ojo + 14, ...ENTERO },
  { f: DURACION, pos: [0, 3, 15], mira: [0, 1.7, 0], fov: 44 },
];

const estado = (frame: number): EstadoFiltro => ({
  frame,
  sale: k(frame, [[E.golpe, 0], [E.golpe + 24, 1]]),
  polvo: k(frame, [[E.golpe + 10, 0], [E.golpe + 36, 1]]),
  flujo: k(frame, [[E.primero + 6, 1], [E.primero + 40, 0.1], [E.cuenta - 4, 0.1], [E.cuenta + 20, 1]]),
  limpio: k(frame, [[E.cuenta, 0], [E.cuenta + 26, 1]]),
  meses: k(frame, [[E.ojo + 20, 0], [E.guardalo + 10, 0], [E.guardalo + 50, 4]]),
});

const DESTACAR = ["filtro", "sucio", "ENERGY", "STAR", "Ojo:", "Guardalo:", "mandáselo", "Mandáselo", "mes", "meses"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.golpe, "scratch", 0.45],
  [E.primero + 8, "tic", 0.4],
  [E.segundo + 6, "whoosh", 0.35],
  [E.cuenta + 4, "tic", 0.4],
  [E.cuenta + 28, "ding", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const FiltroAire3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <FiltroAire e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300}>
        ¿Cuándo le <span style={{ color: ACENTO }}>miraste</span> el filtro?
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.primero - 2} x={540} y={300}>
        Filtro <span style={{ color: "#ff9a3d" }}>sucio</span>
      </Chip>
      <Chip desde={E.primero + 4} hasta={E.segundo - 2} x={540} y={300} color="#ff5a4a">
        ENERGY STAR · <span style={{ color: "#ff8a7a" }}>frena el aire</span>
      </Chip>
      <Chip desde={E.segundo + 4} hasta={E.cuenta - 2} x={540} y={300} color="#ff5a4a">
        Menos aire = <span style={{ color: "#ff8a7a" }}>más energía</span>
      </Chip>
      <Chip desde={E.cuenta + 4} hasta={E.ojo - 2} x={540} y={300}>
        Revisar <span style={{ color: ACENTO }}>todos los meses</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300} color="#ff5a4a">
        En tu split: <span style={{ color: "#ff8a7a" }}>mirá el manual</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Filtro: <span style={{ color: ACENTO }}>1 vez por mes</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Última vez que lo <span style={{ color: ACENTO }}>miraste</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que prende el aire sin mirarle el filtro" />
      <Audio src={staticFile("120-filtro-aire/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3, 15], mira: [0, 1.7, 0], fov: 44 }];
export const Portada120: React.FC = () => (
  <Portada arriba="tu aire" grande="EL FILTRO" sello="❄️" colorSello={C.azul} numero={120}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <FiltroAire e={estadoPortadaFiltro()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
