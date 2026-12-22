import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/135-corcho-sidra/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { BotellaCorcho, estadoPortadaCorcho, type EstadoCorcho } from "../../kit3d/objetos/BotellaCorcho";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (Nochebuena): cómo abrir la sidra o el champán sin que el corcho lastime a nadie.
// Mundo: una sola botella que se ve por dentro; la presión empuja el corcho.
// Fuente: American Academy of Ophthalmology, solo escrita en pantalla.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  presion: r.f(1),
  km: r.f(2),
  tibia: r.f(3),
  agitada: r.w(3, "Agitada"),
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
  { f: E.km - 4, pos: [-0.8, 0.8, 14], mira: [0, 0.5, 0], fov: 34 },
  { f: E.km + 8, pos: [0, 1.6, 20], mira: [0, 1.6, 0], fov: 34 },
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
    [E.km - 4, 0],
    [E.km + 8, 0.45],
    [E.tibia - 4, 0.45],
    [E.tibia + 8, 0],
    [E.trapo + 12, 0],
    [E.trapo + 34, -0.6],
    [E.pregunta, -0.6],
    [E.pregunta + 12, 0],
  ]),
  presion: k(frame, [
    [E.presion, 0],
    [E.presion + 16, 1],
    [E.km - 6, 1],
    [E.km, 0],
    [E.tibia + 4, 0],
    [E.tibia + 16, 0.8],
    [E.frio - 6, 0.8],
    [E.frio + 6, 0],
  ]),
  // en el gancho el corcho amaga; sale en "ochenta kilómetros" y vuelve
  vuela: k(frame, [
    [E.gancho + 40, 0],
    [E.gancho + 58, 0.14],
    [E.presion - 2, 0.14],
    [E.presion, 0],
    [E.km + 10, 0],
    [E.km + 34, 0.95],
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
    [E.alambre + 34, 1],
    [E.alambre + 54, 0],
    [E.pregunta - 2, 0],
    [E.pregunta, 1],
  ]),
  palma: k(frame, [
    [E.alambre + 6, 0],
    [E.alambre + 22, 1],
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
    [E.trapo + 40, 0],
    [E.pregunta, 4.5],
  ]),
  ojo: k(frame, [
    [0, 1],
    [E.presion - 6, 1],
    [E.presion, 0],
  ]),
});

const DESTACAR = ["ojo", "presión", "80", "Tibia", "Agitada", "7", "palma", "trapo", "corcho", "sidra", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["ochenta kilómetros por hora", "80 km/h"],
  ["siete grados", "7 °C"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 40, "latigo", 0.4],
  [E.presion, "whoosh", 0.35],
  [E.presion + 40, "tic", 0.4],
  [E.km, "whoosh", 0.35],
  [E.km + 10, "boing", 0.45],
  [E.tibia, "pop", 0.4],
  [E.agitada, "burbuja", 0.45],
  [E.frio, "ding", 0.4],
  [E.alambre, "whoosh", 0.35],
  [E.alambre + 40, "tic", 0.4],
  [E.trapo, "sello", 0.4],
  [E.trapo + 40, "tic", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const CorchoSidra3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <BotellaCorcho e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Abrir mal la sidra", "puede lastimar un", "*OJO*"]} hasta={E.presion} />
      <Chip desde={E.presion + 4} hasta={E.km} x={540} y={300}>
        Champán: <span style={{ color: ACENTO }}>más presión que una goma</span>
      </Chip>
      <Chip desde={E.km + 4} hasta={E.tibia} x={540} y={300}>
        Hasta unos <span style={{ color: ACENTO }}>80 km/h</span>
      </Chip>
      <Chip desde={E.tibia + 4} hasta={E.agitada} x={540} y={300}>
        Tibia: <span style={{ color: ACENTO }}>salta sin avisar</span>
      </Chip>
      <Chip desde={E.agitada + 4} hasta={E.frio} x={540} y={300}>
        Agitada: <span style={{ color: ACENTO }}>sale más rápido</span>
      </Chip>
      <Chip desde={E.frio + 4} hasta={E.alambre} x={540} y={300}>
        1 · Fría: <span style={{ color: ACENTO }}>7 °C o menos</span>
      </Chip>
      <Chip desde={E.alambre + 4} hasta={E.trapo} x={540} y={300}>
        2 · Palma <span style={{ color: ACENTO }}>sobre el corcho</span>
      </Chip>
      <Chip desde={E.trapo + 4} hasta={E.pregunta} x={540} y={300}>
        3 · Trapo y <span style={{ color: ACENTO }}>lejos de las caras</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿Quién la abre <span style={{ color: ACENTO }}>en tu casa</span>?
      </Chip>
      <Fuente3D desde={E.presion} hasta={E.pregunta} texto="American Academy of Ophthalmology" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que la agita antes del brindis"
        guardar="Guardalo: fría, tapada y lejos de las caras"
        comentar="¿Quién abre la sidra en tu casa?"
      />
      <Audio src={staticFile("135-corcho-sidra/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.7, 1.4, 21], mira: [0.7, 1.4, 0], fov: 34 }];
export const Portada135: React.FC = () => (
  <Portada arriba="abrir mal la sidra puede lastimar un" grande="OJO" sello="NOCHEBUENA" colorSello={C.azul} numero={135}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <BotellaCorcho e={estadoPortadaCorcho()} />
    </Estudio>
  </Portada>
);
