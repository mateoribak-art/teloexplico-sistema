import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-115-wrapping-paper-fire/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { PapelChimenea, PapelVacio, type EstadoPapel } from "../../kit3d/objetos/PapelChimenea";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Your dad was wrong (Christmas morning): wrapping paper in the fireplace.
// World: a cutaway house, fireplace + flue + roof. Paper flies in, flares, embers ride up and land on the shingles.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  dad: r.f(1),
  flash: r.f(2),
  ignite: r.w(2, "ignite"),
  brasas: r.f(3),
  shingles: r.w(3, "shingles"),
  regla: r.f(4),
  never: r.w(4, "never"),
  despues: r.f(5),
  away: r.w(5, "away"),
  ojo: r.f(6),
  boxes: r.w(6, "boxes"),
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

const TOMAS: Toma[] = [
  { f: 0, pos: [0.8, 3.2, 17], mira: [0.2, 2.0, 0], fov: 34 },
  { f: E.dad + 14, pos: [1.6, 2.6, 14], mira: [0.6, 1.6, 0], fov: 34 },
  // inside the firebox
  { f: E.flash + 14, pos: [0, 2.2, 11], mira: [0, 1.4, 0], fov: 34 },
  { f: E.brasas - 2, pos: [0, 2.4, 11.5], mira: [0, 1.6, 0], fov: 34 },
  // up the flue to the roof
  { f: E.shingles, pos: [0, 5.2, 24], mira: [0, 3.7, 0], fov: 34 },
  { f: E.regla + 10, pos: [-0.8, 4.5, 25], mira: [0, 3.3, 0], fov: 34 },
  { f: E.despues + 14, pos: [1.2, 3.2, 20], mira: [0.4, 1.5, 0], fov: 34 },
  { f: E.ojo + 14, pos: [-1, 3.4, 20], mira: [-0.3, 1.5, 0], fov: 34 },
  { f: E.pregunta + 10, pos: [0, 4, 23], mira: [0, 2.5, 0], fov: 34 },
  { f: DURACION, pos: [0, 4, 24], mira: [0, 2.5, 0], fov: 34 },
];

const estado = (frame: number): EstadoPapel => ({
  frame,
  lanza: k(frame, [
    [E.gancho + 12, 0],
    [E.gancho + 60, 1],
  ]),
  flash: k(frame, [
    [E.flash, 0],
    [E.ignite + 8, 1],
    [E.regla, 0.8],
    [E.despues + 6, 0],
  ]),
  sube: k(frame, [
    [E.brasas, 0],
    [E.shingles - 4, 1],
    [E.despues - 4, 1],
    [E.despues + 4, 0],
  ]),
  techo: k(frame, [
    [E.shingles - 6, 0],
    [E.shingles + 24, 1],
    [E.despues - 4, 1],
    [E.despues + 6, 0],
  ]),
  bolsa: k(frame, [
    [E.despues + 4, 0],
    [E.away + 8, 1],
  ]),
  no: k(frame, [
    [E.boxes - 4, 0],
    [E.boxes + 8, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 8, 0],
  ]),
});

const DESTACAR = ["roof", "fire", "Dad", "ignite", "intensely", "embers", "shingles", "never", "away", "boxes", "tree", "Send", "handful"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 40, "whoosh", 0.35],
  [E.dad, "pop", 0.45],
  [E.ignite, "boing", 0.4],
  [E.brasas, "whoosh", 0.4],
  [E.shingles, "scratch", 0.35],
  [E.never, "sello", 0.5],
  [E.despues, "whoosh", 0.35],
  [E.away, "pop", 0.45],
  [E.boxes, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const WrappingPaperEn115: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <PapelChimenea e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Burning the wrap?", "Your roof could catch", "*FIRE*"]} hasta={E.dad} />
      <Chip desde={E.dad + 4} hasta={E.flash} x={540} y={340}>
        Dad: “It’s <span style={{ color: ACENTO }}>only paper</span>”
      </Chip>
      <Chip desde={E.ignite - 6} hasta={E.brasas} x={540} y={340} color={ROJO}>
        Can flare <span style={{ color: ROJO }}>suddenly</span>
      </Chip>
      <Chip desde={E.brasas + 6} hasta={E.regla} x={540} y={340} color={ROJO}>
        Embers can reach <span style={{ color: ROJO }}>your roof</span>
      </Chip>
      <Chip desde={E.never - 4} hasta={E.despues} x={540} y={340} color={ROJO}>
        <span style={{ color: ROJO, fontSize: 92 }}>NEVER</span> burn it
      </Chip>
      <Chip desde={E.despues + 4} hasta={E.ojo} x={540} y={340}>
        Clear it <span style={{ color: ACENTO }}>right after presents</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        Boxes <span style={{ color: ROJO }}>✕</span> Tree <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        Ever burned it? <span style={{ color: ACENTO }}>YES or NO</span>
      </Chip>
      <Fuente3D desde={E.flash} hasta={E.brasas} texto="CPSC" />
      <Fuente3D desde={E.brasas} hasta={E.regla} texto="Fairfax County Fire and Rescue" />
      <Fuente3D desde={E.regla} hasta={E.ojo} texto="CPSC" />
      <Fuente3D desde={E.ojo} hasta={E.pregunta} texto="Fairfax County Fire and Rescue" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to the dad with a handful of wrap"
        guardar="Save: never burn paper, boxes or the tree"
        comentar="Ever burned it? Yes or no?"
      />
      <Audio src={staticFile("en-115-wrapping-paper-fire/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 5, 24], mira: [0, 3.6, 0], fov: 34 }];
export const PortadaEn115: React.FC = () => (
  <Portada arriba="burning the wrapping paper? your roof could catch" grande="FIRE" sello="DAD WAS WRONG" colorSello={C.azul} numero={115}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PapelChimenea e={{ ...PapelVacio, frame: 40, lanza: 1, flash: 1, sube: 1, techo: 1 }} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
