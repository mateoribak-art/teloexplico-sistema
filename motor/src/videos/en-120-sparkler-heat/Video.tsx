import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-120-sparkler-heat/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Estrellita, estadoPortadaEstrellita, type EstadoEstrellita } from "../../kit3d/objetos/Estrellita";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// New Year's Eve, "Your dad was wrong": the sparkler you hand a little kid.
// World: kid with a sparkler, temperature columns vs. boiling water, melting metal, the hot wire,
// a bucket of water and a hand under the tap. Sources on screen only (adapted from 140).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  agua: r.f(1),
  derretir: r.w(1, "sparkler"),
  adentro: r.f(2),
  aunque: r.w(2, "after"),
  chicos: r.f(3),
  niuna: r.w(3, "Not"),
  usadas: r.f(4),
  balde: r.w(4, "bucket"),
  piso: r.w(4, "ground"),
  quema: r.f(5),
  manteca: r.w(5, "butter"),
  pregunta: r.f(6),
  cta: r.f(7),
  fin: r.fin(7),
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
/** Presence of an object between two moments. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 3, 0],
    [a + 5, 1],
    [b - 3, 1],
    [b + 2, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.8, 14.5], mira: [0, 1.75, 0], fov: 34 },
  { f: E.agua - 4, pos: [-1, 2.8, 12], mira: [-0.1, 1.7, 0], fov: 34 },
  { f: E.agua + 12, pos: [0, 2.6, 14], mira: [0, 1.7, 0], fov: 34 },
  { f: E.derretir - 4, pos: [0.6, 2.4, 13.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.derretir + 12, pos: [-1.5, 3, 12], mira: [0, 1.4, 0], fov: 34 },
  { f: E.adentro - 4, pos: [-1, 2.8, 11.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.adentro + 12, pos: [1.4, 2.6, 11.5], mira: [0, 1.8, 0], fov: 34 },
  { f: E.chicos - 4, pos: [-1.4, 2.8, 10.5], mira: [0, 1.9, 0], fov: 34 },
  { f: E.chicos + 12, pos: [0, 3, 14.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.usadas - 4, pos: [1.4, 3, 14], mira: [0, 1.6, 0], fov: 34 },
  { f: E.usadas + 12, pos: [0, 5, 13], mira: [0, 1.5, 0], fov: 34 },
  { f: E.quema - 4, pos: [0, 6, 12], mira: [0, 1.2, 0], fov: 34 },
  { f: E.quema + 12, pos: [0, 3.2, 13.5], mira: [-0.1, 1.6, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [-1.4, 3.4, 12.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 2.8, 13.5], mira: [0, 1.7, 0], fov: 34 },
  { f: DURACION, pos: [0, 2.6, 13], mira: [0, 1.7, 0], fov: 34 },
];

const estado = (frame: number): EstadoEstrellita => ({
  frame,
  nene: k(frame, [
    [E.agua - 4, 1],
    [E.agua + 3, 0],
    [E.chicos - 3, 0],
    [E.chicos + 5, 1],
    [E.usadas - 3, 1],
    [E.usadas + 2, 0],
    [E.pregunta - 3, 0],
    [E.pregunta + 5, 1],
  ]),
  lejos: k(frame, [
    [E.chicos + 12, 0],
    [E.niuna - 2, 1],
    [E.usadas + 4, 1],
    [E.usadas + 5, 0],
  ]),
  tacha: 0,
  bengala: entre(frame, E.adentro, E.chicos),
  consumo: k(frame, [
    [E.adentro, 0.1],
    [E.aunque, 0.75],
    [E.chicos, 0.75],
    [E.chicos + 1, 0.15],
  ]),
  chispas: k(frame, [
    [E.aunque - 4, 1],
    [E.aunque + 10, 0],
    [E.chicos - 4, 0],
    [E.chicos, 1],
  ]),
  alambre: k(frame, [
    [E.adentro + 10, 0],
    [E.adentro + 24, 1],
    [E.chicos - 2, 1],
    [E.chicos, 0],
  ]),
  columnas: entre(frame, E.agua, E.derretir),
  sube: k(frame, [
    [E.agua + 4, 0],
    [E.agua + 34, 1],
  ]),
  metal: entre(frame, E.derretir, E.adentro),
  derrite: k(frame, [
    [E.derretir + 4, 0],
    [E.adentro - 6, 1],
  ]),
  balde: entre(frame, E.usadas, E.piso),
  cae: k(frame, [
    [E.usadas + 6, 0],
    [E.balde + 8, 1],
  ]),
  piso: entre(frame, E.piso, E.quema),
  canilla: entre(frame, E.quema, E.pregunta),
  manteca: entre(frame, E.manteca, E.pregunta),
});

const DESTACAR = ["kid", "two", "thousand", "water", "melt", "metals", "wire", "hot", "wrong", "never", "bucket", "ground", "cool", "butter", "ice", "uncle"];
const CIFRAS: [string, string][] = [
  ["two thousand degrees", "2,000 °F"],
  ["two hundred twelve", "212 °F"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 40, "pop", 0.35],
  [E.gancho + 100, "tic", 0.4],
  [E.agua, "whoosh", 0.35],
  [E.agua + 20, "tic", 0.45],
  [E.derretir, "boing", 0.3],
  [E.adentro, "whoosh", 0.35],
  [E.aunque + 8, "scratch", 0.4],
  [E.chicos, "whoosh", 0.35],
  [E.niuna, "sello", 0.5],
  [E.usadas, "whoosh", 0.35],
  [E.balde + 6, "burbuja", 0.6],
  [E.piso, "error", 0.35],
  [E.quema, "whoosh", 0.35],
  [E.quema + 20, "ding", 0.35],
  [E.manteca, "error", 0.35],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const SparklerHeatEn120: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <Estrellita e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["The sparkler you", "hand a kid burns at", "*2,000 °F*"]} hasta={E.agua - 4} />
      <Chip desde={E.agua + 4} hasta={E.derretir} x={320} y={940} color="#4fc4ff">
        Water boils: <span style={{ color: "#4fc4ff" }}>212 °F</span>
      </Chip>
      <Chip desde={E.agua + 24} hasta={E.derretir} x={770} y={430} color={ROJO}>
        <span style={{ color: ROJO, fontSize: 72 }}>≈2,000 °F</span>
      </Chip>
      <Chip desde={E.derretir + 4} hasta={E.adentro} x={540} y={340} color={ROJO}>
        Can melt <span style={{ color: ACENTO }}>some metals</span>
      </Chip>
      <Chip desde={E.adentro + 6} hasta={E.aunque} x={540} y={340}>
        Inside: a <span style={{ color: ACENTO }}>wire</span>
      </Chip>
      <Chip desde={E.aunque + 4} hasta={E.chicos} x={540} y={340} color={ROJO}>
        No sparks, <span style={{ color: ROJO }}>STILL HOT</span>
      </Chip>
      <Chip desde={E.chicos + 6} hasta={E.usadas} x={540} y={340} color={ROJO}>
        Young kids: <span style={{ color: ROJO }}>NEVER ✕</span>
      </Chip>
      <Chip desde={E.balde} hasta={E.piso} x={540} y={340} color={VERDE}>
        Used → <span style={{ color: VERDE }}>bucket of water ✓</span>
      </Chip>
      <Chip desde={E.piso + 2} hasta={E.quema} x={540} y={340} color={ROJO}>
        On the ground <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.quema + 8} hasta={E.pregunta} x={540} y={340} color={VERDE}>
        Burn → <span style={{ color: VERDE }}>cool running water</span>
      </Chip>
      <Chip desde={E.manteca + 2} hasta={E.pregunta} x={540} y={480} color={ROJO}>
        No butter, no ice <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        Sparklers as a kid? <span style={{ color: VERDE }}>YES</span> or <span style={{ color: ROJO }}>NO</span>
      </Chip>
      <Fuente3D desde={E.gancho + 60} hasta={E.usadas} texto="CPSC · NY DHSES" />
      <Fuente3D desde={E.usadas} hasta={E.quema} texto="NY DHSES" />
      <Fuente3D desde={E.quema} hasta={E.pregunta} texto="Mayo Clinic" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to the sparkler uncle"
        guardar="Save: used sparklers go in water"
        comentar="Sparklers as a kid? Yes or no"
      />
      <Audio src={staticFile("en-120-sparkler-heat/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3, 13.5], mira: [0, 2.2, 0], fov: 34 }];
export const PortadaEn120: React.FC = () => (
  <Portada arriba="the sparkler you hand a kid burns at" grande="2,000 °F" sello="DAD WAS WRONG" colorSello={C.azul} numero={120}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Estrellita e={estadoPortadaEstrellita()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
