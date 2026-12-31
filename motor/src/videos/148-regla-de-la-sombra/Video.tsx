import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/148-regla-de-la-sombra/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { SombraSol, estadoPortadaSombra, type EstadoSombra } from "../../kit3d/objetos/SombraSol";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// La regla de la sombra. Mundo: una playa; el sol sube y la sombra de la persona se acorta.
// Mecanismo: sol alto = sombra corta y menos aire en el camino de la radiación.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  alto: r.f(1),
  corta: r.w(1, "corta"),
  aire: r.f(2),
  fuerte: r.w(2, "fuerte"),
  baires: r.f(3),
  doce: r.w(3, "doce"),
  una: r.w(3, "una"),
  regla: r.f(4),
  reparo: r.w(4, "buscá"),
  ojo: r.f(5),
  diez: r.w(5, "diez"),
  pregunta: r.f(6),
  cta: r.f(7),
  fin: r.fin(7),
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

const MIRA: [number, number, number] = [0, 1.6, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 3, 14], mira: MIRA, fov: 34 },
  { f: E.alto - 4, pos: [0, 2.7, 13.4], mira: MIRA, fov: 34 },
  { f: E.alto + 12, pos: [0.5, 3.2, 14.2], mira: MIRA, fov: 34 },
  { f: E.aire - 4, pos: [0.5, 3.2, 14.2], mira: MIRA, fov: 34 },
  { f: E.aire + 12, pos: [-0.3, 2.3, 14], mira: [0, 1.9, 0], fov: 34 },
  { f: E.baires + 12, pos: [-0.7, 3, 14], mira: MIRA, fov: 34 },
  { f: E.regla - 4, pos: [-0.7, 3, 14], mira: MIRA, fov: 34 },
  { f: E.regla + 14, pos: [0.2, 4.6, 13.6], mira: [0, 1.35, 0], fov: 34 },
  { f: E.reparo + 14, pos: [0.5, 3, 14], mira: MIRA, fov: 34 },
  { f: E.ojo + 14, pos: [-0.3, 3.8, 14.2], mira: MIRA, fov: 34 },
  { f: E.pregunta + 12, pos: [0.4, 2.6, 13.6], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 3, 14.5], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoSombra => ({
  frame,
  elev: k(frame, [
    [E.gancho, 66],
    [E.alto - 6, 70],
    [E.alto + 8, 36],
    [E.corta + 10, 76],
    [E.baires, 76],
    [E.baires + 12, 58],
    [E.doce, 66],
    [E.una + 12, 78],
    [E.regla, 78],
    [E.regla + 14, 40],
    [E.reparo - 8, 72],
    [E.ojo, 72],
    [E.ojo + 20, 40],
    [E.pregunta, 42],
    [E.pregunta + 30, 70],
  ]),
  regla: k(frame, [
    [E.gancho + 14, 0],
    [E.gancho + 28, 1],
    [E.aire - 6, 1],
    [E.aire + 4, 0],
    [E.regla - 4, 0],
    [E.regla + 10, 1],
    [E.cta - 4, 1],
    [E.cta + 8, 0],
  ]),
  aire: k(frame, [
    [E.aire - 2, 0],
    [E.aire + 10, 1],
    [E.baires - 6, 1],
    [E.baires + 4, 0],
  ]),
  sombrilla: k(frame, [
    [E.reparo - 4, 0],
    [E.reparo + 8, 1.08],
    [E.reparo + 14, 1],
    [E.ojo - 4, 1],
    [E.ojo + 6, 0],
    [E.cta - 4, 0],
    [E.cta + 8, 1],
  ]),
  quemado: k(frame, [
    [E.gancho, 0.15],
    [E.alto, 0.6],
    [E.aire, 0.2],
    [E.fuerte + 16, 0.9],
    [E.reparo, 0.9],
    [E.reparo + 24, 0.25],
  ]),
});

const DESTACAR = ["sombra", "quema", "alto", "corta", "radiación", "fuerte", "doce", "una", "regla", "reparo", "permiso", "diez", "cuatro", "playa", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["las diez", "las 10"],
  ["las cuatro", "las 16"],
  ["las doce", "las 12"],
  ["la una", "las 13"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 16, "tic", 0.45],
  [E.alto, "whoosh", 0.35],
  [E.corta, "ding", 0.45],
  [E.aire, "whoosh", 0.35],
  [E.fuerte, "latigo", 0.4],
  [E.baires, "whoosh", 0.35],
  [E.doce, "scratch", 0.4],
  [E.una, "ding", 0.45],
  [E.regla, "whoosh", 0.35],
  [E.reparo, "pop", 0.5],
  [E.ojo, "scratch", 0.4],
  [E.diez, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const Sombra3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="salud">
        <Camara tomas={TOMAS} />
        <SombraSol e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Mirá tu", "*SOMBRA*", "antes de quemarte"]} hasta={E.alto - 4} y={200} />
      <Chip desde={E.alto + 4} hasta={E.corta} x={540} y={300}>
        Sol bajo: <span style={{ color: ACENTO }}>sombra larga</span>
      </Chip>
      <Chip desde={E.corta} hasta={E.aire} x={540} y={300} color={ROJO}>
        Sol alto: <span style={{ color: ROJO }}>sombra corta</span>
      </Chip>
      <Chip desde={E.aire + 4} hasta={E.fuerte} x={540} y={300}>
        Menos <span style={{ color: ACENTO }}>aire</span> en el camino
      </Chip>
      <Chip desde={E.fuerte} hasta={E.baires} x={540} y={300} color={ROJO}>
        Llega <span style={{ color: ROJO }}>más fuerte</span>
      </Chip>
      <Chip desde={E.baires + 4} hasta={E.doce} x={540} y={300}>
        Buenos Aires · <span style={{ color: ACENTO }}>en verano</span>
      </Chip>
      <Chip desde={E.doce} hasta={E.una} x={540} y={300} color={ROJO}>
        12:00 <span style={{ color: ROJO }}>todavía no</span>
      </Chip>
      <Chip desde={E.una} hasta={E.regla} x={540} y={300}>
        Lo más alto: <span style={{ color: ACENTO, fontSize: 76 }}>≈ 13:00</span>
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.reparo} x={540} y={300}>
        ¿Sombra <span style={{ color: ACENTO }}>más corta que vos</span>?
      </Chip>
      <Chip desde={E.reparo} hasta={E.ojo} x={540} y={300}>
        Buscá <span style={{ color: ACENTO, fontSize: 76 }}>reparo</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.diez} x={540} y={300} color={ROJO}>
        Sombra larga <span style={{ color: ROJO }}>no es permiso</span>
      </Chip>
      <Chip desde={E.diez} hasta={E.pregunta} x={540} y={300}>
        <span style={{ color: ACENTO, fontSize: 76 }}>10 a 16</span> cuidate igual
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿A qué hora <span style={{ color: ACENTO }}>caés vos</span>?
      </Chip>
      <Fuente3D desde={E.alto} hasta={E.baires} texto="OMS · EPA" />
      <Fuente3D desde={E.baires} hasta={E.regla} texto="efemérides solares, enero" />
      <Fuente3D desde={E.regla} hasta={E.pregunta} texto="Min. de Salud (argentina.gob.ar)" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que se tira al sol después de almorzar"
        guardar="Guardalo: sombra más corta que vos, buscá reparo"
        comentar="¿A qué hora caés a la playa?"
      />
      <Audio src={staticFile("148-regla-de-la-sombra/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3, 17], mira: [0, 1.6, 0], fov: 34 }];
export const Portada148: React.FC = () => (
  <Portada arriba="antes de quemarte, mirá tu" grande="SOMBRA" sello="¿CORTA?" colorSello={C.azul} numero={148}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <SombraSol e={estadoPortadaSombra()} />
    </Estudio>
  </Portada>
);
