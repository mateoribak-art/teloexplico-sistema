import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-124-beer-before-liquor/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { BeberOrden, estadoPortadaOrden, type EstadoOrden } from "../../kit3d/objetos/BeberOrden";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// New Year's Eve, "Your dad was wrong": drink order does not change the hangover.
// World: two groups with their drinks in opposite order; their hangover meters end up level.
// Sources: University of Cambridge / AJCN 2019 and NIAAA, on screen only.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  grupos: r.f(1),
  reves: r.w(1, "Another"),
  cambio: r.f(2),
  gira: r.w(2, "switched"),
  resacas: r.f(3),
  veredicto: r.f(4),
  cuanto: r.f(5),
  ojo: r.f(6),
  viaje: r.w(6, "Get"),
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

const MIRA: [number, number, number] = [0, 0.7, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 1.4, 22], mira: [0, 1.3, 0], fov: 34 },
  { f: E.grupos - 6, pos: [0, 1.3, 20], mira: [0, 1.2, 0], fov: 34 },
  { f: E.grupos + 10, pos: [0, 0.9, 18], mira: MIRA, fov: 34 },
  { f: E.cambio + 12, pos: [0.4, 1, 17], mira: MIRA, fov: 34 },
  { f: E.resacas + 12, pos: [0, 0.6, 18], mira: MIRA, fov: 34 },
  { f: E.cuanto + 12, pos: [-0.5, 0.8, 19], mira: MIRA, fov: 34 },
  { f: E.ojo + 12, pos: [0.3, 1, 16], mira: MIRA, fov: 34 },
  { f: E.pregunta + 10, pos: [0, 0.9, 18], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 0.9, 19], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoOrden => ({
  frame,
  cabeza: k(frame, [
    [E.grupos - 4, 1],
    [E.grupos + 4, 0],
  ]),
  grupos: k(frame, [
    [E.grupos, 0],
    [E.grupos + 10, 1],
    [E.cuanto - 4, 1],
    [E.cuanto + 4, 0],
  ]),
  orden: k(frame, [
    [E.reves - 4, 0],
    [E.reves + 1, 0],
  ]),
  cambio: k(frame, [
    [E.gira - 6, 0],
    [E.gira + 22, 1],
  ]),
  medidores: k(frame, [
    [E.resacas - 4, 0],
    [E.resacas + 8, 1],
    [E.cuanto - 4, 1],
    [E.cuanto + 4, 0],
  ]),
  nivel: k(frame, [
    [E.resacas, 0.05],
    [E.resacas + 30, 0.72],
  ]),
  igual: k(frame, [
    [E.resacas + 30, 0],
    [E.resacas + 40, 1],
    [E.cuanto - 4, 1],
    [E.cuanto + 4, 0],
  ]),
  cantidad: k(frame, [
    [E.cuanto, 0],
    [E.cuanto + 12, 1],
    [E.ojo - 20, 5],
    [E.ojo - 4, 5],
    [E.ojo + 2, 0],
  ]),
  llaves: k(frame, [
    [E.ojo, 0],
    [E.ojo + 10, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 4, 0],
  ]),
  tachado: k(frame, [
    [E.ojo + 24, 0],
    [E.ojo + 34, 1],
  ]),
  duelo: k(frame, [
    [E.pregunta, 0],
    [E.pregunta + 12, 1],
  ]),
});

const DESTACAR = ["wreck", "first", "reverse", "switched", "difference", "wrong", "order", "much", "safe", "ride", "liquor", "beer", "rhyme"];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 40, "boing", 0.45],
  [E.grupos, "whoosh", 0.35],
  [E.reves, "pop", 0.4],
  [E.cambio, "tic", 0.45],
  [E.gira, "latigo", 0.45],
  [E.resacas, "whoosh", 0.35],
  [E.resacas + 34, "ding", 0.45],
  [E.veredicto + 4, "sello", 0.45],
  [E.cuanto, "whoosh", 0.35],
  [E.cuanto + 24, "tic", 0.45],
  [E.cuanto + 50, "tic", 0.45],
  [E.cuanto + 76, "burbuja", 0.45],
  [E.ojo, "pop", 0.4],
  [E.ojo + 24, "sello", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Rotulo: React.FC<{ x: number; y: number; texto: string; color: string }> = ({ x, y, texto, color }) => (
  <div style={{ position: "absolute", left: x - 240, width: 480, top: y, textAlign: "center", color, fontSize: 40, fontWeight: 800, fontFamily: "sans-serif", textShadow: "0 3px 10px #000" }}>{texto}</div>
);

export const BeerLiquorEn124: React.FC = () => {
  const frame = useCurrentFrame();
  const girado = frame >= E.gira + 8;
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <BeberOrden e={estado(frame)} />
      </Estudio>
      {frame >= E.grupos + 10 && frame < E.cuanto && (
        <>
          <Rotulo x={290} y={520} texto={girado ? "WINE FIRST" : "BEER FIRST"} color="#ffd25c" />
          {frame >= E.reves && <Rotulo x={790} y={520} texto={girado ? "BEER FIRST" : "WINE FIRST"} color="#8fd8ff" />}
        </>
      )}
      {frame >= E.cuanto + 8 && frame < E.ojo && <Rotulo x={540} y={1320} texto="HANGOVER" color="#ff7a5c" />}
      <Gancho3D lineas={["Dad's beer rule", "can still *WRECK*", "your New Year"]} hasta={E.grupos} />
      <Chip desde={E.grupos + 4} hasta={E.cambio} x={540} y={300}>
        <span style={{ color: ACENTO }}>Opposite</span> order
      </Chip>
      <Chip desde={E.cambio + 4} hasta={E.resacas} x={540} y={300}>
        A week later: <span style={{ color: ACENTO }}>switch</span>
      </Chip>
      <Chip desde={E.resacas + 4} hasta={E.veredicto} x={540} y={300}>
        Hangovers: <span style={{ color: ACENTO }}>about the same</span>
      </Chip>
      <Chip desde={E.veredicto + 4} hasta={E.cuanto} x={540} y={300}>
        Order: <span style={{ color: ACENTO }}>won't save you</span>
      </Chip>
      <Chip desde={E.cuanto + 4} hasta={E.ojo} x={540} y={300}>
        What counts: <span style={{ color: ACENTO }}>how much</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={300}>
        Any order: <span style={{ color: ACENTO }}>no keys</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Beer first <span style={{ color: ACENTO }}>or</span> liquor first?
      </Chip>
      <Fuente3D desde={E.grupos} hasta={E.cuanto} texto="Univ. of Cambridge · Am J Clin Nutr, 2019 · beer and wine" />
      <Fuente3D desde={E.cuanto} hasta={E.pregunta} texto="NIAAA" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to your rhyme-quoting friend"
        guardar="Save: order won't save you. Amount counts"
        comentar="Beer first or liquor first?"
      />
      <Audio src={staticFile("en-124-beer-before-liquor/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 0.8, 19], mira: [0, 0.6, 0], fov: 34 }];
export const PortadaEn124: React.FC = () => (
  <Portada arriba="dad's beer before liquor rule can still" grande="WRECK YOU" sello="DAD WAS WRONG" colorSello={C.azul} numero={124}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <BeberOrden e={estadoPortadaOrden()} />
    </Estudio>
  </Portada>
);
