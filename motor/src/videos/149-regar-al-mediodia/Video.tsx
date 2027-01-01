import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/149-regar-al-mediodia/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { RiegoPlanta, estadoPortadaRiego, type EstadoRiego } from "../../kit3d/objetos/RiegoPlanta";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Regar al mediodía. Mundo: una maceta al sol; corte de una hoja donde la gota hace de lente.
// Mecanismo: en hoja lisa el punto de luz no cae sobre la hoja; los pelos levantan la gota y sí.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  secar: r.w(0, "secar"),
  miedo: r.f(1),
  gota: r.w(1, "gota"),
  lupa: r.w(1, "lupa"),
  estudio: r.f(2),
  lisas: r.f(3),
  noQuemar: r.w(3, "quemar"),
  ojo: r.f(4),
  peludas: r.w(4, "peludas"),
  aire: r.w(4, "aire"),
  quema: r.w(4, "quemar"),
  temprano: r.f(5),
  evapora: r.w(5, "evapora"),
  caida: r.f(6),
  seca: r.w(6, "seca"),
  rega: r.w(6, "regá"),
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

const MIRA: [number, number, number] = [0, 1.75, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 3.2, 14], mira: MIRA, fov: 34 },
  { f: E.secar, pos: [0, 3, 12.6], mira: MIRA, fov: 34 },
  { f: E.miedo + 12, pos: [0.6, 4, 12], mira: [0, 1.8, 0], fov: 34 },
  { f: E.lupa - 4, pos: [0.6, 4, 12], mira: [0, 1.8, 0], fov: 34 },
  { f: E.lupa + 10, pos: [0, 2.6, 14], mira: [0, 2, 0], fov: 34 },
  { f: E.estudio + 14, pos: [0.8, 3, 13.6], mira: [0, 2, 0], fov: 34 },
  { f: E.noQuemar + 14, pos: [-0.5, 2.8, 13.4], mira: [0, 2, 0], fov: 34 },
  { f: E.aire + 12, pos: [0.3, 2.9, 13], mira: [0, 2.1, 0], fov: 34 },
  { f: E.temprano - 4, pos: [0.3, 2.9, 13], mira: [0, 2.1, 0], fov: 34 },
  { f: E.temprano + 10, pos: [-0.6, 3.2, 14.2], mira: MIRA, fov: 34 },
  { f: E.caida + 14, pos: [0.3, 3.4, 13.4], mira: MIRA, fov: 34 },
  { f: E.rega + 16, pos: [0.4, 4.2, 13], mira: MIRA, fov: 34 },
  { f: E.pregunta + 14, pos: [-0.3, 3, 13.4], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 3.2, 14.4], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoRiego => ({
  frame,
  sol: k(frame, [
    [E.temprano - 2, 1],
    [E.temprano + 14, 0.15],
    [E.caida - 2, 0.15],
    [E.caida + 12, 1],
  ]),
  seca: k(frame, [
    [E.gancho, 0.15],
    [E.secar - 6, 0.25],
    [E.secar + 10, 1],
    [E.miedo - 4, 1],
    [E.miedo + 4, 0],
    [E.caida, 0],
    [E.caida + 12, 1],
    [E.rega + 10, 1],
    [E.rega + 40, 0.05],
  ]),
  gotas: k(frame, [
    [E.miedo, 0],
    [E.gota + 8, 1],
    [E.temprano - 4, 1],
    [E.temprano + 2, 0],
  ]),
  corte: frame >= E.lupa - 2 && frame < E.temprano ? 1 : 0,
  rayos: k(frame, [
    [E.lupa, 0],
    [E.lupa + 10, 1],
  ]),
  pelos: k(frame, [
    [E.peludas - 4, 0],
    [E.aire + 10, 1],
  ]),
  quema: k(frame, [
    [E.quema - 4, 0],
    [E.quema + 12, 1],
  ]),
  riego: k(frame, [
    [E.temprano + 4, 0],
    [E.temprano + 18, 1],
    [E.caida - 4, 1],
    [E.caida + 4, 0],
    [E.rega - 6, 0],
    [E.rega + 8, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 8, 0],
  ]),
  vapor: k(frame, [
    [E.evapora - 8, 0],
    [E.evapora + 6, 0.45],
    [E.caida - 4, 0.45],
    [E.caida + 4, 0],
  ]),
});

const DESTACAR = ["quemarla", "secar", "gota", "lupa", "Hungría", "lisas", "Ojo", "peludas", "quemar", "temprano", "evapora", "seca", "regá", "mediodía", "Mandáselo"];
const CIFRAS: [string, string][] = [["dos mil diez", "2010"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.secar, "scratch", 0.4],
  [E.miedo, "whoosh", 0.35],
  [E.gota, "burbuja", 0.5],
  [E.lupa, "whoosh", 0.4],
  [E.estudio, "tic", 0.45],
  [E.lisas, "pop", 0.45],
  [E.noQuemar, "ding", 0.45],
  [E.ojo, "scratch", 0.4],
  [E.peludas, "pop", 0.45],
  [E.quema, "latigo", 0.45],
  [E.temprano, "whoosh", 0.35],
  [E.evapora, "burbuja", 0.45],
  [E.caida, "whoosh", 0.35],
  [E.seca, "tic", 0.45],
  [E.rega, "ding", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const Riego3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <RiegoPlanta e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Por miedo a", "*QUEMARLA*", "la dejás secar"]} hasta={E.miedo - 4} y={200} />
      <Chip desde={E.miedo + 4} hasta={E.lupa} x={540} y={330}>
        El miedo: <span style={{ color: ACENTO }}>gota al sol</span>
      </Chip>
      <Chip desde={E.lupa} hasta={E.estudio} x={540} y={330} color={ROJO}>
        ¿Hace de <span style={{ color: ROJO, fontSize: 76 }}>lupa</span>?
      </Chip>
      <Chip desde={E.estudio + 4} hasta={E.lisas} x={540} y={330}>
        Hungría, <span style={{ color: ACENTO, fontSize: 76 }}>2010</span>
      </Chip>
      <Chip desde={E.lisas + 2} hasta={E.ojo} x={540} y={330} color="#4ee07a">
        Hoja lisa: <span style={{ color: "#4ee07a" }}>✓ no la quema</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.quema} x={540} y={330}>
        Ojo: <span style={{ color: ACENTO }}>hoja con pelos</span>
      </Chip>
      <Chip desde={E.quema} hasta={E.temprano} x={540} y={330} color={ROJO}>
        <span style={{ color: ROJO }}>✕ puede quemar</span>
      </Chip>
      <Chip desde={E.temprano + 4} hasta={E.caida} x={540} y={330}>
        Mejor <span style={{ color: ACENTO }}>temprano</span>: se evapora menos
      </Chip>
      <Chip desde={E.caida + 4} hasta={E.rega} x={540} y={330} color={ROJO}>
        ¿Caída y <span style={{ color: ROJO }}>tierra seca</span>?
      </Chip>
      <Chip desde={E.rega} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO, fontSize: 76 }}>Regá ya</span>, a la tierra
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        ¿Al mediodía: <span style={{ color: ACENTO }}>sí o no</span>?
      </Chip>
      <Fuente3D desde={E.estudio} hasta={E.temprano} texto="Egri y otros, New Phytologist, 2010" />
      <Fuente3D desde={E.temprano} hasta={E.pregunta} texto="Penn State Extension" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que te reta por regar con sol"
        guardar="Guardalo: caída y tierra seca, regá ya"
        comentar="¿Regás al mediodía: sí o no?"
      />
      <Audio src={staticFile("149-regar-al-mediodia/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.2, 17], mira: [0, 1.8, 0], fov: 34 }];
export const Portada149: React.FC = () => (
  <Portada arriba="por miedo a quemarla," grande="SECA" sello="¿Y LA LUPA?" colorSello={C.azul} numero={149}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <RiegoPlanta e={estadoPortadaRiego()} />
    </Estudio>
  </Portada>
);
