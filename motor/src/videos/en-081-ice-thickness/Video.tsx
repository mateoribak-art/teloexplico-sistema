import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-081-ice-thickness/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { HieloLago, HieloLagoVacio, type EstadoHieloLago } from "../../kit3d/objetos/HieloLago";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: corte lateral de un lago congelado. Una persona camina sobre el hielo; el hielo es fino a un lado
// y grueso al otro (irregular), aparece la regla de 4 pulgadas y el hielo blanco que vale la mitad.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  mecanismo: r.f(2),
  dnr: r.f(3),
  ojo: r.f(4),
  consejo: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.2, 15.0], mira: [0, 1.6, 0], fov: 40 },
  { f: E.golpe, pos: [0, 2.2, 13.5], mira: [0, 1.6, 0], fov: 38 },
  { f: E.mecanismo, pos: [0, 1.8, 11.5], mira: [0, 1.5, 0], fov: 38 },
  { f: E.dnr, pos: [1.0, 1.7, 10.0], mira: [1.0, 1.4, 0], fov: 38 },
  { f: E.ojo, pos: [0, 2.0, 12.5], mira: [0, 1.6, 0], fov: 40 },
  { f: E.consejo, pos: [0, 2.0, 14.0], mira: [0, 1.6, 0], fov: 42 },
  { f: E.guardar, pos: [0, 2.0, 15.5], mira: [0, 1.6, 0], fov: 42 },
  { f: DURACION, pos: [0, 2.0, 15.5], mira: [0, 1.6, 0], fov: 42 },
];

const estado = (f: number): EstadoHieloLago => ({
  ...HieloLagoVacio,
  frame: f,
  irregular: k(f, E.mecanismo, E.mecanismo + 40),
  blanco: k(f, E.ojo, E.ojo + 25),
  persona: k(f, E.gancho, E.golpe + 20) * 0.5 + k(f, E.mecanismo, E.dnr) * 0.4 + k(f, E.consejo, E.guardar) * 0.1,
  grieta: k(f, E.mecanismo + 20, E.mecanismo + 45),
  regla: k(f, E.dnr, E.dnr + 20),
});

const DESTACAR = ["ice", "thick", "four", "inches", "white", "double", "Save", "Send", "Looks"];
const CIFRAS: [string, string][] = [["four", "4"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.mecanismo, "pop", 0.4],
  [E.dnr, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.consejo, "whoosh", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const IceThicknessEn081: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <HieloLago e={estado(frame)} />
        <PisoSombra y={-0.25} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        looks solid + <span style={{ color: ACENTO }}>how thick?</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.mecanismo} x={540} y={330} color="#5fd2ff">
        looks <span style={{ color: "#5fd2ff" }}>prove nothing</span>
      </Chip>
      <Chip desde={E.mecanismo + 4} hasta={E.dnr} x={540} y={330} color="#5fd2ff">
        2 ft here · <span style={{ color: "#5fd2ff" }}>1 inch</span> a few yards away
      </Chip>
      <Chip desde={E.dnr + 4} hasta={E.ojo} x={540} y={330} color="#37d67a">
        under 4 in: <span style={{ color: "#37d67a" }}>stay off</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.consejo} x={540} y={330} color="#ffb23d">
        white ice = <span style={{ color: "#ffb23d" }}>half as strong</span>
      </Chip>
      <Chip desde={E.consejo + 4} hasta={E.guardar} x={540} y={330} color="#37d67a">
        <span style={{ color: "#37d67a" }}>measure</span> first, not sure? stay on shore
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> before the first freeze
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        heard it <span style={{ color: ACENTO }}>crack</span>? yes or no
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>4 in clear ice to walk · double for white ice</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who walks out on the ice for a photo" />
      <Audio src={staticFile("en-081-ice-thickness/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.2, 11.0], mira: [0, 1.6, 0], fov: 42 }];
export const PortadaEn081: React.FC = () => (
  <Portada arriba="Frozen lake?" grande="HOW THICK IS THE ICE" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <HieloLago e={{ ...HieloLagoVacio, frame: 60, irregular: 1, grieta: 1, regla: 1, persona: 0.35 }} />
      <PisoSombra y={-0.25} opacidad={0.25} />
    </Estudio>
  </Portada>
);
