import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/117-obelisco-31-dias/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { ObeliscoObra, estadoPortadaObelisco, type EstadoObelisco } from "../../kit3d/objetos/ObeliscoObra";

// Mundo: el Obelisco que se construye mientras se tachan 31 casilleros de calendario.
// Fuente: Gobierno de la Ciudad de Buenos Aires.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  anio: r.f(2),
  prebisch: r.f(3),
  mes: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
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

type V = [number, number, number];
const ENTERO = { pos: [-1.2, 2.6, 19] as V, mira: [-1.2, 1.7, 0] as V, fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.mes, ...ENTERO },
  { f: DURACION, pos: [-1.2, 2.6, 16], mira: [-1.2, 1.8, 0], fov: 36 },
];

const estado = (frame: number): EstadoObelisco => ({
  frame,
  altura: k(frame, [[E.gancho, 1], [E.golpe - 2, 1], [E.golpe, 0], [E.golpe + 70, 1]]),
  dias: k(frame, [[E.golpe, 0], [E.golpe + 70, 1]]),
  brillo: k(frame, [[E.golpe + 70, 0], [E.golpe + 90, 1], [E.ojo, 0.3]]),
});

const DESTACAR = ["Obelisco", "Treinta y un días", "mil novecientos treinta y seis", "Prebisch", "Ojo:", "Guardalo", "mandáselo", "nada"];
const CIFRAS: [string, string][] = [
  ["Treinta y un días", "31 días"],
  ["treinta y un días", "31 días"],
  ["mil novecientos treinta y seis", "1936"],
  ["mil quinientos treinta y seis", "1536"],
  ["mil quinientos ochenta", "1580"],
  ["cuatrocientos años", "400 años"],
  ["veintitrés de mayo", "23 de mayo"],
  ["noventa años", "90 años"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.golpe, "scratch", 0.45],
  [E.golpe + 6, "tic", 0.4],
  [E.anio, "whoosh", 0.35],
  [E.prebisch, "sello", 0.4],
  [E.golpe + 70, "ding", 0.5],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const Obelisco3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <ObeliscoObra e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe - 2} x={540} y={300}>
        ¿Cuánto tardaron en <span style={{ color: ACENTO }}>hacerlo</span>?
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.anio - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>31 días</span>
      </Chip>
      <Chip desde={E.anio + 4} hasta={E.prebisch - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>1936</span> · 400 años de la 1.ª fundación
      </Chip>
      <Chip desde={E.prebisch + 4} hasta={E.mes - 2} x={540} y={300}>
        Gobierno de la Ciudad · <span style={{ color: ACENTO }}>Prebisch · 23 de mayo</span>
      </Chip>
      <Chip desde={E.mes + 4} hasta={E.ojo - 2} x={540} y={300}>
        Tiempo récord · <span style={{ color: ACENTO }}>90 años</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300}>
        1536 <span style={{ color: ACENTO }}>Mendoza</span> · 1580 Garay
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Obelisco: <span style={{ color: ACENTO }}>31 días</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Cuántas veces <span style={{ color: ACENTO }}>fuiste</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que dice que acá nada se termina a tiempo" />
      <Audio src={staticFile("117-obelisco-31-dias/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-1.2, 2.6, 16], mira: [-1.2, 1.8, 0], fov: 36 }];
export const Portada117: React.FC = () => (
  <Portada arriba="¿cuánto tardaron?" grande="31 DÍAS" sello="🗼" colorSello={C.azul} numero={117}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <ObeliscoObra e={estadoPortadaObelisco()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
