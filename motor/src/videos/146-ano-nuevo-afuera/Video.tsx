import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/146-ano-nuevo-afuera/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { GloboHoras, type EstadoGlobo, type LonLat } from "../../kit3d/objetos/GloboHoras";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C, display, mono } from "../../kit/marca";

// Argentina (fin de año): a qué hora argentina es medianoche para tu gente de afuera.
// Mundo: un globo real que gira hacia el oeste siguiendo el meridiano de medianoche; arriba, el reloj argentino.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  tarde: r.w(0, "llegás"),
  planeta: r.f(1),
  medianoche: r.w(1, "medianoche"),
  zelanda: r.f(2),
  nz: r.w(2, "Nueva"),
  japon: r.f(3),
  madrid: r.f(4),
  roma: r.w(4, "Roma"),
  miami: r.f(5),
  miamiP: r.w(5, "Miami"),
  ojo: r.f(6),
  cinco: r.w(6, "cinco"),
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

const MIRA: [number, number, number] = [0, -0.1, 0];
const toma = (f: number, d: number): Toma => ({ f, pos: [0, -0.1, d * 1.06], mira: MIRA, fov: 34 });
const TOMAS: Toma[] = [
  toma(0, 18.5),
  toma(E.tarde + 8, 16.5),
  toma(E.planeta + 14, 19),
  toma(E.zelanda, 19),
  toma(E.nz + 8, 16),
  toma(E.japon - 4, 17.5),
  toma(E.japon + 14, 16),
  toma(E.madrid - 2, 18),
  toma(E.madrid + 18, 16),
  toma(E.miami - 2, 18),
  toma(E.miami + 16, 16),
  toma(E.ojo + 12, 18),
  toma(DURACION, 19),
];

/** hora argentina (puede pasar de 24) que marca el reloj */
const horaEn = (frame: number) =>
  k(frame, [
    [E.zelanda - 2, 4],
    [E.nz + 6, 8],
    [E.japon - 3, 8],
    [E.japon + 12, 12],
    [E.madrid - 3, 12],
    [E.madrid + 20, 20],
    [E.miami - 3, 20],
    [E.miami + 20, 26],
  ]);

const POS: Record<string, LonLat> = {
  ar: [-58.4, -34.6],
  nz: [174.8, -36.8],
  jp: [139.7, 35.7],
  md: [-3.7, 40.4],
  rm: [12.5, 41.9],
  mi: [-80.2, 25.8],
};
const COL = { ar: "#6ec6ff", nz: "#7bf0a8", jp: "#ff6a8a", md: "#ffc53d", rm: "#ff9a3d", mi: "#c79bff" };

const estado = (frame: number): EstadoGlobo => {
  const pin = (a: number) => k(frame, [[a, 0], [a + 6, 1.3], [a + 10, 1]]);
  const ciudad = (id: keyof typeof COL, aparece: number, desde: number, hasta: number) => ({
    lonlat: POS[id],
    color: COL[id],
    v: aparece <= 0 ? 1 : pin(aparece),
    desde,
    fuegos: frame >= desde && frame < hasta,
  });
  return {
    frame,
    // la vista siempre viaja hacia el oeste (longitud que baja)
    lon: k(frame, [
      [0, -26],
      [E.planeta, -36],
      [E.zelanda - 4, -172],
      [E.nz + 6, -188],
      [E.japon - 3, -192],
      [E.japon + 12, -218],
      [E.madrid - 3, -224],
      [E.madrid + 20, -358],
      [E.miami - 3, -362],
      [E.miami + 18, -438],
      [E.ojo - 3, -440],
      [E.ojo + 18, -392],
      [DURACION, -404],
    ]),
    lat: k(frame, [
      [E.planeta, 6],
      [E.zelanda, -16],
      [E.nz + 6, -28],
      [E.japon - 3, -28],
      [E.japon + 12, 26],
      [E.madrid + 20, 32],
      [E.miami + 18, 20],
      [E.ojo + 18, 10],
    ]),
    medianoche:
      frame < E.planeta
        ? -45
        : frame < E.zelanda - 2
          ? k(frame, [[E.planeta, 300], [E.zelanda - 2, 255]])
          : 15 * (21 - horaEn(frame)),
    lineaV: k(frame, [[0, 1], [E.ojo - 6, 1], [E.ojo + 4, 0]]),
    ciudades: [
      ciudad("ar", 0, E.cta, DURACION + 40),
      ciudad("md", 0, E.madrid + 18, E.miami),
      ciudad("nz", E.nz - 4, E.nz + 4, E.japon),
      ciudad("jp", E.japon, E.japon + 10, E.madrid),
      ciudad("rm", E.roma - 4, E.roma, E.miami),
      ciudad("mi", E.miamiP, E.miami + 18, E.ojo),
    ],
  };
};

const sombra = "0 4px 18px rgba(0,0,0,0.75), 0 1px 3px rgba(0,0,0,0.8)";

/** Reloj argentino + la ciudad que está brindando. */
const Reloj: React.FC = () => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [E.zelanda - 4, E.zelanda + 3, E.ojo - 6, E.ojo], [0, 1, 1, 0], clamp);
  if (v <= 0) return null;
  const h = horaEn(frame);
  const hh = Math.floor(h) % 24;
  const mm = Math.floor((h % 1) * 60);
  const dos = (n: number) => String(n).padStart(2, "0");
  const lugar =
    frame >= E.miami
      ? { n: "MIAMI", c: COL.mi, d: " · 1 de enero" }
      : frame >= E.madrid
        ? { n: frame >= E.roma ? "MADRID y ROMA" : "MADRID", c: COL.md, d: "" }
        : frame >= E.japon
          ? { n: "JAPÓN", c: COL.jp, d: "" }
          : { n: "NUEVA ZELANDA", c: COL.nz, d: "" };
  return (
    <div style={{ position: "absolute", top: 215, left: 0, right: 0, textAlign: "center", opacity: v, textShadow: sombra }}>
      <div style={{ fontFamily: mono, fontSize: 34, letterSpacing: 4, color: "rgba(255,255,255,0.8)" }}>HORA ARGENTINA{lugar.d}</div>
      <div style={{ fontFamily: display, fontWeight: 900, fontSize: 176, lineHeight: 1.05, color: "#fff", fontVariantNumeric: "tabular-nums" }}>
        {dos(hh)}:{dos(mm)}
      </div>
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 56, color: lugar.c }}>🎆 {lugar.n}</div>
    </div>
  );
};

/** 4 h ahora, 5 h en nuestro invierno. */
const Diferencia: React.FC = () => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [E.ojo, E.ojo + 6, E.pregunta - 6, E.pregunta], [0, 1, 1, 0], clamp);
  if (v <= 0) return null;
  const inv = frame >= E.cinco - 3;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", opacity: v, textShadow: sombra }}>
      <div style={{ fontFamily: mono, fontSize: 34, letterSpacing: 4, color: "rgba(255,255,255,0.8)" }}>ARGENTINA ↔ MADRID</div>
      <div style={{ fontFamily: display, fontWeight: 900, fontSize: 210, lineHeight: 1.05, color: inv ? "#FF4D4D" : "#fff" }}>{inv ? "5 h" : "4 h"}</div>
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 52, color: ACENTO }}>{inv ? "en nuestro invierno" : "en esta época"}</div>
    </div>
  );
};

const FILAS: [string, string, string][] = [
  ["Nueva Zelanda", "08:00", COL.nz],
  ["Japón", "12:00", COL.jp],
  ["Madrid y Roma", "20:00", COL.md],
  ["Miami (1/1)", "02:00", COL.mi],
];

/** La tabla para captura: a qué hora argentina llamar. */
const Tabla: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < E.pregunta) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 120, right: 120, padding: "22px 40px", borderRadius: 30, background: "rgba(5,12,24,0.82)", border: `3px solid ${ACENTO}` }}>
      <div style={{ fontFamily: mono, fontSize: 30, letterSpacing: 3, color: "rgba(255,255,255,0.8)", textAlign: "center" }}>LLAMÁ A ESTA HORA DE ACÁ</div>
      {FILAS.map(([n, h, c], i) => {
        const v = interpolate(frame, [E.pregunta + i * 4, E.pregunta + 6 + i * 4], [0, 1], clamp);
        return (
          <div key={n} style={{ display: "flex", justifyContent: "space-between", opacity: v, transform: `translateX(${(1 - v) * 40}px)`, fontFamily: display, fontWeight: 800, fontSize: 54, lineHeight: 1.5, color: "#fff" }}>
            <span style={{ color: c }}>{n}</span>
            <span>{h}</span>
          </div>
        );
      })}
    </div>
  );
};

const DESTACAR = ["cuatro", "medianoche", "oeste", "Zelanda", "Japón", "Madrid", "Miami", "Ojo", "cinco", "país", "Mandáselo"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.tarde, "error", 0.4],
  [E.planeta, "whoosh", 0.4],
  [E.medianoche, "pop", 0.4],
  [E.zelanda, "tic", 0.4],
  [E.nz + 4, "ding", 0.45],
  [E.japon, "whoosh", 0.35],
  [E.japon + 12, "ding", 0.45],
  [E.madrid, "whoosh", 0.4],
  [E.madrid + 20, "ding", 0.45],
  [E.roma, "pop", 0.45],
  [E.miami, "whoosh", 0.4],
  [E.miami + 20, "ding", 0.45],
  [E.ojo, "whoosh", 0.35],
  [E.cinco, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const AnoNuevoAfuera146: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} deriva={0.0006} />
        <GloboHoras e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Llamás a las 12", "a Madrid y llegás", "*4 H TARDE*"]} color={ACENTO} y={200} hasta={E.planeta - 8} />
      <Chip desde={E.planeta + 4} hasta={E.medianoche} x={540} y={340}>
        No brindan <span style={{ color: ACENTO }}>todos juntos</span>
      </Chip>
      <Chip desde={E.medianoche} hasta={E.zelanda - 4} x={540} y={340}>
        La medianoche va <span style={{ color: ACENTO }}>← al oeste</span>
      </Chip>
      <Reloj />
      <Diferencia />
      <Tabla />
      <Fuente3D desde={E.zelanda} hasta={E.madrid} texto="NZ Internal Affairs · NICT · SHN" />
      <Fuente3D desde={E.madrid} hasta={E.miami} texto="BOE (España) · INRiM · SHN" />
      <Fuente3D desde={E.miami} hasta={E.ojo} texto="NIST (EE. UU.) · SHN" />
      <Fuente3D desde={E.ojo} hasta={E.pregunta} texto="BOE (España) · SHN" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que llama tarde" guardar="Guardalo: Japón 12 · Madrid 20 · Miami 2" comentar="¿A qué país vas a saludar?" />
      <Audio src={staticFile("146-ano-nuevo-afuera/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 0.9, 17], mira: [0, 0.9, 0], fov: 34 }];
const PORTADA_GLOBO: EstadoGlobo = {
  frame: 14,
  lon: -30,
  lat: 8,
  medianoche: 15,
  lineaV: 1,
  ciudades: [
    { lonlat: POS.ar, color: COL.ar, v: 1.3, desde: 0, fuegos: false },
    { lonlat: POS.md, color: COL.md, v: 1.3, desde: 0, fuegos: true },
  ],
};
export const Portada146: React.FC = () => (
  <Portada arriba="Llamás a las 12 a Madrid" grande="4 H TARDE" sello="¿Y VOS?" colorSello={C.azul} numero={146}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <GloboHoras e={PORTADA_GLOBO} />
    </Estudio>
  </Portada>
);
