import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/151-pila-boton-reyes/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { PilaBoton, estadoPortadaPilaBoton, type EstadoPilaBoton } from "../../kit3d/objetos/PilaBoton";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Casa (Reyes): la pila de botón de un juguete.
// Mundo: robot de juguete del que sale la pila, pila contra una moneda, chico en rayos X, corte del esófago con la
// corriente, guardia, tapa con tornillo y frasco de gastadas en alto. Fuentes solo escritas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  horas: r.w(0, "dos"),
  boton: r.f(1),
  traga: r.f(2),
  trabada: r.w(2, "trabada"),
  saliva: r.f(3),
  quema: r.w(3, "quema"),
  peor: r.f(4),
  guardia: r.f(5),
  yaya: r.w(5, "guardia"),
  vomitar: r.w(5, "vomitar"),
  tapa: r.f(6),
  tornillo: r.w(6, "tornillo"),
  ojo: r.f(7),
  lejos: r.w(7, "lejos"),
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
  { f: 0, pos: [0.8, 3, 14.5], mira: [0, 2.2, 0], fov: 34 },
  { f: E.horas, pos: [-0.4, 2.8, 13.8], mira: [0, 2.1, 0], fov: 34 },
  { f: E.boton - 4, pos: [-0.8, 2.8, 13.8], mira: [0, 2.1, 0], fov: 34 },
  { f: E.boton + 12, pos: [0, 2.4, 12.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.traga - 4, pos: [0.8, 2.2, 12], mira: [0, 1.7, 0], fov: 34 },
  { f: E.traga + 12, pos: [0, 2.4, 14], mira: [0, 1.7, 0], fov: 34 },
  { f: E.saliva - 4, pos: [0, 2.3, 11], mira: [0, 1.8, 0], fov: 34 },
  { f: E.saliva + 12, pos: [-1, 2.6, 13.5], mira: [0, 1.8, 0], fov: 34 },
  { f: E.peor - 4, pos: [0.6, 2.2, 11.8], mira: [0, 1.8, 0], fov: 34 },
  { f: E.peor + 12, pos: [1.6, 2.6, 13.5], mira: [0, 1.8, 0], fov: 34 },
  { f: E.guardia - 4, pos: [0.8, 2.4, 13], mira: [0, 1.8, 0], fov: 34 },
  { f: E.guardia + 12, pos: [-1.6, 3, 13.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.tapa - 4, pos: [0, 2.4, 12.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.tapa + 12, pos: [2.2, 2.6, 13], mira: [0, 1.6, 0], fov: 34 },
  { f: E.tornillo + 6, pos: [1.6, 1.8, 10.5], mira: [0, 1.3, 0], fov: 34 },
  { f: E.ojo - 4, pos: [1.6, 2, 10.5], mira: [0, 1.4, 0], fov: 34 },
  { f: E.ojo + 12, pos: [-0.6, 2.4, 13.5], mira: [0, 2, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 2.8, 13.5], mira: [0, 1.8, 0], fov: 34 },
  { f: DURACION, pos: [0.8, 2.8, 13.5], mira: [0, 1.8, 0], fov: 34 },
];

const estado = (frame: number): EstadoPilaBoton => ({
  frame,
  juguete: Math.max(
    k(frame, [
      [E.boton - 3, 1],
      [E.boton + 2, 0],
    ]),
    k(frame, [
      [E.pregunta - 3, 0],
      [E.pregunta + 5, 1],
    ]),
  ),
  sale: k(frame, [
    [E.gancho + 4, 0.75],
    [E.horas, 1],
    [E.pregunta, 1],
  ]),
  pila: entre(frame, E.boton, E.traga),
  torso: Math.max(entre(frame, E.traga, E.saliva), entre(frame, E.peor, E.guardia)),
  baja: k(frame, [
    [E.traga + 6, 0],
    [E.trabada + 4, 1],
  ]),
  zoom: entre(frame, E.saliva, E.peor),
  corriente: k(frame, [
    [E.saliva + 4, 0],
    [E.saliva + 16, 1],
  ]),
  quema: k(frame, [
    [E.quema, 0],
    [E.peor - 4, 1],
  ]),
  reloj: entre(frame, E.horas, E.boton),
  horas: k(frame, [
    [E.horas, 0],
    [E.boton - 6, 1],
  ]),
  guardia: entre(frame, E.guardia, E.tapa),
  tapa: entre(frame, E.tapa, E.ojo),
  tornillo: k(frame, [
    [E.tapa + 14, 0],
    [E.tornillo + 18, 1],
  ]),
  frasco: entre(frame, E.ojo, E.pregunta),
});

const DESTACAR = ["pila", "quemar", "botón", "moneda", "esófago", "corriente", "síntoma", "guardia", "vomitar", "tornillo", "gastadas", "Reyes", "Mandáselo"];
const CIFRAS: [string, string][] = [["dos horas", "2 horas"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.5],
  [E.horas, "tic", 0.5],
  [E.boton, "whoosh", 0.35],
  [E.boton + 24, "pop", 0.35],
  [E.traga, "whoosh", 0.35],
  [E.trabada, "error", 0.4],
  [E.saliva, "whoosh", 0.35],
  [E.saliva + 10, "burbuja", 0.45],
  [E.quema, "scratch", 0.35],
  [E.peor, "whoosh", 0.35],
  [E.peor + 30, "tic", 0.4],
  [E.guardia, "whoosh", 0.35],
  [E.yaya, "ding", 0.45],
  [E.vomitar, "error", 0.35],
  [E.tapa, "whoosh", 0.35],
  [E.tornillo, "tic", 0.55],
  [E.ojo, "whoosh", 0.35],
  [E.lejos, "pop", 0.4],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const PilaBoton3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <PilaBoton e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Esta pila quema", "por dentro en", "*2 HORAS*"]} hasta={E.boton - 4} />
      <Chip desde={E.boton + 6} hasta={E.traga} x={540} y={340}>
        Pila de <span style={{ color: ACENTO }}>botón</span>
      </Chip>
      <Chip desde={E.trabada} hasta={E.saliva} x={540} y={340} color={ROJO}>
        Trabada en el <span style={{ color: ROJO }}>esófago</span>
      </Chip>
      <Chip desde={E.saliva + 6} hasta={E.peor} x={540} y={340} color={ROJO}>
        Saliva + pila = <span style={{ color: ROJO }}>CORRIENTE</span>
      </Chip>
      <Chip desde={E.peor + 8} hasta={E.guardia} x={540} y={340} color={ROJO}>
        Síntomas: puede que <span style={{ color: ROJO }}>NINGUNO</span>
      </Chip>
      <Chip desde={E.yaya} hasta={E.tapa} x={540} y={340} color={VERDE}>
        A la guardia <span style={{ color: VERDE }}>YA ✓</span>
      </Chip>
      <Chip desde={E.vomitar - 4} hasta={E.tapa} x={540} y={460} color={ROJO}>
        Hacerlo vomitar <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.tornillo - 6} hasta={E.ojo} x={540} y={340} color={VERDE}>
        Tapa con <span style={{ color: VERDE }}>tornillo ✓</span>
      </Chip>
      <Chip desde={E.ojo + 8} hasta={E.pregunta} x={540} y={340} color={ROJO}>
        Gastadas: <span style={{ color: ROJO }}>también</span>
      </Chip>
      <Chip desde={E.lejos - 4} hasta={E.pregunta} x={540} y={460} color={VERDE}>
        Cerradas y <span style={{ color: VERDE }}>en alto ✓</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿Juguetes a pila: <span style={{ color: VERDE }}>SÍ</span> o <span style={{ color: ROJO }}>NO</span>?
      </Chip>
      <Fuente3D desde={E.boton} hasta={E.tapa} texto="Poison Control · SAP 2026" />
      <Fuente3D desde={E.tapa} hasta={E.pregunta} texto="Poison Control" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que arma los juguetes"
        guardar="Guardalo: si se la tragó, guardia ya"
        comentar="¿En tu casa: sí o no?"
      />
      <Audio src={staticFile("151-pila-boton-reyes/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.5, 3, 14.5], mira: [0, 2.4, 0], fov: 34 }];
export const Portada151: React.FC = () => (
  <Portada arriba="esta pila quema por dentro en" grande="2 HORAS" sello="OJO" colorSello={C.azul} numero={151}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PilaBoton e={estadoPortadaPilaBoton()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
