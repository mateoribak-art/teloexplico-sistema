import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-089-flood-turn-around/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Inundacion, type EstadoInundacion } from "../../kit3d/objetos/Inundacion";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: calle inundada de costado con una regla de profundidad (6, 12, 24 in). El agua sube: a 12 in el auto flota,
// a 24 in se lo lleva; a 6 in la persona se cae. Dato: NWS "Turn Around Don't Drown".

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  no: r.f(1),
  doce: r.f(2),
  dos: r.f(3),
  seis: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoInundacion => ({
  frame: f,
  agua:
    k(f, 0, E.no) * 4 +
    k(f, E.no, E.doce - 4) * 2 +
    k(f, E.doce, E.doce + 25) * 6 +
    k(f, E.dos, E.dos + 25) * 12 -
    k(f, E.seis, E.seis + 15) * 18 +
    k(f, E.guardalo, E.guardalo + 20) * 2,
  auto: k(f, E.doce + 8, E.doce + 30) * (1 - k(f, E.seis, E.seis + 12)),
  persona: k(f, E.seis + 14, E.seis + 30) * (1 - k(f, E.ojo, E.ojo + 10)),
  barricada: k(f, E.ojo, E.ojo + 14),
});

const VISTA: Toma = { f: 0, pos: [0, 2.8, 17], mira: [0, 1.2, 0], fov: 42 };
const AUTO: Toma = { f: 0, pos: [-0.8, 2.6, 14], mira: [-0.8, 1.3, 0.5], fov: 42 };
const REGLA: Toma = { f: 0, pos: [1.6, 2.4, 14], mira: [1.4, 1.2, 0.4], fov: 42 };
const PERSONA: Toma = { f: 0, pos: [1.0, 2.2, 13], mira: [1.0, 1.0, 0.9], fov: 42 };
const BARRICADA: Toma = { f: 0, pos: [-2.4, 2.4, 14], mira: [-2.6, 1.1, 1.0], fov: 42 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...REGLA, f: E.no },
  { ...AUTO, f: E.doce },
  { ...VISTA, f: E.dos },
  { ...PERSONA, f: E.seis },
  { ...BARRICADA, f: E.ojo },
  { ...REGLA, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["flooded", "deep", "twelve", "cars", "Two", "feet", "six", "knock", "barricade", "Save", "inches", "Turn", "drown", "Send"];
const CIFRAS: [string, string][] = [
  ["twelve", "12"],
  ["six", "6"],
  ["twenty-four", "24"],
  ["Two", "2"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.no, "scratch", 0.5],
  [E.doce, "ding", 0.45],
  [E.dos, "pop", 0.45],
  [E.seis, "pop", 0.45],
  [E.ojo + 4, "sello", 0.5],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const FloodTurnAroundEn089: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Inundacion e={estado(frame)} />
        <PisoSombra y={0} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.no} x={540} y={330} color="#5fd2ff">
        looks shallow? <span style={{ color: ACENTO }}>keep going?</span>
      </Chip>
      <Chip desde={E.no} hasta={E.doce} x={540} y={330} color="#ffb23d">
        can't see <span style={{ color: ACENTO }}>how deep</span>
      </Chip>
      <Chip desde={E.doce} hasta={E.dos} x={540} y={330} color="#ff5a5a">
        12 in: <span style={{ color: ACENTO }}>carries away most cars</span>
      </Chip>
      <Chip desde={E.dos} hasta={E.seis} x={540} y={330} color="#c15bff">
        2 ft: <span style={{ color: ACENTO }}>SUVs and trucks</span>
      </Chip>
      <Chip desde={E.seis} hasta={E.ojo} x={540} y={330} color="#ffb23d">
        6 in: <span style={{ color: ACENTO }}>knocks an adult over</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#37d67a">
        road may have <span style={{ color: ACENTO }}>collapsed</span>
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        6 · 12 · 24 in: <span style={{ color: ACENTO }}>turn around</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        flooded road? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who says it's only a little water" />
      <Audio src={staticFile("en-089-flood-turn-around/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.5, 2.2, 10], mira: [0, 0.9, 0], fov: 44 }];
export const PortadaEn089: React.FC = () => (
  <Portada arriba="Flooded road ahead?" grande="TURN AROUND" sello="NWS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Inundacion e={{ frame: 40, agua: 12, auto: 0.8, persona: 0, barricada: 0 }} />
      <PisoSombra y={0} opacidad={0.25} />
    </Estudio>
  </Portada>
);
