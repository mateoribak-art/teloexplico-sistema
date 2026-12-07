import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-091-honey-babies/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { MielBebe, type EstadoMielBebe } from "../../kit3d/objetos/MielBebe";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: un frasco de miel sobre la mesada; entra un biberón (el bebé). Salen esporas del frasco, y al final una cruz
// roja: nada de miel antes del año. Fuentes: CDC / AAP (vía MSU Extension, UF IFAS), CDPH.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  no: r.f(1),
  esporas: r.f(2),
  toxina: r.f(3),
  cdc: r.f(4),
  incluye: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoMielBebe => ({
  frame: f,
  esporas: k(f, E.esporas, E.esporas + 20),
  cruz: k(f, E.no, E.no + 12) * (1 - k(f, E.esporas - 6, E.esporas)) + k(f, E.cdc, E.cdc + 12),
  biberon: k(f, 0, 14),
  pulso: k(f, E.gancho, E.gancho + 20) * (1 - k(f, E.no, E.no + 10)),
});

const LEJOS: Toma = { f: 0, pos: [-0.35, 3.6, 15.5], mira: [-0.35, 1.1, 0], fov: 44 };
const FRASCO: Toma = { f: 0, pos: [0.4, 2.8, 11.5], mira: [0.4, 1.2, 0], fov: 44 };

const TOMAS: Toma[] = [
  { ...LEJOS, f: 0 },
  { ...LEJOS, f: E.no },
  { ...FRASCO, f: E.esporas },
  { ...FRASCO, f: E.toxina },
  { ...LEJOS, f: E.cdc },
  { ...LEJOS, f: E.incluye },
  { ...LEJOS, f: E.ojo },
  { ...LEJOS, f: E.guardalo },
  { ...LEJOS, f: E.pregunta },
  { ...LEJOS, f: DURACION },
];

const DESTACAR = ["honey", "Don't", "spores", "botulism", "twelve", "Heads", "Save", "first", "Yes", "Send"];
const CIFRAS: [string, string][] = [["twelve months", "12 months"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.no, "scratch", 0.5],
  [E.esporas, "pop", 0.45],
  [E.cdc, "ding", 0.45],
  [E.incluye, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const HoneyBabiesEn091: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <MielBebe e={estado(frame)} />
        <PisoSombra y={-0.25} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.no} x={540} y={330} color="#ffb23d">
        a baby + <span style={{ color: ACENTO }}>honey?</span>
      </Chip>
      <Chip desde={E.no} hasta={E.toxina} x={540} y={330} color="#ff5a5a">
        honey can carry <span style={{ color: ACENTO }}>spores</span>
      </Chip>
      <Chip desde={E.toxina} hasta={E.cdc} x={540} y={330} color="#ff5a5a">
        infant <span style={{ color: ACENTO }}>botulism</span>
      </Chip>
      <Chip desde={E.cdc} hasta={E.ojo} x={540} y={330} color="#5fd2ff">
        CDC + AAP: none under <span style={{ color: ACENTO }}>12 months</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        rare · but <span style={{ color: ACENTO }}>avoidable</span>
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        no honey before <span style={{ color: ACENTO }}>age 1</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        did anyone say it's fine? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the new parent" />
      <Audio src={staticFile("en-091-honey-babies/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.35, 3.6, 13.5], mira: [-0.35, 1.1, 0], fov: 44 }];
export const PortadaEn091: React.FC = () => (
  <Portada arriba="Honey for a baby?" grande="NOT BEFORE AGE 1" sello="12 mo" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <MielBebe e={{ frame: 40, esporas: 1, cruz: 1, biberon: 1, pulso: 0 }} />
      <PisoSombra y={-0.25} opacidad={0.25} />
    </Estudio>
  </Portada>
);
