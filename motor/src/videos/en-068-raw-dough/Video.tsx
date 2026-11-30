import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-068-raw-dough/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { MasaCruda, MasaCrudaVacio, type EstadoMasaCruda } from "../../kit3d/objetos/MasaCruda";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: un bowl con masa de galletas en la mesada. Aparecen el trigo y la harina (cruda) con gérmenes;
// el horno los apaga y salen galletas. Mecanismo: la harina es un alimento crudo, hornear mata los gérmenes.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  harina: r.f(2),
  hornear: r.f(3),
  brote: r.f(4),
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
  { f: 0, pos: [0, 2.6, 11.5], mira: [0, 1.2, 0], fov: 40 },
  { f: E.golpe, pos: [-0.3, 2.8, 10.5], mira: [-0.2, 1.2, 0], fov: 38 },
  { f: E.harina, pos: [0.4, 2.8, 12.0], mira: [0.4, 1.3, 0], fov: 42 },
  { f: E.hornear, pos: [0.4, 2.6, 12.0], mira: [0.3, 1.2, 0.3], fov: 40 },
  { f: E.brote, pos: [0.2, 2.6, 12.5], mira: [0.2, 1.2, 0], fov: 42 },
  { f: E.ojo, pos: [0, 2.6, 12.5], mira: [0, 1.2, 0], fov: 42 },
  { f: E.guardar, pos: [0.2, 2.6, 13.5], mira: [0.2, 1.2, 0.3], fov: 42 },
  { f: DURACION, pos: [0.2, 2.6, 13.5], mira: [0.2, 1.2, 0.3], fov: 42 },
];

const estado = (f: number): EstadoMasaCruda => ({
  ...MasaCrudaVacio,
  frame: f,
  bowl: k(f, 0, 10),
  tache: k(f, E.golpe, E.golpe + 10) * (1 - k(f, E.harina, E.harina + 10)),
  trigo: k(f, E.harina, E.harina + 20),
  harina: k(f, E.harina + 15, E.harina + 35),
  germs: k(f, E.harina + 40, E.harina + 70),
  horno: k(f, E.hornear, E.hornear + 20) * (1 - k(f, E.brote - 10, E.brote)),
  mueren: k(f, E.hornear + 10, E.hornear + 45),
  galletas: k(f, E.hornear + 30, E.hornear + 55),
  tilde: k(f, E.guardar, E.guardar + 15),
});

const DESTACAR = ["raw", "flour", "Salmonella", "E.", "coli", "Baking", "bake", "Save", "Send", "FDA", "CDC"];
const CIFRAS: [string, string][] = [
  ["Sixty-three", "63"],
  ["twenty-four", "24"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.harina, "pop", 0.4],
  [E.hornear, "whoosh", 0.4],
  [E.brote, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const RawDoughEn068: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <MasaCruda e={estado(frame)} />
        <PisoSombra y={-0.02} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        tasting <span style={{ color: ACENTO }}>raw dough</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.harina} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>it's the flour too</span>
      </Chip>
      <Chip desde={E.harina + 4} hasta={E.hornear} x={540} y={330} color="#ffb23d">
        flour is a <span style={{ color: ACENTO }}>raw food</span>
      </Chip>
      <Chip desde={E.hornear + 4} hasta={E.brote} x={540} y={330} color="#37d67a">
        <span style={{ color: "#37d67a" }}>baking</span> kills germs
      </Chip>
      <Chip desde={E.brote + 4} hasta={E.ojo} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>63 sick · 24 states</span> (2016)
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={330}>
        FDA: <span style={{ color: ACENTO }}>don't taste raw dough</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> for baking season
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        dough as a kid: <span style={{ color: ACENTO }}>yes or no?</span>
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>bake first · then eat</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who eats the dough from the bowl" />
      <Audio src={staticFile("en-068-raw-dough/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 9.5], mira: [0.2, 1.2, 0], fov: 42 }];
export const PortadaEn068: React.FC = () => (
  <Portada arriba="Raw cookie dough?" grande="THE FLOUR IS RAW" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <MasaCruda e={{ ...MasaCrudaVacio, frame: 60, trigo: 1, harina: 1, germs: 1 }} />
      <PisoSombra y={-0.02} opacidad={0.25} />
    </Estudio>
  </Portada>
);
