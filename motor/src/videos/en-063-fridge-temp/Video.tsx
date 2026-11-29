import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-063-fridge-temp/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { HeladeraTermo, portadaHeladeraTermo, type EstadoHeladeraTermo } from "../../kit3d/objetos/HeladeraTermo";

// @letmeexplain.us #63: adaptación del 061-heladera-termometro. Heladera abierta con termómetro en un vaso.
// La columna arranca roja (alrededor de 48 °F, ejemplo), pasa el reloj y baja a 38 °F (verde).
// Regla: heladera 40 °F o menos, freezer 0 °F, un termómetro en cada una. Fuente: USDA FSIS y FDA.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  zona: r.f(1),
  usda: r.f(2),
  regla: r.f(3),
  termo: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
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

const AMPLIA = { pos: [0.4, 2.4, 11.5] as [number, number, number], mira: [0.4, 1.9, 0] as [number, number, number], fov: 46 };

const TOMAS: Toma[] = [
  { f: 0, pos: [0.7, 2.3, 9.0], mira: [0.7, 1.9, 0], fov: 46 },
  { f: E.zona, pos: [0.7, 2.3, 7.6], mira: [0.7, 1.9, 0], fov: 46 },
  { f: E.usda, pos: [0.7, 2.3, 9.5], mira: [0.7, 2.0, 0], fov: 46 },
  { f: E.regla, pos: [0.9, 2.9, 9.5], mira: [0.9, 2.6, 0], fov: 46 },
  { f: E.termo, pos: [0.9, 2.2, 6.2], mira: [0.9, 2.2, 0], fov: 46 },
  { f: E.ojo, pos: [0.9, 2.2, 7.5], mira: [0.9, 2.1, 0], fov: 46 },
  { f: E.guardar, ...AMPLIA },
  { f: DURACION, ...AMPLIA },
];

// temp en °C (la columna del kit); en pantalla se muestra en °F.
const estado = (frame: number): EstadoHeladeraTermo => ({
  frame,
  puerta: k(frame, [
    [0, 0.85],
    [E.ojo + 40, 0.85],
  ]),
  fantasmaPuerta: 0,
  vaso: k(frame, [[1, 0], [10, 1]]),
  temp: k(frame, [
    [0, 9],
    [E.termo + 20, 9],
    [E.ojo - 6, 9],
    [E.ojo + 40, 3.3],
  ]),
  reloj: 0,
  relojOn: 0,
  escarcha: k(frame, [[E.regla - 4, 0.2], [E.regla + 10, 1], [E.termo, 0.4]]),
});

const DESTACAR = ["fridge", "forty", "zero", "thermometer", "USDA", "FDA", "number", "Save"];
const CIFRAS: [string, string][] = [
  ["one hundred forty", "140"],
  ["forty degrees", "40°F"],
  ["forty", "40"],
  ["zero", "0"],
];

const efectos: Efecto[] = [
  [E.gancho, "tic", 0.5],
  [E.zona, "sello", 0.5],
  [E.usda + 6, "ding", 0.5],
  [E.regla + 4, "whoosh", 0.35],
  [E.termo + 6, "pop", 0.45],
  [E.ojo, "sello", 0.5],
  [E.guardar, "ding", 0.5],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const FridgeTempEn063: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  const f = Math.round((e.temp * 9) / 5 + 32);
  const frio = f <= 40;
  const col = frio ? "#38e08c" : "#ff6a4a";
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <HeladeraTermo e={e} />
        <PisoSombra y={0} opacidad={0.22} />
      </Estudio>
      <Chip desde={E.gancho + 24} hasta={E.zona} x={540} y={640}>
        how <span style={{ color: ACENTO }}>cold</span> is it really?
      </Chip>
      <Chip desde={E.zona + 6} hasta={E.usda} x={540} y={640}>
        the <span style={{ color: "#ff6a4a" }}>danger zone</span>
      </Chip>
      <Chip desde={E.usda + 8} hasta={E.regla} x={540} y={640}>
        USDA · <span style={{ color: ACENTO }}>40°F to 140°F</span> = fast growth
      </Chip>
      <Chip desde={E.regla + 6} hasta={E.termo} x={540} y={640} color="#58c8ff">
        fridge <span style={{ color: ACENTO }}>40°F or below</span> · freezer <span style={{ color: "#58c8ff" }}>0°F</span>
      </Chip>
      <Chip desde={E.termo + 8} hasta={E.ojo} x={540} y={640}>
        an <span style={{ color: ACENTO }}>appliance thermometer</span> in each
      </Chip>
      <Chip desde={E.ojo + 6} hasta={E.guardar} x={540} y={640} color="#ff6a4a">
        not sure how long above 40°F? <span style={{ color: "#ff6a4a" }}>toss it</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={640}>
        fridge <span style={{ color: ACENTO }}>≤ 40°F</span> · freezer <span style={{ color: "#58c8ff" }}>0°F</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={640}>
        what <span style={{ color: ACENTO }}>number</span> is yours?
      </Chip>
      {e.vaso > 0.5 && frame < E.pregunta && (
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 330,
            padding: "14px 30px",
            borderRadius: 24,
            background: "rgba(10,16,32,0.8)",
            border: `4px solid ${col}`,
            color: col,
            fontFamily: "monospace",
            fontWeight: 900,
            fontSize: 84,
            opacity: e.vaso,
          }}
        >
          {f}°F
        </div>
      )}
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who has never owned a fridge thermometer" />
      <Audio src={staticFile("en-063-fridge-temp/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.5, 2.5, 10.5], mira: [0.5, 1.9, 0], fov: 46 }];
export const PortadaEn063: React.FC = () => (
  <Portada arriba="your fridge" grande="40°F or below" sello="CHECK IT" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <HeladeraTermo e={portadaHeladeraTermo()} />
      <PisoSombra opacidad={0.2} />
    </Estudio>
  </Portada>
);
