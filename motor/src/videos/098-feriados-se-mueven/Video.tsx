import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/098-feriados-se-mueven/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { SemanaFeriado, estadoPortadaSemana, type EstadoSemana } from "../../kit3d/objetos/SemanaFeriado";

// Mundo: una semana de siete fichas (L M X J V S D) y una ficha FERIADO que se desliza al lunes.
// Azul con candado = no se mueve. Fuente: Ley 27.399, arts. 1 y 6. Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  mueven: r.f(1),
  ley: r.f(2),
  cuatro: r.f(3),
  regla: r.f(4),
  fijo: r.f(5),
  ojo: r.f(6),
  este: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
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

const IZQ = { pos: [-0.2, 2.4, 25] as [number, number, number], mira: [-0.2, 2.3, 0] as [number, number, number], fov: 36 };
const DER = { pos: [0.2, 2.4, 25] as [number, number, number], mira: [0.2, 2.3, 0] as [number, number, number], fov: 36 };
const TODO = { pos: [0, 2.3, 26] as [number, number, number], mira: [0, 2.3, 0] as [number, number, number], fov: 36 };
const R2 = E.regla + 88; // arranca "Si caen jueves o viernes"
const TOMAS: Toma[] = [
  { f: 0, ...IZQ },
  { f: E.mueven + 20, ...IZQ },
  { f: E.ley, ...TODO },
  { f: E.cuatro + 6, ...TODO },
  { f: E.regla, ...IZQ },
  { f: R2 - 6, ...IZQ },
  { f: R2 + 10, ...DER },
  { f: E.este + 6, ...DER },
  { f: E.pregunta, ...IZQ },
  { f: DURACION, pos: [-0.3, 2.4, 17], mira: [-0.3, 2.3, 0], fov: 36 },
];

const estado = (frame: number): EstadoSemana => ({
  frame,
  semana: k(frame, [[0, 0.7], [8, 1]]),
  ficha: k(frame, [
    [0, 0], [6, 1], [R2 + 14, 1], [R2 + 26, 0],
    [E.fijo, 0], [E.fijo + 8, 1], [E.este - 6, 1], [E.este - 5, 0],
    [E.este + 4, 1], [E.este + 70, 1], [E.este + 86, 0],
    [E.pregunta, 0], [E.pregunta + 8, 1],
  ]),
  fichaX: k(frame, [
    [0, 2], [E.mueven, 2], [E.mueven + 18, 0],
    [E.regla - 2, 0], [E.regla + 6, 1], [E.regla + 28, 0],
    [R2 - 2, 3], [R2 + 22, 7.6],
    [E.fijo, 5.5], [E.este - 6, 5.5],
    [E.este + 4, 4], [E.este + 80, 7.6],
    [E.pregunta, 0],
  ]),
  fichaY: k(frame, [[0, 0], [E.mueven, 0], [E.mueven + 8, 0.5], [E.mueven + 18, 0]]),
  fija: k(frame, [[E.fijo, 0], [E.fijo + 10, 1], [E.ojo + 120, 1], [E.este - 6, 1], [E.este - 5, 0]]),
  lunes: k(frame, [
    [E.mueven + 14, 0], [E.mueven + 24, 1], [E.ley, 0],
    [E.regla + 20, 0], [E.regla + 34, 1], [R2 - 6, 0],
    [E.pregunta, 0], [E.pregunta + 10, 1],
  ]),
  dias: [0, 0, k(frame, [[0, 0], [8, 1], [E.mueven + 10, 1], [E.mueven + 24, 0]]), 0, 0, 0, 0],
  ambar: k(frame, [[0, 0.3], [E.mueven + 4, 1], [E.mueven + 24, 0.4]]),
});

const DESTACAR = ["miércoles", "mueven", "trasladan", "cuatro", "lunes", "anterior", "siguiente", "no se mueven", "Ojo:", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["diecisiete de junio", "17 de junio"],
  ["diecisiete de agosto", "17 de agosto"],
  ["doce de octubre", "12 de octubre"],
  ["veinte de noviembre", "20 de noviembre"],
  ["veinticinco de mayo", "25 de mayo"],
  ["nueve de julio", "9 de julio"],
  ["lunes veintitrés", "lunes 23"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.mueven, "sello", 0.45],
  [E.mueven + 16, "whoosh", 0.4],
  [E.ley, "pop", 0.35],
  [E.cuatro, "ding", 0.4],
  [E.regla + 10, "whoosh", 0.35],
  [R2 + 6, "whoosh", 0.35],
  [E.fijo, "sello", 0.4],
  [E.ojo, "pop", 0.35],
  [E.este + 4, "whoosh", 0.35],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const FeriadosSeMueven3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <SemanaFeriado e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.mueven - 2} x={540} y={300}>
        Cae <span style={{ color: ACENTO }}>miércoles</span> · se trabaja
      </Chip>
      <Chip desde={E.mueven + 4} hasta={E.ley - 2} x={540} y={300}>
        Se <span style={{ color: ACENTO }}>mueve al lunes</span>
      </Chip>
      <Chip desde={E.ley + 4} hasta={E.cuatro - 2} x={540} y={300}>
        Ley 27.399 · <span style={{ color: ACENTO }}>art. 1 y 6</span>
      </Chip>
      <Chip desde={E.cuatro + 4} hasta={E.regla - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>4</span> feriados trasladables
      </Chip>
      <Chip desde={E.regla + 4} hasta={R2 - 4} x={540} y={300}>
        Mar o mié → <span style={{ color: ACENTO }}>lunes anterior</span>
      </Chip>
      <Chip desde={R2} hasta={E.fijo - 2} x={540} y={300}>
        Jue o vie → <span style={{ color: ACENTO }}>lunes siguiente</span>
      </Chip>
      <Chip desde={E.fijo + 4} hasta={E.ojo - 2} x={540} y={300} color="#4a8bff">
        Lun · sáb · dom: <span style={{ color: "#8ab4ff" }}>no se mueven</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.este - 2} x={540} y={300} color="#4a8bff">
        Fijos: <span style={{ color: "#8ab4ff" }}>25/5 · 9/7 · 25/12</span>
      </Chip>
      <Chip desde={E.este + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Vie 20/11 → <span style={{ color: ACENTO }}>lun 23/11</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Cuál querés <span style={{ color: ACENTO }}>en lunes</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que ya mira el próximo finde largo" />
      <Audio src={staticFile("098-feriados-se-mueven/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.5, 17], mira: [0, 2.3, 0], fov: 36 }];
export const Portada098: React.FC = () => (
  <Portada arriba="feriados que se mueven" grande="al lunes" sello="LEY" colorSello={C.rojo} numero={98}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <SemanaFeriado e={estadoPortadaSemana()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
