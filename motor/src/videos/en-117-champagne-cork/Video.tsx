import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-117-champagne-cork/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { BotellaCorcho, estadoPortadaCorcho, type EstadoCorcho } from "../../kit3d/objetos/BotellaCorcho";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// New Year's Eve (adapted from 135-corcho-sidra): how to open champagne without hurting an eye.
// World: one bottle seen from the inside; pressure pushes the cork.
// Source: American Academy of Ophthalmology, on screen only.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  presion: r.f(1),
  mph: r.f(2),
  tibia: r.f(3),
  agitada: r.w(3, "Shaken"),
  frio: r.f(4),
  alambre: r.f(5),
  trapo: r.f(6),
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

const MIRA: [number, number, number] = [0, 0.7, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0.6, 0.9, 19], mira: [0.6, 0.9, 0], fov: 34 },
  { f: E.presion - 4, pos: [0.6, 0.9, 18], mira: [0.6, 0.9, 0], fov: 34 },
  { f: E.presion + 10, pos: [-1.2, 0.6, 14], mira: [0, 0.4, 0], fov: 34 },
  { f: E.mph - 4, pos: [-0.8, 0.8, 14], mira: [0, 0.5, 0], fov: 34 },
  { f: E.mph + 8, pos: [0, 1.6, 20], mira: [0, 1.6, 0], fov: 34 },
  { f: E.tibia + 10, pos: [1.4, 1.4, 17], mira: MIRA, fov: 34 },
  { f: E.frio + 10, pos: [-0.8, 1.6, 17], mira: MIRA, fov: 34 },
  { f: E.alambre + 10, pos: [0.8, 2.4, 14], mira: [0, 1.6, 0], fov: 33 },
  { f: E.trapo + 10, pos: [0.4, 1.2, 18.5], mira: [0.3, 1, 0], fov: 34 },
  { f: E.pregunta + 8, pos: [-1, 1, 18], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 0.9, 19], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoCorcho => ({
  frame,
  inclina: k(frame, [
    [E.presion - 6, 0.85],
    [E.presion + 6, 0],
    [E.mph - 4, 0],
    [E.mph + 8, 0.45],
    [E.tibia - 4, 0.45],
    [E.tibia + 8, 0],
    [E.trapo + 12, 0],
    [E.trapo + 34, -0.785],
    [E.pregunta, -0.785],
    [E.pregunta + 12, 0],
  ]),
  presion: k(frame, [
    [E.presion, 0],
    [E.presion + 16, 1],
    [E.mph - 6, 1],
    [E.mph, 0],
    [E.tibia + 4, 0],
    [E.tibia + 16, 0.8],
    [E.frio - 6, 0.8],
    [E.frio + 6, 0],
  ]),
  // the cork teases during the hook, flies on "fifty miles an hour", and comes back
  vuela: k(frame, [
    [E.gancho + 40, 0],
    [E.gancho + 58, 0.14],
    [E.presion - 2, 0.14],
    [E.presion, 0],
    [E.mph + 10, 0],
    [E.mph + 34, 0.95],
    [E.tibia - 2, 0.95],
    [E.tibia, 0],
  ]),
  agita: k(frame, [
    [E.agitada - 2, 0],
    [E.agitada + 4, 1],
    [E.frio - 6, 1],
    [E.frio, 0],
  ]),
  frio: k(frame, [
    [E.frio, 0],
    [E.frio + 24, 1],
    [E.alambre, 1],
    [E.alambre + 10, 0.3],
  ]),
  cubo: k(frame, [
    [E.frio - 2, 0],
    [E.frio + 10, 1],
    [E.alambre - 6, 1],
    [E.alambre + 4, 0],
  ]),
  bozal: k(frame, [
    [E.alambre + 30, 1],
    [E.alambre + 50, 0],
    [E.pregunta - 2, 0],
    [E.pregunta, 1],
  ]),
  palma: k(frame, [
    [E.alambre + 4, 0],
    [E.alambre + 18, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 4, 0],
  ]),
  trapo: k(frame, [
    [E.trapo, 0],
    [E.trapo + 14, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 4, 0],
  ]),
  giro: k(frame, [
    [E.trapo + 60, 0],
    [E.pregunta, 4.5],
  ]),
  ojo: k(frame, [
    [0, 1],
    [E.presion - 6, 1],
    [E.presion, 0],
  ]),
});

const DESTACAR = ["eye", "pressure", "50", "Warm", "Shaken", "45°F", "palm", "towel", "bottle", "Yes"];
const CIFRAS: [string, string][] = [
  ["fifty miles an hour", "50 mph"],
  ["forty-five degrees", "45°F"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 40, "latigo", 0.4],
  [E.presion, "whoosh", 0.35],
  [E.presion + 40, "tic", 0.4],
  [E.mph, "whoosh", 0.35],
  [E.mph + 10, "boing", 0.45],
  [E.tibia, "pop", 0.4],
  [E.agitada, "burbuja", 0.45],
  [E.frio, "ding", 0.4],
  [E.alambre, "whoosh", 0.35],
  [E.alambre + 36, "tic", 0.4],
  [E.trapo, "sello", 0.4],
  [E.trapo + 34, "whoosh", 0.3],
  [E.trapo + 70, "tic", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const ChampagneCorkEn117: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <BotellaCorcho e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Pop it like Dad", "and you could hurt", "an *EYE*"]} hasta={E.presion} />
      <Chip desde={E.presion + 4} hasta={E.mph} x={540} y={300}>
        More pressure <span style={{ color: ACENTO }}>than a car tire</span>
      </Chip>
      <Chip desde={E.mph + 4} hasta={E.tibia} x={540} y={300}>
        About <span style={{ color: ACENTO }}>50 mph</span>
      </Chip>
      <Chip desde={E.tibia + 4} hasta={E.agitada} x={540} y={300}>
        Warm: <span style={{ color: ACENTO }}>can pop by surprise</span>
      </Chip>
      <Chip desde={E.agitada + 4} hasta={E.frio} x={540} y={300}>
        Shaken: <span style={{ color: ACENTO }}>flies faster</span>
      </Chip>
      <Chip desde={E.frio + 4} hasta={E.alambre} x={540} y={300}>
        1 · Chill: <span style={{ color: ACENTO }}>45°F or colder</span>
      </Chip>
      <Chip desde={E.alambre + 4} hasta={E.trapo} x={540} y={300}>
        2 · Palm <span style={{ color: ACENTO }}>on the cork</span>
      </Chip>
      <Chip desde={E.trapo + 4} hasta={E.pregunta} x={540} y={300}>
        3 · Towel + <span style={{ color: ACENTO }}>45° away from faces</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Popped for the noise? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.presion} hasta={E.pregunta} texto="American Academy of Ophthalmology" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to your midnight bottle shaker"
        guardar="Save: chill, towel, aim away, twist bottle"
        comentar="Popped for the noise? Yes or no?"
      />
      <Audio src={staticFile("en-117-champagne-cork/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.7, 1.4, 21], mira: [0.7, 1.4, 0], fov: 34 }];
export const PortadaEn117: React.FC = () => (
  <Portada arriba="pop champagne like dad and you could hurt an" grande="EYE" sello="DAD WAS WRONG" colorSello={C.azul} numero={117}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <BotellaCorcho e={estadoPortadaCorcho()} />
    </Estudio>
  </Portada>
);
