import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/125-huevo-duro-semana/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Huevos, type EstadoHuevos } from "../../kit3d/objetos/Huevos";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Cocina (error cotidiano con regla para guardar): a la derecha la heladera con el cartón de huevos duros (verde, una semana),
// a la izquierda la mesada con el bowl (afuera: dos horas, una sola con más de 32 °C). Fuente (solo escrita): FDA.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  eternos: r.f(1),
  semana: r.f(2),
  afuera: r.f(3),
  calor: r.f(4),
  ojo: r.f(5),
  fecha: r.f(6),
  guardalo: r.f(7),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TODO = { pos: [0, 3.2, 14] as [number, number, number], mira: [0, 1.9, 0] as [number, number, number], fov: 38 };
const FRIO = { pos: [1.8, 2.6, 8.5] as [number, number, number], mira: [1.7, 1.5, 0] as [number, number, number], fov: 36 };
const MESADA = { pos: [-1.8, 2.4, 8.5] as [number, number, number], mira: [-1.7, 1.3, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...TODO },
  { f: E.eternos, ...TODO },
  { f: E.semana - 2, ...TODO },
  { f: E.semana + 14, ...FRIO },
  { f: E.afuera - 2, ...FRIO },
  { f: E.afuera + 14, ...MESADA },
  { f: E.ojo - 2, ...MESADA },
  { f: E.ojo + 14, ...TODO },
  { f: E.fecha, ...TODO },
  { f: E.fecha + 16, ...FRIO },
  { f: E.guardalo, ...FRIO },
  { f: E.pregunta, ...TODO },
  { f: DURACION, pos: [0, 3.2, 13], mira: [0, 1.9, 0], fov: 38 },
];

const estado = (frame: number): EstadoHuevos => ({
  frame,
  mesada: k(frame, [[E.eternos, 0], [E.eternos + 6, 0], [E.afuera, 0], [E.afuera + 12, 1]]),
  frio: k(frame, [[0, 0], [12, 1]]),
  hero: k(frame, [[0, 0], [10, 1], [E.afuera - 2, 1], [E.afuera + 10, 0.5]]),
  cuticula: k(frame, [[E.eternos, 0], [E.eternos + 8, 1], [E.eternos + 40, 0]]),
  tache: k(frame, [[E.calor, 0], [E.calor + 10, 1], [E.ojo, 1], [E.ojo + 6, 0]]),
  tilde: k(frame, [[E.semana + 6, 0], [E.semana + 20, 1], [E.afuera - 2, 1], [E.afuera + 6, 0], [E.fecha + 10, 0], [E.fecha + 24, 1]]),
  fantasma: k(frame, [[E.ojo, 0], [E.ojo + 14, 0.8]]),
});

const DESTACAR = ["semana", "eternos", "tiralos", "dos", "horas", "una", "sola", "Ojo:", "fecha", "Guardalo", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["treinta y dos", "32"],
  ["dos horas", "2 horas"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.eternos, "scratch", 0.4],
  [E.semana + 4, "whoosh", 0.35],
  [E.semana + 20, "ding", 0.45],
  [E.afuera + 4, "whoosh", 0.35],
  [E.afuera + 20, "tic", 0.35],
  [E.calor + 4, "sello", 0.4],
  [E.ojo, "pop", 0.3],
  [E.fecha + 4, "tic", 0.35],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const HuevoDuroSemana3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="cocina">
        <Camara tomas={TOMAS} />
        <Huevos e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Huevos duros", "de hace más de", "*una semana*: tiralos"]} hasta={E.eternos} />
      <Chip desde={E.eternos + 4} hasta={E.semana - 2} x={540} y={300}>
        Hervirlos no los vuelve <span style={{ color: ACENTO }}>eternos</span>
      </Chip>
      <Chip desde={E.semana + 4} hasta={E.afuera - 2} x={540} y={300}>
        Con cáscara: <span style={{ color: ACENTO }}>7 días</span> · pelados, antes
      </Chip>
      <Chip desde={E.afuera + 4} hasta={E.calor - 2} x={540} y={300} color="#ff5a4a">
        Afuera: máximo <span style={{ color: "#ff8a7a" }}>2 horas</span>
      </Chip>
      <Chip desde={E.calor + 4} hasta={E.ojo - 2} x={540} y={300} color="#ff5a4a">
        Más de 32 °C: <span style={{ color: "#ff8a7a" }}>1 hora</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.fecha - 2} x={540} y={300}>
        7 días es el tope: <span style={{ color: ACENTO }}>no esperes</span>
      </Chip>
      <Chip desde={E.fecha + 4} hasta={E.guardalo - 2} x={540} y={300}>
        Fecha en la cáscara, <span style={{ color: ACENTO }}>a lápiz</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Cocinados + <span style={{ color: ACENTO }}>7 días</span> = fin
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Cuántos <span style={{ color: ACENTO }}>tenés</span> ahora?
      </Chip>
      <Fuente3D desde={E.semana} hasta={E.ojo} texto="FDA, Egg Safety" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que hace una docena el domingo"
        guardar="Guardalo: 7 días desde que los cocinás"
        comentar="¿Cuántos tenés?"
      />
      <Audio src={staticFile("125-huevo-duro-semana/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.2, 13], mira: [0, 1.9, 0], fov: 38 }];
const ESTADO_PORTADA: EstadoHuevos = {
  frame: 30,
  mesada: 1,
  frio: 1,
  hero: 1,
  cuticula: 0,
  tache: 1,
  tilde: 1,
  fantasma: 0,
};
export const Portada125: React.FC = () => (
  <Portada arriba="tus huevos duros" grande="¿hace más de una semana?" sello="TIRALOS" colorSello={C.rojo} numero={125}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Huevos e={ESTADO_PORTADA} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
