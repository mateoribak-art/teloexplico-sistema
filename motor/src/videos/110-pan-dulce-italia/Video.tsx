import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/110-pan-dulce-italia/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PanDulce, estadoPortadaPanDulce, type EstadoPanDulce } from "../../kit3d/objetos/PanDulce";

// Mundo: un pan dulce sobre la mesa; una ruta Milán → Buenos Aires con un panecito que viaja; panaderías chicas.
// Fuentes: Cronista, Río Negro, Billiken, Bridge to Argentina.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  milan: r.f(1),
  inmigrantes: r.f(2),
  dura: r.f(3),
  leyendas: r.f(4),
  ojo: r.f(5),
  alto: r.f(6),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const PAN = { pos: [0, 2.2, 13] as [number, number, number], mira: [0, 1.0, 0] as [number, number, number], fov: 36 };
const AMPLIO = { pos: [0, 2.2, 22] as [number, number, number], mira: [0, 0.8, -0.8] as [number, number, number], fov: 36 };
const CERCA = { pos: [0.6, 1.8, 9.5] as [number, number, number], mira: [0.5, 1.0, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...PAN },
  { f: E.milan - 2, ...PAN },
  { f: E.milan + 14, ...AMPLIO },
  { f: E.leyendas - 2, ...AMPLIO },
  { f: E.leyendas + 14, ...PAN },
  { f: E.alto - 2, ...PAN },
  { f: E.alto + 14, ...CERCA },
  { f: E.pregunta - 2, ...CERCA },
  { f: E.pregunta + 14, ...PAN },
  { f: DURACION, pos: [0, 2.2, 12], mira: [0, 1.0, 0], fov: 36 },
];

const estado = (frame: number): EstadoPanDulce => ({
  frame,
  pan: k(frame, [[0, 1], [E.gancho + 6, 1]]),
  corte: k(frame, [[E.alto - 2, 0], [E.alto + 20, 1]]),
  frutas: k(frame, [[E.alto + 10, 0], [E.alto + 40, 1], [E.pregunta - 2, 1], [E.pregunta + 6, 0.6]]),
  ruta: k(frame, [[E.milan + 4, 0], [E.milan + 40, 1]]),
  viaje: k(frame, [[E.inmigrantes, 0], [E.dura - 4, 1]]),
  panaderia: k(frame, [[E.dura + 4, 0], [E.dura + 50, 1], [E.leyendas - 4, 1], [E.leyendas + 10, 0]]),
  pregunta: k(frame, [[E.pregunta, 0], [E.pregunta + 12, 1]]),
});

const DESTACAR = ["panettone", "Milán", "inmigrantes", "Ojo:", "frutas", "chocolate", "mandáselo", "Italia"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "scratch", 0.4],
  [E.milan + 4, "whoosh", 0.35],
  [E.inmigrantes + 4, "pop", 0.4],
  [E.dura + 4, "tic", 0.4],
  [E.leyendas + 4, "whoosh", 0.3],
  [E.ojo, "sello", 0.4],
  [E.alto + 4, "pop", 0.4],
  [E.pregunta, "ding", 0.4],
  [E.cta, "ding", 0.5],
];

export const PanDulceItalia3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PanDulce e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.milan - 2} x={540} y={300}>
        No nació <span style={{ color: ACENTO }}>en Argentina</span>
      </Chip>
      <Chip desde={E.milan + 4} hasta={E.inmigrantes - 2} x={540} y={300}>
        Panettone · <span style={{ color: ACENTO }}>Milán, Italia</span>
      </Chip>
      <Chip desde={E.inmigrantes + 4} hasta={E.dura - 2} x={540} y={300}>
        Llegó con los <span style={{ color: ACENTO }}>inmigrantes</span>
      </Chip>
      <Chip desde={E.dura + 4} hasta={E.leyendas - 2} x={540} y={300}>
        Acá empezaron <span style={{ color: ACENTO }}>a hacerlo</span>
      </Chip>
      <Chip desde={E.leyendas + 4} hasta={E.ojo - 2} x={540} y={300}>
        Leyendas: <span style={{ color: ACENTO }}>sin documentar</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.alto - 2} x={540} y={300} color="#ff5a4a">
        La mayoría apunta <span style={{ color: "#ff8a7a" }}>a Italia</span>
      </Chip>
      <Chip desde={E.alto + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Frutas <span style={{ color: ACENTO }}>abrillantadas</span> y pasas
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>¿Frutas</span> o chocolate?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que le saca las frutas" />
      <Audio src={staticFile("110-pan-dulce-italia/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.2, 11], mira: [0, 1.0, 0], fov: 36 }];
export const Portada110: React.FC = () => (
  <Portada arriba="pan dulce" grande="no es de acá" sello="Milán" colorSello={C.azul} numero={110}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PanDulce e={estadoPortadaPanDulce()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
