import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/099-dia-mas-largo/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { DiaLargo, estadoPortadaDia, type EstadoDia } from "../../kit3d/objetos/DiaLargo";

// Mundo: tres pistas de 24 horas (Ushuaia, Buenos Aires, Salta) con la barra de luz del 21/12/2026.
// Fuente: timeanddate.com (salida y puesta del sol). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  salta: r.f(1),
  solsticio: r.f(2),
  cifras: r.f(3),
  dif: r.f(4),
  motivo: r.f(5),
  ojo: r.f(6),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const BA = E.cifras + 80;
const SA = E.cifras + 170;

const TODO = { pos: [0, 2.6, 24] as [number, number, number], mira: [0, 2.6, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...TODO },
  { f: E.dif + 6, ...TODO },
  { f: E.motivo, ...TODO },
  { f: E.pregunta, ...TODO },
  { f: DURACION, pos: [0, 2.6, 19], mira: [0, 2.6, 0], fov: 36 },
];

const estado = (frame: number): EstadoDia => ({
  frame,
  filas: [
    k(frame, [[0, 0], [8, 1]]),
    k(frame, [[BA - 10, 0], [BA, 1]]),
    k(frame, [[E.salta, 0], [E.salta + 8, 1]]),
  ],
  luz: [
    k(frame, [[4, 0], [E.gancho + 150, 1]]),
    k(frame, [[BA, 0], [BA + 40, 1]]),
    k(frame, [[E.salta + 6, 0], [E.salta + 70, 1]]),
  ],
  brillo: [
    k(frame, [[E.cifras, 0], [E.cifras + 10, 1], [BA - 4, 1], [BA, 0], [E.dif, 0], [E.dif + 8, 1], [E.motivo, 0]]),
    k(frame, [[BA, 0], [BA + 10, 1], [SA - 4, 1], [SA, 0]]),
    k(frame, [[SA, 0], [SA + 10, 1], [E.dif - 4, 1], [E.dif, 0], [E.dif + 8, 1], [E.motivo, 0]]),
  ],
  reloj: k(frame, [[0, 0], [14, 1]]),
});

const DESTACAR = ["Ushuaia", "Salta", "solsticio", "diecisiete", "cuarenta", "más largo", "Ojo:", "Guardalo", "noche", "mandáselo", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["veintiuno de diciembre", "21 de diciembre"],
  ["diecisiete horas y veinte minutos", "17 h 20 min"],
  ["catorce horas y veintiocho minutos", "14 h 28 min"],
  ["trece horas y cuarenta", "13 h 40 min"],
  ["tres horas y cuarenta minutos", "3 h 40 min"],
  ["ocho y diez", "8:10"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.salta, "whoosh", 0.4],
  [E.solsticio, "sello", 0.4],
  [E.cifras, "ding", 0.4],
  [BA, "ding", 0.35],
  [SA, "ding", 0.35],
  [E.dif, "sello", 0.45],
  [E.motivo, "pop", 0.35],
  [E.guardalo, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const DiaMasLargo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <DiaLargo e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.salta - 2} x={540} y={300}>
        Ushuaia · <span style={{ color: ACENTO }}>4:51 a 22:11</span>
      </Chip>
      <Chip desde={E.salta + 4} hasta={E.solsticio - 2} x={540} y={300}>
        Salta · sol hasta las <span style={{ color: ACENTO }}>20:10</span>
      </Chip>
      <Chip desde={E.solsticio + 4} hasta={E.cifras - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>21/12</span> · solsticio
      </Chip>
      <Chip desde={E.cifras + 4} hasta={BA - 2} x={540} y={300}>
        Ushuaia · <span style={{ color: ACENTO }}>17 h 20 min</span>
      </Chip>
      <Chip desde={BA + 2} hasta={SA - 2} x={540} y={300}>
        Buenos Aires · <span style={{ color: ACENTO }}>14 h 28 min</span>
      </Chip>
      <Chip desde={SA + 2} hasta={E.dif - 2} x={540} y={300}>
        Salta · <span style={{ color: ACENTO }}>13 h 40 min</span>
      </Chip>
      <Chip desde={E.dif + 4} hasta={E.motivo - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>+3 h 40 min</span> de sol
      </Chip>
      <Chip desde={E.motivo + 4} hasta={E.ojo - 2} x={540} y={300}>
        Más al sur = <span style={{ color: ACENTO }}>más luz</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300} color="#4a8bff">
        Sale el sol → <span style={{ color: "#8ab4ff" }}>se pone</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Diciembre: sur <span style={{ color: ACENTO }}>más luz</span> · junio: al revés
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿A qué hora <span style={{ color: ACENTO }}>anochece</span> en tu ciudad?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que dice que en el sur siempre es de noche" />
      <Audio src={staticFile("099-dia-mas-largo/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 21], mira: [0, 2.6, 0], fov: 36 }];
export const Portada099: React.FC = () => (
  <Portada arriba="el día más largo del año" grande="no dura lo mismo" sello="17 h 20" colorSello={C.rojo} numero={99}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <DiaLargo e={estadoPortadaDia()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
