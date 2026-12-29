import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/143-el-calor-la-calor/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ElCalor, estadoPortadaElCalor, type EstadoElCalor } from "../../kit3d/objetos/ElCalor";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina (debate de verano): ¿el calor o la calor?
// Mundo: un termómetro, los dados EL y LA, el libro antiguo y la hoja de examen. Fuentes solo escritas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  corrige: r.w(0, "corrige"),
  miran: r.f(1),
  inventado: r.w(1, "inventado"),
  medieval: r.f(2),
  normal: r.w(2, "normal"),
  abuela: r.f(3),
  norma: r.f(4),
  masculino: r.w(4, "masculino"),
  sigue: r.f(5),
  america: r.w(5, "América"),
  ojo: r.f(6),
  examen: r.w(6, "examen"),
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
/** Presencia de un objeto entre dos momentos. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 3, 0],
    [a + 6, 1],
    [b - 4, 1],
    [b + 1, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.8, 14.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.corrige, pos: [0.5, 2.4, 12.5], mira: [0.2, 1.5, 0], fov: 34 },
  { f: E.miran + 10, pos: [1.6, 2.6, 13], mira: [0.2, 1.4, 0], fov: 34 },
  { f: E.medieval - 4, pos: [1.6, 2.6, 13], mira: [0.2, 1.4, 0], fov: 34 },
  { f: E.medieval + 14, pos: [0, 5.4, 13], mira: [0, 1.3, 0.6], fov: 34 },
  { f: E.abuela - 4, pos: [0, 4.8, 12.5], mira: [0, 1.3, 0.6], fov: 34 },
  { f: E.abuela + 12, pos: [-0.6, 2.4, 13], mira: [0, 1.5, 0], fov: 34 },
  { f: E.norma + 12, pos: [0, 2.6, 13.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.sigue - 4, pos: [0, 2.4, 12.8], mira: [0, 1.6, 0], fov: 34 },
  { f: E.sigue + 14, pos: [0, 3.4, 14.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.ojo - 4, pos: [0, 3.4, 14], mira: [0, 1.4, 0], fov: 34 },
  { f: E.ojo + 14, pos: [0, 2.2, 14.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [0.4, 2.2, 13.8], mira: [0, 1.7, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 3, 14], mira: [0, 1.6, 0], fov: 34 },
  { f: DURACION, pos: [0, 2.6, 12.8], mira: [0, 1.6, 0], fov: 34 },
];

const estado = (frame: number): EstadoElCalor => ({
  frame,
  temp: k(frame, [
    [0, 0.45],
    [E.corrige, 0.75],
    [E.medieval, 0.4],
    [E.norma, 0.55],
    [E.pregunta, 0.7],
    [E.fin, 1],
  ]),
  sol: k(frame, [[0, 0.65], [E.miran - 4, 0.65], [E.miran + 6, 1], [E.medieval - 4, 1],[E.medieval + 6, 0], [E.sigue - 4, 0], [E.sigue + 8, 1]]),
  // EL: entra cuando se habla de la norma, se va con las zonas y vuelve para el debate
  el: Math.max(entre(frame, E.norma, E.sigue), entre(frame, E.pregunta, DURACION + 10)),
  // LA: desde el cuadro 0; sale mientras manda EL y mientras está el examen
  la: k(frame, [
    [E.norma - 4, 1],
    [E.norma + 4, 0],
    [E.sigue - 3, 0],
    [E.sigue + 6, 1],
    [E.ojo - 4, 1],
    [E.ojo + 3, 0],
    [E.pregunta - 3, 0],
    [E.pregunta + 6, 1],
  ]),
  focoLa: Math.max(
    k(frame, [[0, 1], [E.medieval - 4, 1], [E.medieval + 8, 0]]),
    entre(frame, E.abuela, E.norma),
  ),
  focoEl: entre(frame, E.norma + 2, E.sigue),
  tacha: entre(frame, E.corrige, E.medieval),
  libro: entre(frame, E.medieval, E.abuela),
  zonas: entre(frame, E.sigue + 6, E.ojo),
  examen: entre(frame, E.ojo + 4, E.pregunta),
  giro: k(frame, [
    [E.miran, 0],
    [E.inventado + 14, Math.PI * 2],
  ]),
});

const DESTACAR = ["calor", "corrige", "inventado", "medieval", "normal", "abuela", "culta", "masculino", "Andalucía", "América", "Ojo", "examen", "Mandáselo", "enero"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.corrige, "error", 0.4],
  [E.miran, "whoosh", 0.35],
  [E.inventado, "scratch", 0.35],
  [E.medieval, "whoosh", 0.35],
  [E.normal, "ding", 0.45],
  [E.abuela, "pop", 0.45],
  [E.norma, "whoosh", 0.35],
  [E.masculino, "sello", 0.45],
  [E.sigue, "whoosh", 0.35],
  [E.america, "pop", 0.45],
  [E.ojo, "whoosh", 0.35],
  [E.examen, "ding", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";
const NARANJA = "#ff9a3d";
const AZUL = "#6db3ff";

export const ElCalor3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <ElCalor e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Decís", "*LA CALOR*", "y te corrigen"]} color={ACENTO} hasta={E.miran - 4} />
      <Chip desde={E.miran + 4} hasta={E.medieval} x={540} y={340} color={NARANJA}>
        ¿La <span style={{ color: NARANJA }}>inventaste</span> vos?
      </Chip>
      <Chip desde={E.medieval + 4} hasta={E.normal} x={540} y={340}>
        Español <span style={{ color: ACENTO }}>medieval y clásico</span>
      </Chip>
      <Chip desde={E.normal} hasta={E.abuela} x={540} y={340} color={VERDE}>
        La calor: <span style={{ color: VERDE }}>normal ✓</span>
      </Chip>
      <Chip desde={E.abuela + 4} hasta={E.norma} x={540} y={340} color={NARANJA}>
        Tu abuela: <span style={{ color: VERDE }}>inocente</span>
      </Chip>
      <Chip desde={E.norma + 4} hasta={E.masculino} x={540} y={340} color={AZUL}>
        Hoy, lengua <span style={{ color: AZUL }}>culta</span>
      </Chip>
      <Chip desde={E.masculino} hasta={E.sigue} x={540} y={340} color={AZUL}>
        <span style={{ color: AZUL, fontSize: 76 }}>EL</span> calor (masculino)
      </Chip>
      <Chip desde={E.sigue + 4} hasta={E.ojo} x={540} y={340} color={NARANJA}>
        <span style={{ color: NARANJA }}>La calor</span> sigue viva
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={340} color={VERDE}>
        En el examen: <span style={{ color: VERDE }}>EL calor</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿<span style={{ color: AZUL }}>EL</span> o <span style={{ color: NARANJA }}>LA</span>?
      </Chip>
      <Fuente3D desde={E.medieval} hasta={E.abuela} texto="RAE, Dicc. panhispánico de dudas" />
      <Fuente3D desde={E.norma} hasta={E.sigue} texto="RAE, Dicc. panhispánico de dudas" />
      <Fuente3D desde={E.sigue} hasta={E.ojo} texto="RAE, Dicc. de la lengua española" />
      <Fuente3D desde={E.ojo} hasta={E.pregunta} texto="RAE, Dicc. panhispánico de dudas" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que te corrige"
        guardar="Guardalo: en un examen, EL calor"
        comentar="¿El calor o la calor?"
      />
      <Audio src={staticFile("143-el-calor-la-calor/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 4, 15], mira: [0, 2.6, 0], fov: 34 }];
export const Portada143: React.FC = () => (
  <Portada arriba="Decís esto y te corrigen" grande="LA CALOR" sello="¿Y VOS?" colorSello={C.azul} numero={143}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <ElCalor e={estadoPortadaElCalor()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
