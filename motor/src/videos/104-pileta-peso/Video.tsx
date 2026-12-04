import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/104-pileta-peso/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PiletaLona, estadoPortadaPileta, type EstadoPiletaLona } from "../../kit3d/objetos/PiletaLona";

// Mundo: una pileta de lona de 3 m con medio metro de agua (arriba) y debajo 175 bidones de 20 L (la misma
// agua, en bidones). Cuenta: pi × 1,5² × 0,5 ≈ 3,5 m3 ≈ 3.500 L ≈ 3.500 kg. Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  cuenta: r.f(1),
  medidas: r.f(2),
  kilos: r.f(3),
  bidones: r.f(4),
  ojo: r.f(5),
  piso: r.f(6),
  regla: r.f(7),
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

const TODO = { pos: [0, 7.5, 14] as [number, number, number], mira: [0, 1.9, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...TODO },
  { f: E.bidones, ...TODO },
  { f: DURACION, pos: [0, 7.2, 13.2], mira: [0, 1.9, 0], fov: 36 },
];

const estado = (frame: number): EstadoPiletaLona => ({
  frame,
  pileta: k(frame, [[0, 0], [14, 1]]),
  agua: k(frame, [[0, 1], [E.cuenta, 1]]),
  bidones: k(frame, [[0, 0], [E.bidones, 0], [E.bidones + 70, 1]]),
  brillo: k(frame, [[E.cuenta, 0], [E.kilos, 1], [E.bidones, 0.2]]),
});

const DESTACAR = ["tres", "toneladas", "kilo", "bidones", "Ojo:", "profesional", "regla", "mandáselo"];
const CIFRAS: [string, string][] = [
  ["tres mil quinientos", "3.500"],
  ["ciento setenta y cinco", "175"],
  ["veinte", "20"],
  ["medio metro", "0,5 m"],
  ["tres metros", "3 m"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.cuenta + 4, "pop", 0.3],
  [E.medidas + 4, "tic", 0.3],
  [E.kilos + 4, "sello", 0.35],
  [E.bidones, "whoosh", 0.35],
  [E.bidones + 70, "ding", 0.5],
  [E.ojo, "scratch", 0.4],
  [E.piso, "pop", 0.3],
  [E.regla, "pop", 0.35],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const PiletaPeso3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PiletaLona e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.cuenta - 2} x={540} y={300}>
        Llena: <span style={{ color: ACENTO }}>+3 toneladas</span>
      </Chip>
      <Chip desde={E.cuenta + 4} hasta={E.medidas - 2} x={540} y={300}>
        1 litro ≈ <span style={{ color: ACENTO }}>1 kilo</span>
      </Chip>
      <Chip desde={E.medidas + 4} hasta={E.kilos - 2} x={540} y={300}>
        3 m × 0,5 m ≈ <span style={{ color: ACENTO }}>3.500 L</span>
      </Chip>
      <Chip desde={E.kilos + 4} hasta={E.bidones - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>3.500 kg</span>
      </Chip>
      <Chip desde={E.bidones + 4} hasta={E.ojo - 2} x={540} y={300}>
        <span style={{ color: ACENTO }}>175</span> bidones de 20 L
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.piso - 2} x={540} y={300}>
        Cuenta <span style={{ color: ACENTO }}>aproximada</span>
      </Chip>
      <Chip desde={E.piso + 4} hasta={E.regla - 2} x={540} y={300}>
        Piso <span style={{ color: ACENTO }}>firme y parejo</span>
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Litros = <span style={{ color: ACENTO }}>kilos</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Qué <span style={{ color: ACENTO }}>tamaño</span> tiene la tuya?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al vecino que la quiere armar en el balcón" />
      <Audio src={staticFile("104-pileta-peso/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 7.5, 14], mira: [0, 1.9, 0], fov: 36 }];
export const Portada104: React.FC = () => (
  <Portada arriba="tu pileta de lona" grande="pesa +3 toneladas" sello="LA CUENTA" colorSello={C.rojo} numero={104}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PiletaLona e={estadoPortadaPileta()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
