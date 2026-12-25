import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/138-uvas-doce-chicos/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Uvas, estadoPortadaUvas, type EstadoUvas } from "../../kit3d/objetos/Uvas";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Casa (Año Nuevo): las doce uvas con chicos en la mesa.
// Mundo: el plato con las doce, la garganta chiquita en corte, el reloj de las doce, la uva cortada en cuatro
// y la mesa con el chico sentado y un grande al lado. Fuentes solo escritas en pantalla.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  lisa: r.f(1),
  garganta: r.f(2),
  tapon: r.w(2, "tapón"),
  aire: r.w(2, "aire"),
  doce: r.f(3),
  regla: r.f(4),
  cuatro: r.w(4, "cuatro"),
  semillas: r.w(4, "semillas"),
  anios: r.f(5),
  sentados: r.f(6),
  grande: r.w(6, "grande"),
  ojo: r.f(7),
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

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 7, 13], mira: [0, 0.9, 0], fov: 34 },
  { f: E.lisa - 4, pos: [0, 6.4, 12], mira: [0, 0.9, 0], fov: 34 },
  // primer plano de la uva
  { f: E.lisa + 12, pos: [1.2, 3, 11.5], mira: [0, 1.3, 0], fov: 34 },
  { f: E.garganta - 4, pos: [0.8, 3, 11], mira: [0, 1.3, 0], fov: 34 },
  // la garganta en corte
  { f: E.garganta + 12, pos: [0, 4, 14], mira: [0, 1.7, 0], fov: 34 },
  { f: E.doce - 4, pos: [-1, 3.6, 12.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.doce + 12, pos: [0, 2.8, 14.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.regla - 4, pos: [0.6, 2.8, 14], mira: [0, 1.6, 0], fov: 34 },
  // el corte, desde arriba
  { f: E.regla + 12, pos: [0, 5.5, 13], mira: [0, 1.3, 0], fov: 34 },
  { f: E.anios - 4, pos: [0, 10, 10.5], mira: [0, 1.1, 0], fov: 34 },
  { f: E.anios + 14, pos: [-3, 6, 11.5], mira: [0, 1.2, 0], fov: 34 },
  // la mesa
  { f: E.sentados + 12, pos: [0, 4, 15.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.ojo - 4, pos: [1.5, 4, 14.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.ojo + 12, pos: [-2.5, 3.6, 13], mira: [-0.3, 1.6, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [-1.5, 4, 14], mira: [0, 1.5, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 9, 11.5], mira: [0, 0.6, 0], fov: 34 },
  { f: DURACION, pos: [0, 7, 13], mira: [0, 0.9, 0], fov: 34 },
];

const estado = (frame: number): EstadoUvas => ({
  frame,
  plato: k(frame, [
    [E.lisa - 4, 1],
    [E.lisa + 4, 0],
    [E.pregunta, 0],
    [E.pregunta + 8, 1],
  ]),
  uva: k(frame, [
    [E.lisa, 0],
    [E.lisa + 10, 1],
    [E.garganta - 4, 1],
    [E.garganta + 2, 0],
    [E.regla, 0],
    [E.regla + 8, 1],
    [E.sentados - 4, 1],
    [E.sentados + 2, 0],
  ]),
  garganta: k(frame, [
    [E.garganta, 0],
    [E.garganta + 10, 1],
    [E.doce - 4, 1],
    [E.doce + 2, 0],
  ]),
  baja: k(frame, [
    [E.garganta + 8, 0],
    [E.tapon + 6, 1],
  ]),
  reloj: k(frame, [
    [E.doce, 0],
    [E.doce + 10, 1],
    [E.regla - 4, 1],
    [E.regla + 2, 0],
  ]),
  corte: k(frame, [
    [E.regla + 10, 0],
    [E.cuatro + 4, 1],
  ]),
  abre: k(frame, [
    [E.cuatro + 2, 0],
    [E.cuatro + 16, 0.8],
  ]),
  semillas: k(frame, [
    [E.semillas, 1],
    [E.semillas + 14, 0],
  ]),
  mesa: k(frame, [
    [E.sentados, 0],
    [E.sentados + 10, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 4, 0],
  ]),
});

const DESTACAR = ["chico", "enteras", "lisa", "tapón", "aire", "doce", "cuatro", "largo", "semillas", "cinco", "sentados", "grande", "Ojo:", "Mandáselo"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 45, "pop", 0.35],
  [E.lisa, "whoosh", 0.35],
  [E.garganta, "whoosh", 0.35],
  [E.tapon + 6, "scratch", 0.4],
  [E.aire, "boing", 0.3],
  [E.doce, "whoosh", 0.35],
  [E.doce + 20, "ding", 0.4],
  [E.regla, "sello", 0.5],
  [E.cuatro + 2, "tic", 0.5],
  [E.semillas, "pop", 0.4],
  [E.anios, "ding", 0.4],
  [E.sentados, "whoosh", 0.35],
  [E.grande, "pop", 0.4],
  [E.ojo, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const UvasDoce3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <Uvas e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["A un chico, NO", "las 12 uvas", "*ENTERAS*"]} hasta={E.lisa - 4} />
      <Chip desde={E.lisa + 4} hasta={E.garganta} x={540} y={340}>
        Lisa · blanda · <span style={{ color: ACENTO }}>redonda</span>
      </Chip>
      <Chip desde={E.tapon} hasta={E.doce} x={540} y={340} color={ROJO}>
        Puede hacer de <span style={{ color: ROJO }}>TAPÓN</span>
      </Chip>
      <Chip desde={E.doce + 4} hasta={E.regla} x={540} y={340}>
        <span style={{ color: ACENTO, fontSize: 96 }}>00:00</span> ¿quién mira?
      </Chip>
      <Chip desde={E.cuatro} hasta={E.sentados} x={540} y={340} color="#4ee08a">
        En <span style={{ color: "#4ee08a", fontSize: 96 }}>4</span> y a lo largo
      </Chip>
      <Chip desde={E.semillas} hasta={E.anios} x={540} y={480} color="#4ee08a">
        Sin semillas <span style={{ color: "#4ee08a" }}>✓</span>
      </Chip>
      <Chip desde={E.anios + 2} hasta={E.sentados} x={540} y={480}>
        Hasta los <span style={{ color: ACENTO }}>5 años</span>, como mínimo
      </Chip>
      <Chip desde={E.sentados + 4} hasta={E.ojo} x={540} y={340} color="#4ee08a">
        Sentados <span style={{ color: "#4ee08a" }}>✓</span> Corriendo <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.grande} hasta={E.ojo} x={540} y={480}>
        Un grande al lado
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        Cortada <span style={{ color: ROJO }}>≠ sin riesgo</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿12 uvas: <span style={{ color: "#4ee08a" }}>SÍ</span> o <span style={{ color: ROJO }}>NO</span>?
      </Chip>
      <Fuente3D desde={E.lisa} hasta={E.pregunta} texto="NHS · HSE · Arch Dis Child 2016" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que reparte las uvas"
        guardar="Guardalo: en 4, a lo largo y sentados"
        comentar="¿12 uvas: sí o no?"
      />
      <Audio src={staticFile("138-uvas-doce-chicos/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 8, 14], mira: [0, 2.1, 0], fov: 34 }];
export const Portada138: React.FC = () => (
  <Portada arriba="a un chico, las 12 uvas NO se dan" grande="ENTERAS" sello="OJO" colorSello={C.azul} numero={138}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Uvas e={estadoPortadaUvas()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
