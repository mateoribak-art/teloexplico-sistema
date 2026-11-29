import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-066-oven-heat/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { HornoCO, HornoCOVacio, type EstadoHornoCO } from "../../kit3d/objetos/HornoCO";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: una cocina con el horno a gas abierto para "calentar"; el monóxido (nube roja) se acumula y llega al cuarto;
// al final aparece una alarma de CO sobre la cama. CDC.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  cdc: r.f(2),
  riesgo: r.f(3),
  signos: r.f(4),
  alarma: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const TOMAS: Toma[] = [
  { f: 0, pos: [-2.0, 2.0, 11.0], mira: [-2.0, 0.8, 0], fov: 40 },
  { f: E.golpe, pos: [-2.0, 1.8, 9.5], mira: [-2.0, 0.8, 0], fov: 38 },
  { f: E.cdc, pos: [-1.0, 2.4, 13.0], mira: [-1.0, 1.0, 0], fov: 40 },
  { f: E.riesgo, pos: [0.5, 2.6, 15.5], mira: [0.5, 1.0, 0], fov: 42 },
  { f: E.signos, pos: [2.2, 2.4, 13.5], mira: [2.2, 0.8, 0], fov: 40 },
  { f: E.alarma, pos: [3.4, 2.8, 12.5], mira: [3.4, 1.3, 0], fov: 40 },
  { f: E.guardar, pos: [1.2, 3.0, 17.0], mira: [1.2, 1.0, 0], fov: 42 },
  { f: DURACION, pos: [1.2, 3.0, 17.0], mira: [1.2, 1.0, 0], fov: 42 },
];

const estado = (f: number): EstadoHornoCO => ({
  ...HornoCOVacio,
  frame: f,
  co: k(f, E.golpe, E.riesgo + 40),
  sintomas: k(f, E.signos, E.signos + 20) * (1 - k(f, E.alarma + 20, E.alarma + 40)),
  alarma: k(f, E.alarma, E.alarma + 20),
});

const DESTACAR = ["gas", "oven", "Don't", "never", "carbon", "monoxide", "flu", "alarm", "sleep", "Save", "Send"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.cdc, "pop", 0.4],
  [E.riesgo, "whoosh", 0.35],
  [E.signos, "pop", 0.4],
  [E.alarma, "sello", 0.5],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const OvenHeatEn066: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <HornoCO e={estado(frame)} />
        <PisoSombra y={-0.25} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        gas oven open <span style={{ color: ACENTO }}>to heat the kitchen</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.cdc} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>don't do that</span>
      </Chip>
      <Chip desde={E.cdc + 4} hasta={E.riesgo} x={540} y={330} color="#ff5a4a">
        CDC: <span style={{ color: "#ff8a7a" }}>never heat with a gas oven</span>
      </Chip>
      <Chip desde={E.riesgo + 4} hasta={E.signos} x={540} y={330} color="#ff5a4a">
        risk: <span style={{ color: "#ff8a7a" }}>carbon monoxide</span>
      </Chip>
      <Chip desde={E.signos + 4} hasta={E.alarma} x={540} y={330} color="#ffb23d">
        flu-like: <span style={{ color: ACENTO }}>headache · dizzy</span>
      </Chip>
      <Chip desde={E.alarma + 4} hasta={E.guardar} x={540} y={330} color="#5fd2ff">
        CO alarm near <span style={{ color: "#5fd2ff" }}>every bedroom</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> for the next cold snap
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        how many <span style={{ color: ACENTO }}>CO alarms</span> at home?
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>no oven heat · CO alarms</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who heats the apartment with the oven" />
      <Audio src={staticFile("en-066-oven-heat/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-2.0, 2.0, 9.5], mira: [-2.0, 0.9, 0], fov: 42 }];
export const PortadaEn066: React.FC = () => (
  <Portada arriba="Freezing at home?" grande="NOT THE GAS OVEN" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <HornoCO e={{ ...HornoCOVacio, frame: 60, co: 1 }} />
      <PisoSombra y={-0.25} opacidad={0.25} />
    </Estudio>
  </Portada>
);
