import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-110-flight-canceled/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { VueloCancelado, portadaVuelo, type EstadoVuelo } from "../../kit3d/objetos/VueloCancelado";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// @letmeexplain.us #110 (actualidad, tormenta de Navidad): vuelo cancelado, voucher vs reembolso (DOT).
// Voucher sobre una pila de monedas; aceptarlo las hace desaparecer, decir que no las devuelve.
// Después reloj de 3 horas y la pista con agua, snack y escalera.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  tormenta: r.f(1),
  acepta: r.f(2),
  no: r.f(3),
  tres: r.f(4),
  pista: r.f(5),
  ojo: r.f(6),
  guardar: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;
const AGUA = r.w(5, "water");
const BAJAR = r.w(5, "way");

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

const estado = (frame: number): EstadoVuelo => ({
  frame,
  // el avión está desde el cuadro 0; se va cuando el foco son las monedas
  avion: k(frame, [[E.acepta - 6, 1], [E.acepta + 4, 0], [E.tres - 4, 0], [E.tres + 8, 1], [E.guardar - 4, 1], [E.guardar + 6, 0]]),
  tablero: k(frame, [[E.tormenta, 0], [E.tormenta + 10, 1], [E.acepta - 4, 1], [E.acepta + 4, 0]]),
  rojas: k(frame, [[E.tormenta + 10, 0], [E.acepta - 10, 1]]),
  tormenta: k(frame, [[E.tormenta, 0], [E.tormenta + 12, 1], [E.acepta - 4, 1], [E.acepta + 6, 0], [E.ojo, 0], [E.ojo + 10, 1], [E.guardar - 4, 1], [E.guardar + 6, 0]]),
  voucher: k(frame, [[0, 1], [E.tormenta - 4, 1], [E.tormenta + 6, 0], [E.acepta - 4, 0], [E.acepta + 8, 1], [E.tres - 4, 1], [E.tres + 6, 0], [E.guardar - 4, 0], [E.guardar + 8, 1]]),
  acepta: k(frame, [[E.acepta + 18, 0], [E.acepta + 26, 1], [E.no - 4, 1], [E.no + 4, 0]]),
  rechaza: k(frame, [[E.no + 6, 0], [E.no + 14, 1]]),
  pila: k(frame, [[E.acepta - 4, 0],[E.acepta + 6, 1], [E.tres - 4, 1], [E.tres + 6, 0], [E.guardar - 4, 0], [E.guardar + 8, 1]]),
  monedas: k(frame, [[0, 1], [E.acepta + 26, 1], [E.no - 8, 0], [E.no + 18, 0], [E.no + 62, 1]]),
  reloj: k(frame, [[E.tres, 0], [E.tres + 10, 1], [E.ojo - 4, 1], [E.ojo + 6, 0]]),
  horas: k(frame, [[E.tres + 8, 0], [E.tres + 45, 3], [E.pista, 3], [E.pista + 6, 0], [AGUA, 0], [AGUA + 24, 2], [BAJAR, 2], [BAJAR + 18, 3]]),
  agua: k(frame, [[AGUA, 0], [AGUA + 10, 1], [E.guardar - 4, 1], [E.guardar + 6, 0]]),
  escalera: k(frame, [[BAJAR, 0], [BAJAR + 10, 1], [E.guardar - 4, 1], [E.guardar + 6, 0]]),
});

const ANCHA = { pos: [0, 2.6, 16] as [number, number, number], mira: [0, 2.1, 0] as [number, number, number], fov: 40 };

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.3, 15], mira: [0, 2.1, 0], fov: 40 },
  { f: E.tormenta, ...ANCHA },
  { f: E.acepta, pos: [0.3, 2.2, 13.5], mira: [0, 1.8, 0], fov: 40 },
  { f: E.no, pos: [-0.3, 2.2, 13], mira: [0, 1.8, 0], fov: 40 },
  { f: E.tres, pos: [0, 2.5, 15], mira: [0, 2.1, 0], fov: 40 },
  { f: E.pista, pos: [0, 3.2, 15.5], mira: [0, 1.9, 0], fov: 40 },
  { f: E.ojo, ...ANCHA },
  { f: E.guardar, pos: [0, 2.3, 14], mira: [0, 1.8, 0], fov: 40 },
  { f: DURACION, pos: [0, 2.3, 14], mira: [0, 1.8, 0], fov: 40 },
];

const DESTACAR = ["voucher", "money", "storm", "refund", "no", "three", "tarmac", "Water", "Heads", "Save", "Yes", "Send"];
const CIFRAS: [string, string][] = [
  ["three hours", "3 hours"],
  ["two hours", "2 hours"],
  ["by three", "by 3"],
];

const efectos: Efecto[] = [
  [6, "pop", 0.55],
  [E.tormenta, "whoosh", 0.4],
  [E.tormenta + 24, "tic", 0.45],
  [E.acepta + 18, "pop", 0.4],
  [E.acepta + 30, "scratch", 0.4],
  [E.no + 8, "sello", 0.5],
  [E.no + 56, "ding", 0.45],
  [E.tres + 8, "tic", 0.45],
  [AGUA, "pop", 0.45],
  [BAJAR, "pop", 0.45],
  [E.ojo, "sello", 0.45],
  [E.guardar, "ding", 0.5],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Rojo: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#ff8a7a" }}>{children}</span>;
const Oro: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: ACENTO }}>{children}</span>;

export const FlightCanceledEn110: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="plata">
        <Camara tomas={TOMAS} />
        <VueloCancelado e={e} />
        <PisoSombra y={0} opacidad={0.22} />
      </Estudio>
      <Gancho3D lineas={["Flight canceled?", "That *voucher*", "could cost you"]} hasta={E.tormenta} />
      <Chip desde={E.tormenta + 4} hasta={E.acepta} x={540} y={330} color="#8fe3ff">
        Storm · <span style={{ color: "#8fe3ff" }}>Christmas travel</span>
      </Chip>
      <Chip desde={E.acepta + 6} hasta={E.no} x={540} y={330} color="#ff5a4a">
        Accept = <Rojo>refund usually gone</Rojo>
      </Chip>
      <Chip desde={E.no + 6} hasta={E.tres} x={540} y={330}>
        Say no = <Oro>money back</Oro>
      </Chip>
      <Chip desde={E.tres + 4} hasta={E.pista} x={540} y={330}>
        Domestic change: <Oro>3+ hours</Oro>
      </Chip>
      <Chip desde={E.pista + 4} hasta={BAJAR} x={540} y={330} color="#8fe3ff">
        Water + snack: <span style={{ color: "#8fe3ff" }}>by 2 hours</span>
      </Chip>
      <Chip desde={BAJAR} hasta={E.ojo} x={540} y={330}>
        Way off: <Oro>by 3 hours</Oro>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={330} color="#ff5a4a">
        Exceptions: <Rojo>safety · air traffic</Rojo>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={330}>
        Want your money? <Oro>Don&apos;t accept</Oro>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        Ever canceled on? <Oro>Yes or no</Oro>
      </Chip>
      <Fuente3D desde={E.acepta} hasta={E.guardar} texto="U.S. Department of Transportation" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to whoever's flying home for Christmas"
        guardar="Save this: want your money? Don't accept"
        comentar="Ever had a flight canceled? Yes or no."
      />
      <Audio src={staticFile("en-110-flight-canceled/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.3, 13.5], mira: [0, 2.0, 0], fov: 40 }];
export const PortadaEn110: React.FC = () => (
  <Portada arriba="flight canceled?" grande="DON'T TAP YET" sello="REFUND?" colorSello={C.azul} numero={110}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <VueloCancelado e={portadaVuelo()} />
      <PisoSombra opacidad={0.2} />
    </Estudio>
  </Portada>
);
