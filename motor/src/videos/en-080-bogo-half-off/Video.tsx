import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-080-bogo-half-off/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Bogo, BogoVacio, type EstadoBogo } from "../../kit3d/objetos/Bogo";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: dos barras de precio, $100 y $50. Mecanismo: pagás $150 por dos que valen $200: ahorrás $50 = 25 %, promedio $75.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  campera: r.f(2),
  cuenta: r.f(3),
  porcentaje: r.f(4),
  ojo: r.f(5),
  regla: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoBogo => ({
  ...BogoVacio,
  frame: f,
  a: k(f, E.gancho + 2, E.gancho + 24),
  b: k(f, E.gancho + 12, E.gancho + 36),
  media: k(f, E.porcentaje + 20, E.porcentaje + 45),
});

const VISTA: Toma = { f: 0, pos: [0, 1.6, 11.5], mira: [0, 1.2, 0], fov: 40 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...VISTA, f: E.golpe },
  { f: E.campera, pos: [-0.5, 1.6, 11.0], mira: [-0.5, 1.2, 0], fov: 40 },
  { f: E.cuenta, pos: [0.3, 1.6, 11.0], mira: [0.2, 1.2, 0], fov: 40 },
  { ...VISTA, f: E.porcentaje },
  { ...VISTA, f: E.ojo },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["twenty-five", "fifty", "half", "quarter", "Save", "Send", "free", "second"];
const CIFRAS: [string, string][] = [["twenty-five", "25"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.campera + 20, "ding", 0.45],
  [E.cuenta + 40, "ding", 0.45],
  [E.porcentaje, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.regla, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const BogoEn080: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Bogo e={estado(frame)} />
        <PisoSombra y={0.001} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.golpe} x={540} y={330}>
        buy one, get one <span style={{ color: ACENTO }}>half off</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.campera} x={540} y={330}>
        not 50% · <span style={{ color: ACENTO }}>25% off</span>
      </Chip>
      <Chip desde={E.campera + 6} hasta={E.cuenta} x={540} y={330}>
        jacket: <span style={{ color: ACENTO }}>$100</span> × 2
      </Chip>
      <Chip desde={E.cuenta + 6} hasta={E.porcentaje} x={540} y={330}>
        $100 + <span style={{ color: ACENTO }}>$50</span> = $150 (not $200)
      </Chip>
      <Chip desde={E.porcentaje + 6} hasta={E.ojo} x={540} y={330}>
        $50 off $200 = <span style={{ color: ACENTO }}>25%</span> · avg <span style={{ color: ACENTO }}>$75</span>
      </Chip>
      <Chip desde={E.ojo + 6} hasta={E.regla} x={540} y={330} color="#ffb23d">
        same price only · <span style={{ color: "#ffb23d" }}>check the fine print</span>
      </Chip>
      <Chip desde={E.regla} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this:</span> half off #2 = ¼ off the pair
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330} color="#5fd2ff">
        buy the 2nd one? <span style={{ color: "#5fd2ff" }}>yes or no</span>
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>BOGO half off = 25% off</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who says buy one, get one is basically free" />
      <Audio src={staticFile("en-080-bogo-half-off/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.6, 11.5], mira: [0, 1.2, 0], fov: 40 }];
export const PortadaEn080: React.FC = () => (
  <Portada arriba="Buy one, get one half off" grande="is 25% off" sello="MATH" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Bogo e={{ frame: 40, a: 1, b: 1, media: 1 }} />
      <PisoSombra y={0.001} opacidad={0.25} />
    </Estudio>
  </Portada>
);
