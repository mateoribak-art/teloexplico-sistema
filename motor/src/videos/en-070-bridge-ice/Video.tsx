// @ts-nocheck  (APARTADO: sin voz todavía; sacar esta línea al rescatar y registrar de nuevo en Root.tsx)
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-070-bridge-ice/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Puente, PuenteVacio, type EstadoPuente } from "../../kit3d/objetos/Puente";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: corte lateral de un camino que pasa de tierra a puente. Aire frío arriba de todo y abajo del puente,
// la tierra guarda calor, el hielo aparece primero sobre el puente; un auto cruza y patina.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  mecanismo: r.f(2),
  nws: r.f(3),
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
  { f: 0, pos: [0, 2.0, 15.0], mira: [0, 1.5, 0], fov: 40 },
  { f: E.golpe, pos: [1.0, 2.0, 13.0], mira: [1.0, 1.7, 0], fov: 38 },
  { f: E.mecanismo, pos: [0, 1.8, 14.5], mira: [0, 1.4, 0], fov: 40 },
  { f: E.nws, pos: [1.0, 1.9, 13.5], mira: [1.0, 1.6, 0], fov: 40 },
  { f: E.ojo, pos: [0, 2.0, 15.0], mira: [0, 1.5, 0], fov: 42 },
  { f: E.consejo, pos: [0, 2.0, 15.5], mira: [0, 1.5, 0], fov: 42 },
  { f: E.guardar, pos: [0, 2.0, 16.5], mira: [0, 1.5, 0], fov: 42 },
  { f: DURACION, pos: [0, 2.0, 16.5], mira: [0, 1.5, 0], fov: 42 },
];

const estado = (f: number): EstadoPuente => ({
  ...PuenteVacio,
  frame: f,
  frio: k(f, E.mecanismo, E.mecanismo + 25),
  tierra: 0,
  hielo: k(f, E.mecanismo + 40, E.nws + 20),
  auto: k(f, E.gancho, E.golpe + 40) * 0.55 + k(f, E.ojo, E.consejo + 30) * 0.45,
  freno: k(f, E.golpe + 10, E.golpe + 20) * (1 - k(f, E.mecanismo, E.mecanismo + 10)),
});

const DESTACAR = ["ice", "freeze", "freezing", "bridges", "overpasses", "slow", "Save", "Send", "Bridges"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.mecanismo, "pop", 0.4],
  [E.nws, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.consejo, "whoosh", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const BridgeIceEn070: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Puente e={estado(frame)} />
        <PisoSombra y={-0.25} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        wet road + <span style={{ color: ACENTO }}>bridge</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.mecanismo} x={540} y={330} color="#5fd2ff">
        bridges <span style={{ color: "#5fd2ff" }}>freeze first</span>
      </Chip>
      <Chip desde={E.mecanismo + 4} hasta={E.nws} x={540} y={330} color="#5fd2ff">
        cold air <span style={{ color: "#5fd2ff" }}>above + below</span>
      </Chip>
      <Chip desde={E.nws + 4} hasta={E.ojo} x={540} y={330} color="#5fd2ff">
        <span style={{ color: "#5fd2ff" }}>ice</span> before the road
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.consejo} x={540} y={330} color="#ffb23d">
        black ice is <span style={{ color: "#ffb23d" }}>often clear</span>
      </Chip>
      <Chip desde={E.consejo + 4} hasta={E.guardar} x={540} y={330} color="#37d67a">
        <span style={{ color: "#37d67a" }}>slow down</span> before the bridge
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> for a freezing morning
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        slow down, or <span style={{ color: ACENTO }}>trust the road</span>?
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>bridges ice first · slow down · no hard braking</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who drives like every road is dry" />
      <Audio src={staticFile("en-070-bridge-ice/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.0, 12.0], mira: [0, 1.5, 0], fov: 42 }];
export const PortadaEn070: React.FC = () => (
  <Portada arriba="Wet-looking bridge?" grande="IT FREEZES FIRST" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Puente e={{ ...PuenteVacio, frame: 60, frio: 1, tierra: 0, hielo: 1, auto: 0.5 }} />
      <PisoSombra y={-0.25} opacidad={0.25} />
    </Estudio>
  </Portada>
);
