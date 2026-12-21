import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-109-lightning-twice/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Torre3D, type EstadoTorre } from "../../kit3d/objetos/Torre";

// Your dad was wrong #8 (escena Torre3D de 010-rayo-mismo-lugar): una nube enorme, una torre alta a la izquierda,
// una estatua sobre un cerro a la derecha y terreno llano en el medio. Los rayos caen una y otra vez en lo alto;
// al final se marca el terreno llano ("Heads up": eso no vuelve seguro ningún otro lugar). Fondo oscuro, tono noche.
// Fuentes: NWS Lightning Myths; NOAA.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  empire: r.f(2),
  alto: r.f(3),
  mismo: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], clamp);

/** destello de rayo: sube de golpe y se apaga con un parpadeo */
const destello = (frame: number, inicios: number[]) => {
  let m = 0;
  for (const f0 of inicios) {
    const d = frame - f0;
    if (d < 0 || d > 11) continue;
    const v = d < 3 ? 1 : d < 5 ? 0.35 : d < 7 ? 0.9 : 0.9 * (1 - (d - 7) / 4);
    m = Math.max(m, v);
  }
  return m;
};

const GOLPES_TORRE = [8, E.empire + 10, E.empire + 40, E.empire + 70, E.alto + 20, E.mismo + 8, E.mismo + 40];
const GOLPES_ESTATUA = [E.alto + 50, E.mismo + 24];
const GOLPES_LLANO = [E.ojo + 70];

const estado = (frame: number): EstadoTorre => ({
  frame,
  boltTorre: destello(frame, GOLPES_TORRE),
  boltEstatua: destello(frame, GOLPES_ESTATUA),
  boltLlano: destello(frame, GOLPES_LLANO),
  chispa: 0,
  cable: 0,
  llano: k(frame, E.ojo + 20, E.ojo + 32) * (1 - k(frame, E.guardar, E.guardar + 10)),
});

const ANCHO_PLANO = 34;
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.9, 14.5], mira: [0, 2.4, 0], fov: ANCHO_PLANO },
  { f: E.papa, pos: [-0.6, 2.9, 12.6], mira: [-0.7, 2.4, 0], fov: ANCHO_PLANO },
  { f: E.empire + 6, pos: [-1.0, 3.2, 11.5], mira: [-1.5, 2.9, 0], fov: 32 },
  { f: E.alto + 6, pos: [-0.5, 3.2, 12.0], mira: [-0.8, 3.0, 0], fov: ANCHO_PLANO },
  { f: E.mismo, pos: [0.4, 3.0, 12.6], mira: [0.1, 2.6, 0], fov: ANCHO_PLANO },
  { f: E.ojo + 6, pos: [0.0, 2.2, 11.0], mira: [0.0, 1.6, 0], fov: 32 },
  { f: E.guardar, pos: [0, 2.9, 14.5], mira: [0, 2.4, 0], fov: ANCHO_PLANO },
  { f: DURACION, pos: [0, 2.9, 14.5], mira: [0, 2.4, 0], fov: ANCHO_PLANO },
];

const DESTACAR = ["twice", "Empire", "State", "twenty-three", "Tall", "pointy", "alone", "thunder", "inside", "dad", "Dad", "Save", "Send"];
const CIFRAS: [string, string][] = [["twenty-three", "23"]];

const Contador: React.FC = () => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [E.empire + 8, E.empire + 50], [0, 23], clamp));
  return (
    <Chip desde={E.empire + 4} hasta={E.alto} x={540} y={330}>
      Empire State: <span style={{ color: ACENTO }}>{v}</span> hits a year
    </Chip>
  );
};

const efectos: Efecto[] = [
  [8, "pop", 0.6],
  [E.papa, "scratch", 0.4],
  [E.empire + 10, "pop", 0.5],
  [E.empire + 40, "pop", 0.5],
  [E.empire + 70, "pop", 0.5],
  [E.alto, "whoosh", 0.35],
  [E.alto + 20, "pop", 0.5],
  [E.mismo, "whoosh", 0.35],
  [E.mismo + 8, "pop", 0.5],
  [E.ojo, "sello", 0.45],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const LightningTwiceEn109: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="noche">
        <Camara tomas={TOMAS} />
        <Torre3D e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Lightning *does* strike", "the same place twice"]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.empire} x={540} y={300} color="#ff5a4a">
        Dad: "It never hits twice" <span style={{ color: "#ff8a7a" }}>wrong</span>
      </Chip>
      <Contador />
      <Chip desde={E.alto + 4} hasta={E.mismo} x={540} y={330} color="#8fe3ff">
        <span style={{ color: "#8fe3ff" }}>Tall · pointy · alone</span>
      </Chip>
      <Chip desde={E.mismo + 4} hasta={E.ojo} x={540} y={330} color="#8fe3ff">
        Same spot, <span style={{ color: "#8fe3ff" }}>again and again</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={330}>
        Hear thunder = <span style={{ color: ACENTO }}>in range</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={330}>
        Thunder? <span style={{ color: ACENTO }}>Go inside</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        Dad said it? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.empire} hasta={E.guardar} texto="National Weather Service · NOAA" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who watches storms from the yard"
        guardar="Save this: hear thunder, go inside right away"
        comentar="Did your dad say this one? Yes or no."
      />
      <Audio src={staticFile("en-109-lightning-twice/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.0, 13.0], mira: [0, 2.5, 0], fov: 34 }];
export const PortadaEn109: React.FC = () => (
  <Portada arriba="lightning" grande="Lightning never strikes twice?" sello="MYTH?" colorSello={C.azul} numero={109}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Torre3D e={{ ...estado(0), boltTorre: 1, boltEstatua: 1, boltLlano: 0 }} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
