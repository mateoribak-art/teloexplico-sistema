// @ts-nocheck
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-079-fireplace-ashes/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Cenizas, CenizasVacio, type EstadoCenizas } from "../../kit3d/objetos/Cenizas";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: chimenea de frente con la pila de cenizas. Las brasas brillan escondidas adentro de la pila (días);
// la solución: balde metálico con tapa, afuera, a 10 pies de la casa, y esperar días antes de tirarlas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  mecanismo: r.f(2),
  usfa: r.f(3),
  espera: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const TOMAS: Toma[] = [
  { f: 0, pos: [1.5, 2.6, 10.5], mira: [0, 1.6, 0], fov: 40 },
  { f: E.golpe, pos: [0.5, 1.6, 7.5], mira: [0, 0.9, 0.3], fov: 38 },
  { f: E.mecanismo, pos: [0.3, 1.4, 6.5], mira: [0, 0.7, 0.3], fov: 36 },
  { f: E.usfa, pos: [1.5, 2.4, 11.0], mira: [0.5, 1.0, 0.5], fov: 44 },
  { f: E.espera, pos: [0, 2.6, 12.5], mira: [0, 1.4, 0], fov: 44 },
  { f: E.ojo, pos: [0, 2.8, 12.5], mira: [0, 1.6, 0], fov: 44 },
  { f: E.guardar, pos: [0, 2.8, 13.5], mira: [0, 1.8, 0], fov: 44 },
  { f: DURACION, pos: [0, 2.8, 13.5], mira: [0, 1.8, 0], fov: 44 },
];

const estado = (f: number): EstadoCenizas => ({
  ...CenizasVacio,
  frame: f,
  brasas: k(f, E.golpe, E.golpe + 12) * (1 - k(f, E.guardar - 2, E.guardar)) * 0 + k(f, E.golpe, E.golpe + 12),
  balde: k(f, E.usfa, E.usfa + 14),
  tapa: k(f, E.usfa + 14, E.usfa + 28),
  casa: k(f, E.usfa + 28, E.usfa + 48),
  dias: k(f, E.espera, E.espera + 30),
  tilde: k(f, E.guardar, E.guardar + 12),
});

const DESTACAR = ["hot", "ashes", "days", "metal", "outside", "feet", "week", "Save", "Send", "Heads"];
const CIFRAS: [string, string][] = [["ten", "10"], ["seven", "7"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.mecanismo + 10, "pop", 0.4],
  [E.usfa, "sello", 0.5],
  [E.espera, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const FireplaceAshesEn079: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Cenizas e={estado(frame)} />
        <PisoSombra y={-0.05} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        morning-after <span style={{ color: ACENTO }}>ashes</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.mecanismo} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>still hot</span>
      </Chip>
      <Chip desde={E.mecanismo + 4} hasta={E.usfa} x={540} y={330} color="#ff5a4a">
        embers hide · hot for <span style={{ color: "#ff8a7a" }}>days</span>
      </Chip>
      <Chip desde={E.usfa + 4} hasta={E.espera} x={540} y={330}>
        <span style={{ color: ACENTO }}>USFA:</span> metal container · outside · <span style={{ color: ACENTO }}>10 ft</span>
      </Chip>
      <Chip desde={E.espera + 4} hasta={E.ojo} x={540} y={330} color="#ffb23d">
        wait <span style={{ color: "#ffb23d" }}>days</span> · one county says 7+
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={330} color="#ffb23d">
        wait time <span style={{ color: "#ffb23d" }}>varies</span> · check your fire dept
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> for the next cold night
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        how many days <span style={{ color: ACENTO }}>do you wait?</span>
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>metal · outside · 10 ft</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who dumps ashes in a plastic trash can" />
      <Audio src={staticFile("en-079-fireplace-ashes/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [2.0, 2.8, 12.0], mira: [0.4, 1.4, 0], fov: 42 }];
export const PortadaEn079: React.FC = () => (
  <Portada arriba="Fireplace ashes?" grande="STILL HOT" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Cenizas e={{ ...CenizasVacio, frame: 40, brasas: 1, balde: 1, tapa: 1 }} />
      <PisoSombra y={-0.05} opacidad={0.25} />
    </Estudio>
  </Portada>
);
