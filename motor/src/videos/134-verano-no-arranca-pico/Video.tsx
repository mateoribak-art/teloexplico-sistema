import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/134-verano-no-arranca-pico/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { InerciaVerano, estadoPortadaInercia, type EstadoInercia } from "../../kit3d/objetos/InerciaVerano";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (empieza el verano): el pico de calor llega semanas después del día más largo.
// Mecanismo: suelo y agua tardan en calentarse (como una olla) y sigue entrando más calor del que sale.
// Fuentes: SMN normales 1991-2020 (Buenos Aires Observatorio) y National Weather Service.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  arranco: r.f(1),
  suelo: r.f(2),
  olla: r.f(3),
  entra: r.f(4),
  enero: r.f(5),
  maxima: r.f(6),
  pico: r.f(7),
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
/** aparece en `a` y se va en `b` */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 4, 0],
    [a + 6, 1],
    [b - 6, 1],
    [b, 0],
  ]);

const MIRA: [number, number, number] = [0, 1.5, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.4, 18], mira: MIRA, fov: 34 },
  { f: E.arranco, pos: [-1.6, 2.6, 17], mira: MIRA, fov: 34 },
  { f: E.suelo + 8, pos: [0.8, 3.4, 15], mira: [0, 1.1, 0], fov: 33 },
  { f: E.olla + 8, pos: [2.2, 4.0, 16], mira: MIRA, fov: 34 },
  { f: E.entra - 4, pos: [1.0, 3.2, 16], mira: MIRA, fov: 34 },
  { f: E.entra + 10, pos: [-0.8, 2.8, 17], mira: MIRA, fov: 34 },
  { f: E.enero + 8, pos: [0, 2.4, 18], mira: MIRA, fov: 34 },
  { f: E.maxima + 10, pos: [1.6, 2.6, 16.5], mira: MIRA, fov: 34 },
  { f: E.pico + 8, pos: [0, 2.0, 18.5], mira: MIRA, fov: 34 },
  { f: E.pregunta + 8, pos: [-1.0, 2.2, 18], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 2.4, 18], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoInercia => ({
  frame,
  sol: k(frame, [
    [E.olla - 6, 1],
    [E.olla, 0],
  ]),
  paisaje: k(frame, [
    [E.olla - 6, 1],
    [E.olla, 0],
    [E.entra - 4, 0],
    [E.entra + 6, 1],
    [E.enero - 6, 1],
    [E.enero, 0],
  ]),
  calor: k(frame, [
    [0, 0.25],
    [E.suelo, 0.05],
    [E.olla, 0.3],
    [E.entra, 0.35],
    [E.enero, 1],
  ]),
  olla: entre(frame, E.olla, E.entra),
  hervor: k(frame, [
    [E.olla, 0],
    [E.entra, 0.65],
  ]),
  flechas: entre(frame, E.entra + 4, E.enero),
  meses: entre(frame, E.enero, E.pico),
  crece: k(frame, [
    [E.enero + 4, 0],
    [E.enero + 30, 1],
  ]),
  brillaEnero: k(frame, [
    [E.enero + 30, 0],
    [E.enero + 40, 1],
  ]),
  curvas: entre(frame, E.pico, E.pregunta),
  dibujaSol: k(frame, [
    [E.pico + 2, 0],
    [E.pico + 22, 1],
  ]),
  dibujaCalor: k(frame, [
    [E.pico + 16, 0],
    [E.pico + 44, 1],
  ]),
  hojas: k(frame, [
    [E.pregunta - 4, 0],
    [E.pregunta + 6, 1],
  ]),
});

const DESTACAR = ["peor", "verano", "tardan", "olla", "más", "enero", "30", "semanas", "mes", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["veintinueve", "29"],
  ["treinta", "30"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.arranco, "whoosh", 0.35],
  [E.suelo, "whoosh", 0.35],
  [E.suelo + 36, "tic", 0.4],
  [E.olla, "scratch", 0.35],
  [E.olla + 40, "burbuja", 0.45],
  [E.entra, "whoosh", 0.35],
  [E.entra + 45, "tic", 0.4],
  [E.enero, "whoosh", 0.35],
  [E.enero + 30, "ding", 0.45],
  [E.maxima, "pop", 0.4],
  [E.pico, "whoosh", 0.35],
  [E.pico + 36, "sello", 0.5],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const VeranoNoArrancaPico3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <InerciaVerano e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Lo peor del", "calor todavía", "*NO LLEGÓ*"]} hasta={E.arranco} />
      <Chip desde={E.arranco + 4} hasta={E.suelo} x={540} y={330}>
        Verano: <span style={{ color: ACENTO }}>el día más largo</span>
      </Chip>
      <Chip desde={E.suelo + 4} hasta={E.olla} x={540} y={330}>
        Se calientan <span style={{ color: ACENTO }}>despacio</span>
      </Chip>
      <Chip desde={E.olla + 4} hasta={E.entra} x={540} y={330}>
        Fuego al máximo, <span style={{ color: ACENTO }}>y no hierve</span>
      </Chip>
      <Chip desde={E.entra + 4} hasta={E.enero} x={540} y={330}>
        El calor <span style={{ color: ACENTO }}>se acumula</span>
      </Chip>
      <Chip desde={E.enero + 4} hasta={E.pico} x={540} y={330}>
        Máxima promedio · <span style={{ color: ACENTO }}>Buenos Aires</span>
      </Chip>
      <Chip desde={E.pico + 4} hasta={E.pregunta} x={540} y={330}>
        El pico llega <span style={{ color: ACENTO }}>semanas después</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        ¿Qué mes <span style={{ color: ACENTO }}>sufrís más</span>?
      </Chip>
      <Fuente3D desde={E.suelo} hasta={E.enero} texto="National Weather Service (EE. UU.)" />
      <Fuente3D desde={E.enero} hasta={E.pico} texto="SMN · normales 1991-2020" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que ya no aguanta"
        guardar="Guardalo: en Buenos Aires el pico es en enero"
        comentar="¿Qué mes sufrís más?"
      />
      <Audio src={staticFile("134-verano-no-arranca-pico/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 21], mira: [0, 2.6, 0], fov: 34 }];
export const Portada134: React.FC = () => (
  <Portada arriba="empezó el verano, pero lo peor del calor" grande="NO LLEGÓ" sello="VERANO" colorSello={C.azul} numero={134}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <InerciaVerano e={estadoPortadaInercia()} />
    </Estudio>
  </Portada>
);
