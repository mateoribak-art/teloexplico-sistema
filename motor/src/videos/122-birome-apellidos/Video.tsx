import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/122-birome-apellidos/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Birome } from "../../kit3d/objetos/Birome";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina / costumbres (receta "¿de dónde viene la palabra?"): UNA birome 3D que se transforma.
// Plano entero -> se vuelve transparente (tubo de tinta) -> primer plano de la bolita -> nombre BIRÓ + ME = BIROME.
// Fuentes: Wikipedia (Ladislao Biro), ASME Landmark 236, Billiken.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  llegada: r.f(1),
  plumas: r.f(2),
  bolita: r.f(3),
  nombre: r.f(4),
  birome: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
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

const MIRA: [number, number, number] = [0, 0, 0];
const PUNTA: [number, number, number] = [0.58, -1.3, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, -0.4, 13], mira: MIRA, fov: 34 },
  { f: E.llegada, pos: [0.3, -0.2, 11.5], mira: MIRA, fov: 34 },
  { f: E.plumas + 6, pos: [-0.4, -0.2, 10], mira: MIRA, fov: 34 },
  { f: E.bolita + 4, pos: [0.9, -1.8, 4.5], mira: PUNTA, fov: 34 },
  { f: E.nombre + 6, pos: [0, -0.3, 11], mira: MIRA, fov: 34 },
  { f: E.ojo, pos: [0.2, -0.3, 12], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0.6, -0.3, 12.5], mira: MIRA, fov: 34 },
];

const DESTACAR = ["birome", "Biró", "Meyne", "Me", "Ojo:", "Guardalo", "Mandáselo", "lapicera", "bolita", "apellidos"];
const CIFRAS: [string, string][] = [["mil novecientos cuarenta", "1940"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.llegada, "whoosh", 0.35],
  [E.plumas, "scratch", 0.35],
  [E.bolita, "whoosh", 0.35],
  [E.nombre, "pop", 0.5],
  [E.birome, "ding", 0.5],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const BiromeApellidos3D: React.FC = () => {
  const frame = useCurrentFrame();
  const estado = {
    bola: k(frame, [[E.bolita, 0], [E.bolita + 12, 1], [E.nombre, 1], [E.nombre + 10, 0.3]]),
    tinta: k(frame, [[E.plumas - 4, 0.2], [E.plumas + 8, 1]]),
    cuerpoOpacidad: k(frame, [[E.plumas - 4, 1], [E.plumas + 8, 0.25], [E.nombre - 4, 0.25], [E.nombre + 10, 1]]),
  };
  const giro = frame * 0.018;
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <group position={[0, -0.3, 0]} rotation={[0, giro, 0.45]}>
          <Birome estado={estado} escala={0.65} />
        </group>
      </Estudio>
      <Gancho3D lineas={["Tu", "*BIROME*", "es un apellido"]} hasta={E.llegada} />
      <Chip desde={E.llegada + 4} hasta={E.plumas} x={540} y={300}>
        <span style={{ color: ACENTO }}>1940</span> · Buenos Aires
      </Chip>
      <Chip desde={E.plumas + 4} hasta={E.bolita} x={540} y={300}>
        Pluma fuente: <span style={{ color: ACENTO }}>se traba</span>
      </Chip>
      <Chip desde={E.bolita + 4} hasta={E.nombre} x={540} y={300}>
        La <span style={{ color: ACENTO }}>bolita</span> en la punta
      </Chip>
      <Chip desde={E.nombre + 4} hasta={E.birome} x={540} y={300}>
        <span style={{ color: ACENTO }}>BIRÓ</span> + <span style={{ color: ACENTO }}>ME</span>yne
      </Chip>
      <Chip desde={E.birome} hasta={E.ojo} x={540} y={300}>
        BIRO + ME = <span style={{ color: ACENTO }}>BIROME</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={300}>
        Patentes: <span style={{ color: ACENTO }}>1940 · 1943 · 1947</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={300}>
        birome = <span style={{ color: ACENTO }}>Biró + Meyne</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿Birome o <span style={{ color: ACENTO }}>lapicera</span>?
      </Chip>
      <Fuente3D desde={E.llegada} hasta={E.ojo} texto="Wikipedia · ASME Landmark 236 · Billiken" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que dice lapicera"
        guardar="Guardalo: birome = Biró + Meyne"
        comentar="¿Birome o lapicera?"
      />
      <Audio src={staticFile("122-birome-apellidos/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, -0.4, 13], mira: MIRA, fov: 34 }];
export const Portada122: React.FC = () => (
  <Portada arriba="tu birome" grande="ES UN APELLIDO" sello="ORIGEN" colorSello={C.azul} numero={122}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <group position={[0, -0.3, 0]} rotation={[0, 0.5, 0.45]}>
        <Birome estado={{ bola: 0.6, tinta: 0.6, cuerpoOpacidad: 0.6 }} escala={0.8} />
      </group>
    </Estudio>
  </Portada>
);
