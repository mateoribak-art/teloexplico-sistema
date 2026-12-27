import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/141-cabalas-lentejas-valija/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Cabalas, estadoPortadaCabalas, type EstadoCabalas } from "../../kit3d/objetos/Cabalas";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina (Año Nuevo): por qué lentejas a las doce y qué pide el de la valija.
// Mundo: cazuela con sol de verano, lenteja contra moneda, bolsa romana, reloj de las doce,
// la manzana con la valija, la tarjeta y las dos cábalas lado a lado. Fuentes solo escritas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  forma: r.f(1),
  monedas: r.w(1, "moneditas"),
  romanos: r.f(2),
  abundancia: r.w(2, "abundancia"),
  cabala: r.f(3),
  doce: r.w(3, "doce"),
  valija: r.f(4),
  viajes: r.w(4, "viajes"),
  ojo: r.f(5),
  tarjeta: r.w(5, "lenteja"),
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
/** Presencia de un objeto entre dos momentos. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 3, 0],
    [a + 5, 1],
    [b - 3, 1],
    [b + 2, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 6, 12], mira: [0, 1.6, 0], fov: 34 },
  { f: 50, pos: [0, 4, 11.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.forma - 4, pos: [1, 4.5, 12], mira: [0, 1.6, 0], fov: 34 },
  { f: E.forma + 12, pos: [0, 2.2, 13.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.monedas, pos: [0, 2, 12], mira: [0, 1.7, 0], fov: 34 },
  { f: E.romanos - 4, pos: [-0.6, 2, 12], mira: [0, 1.7, 0], fov: 34 },
  { f: E.romanos + 12, pos: [-1.4, 3, 14], mira: [0, 1.8, 0], fov: 34 },
  { f: E.cabala - 4, pos: [1.2, 2.8, 12.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.cabala + 12, pos: [0, 3, 14], mira: [0, 1.8, 0], fov: 34 },
  { f: E.valija - 4, pos: [0, 3, 12.5], mira: [0, 1.8, 0], fov: 34 },
  { f: E.valija + 12, pos: [0, 7.5, 13], mira: [0, 0.8, 0], fov: 34 },
  { f: E.ojo - 4, pos: [0, 6, 12], mira: [0, 0.9, 0], fov: 34 },
  { f: E.ojo + 12, pos: [0, 2.4, 13.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [0, 2.4, 12], mira: [0, 1.7, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 3.4, 13.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.cta - 4, pos: [0, 3.4, 13], mira: [0, 1.4, 0], fov: 34 },
  { f: E.cta + 12, pos: [0, 6, 12.5], mira: [0, 1, 0], fov: 34 },
  { f: DURACION, pos: [0, 5.5, 12], mira: [0, 1.1, 0], fov: 34 },
];

const estado = (frame: number): EstadoCabalas => ({
  frame,
  plato: k(frame, [
    [E.forma - 3, 1],
    [E.forma + 2, 0],
  ]),
  sol: k(frame, [
    [30, 0],
    [40, 1],
    [E.forma - 3, 1],
    [E.forma + 2, 0],
  ]),
  moneda: entre(frame, E.forma, E.romanos),
  iguala: k(frame, [
    [E.monedas - 6, 0],
    [E.monedas + 6, 1],
  ]),
  roma: entre(frame, E.romanos, E.cabala),
  reloj: entre(frame, E.cabala, E.valija),
  manzana: Math.max(entre(frame, E.valija, E.ojo), entre(frame, E.cta, DURACION + 10)),
  vuelta: (frame - E.valija) / (E.ojo - E.valija),
  tarjeta: entre(frame, E.ojo, E.pregunta),
  opciones: entre(frame, E.pregunta, E.cta),
});

const DESTACAR = ["lentejas", "verano", "chiquitas", "moneditas", "romanos", "abundancia", "platito", "doce", "valija", "viajes", "cábala", "tarjeta", "ninguna", "ojotas", "Mandáselo"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [35, "pop", 0.35],
  [E.forma, "whoosh", 0.35],
  [E.monedas, "ding", 0.45],
  [E.romanos, "whoosh", 0.35],
  [E.abundancia, "pop", 0.45],
  [E.cabala, "whoosh", 0.35],
  [E.doce, "ding", 0.4],
  [E.valija, "whoosh", 0.35],
  [E.viajes, "pop", 0.45],
  [E.ojo, "scratch", 0.4],
  [E.tarjeta + 4, "error", 0.35],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const Cabalas3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <Cabalas e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Comés", "*lentejas*", "y no sabés por qué"]} color={ACENTO} hasta={E.forma - 4} />
      <Chip desde={E.forma + 6} hasta={E.monedas} x={540} y={340}>
        Redondas y <span style={{ color: ACENTO }}>chatas</span>
      </Chip>
      <Chip desde={E.monedas} hasta={E.romanos} x={540} y={340}>
        Lenteja ≈ <span style={{ color: ACENTO, fontSize: 70 }}>moneda</span>
      </Chip>
      <Chip desde={E.romanos + 6} hasta={E.abundancia} x={540} y={340}>
        Se cuenta: <span style={{ color: ACENTO }}>antigua Roma</span>
      </Chip>
      <Chip desde={E.abundancia} hasta={E.cabala} x={540} y={340} color={VERDE}>
        Lentejas = <span style={{ color: VERDE }}>abundancia</span>
      </Chip>
      <Chip desde={E.cabala + 6} hasta={E.doce} x={540} y={340}>
        La cábala: <span style={{ color: ACENTO }}>un platito</span>
      </Chip>
      <Chip desde={E.doce} hasta={E.valija} x={540} y={340}>
        <span style={{ color: ACENTO, fontSize: 90 }}>00:00</span>
      </Chip>
      <Chip desde={E.valija + 6} hasta={E.viajes} x={540} y={340}>
        🧳 Vuelta a la <span style={{ color: ACENTO }}>manzana</span>
      </Chip>
      <Chip desde={E.viajes} hasta={E.ojo} x={540} y={340} color={VERDE}>
        Pide <span style={{ color: VERDE, fontSize: 76 }}>VIAJES ✈</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.tarjeta} x={540} y={340} color={ROJO}>
        Cábala, <span style={{ color: ROJO }}>no magia</span>
      </Chip>
      <Chip desde={E.tarjeta} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        No paga la tarjeta <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿<span style={{ color: ACENTO }}>Lentejas</span>, <span style={{ color: VERDE }}>valija</span> o ninguna?
      </Chip>
      <Fuente3D desde={E.forma} hasta={E.valija} texto="Infobae 2022 · La Nación 2025" />
      <Fuente3D desde={E.valija} hasta={E.ojo} texto="La Nación 2025" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al de la valija en ojotas"
        guardar="Guardalo: lentejas por plata, valija por viajes"
        comentar="¿Lentejas, valija o ninguna?"
      />
      <Audio src={staticFile("141-cabalas-lentejas-valija/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 7, 12], mira: [0, 1.8, 0], fov: 34 }];
export const Portada141: React.FC = () => (
  <Portada arriba="comés en año nuevo y no sabés por qué" grande="LENTEJAS" sello="¿POR QUÉ?" colorSello={C.azul} numero={141}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Cabalas e={estadoPortadaCabalas()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
