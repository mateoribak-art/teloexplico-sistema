import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-064-gift-card-scam/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { TarjetaRegalo, portadaTarjetaRegalo, type EstadoTarjetaRegalo } from "../../kit3d/objetos/TarjetaRegalo";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// @letmeexplain.us #64: pagar con tarjeta de regalo = estafa (FTC).
// Tarjeta de regalo a la izquierda, celular del estafador a la derecha. Los números viajan al estafador,
// signo de prohibido, disfraces (IRS / servicios) con reloj urgente, y si ya pagaste la moneda vuelve (empresa de la tarjeta).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  ftc: r.f(2),
  nadie: r.f(3),
  disfraz: r.f(4),
  ojo: r.f(5),
  reporte: r.f(6),
  guardar: r.f(7),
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

const AMPLIA = { pos: [0, 2.6, 16] as [number, number, number], mira: [0, 1.9, 0] as [number, number, number], fov: 40 };

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.4, 15], mira: [0, 1.9, 0], fov: 40 },
  { f: E.golpe, pos: [0.4, 2.2, 12.5], mira: [0.4, 1.9, 0], fov: 40 },
  { f: E.ftc, pos: [0, 2.4, 15], mira: [0, 1.9, 0], fov: 40 },
  { f: E.nadie, pos: [0.4, 2.2, 12.5], mira: [0.4, 1.9, 0], fov: 40 },
  { f: E.disfraz, pos: [0.4, 3.0, 15], mira: [0.4, 2.6, 0], fov: 40 },
  { f: E.ojo, pos: [-0.2, 2.3, 13], mira: [-0.2, 1.9, 0], fov: 40 },
  { f: E.reporte, pos: [0, 2.4, 15], mira: [0, 1.9, 0], fov: 40 },
  { f: E.guardar, ...AMPLIA },
  { f: DURACION, ...AMPLIA },
] as Toma[];

const estado = (frame: number): EstadoTarjetaRegalo => ({
  frame,
  tarjeta: k(frame, [[0, 0], [10, 1]]),
  codigo: k(frame, [[E.gancho + 20, 0], [E.gancho + 32, 1], [E.ojo, 1], [E.ojo + 10, 0]]),
  vuela: k(frame, [[E.golpe - 20, 0], [E.golpe + 6, 0], [E.ftc + 30, 1]]),
  prohibido: k(frame, [[E.nadie, 0], [E.nadie + 12, 1], [E.disfraz, 1], [E.disfraz + 8, 0]]),
  disfraz: k(frame, [[E.disfraz, 0], [E.disfraz + 10, 1], [E.ojo - 4, 1], [E.ojo + 6, 0]]),
  urgente: k(frame, [[E.disfraz + 24, 0], [E.disfraz + 34, 1], [E.ojo - 4, 1], [E.ojo + 6, 0]]),
  reembolso: k(frame, [[E.ojo + 14, 0], [E.ojo + 50, 1]]),
  tilde: k(frame, [[E.ojo + 50, 0], [E.ojo + 62, 1], [E.guardar - 4, 1], [E.guardar + 6, 0]]),
});

const DESTACAR = ["gift", "scam", "scammers", "FTC", "IRS", "Heads", "report", "Save", "Hang", "Yes", "Send"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 10, "tic", 0.45],
  [E.golpe, "scratch", 0.45],
  [E.ftc, "whoosh", 0.35],
  [E.nadie + 6, "sello", 0.5],
  [E.disfraz + 10, "pop", 0.4],
  [E.ojo, "sello", 0.45],
  [E.ojo + 50, "ding", 0.5],
  [E.reporte, "tic", 0.4],
  [E.guardar, "ding", 0.5],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const GiftCardScamEn064: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <TarjetaRegalo e={e} />
        <PisoSombra y={0} opacidad={0.22} />
      </Estudio>
      <Chip desde={E.gancho + 14} hasta={E.golpe} x={540} y={300} color="#ff5a4a">
        "Pay the fine with a <span style={{ color: "#ff8a7a" }}>gift card</span>"
      </Chip>
      <Chip desde={E.golpe + 4} hasta={E.ftc} x={540} y={300} color="#ff5a4a">
        It's a <span style={{ color: "#ff8a7a" }}>scam</span>. Every time.
      </Chip>
      <Chip desde={E.ftc + 6} hasta={E.nadie} x={540} y={300}>
        FTC: <span style={{ color: ACENTO }}>only scammers</span> ask for gift cards
      </Chip>
      <Chip desde={E.nadie + 6} hasta={E.disfraz} x={540} y={300}>
        No real business or agency <span style={{ color: ACENTO }}>ever</span>
      </Chip>
      <Chip desde={E.disfraz + 8} hasta={E.ojo} x={540} y={300} color="#ff5a4a">
        IRS · utility co. · <span style={{ color: "#ff8a7a" }}>"act now!"</span>
      </Chip>
      <Chip desde={E.ojo + 6} hasta={E.reporte} x={540} y={300}>
        Already paid? <span style={{ color: ACENTO }}>Call the card company</span>
      </Chip>
      <Chip desde={E.reporte + 6} hasta={E.guardar} x={540} y={300} color="#5fd2ff">
        Report: <span style={{ color: "#5fd2ff" }}>ReportFraud.ftc.gov</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Gift cards demanded? <span style={{ color: ACENTO }}>Scam. Hang up.</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Tried on you? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the relative who answers every unknown number" />
      <Audio src={staticFile("en-064-gift-card-scam/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.3, 14], mira: [0, 1.9, 0], fov: 40 }];
export const PortadaEn064: React.FC = () => (
  <Portada arriba="pay with a gift card?" grande="IT'S A SCAM" sello="FTC" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <TarjetaRegalo e={portadaTarjetaRegalo()} />
      <PisoSombra opacidad={0.2} />
    </Estudio>
  </Portada>
);
