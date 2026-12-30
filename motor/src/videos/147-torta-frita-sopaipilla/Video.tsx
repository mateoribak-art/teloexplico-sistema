import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/147-torta-frita-sopaipilla/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { TortaFrita, estadoTortaFritaBase, type EstadoTortaFrita } from "../../kit3d/objetos/TortaFrita";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina (debate): ¿torta frita, sopaipilla o chipá cuerito?
// Mundo: el mapa de Argentina; la torta frita y la olla delante, y cada nombre se clava en su zona.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  igual: r.w(0, "igual"),
  masa: r.f(1),
  olla: r.w(1, "olla"),
  cuyo: r.f(2),
  sopaipilla: r.w(2, "sopaipilla"),
  chile: r.f(3),
  noreste: r.f(4),
  chipa: r.w(4, "chipá"),
  llueve: r.f(5),
  gauchos: r.w(5, "gauchos"),
  ojo: r.f(6),
  viaje: r.f(7),
  viajeNE: r.w(7, "noreste"),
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
    [a + 6, 1],
    [b - 4, 1],
    [b + 1, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, -0.3, 12.5], mira: [0, -0.3, 0], fov: 34 },
  { f: E.masa - 4, pos: [0.5, -0.5, 11], mira: [0, -0.3, 0], fov: 34 },
  { f: E.masa + 12, pos: [0, 0.6, 12.5], mira: [0, -0.2, 0], fov: 34 },
  { f: E.olla + 8, pos: [0, 1.2, 11], mira: [0, -0.5, 1], fov: 34 },
  { f: E.cuyo - 4, pos: [0, 1.2, 11], mira: [0, -0.5, 1], fov: 34 },
  { f: E.cuyo + 16, pos: [-0.9, 0.3, 9.5], mira: [-0.35, 0.3, 0], fov: 34 },
  { f: E.chile - 4, pos: [-0.9, 0.3, 9.5], mira: [-0.35, 0.3, 0], fov: 34 },
  { f: E.chile + 14, pos: [-1.8, -0.3, 12], mira: [-0.3, -0.1, 0], fov: 34 },
  { f: E.noreste - 4, pos: [-1.6, -0.3, 12], mira: [-0.3, -0.1, 0], fov: 34 },
  { f: E.noreste + 16, pos: [0.2, 0.7, 11.8], mira: [0.05, 0.6, 0], fov: 34 },
  { f: E.llueve - 4, pos: [0.2, 0.7, 11.8], mira: [0.05, 0.6, 0], fov: 34 },
  { f: E.llueve + 14, pos: [0, 0.2, 13], mira: [0, -0.1, 1], fov: 34 },
  { f: E.ojo, pos: [0.6, 0.5, 12], mira: [0, -0.1, 1], fov: 34 },
  { f: E.viaje - 4, pos: [0.6, 0.5, 12], mira: [0, -0.1, 1], fov: 34 },
  { f: E.viaje + 14, pos: [0, -0.4, 12.5], mira: [0, -0.2, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [0, -0.4, 12], mira: [0, -0.2, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, -0.2, 12.5], mira: [0, -0.1, 0], fov: 34 },
  { f: DURACION, pos: [0, -0.2, 11], mira: [0, -0.1, 0], fov: 34 },
];

const estado = (frame: number): EstadoTortaFrita => ({
  ...estadoTortaFritaBase,
  frame,
  torta: Math.max(k(frame, [[0, 1], [E.masa - 6, 1], [E.masa + 2, 0]]), entre(frame, E.pregunta, DURACION + 10)),
  ingredientes: entre(frame, E.masa, E.cuyo),
  olla: Math.max(entre(frame, E.olla - 6, E.cuyo), entre(frame, E.llueve, E.viaje)),
  cuyo: Math.max(entre(frame, E.sopaipilla, E.llueve), entre(frame, E.viaje + 4, E.pregunta)),
  chile: entre(frame, E.chile, E.noreste),
  noreste: Math.max(entre(frame, E.chipa - 6, E.llueve), entre(frame, E.viajeNE, E.pregunta)),
  centro: entre(frame, E.cuyo - 2, E.sopaipilla),
  lluvia: entre(frame, E.llueve, E.ojo),
  pregunta: entre(frame, E.pregunta + 4, DURACION + 10),
});

const DESTACAR = ["igual", "simple", "Cuyo", "sopaipilla", "Chile", "noreste", "cuerito", "llueve", "gauchos", "Ojo", "casa", "Mandáselo"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.igual, "scratch", 0.35],
  [E.masa, "pop", 0.45],
  [E.olla, "burbuja", 0.45],
  [E.cuyo, "whoosh", 0.35],
  [E.sopaipilla, "ding", 0.45],
  [E.chile, "whoosh", 0.35],
  [E.noreste, "whoosh", 0.35],
  [E.chipa, "ding", 0.45],
  [E.llueve, "whoosh", 0.35],
  [E.gauchos, "pop", 0.45],
  [E.ojo, "sello", 0.4],
  [E.viaje, "whoosh", 0.35],
  [E.viajeNE, "pop", 0.45],
  [E.pregunta, "ding", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const TortaFrita3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <TortaFrita e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["No en todos lados es", "*TORTA*", "*FRITA*"]} color={ACENTO} hasta={E.masa - 6} />
      <Chip desde={E.masa + 4} hasta={E.cuyo} x={540} y={750}>
        Harina · agua · sal · <span style={{ color: ACENTO }}>grasa</span>
      </Chip>
      <Chip desde={E.sopaipilla} hasta={E.chile} x={540} y={340} color="#ff8a50">
        En <span style={{ color: "#ff8a50" }}>Cuyo</span>
      </Chip>
      <Chip desde={E.chile + 4} hasta={E.noreste} x={540} y={340} color="#ff8a50">
        Igual que en <span style={{ color: "#ff8a50" }}>Chile</span>
      </Chip>
      <Chip desde={E.chipa} hasta={E.llueve} x={540} y={340} color="#4ee08a">
        En el <span style={{ color: "#4ee08a" }}>noreste</span>
      </Chip>
      <Chip desde={E.llueve + 4} hasta={E.ojo} x={540} y={340} color="#6db3ff">
        ¿Por qué con <span style={{ color: "#6db3ff" }}>lluvia</span>?
      </Chip>
      <Chip desde={E.ojo + 2} hasta={E.viaje} x={540} y={340}>
        Creencia popular, <span style={{ color: ACENTO }}>sin prueba</span>
      </Chip>
      <Chip desde={E.viaje + 4} hasta={E.pregunta} x={540} y={1200}>
        📌 Para el <span style={{ color: ACENTO }}>viaje</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={1240}>
        ¿Cómo le decís <span style={{ color: ACENTO }}>vos</span>?
      </Chip>
      <Fuente3D desde={E.sopaipilla} hasta={E.noreste} texto="Wikipedia; Wikcionario" />
      <Fuente3D desde={E.noreste} hasta={E.llueve} texto="Bichos de Campo, Corrientes" />
      <Fuente3D desde={E.llueve} hasta={E.viaje} texto="Wikipedia, Torta frita" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que amasa si llueve"
        guardar="Guardalo: Cuyo, sopaipilla. Noreste, chipá cuerito"
        comentar="¿En tu casa cómo le dicen?"
      />
      <Audio src={staticFile("147-torta-frita-sopaipilla/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 0, 9], mira: [0, 0.55, 0], fov: 34 }];
export const Portada147: React.FC = () => (
  <Portada arriba="No en todos lados es" grande="TORTA FRITA" sello="¿Y VOS?" colorSello={C.azul} numero={147}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <TortaFrita e={{ ...estadoTortaFritaBase, torta: 1 }} mapa={false} />
    </Estudio>
  </Portada>
);
