import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-096-moldy-cheese/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { QuesoMoho, type EstadoQuesoMoho } from "../../kit3d/objetos/QuesoMoho";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: un bloque de queso duro con moho (izquierda) y una pila de queso rallado con moho (derecha).
// Queso duro: se marca 1 pulgada alrededor, el cuchillo corta y el trozo se separa. Rallado: cruz roja, se tira.
// Dato: USDA FSIS "Molds on Food" (vía LSU AgCenter, Clemson HGIC).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  a_veces: r.f(1),
  denso: r.f(2),
  corte: r.f(3),
  blando: r.f(4),
  debajo: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoQuesoMoho => ({
  frame: f,
  moho: k(f, 0, 14),
  zona: k(f, E.corte, E.corte + 20),
  corte: k(f, E.corte + 40, E.corte + 70),
  rallado: k(f, E.blando - 4, E.blando + 16),
  hongo: k(f, E.debajo, E.debajo + 24),
  tache: k(f, E.blando + 20, E.blando + 34),
  tilde: k(f, E.corte + 60, E.corte + 76),
});

const GENERAL: Toma = { f: 0, pos: [0, 3.4, 12.5], mira: [0, 0.9, 0], fov: 44 };
const IZQ: Toma = { f: 0, pos: [-1.7, 3.0, 11], mira: [-1.7, 0.8, 0], fov: 44 };
const DER: Toma = { f: 0, pos: [1.9, 3.0, 10], mira: [1.9, 0.6, 0], fov: 44 };

const TOMAS: Toma[] = [
  { ...IZQ, f: 0 },
  { ...GENERAL, f: E.a_veces },
  { ...IZQ, f: E.denso },
  { ...IZQ, f: E.corte },
  { ...DER, f: E.blando },
  { ...DER, f: E.debajo },
  { ...GENERAL, f: E.ojo },
  { ...GENERAL, f: E.guardalo },
  { ...GENERAL, f: E.pregunta },
  { ...GENERAL, f: DURACION },
];

const DESTACAR = ["hard", "inch", "soft", "Throw", "below", "Heads", "Save", "toss", "Send", "mold"];
const CIFRAS: [string, string][] = [["one inch", "1 inch"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.a_veces, "scratch", 0.5],
  [E.denso, "pop", 0.45],
  [E.corte + 20, "ding", 0.45],
  [E.corte + 44, "sello", 0.5],
  [E.blando + 20, "sello", 0.5],
  [E.debajo, "pop", 0.4],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const MoldyCheeseEn096: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <QuesoMoho e={estado(frame)} />
        <PisoSombra y={-0.02} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.denso} x={540} y={330} color="#ff5a5a">
        mold on cheese: <span style={{ color: ACENTO }}>cut it off?</span>
      </Chip>
      <Chip desde={E.denso} hasta={E.corte} x={540} y={330} color="#5fd2ff">
        USDA: hard cheese is <span style={{ color: ACENTO }}>dense</span>
      </Chip>
      <Chip desde={E.corte} hasta={E.blando} x={540} y={330} color="#37d67a">
        cut <span style={{ color: ACENTO }}>1 inch</span> around + below
      </Chip>
      <Chip desde={E.blando} hasta={E.debajo} x={540} y={330} color="#ff5a5a">
        soft · shredded · sliced: <span style={{ color: ACENTO }}>toss</span>
      </Chip>
      <Chip desde={E.debajo} hasta={E.ojo} x={540} y={330} color="#ffb23d">
        mold below the <span style={{ color: ACENTO }}>surface</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        don't <span style={{ color: ACENTO }}>sniff</span> moldy food
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        hard: <span style={{ color: ACENTO }}>cut 1 inch</span> · soft or shredded: <span style={{ color: ACENTO }}>toss</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        cut the mold and eat it? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the one who picks the mold off" />
      <Audio src={staticFile("en-096-moldy-cheese/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.2, 10.5], mira: [0, 0.9, 0], fov: 44 }];
export const PortadaEn096: React.FC = () => (
  <Portada arriba="Mold on your cheese?" grande="HARD: CUT 1 INCH" sello="USDA" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <QuesoMoho e={{ frame: 40, moho: 1, zona: 1, corte: 0, rallado: 1, hongo: 0, tache: 0, tilde: 0 }} />
      <PisoSombra y={-0.02} opacidad={0.25} />
    </Estudio>
  </Portada>
);
