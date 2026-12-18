import React from "react";
import * as THREE from "three";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-108-solstice-sunset/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Estrellas, Suelo } from "../../kit3d/cielo";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (solsticio de invierno, lunes 21/12/2026). Un mundo: horizonte de noche con un sol que recorre
// un arco. El sol se pone cada vez mas a la derecha (mas tarde) aunque el dia se acorta; un reloj de
// aguja pareja se compara con el sol; marcadores de "primer atardecer temprano" y "amanecer tarde".
// Fondo oscuro, tono noche. Fuente: U.S. Naval Observatory (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  temprano: r.f(1),
  reloj: r.f(2),
  mediodia: r.f(3),
  tarde: r.f(4),
  amanece: r.f(5),
  ojo: r.f(6),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 0.6, 16], mira: [0, 0.4, 0], fov: 34 },
  { f: E.temprano + 6, pos: [-1.5, 0.2, 14], mira: [-1.8, 0.0, 0], fov: 34 },
  { f: E.reloj + 6, pos: [0, 1.4, 15], mira: [0, 1.2, 0], fov: 34 },
  { f: E.mediodia + 6, pos: [0, 2.2, 16], mira: [0, 2.0, 0], fov: 34 },
  { f: E.tarde + 6, pos: [1.5, 0.2, 14], mira: [1.8, 0.0, 0], fov: 34 },
  { f: E.amanece + 6, pos: [0, 0.6, 16], mira: [0, 0.4, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [0, 0.8, 16], mira: [0, 0.8, 0], fov: 34 },
  { f: DURACION, pos: [0, 0.8, 16], mira: [0, 0.8, 0], fov: 34 },
];

const DESTACAR = ["shortest", "later", "earliest", "sun", "twenty-four", "Save", "Send", "January", "December", "Monday"];
const CIFRAS: [string, string][] = [["twenty-four", "24"], ["twenty-first", "21st"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.temprano, "whoosh", 0.4],
  [E.reloj, "scratch", 0.35],
  [E.mediodia, "ding", 0.45],
  [E.tarde, "whoosh", 0.4],
  [E.amanece, "pop", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const HORIZ = -1.4;

const Sol: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <group position={[x, y, -2]}>
    <mesh>
      <sphereGeometry args={[0.9, 28, 28]} />
      <meshBasicMaterial color="#ffd36b" />
    </mesh>
    <mesh scale={[2.6, 2.6, 1]}>
      <sphereGeometry args={[0.9, 20, 20]} />
      <meshBasicMaterial color="#ff9d3a" transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  </group>
);

const Marcador: React.FC<{ x: number; color: string; alto?: number }> = ({ x, color, alto = 1.6 }) => (
  <mesh position={[x, HORIZ + alto / 2, -1.5]}>
    <boxGeometry args={[0.12, alto, 0.12]} />
    <meshBasicMaterial color={color} />
  </mesh>
);

const Reloj: React.FC<{ vis: number; giro: number }> = ({ vis, giro }) => {
  if (vis <= 0.01) return null;
  return (
    <group position={[0, 3.4, 1]} scale={vis}>
      <mesh>
        <torusGeometry args={[1.1, 0.1, 14, 48]} />
        <meshStandardMaterial color="#dfe8f5" roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh rotation={[0, 0, -giro]} position={[0, 0, 0.05]}>
        <boxGeometry args={[0.1, 0.95, 0.06]} />
        <meshBasicMaterial color="#ff5a4d" />
      </mesh>
    </group>
  );
};

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  // el sol se pone cada vez mas a la derecha (mas tarde): dia 1 a la izquierda, despues desliza
  const sx = k(frame, [[0, 0.5], [E.temprano, -3.2], [E.mediodia, 0], [E.tarde, 3.4], [E.amanece, 3.4], [E.guardar, 0]]);
  const sy = k(frame, [[0, 1.8], [E.temprano, HORIZ + 0.5], [E.reloj, 2.4], [E.mediodia, 3.4], [E.tarde, HORIZ + 0.5], [E.amanece, 0.4], [E.guardar, 2.0]]);
  const relojVis = k(frame, [[E.reloj, 0], [E.reloj + 10, 1], [E.mediodia - 4, 1], [E.mediodia + 6, 0]]);
  const giro = ((frame - E.reloj) / 30) * 1.6;
  const mTemprano = frame >= E.temprano && frame < E.ojo;
  const mTarde = frame >= E.tarde && frame < E.ojo;
  const mAmanece = frame >= E.amanece && frame < E.ojo;
  return (
    <>
      <Estrellas />
      <Sol x={sx} y={sy} />
      {mTemprano && <Marcador x={-3.2} color="#ff5a4d" />}
      {mTarde && <Marcador x={3.4} color="#69e0a0" />}
      {mAmanece && <Marcador x={4.2} color="#69b8ff" alto={1.0} />}
      <Reloj vis={relojVis} giro={giro} />
      <Suelo luces={0.3} y={HORIZ - 3} />
    </>
  );
};

export const SolsticeEn108: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Monday is the *SHORTEST* day,", "but most sunsets are already later"]} hasta={E.temprano} />
      <Chip desde={E.temprano + 4} hasta={E.reloj} x={540} y={300}>
        Earliest sunset: <span style={{ color: ACENTO }}>early–mid Dec.</span>
      </Chip>
      <Chip desde={E.reloj} hasta={E.mediodia} x={540} y={300}>
        Clock: <span style={{ color: ACENTO }}>24 h</span> · sun's day: not exactly
      </Chip>
      <Chip desde={E.mediodia + 4} hasta={E.tarde} x={540} y={300}>
        Sun's noon drifts <span style={{ color: ACENTO }}>later</span>
      </Chip>
      <Chip desde={E.tarde + 4} hasta={E.amanece} x={540} y={300}>
        Sunsets <span style={{ color: ACENTO }}>later</span> · daylight still shrinking
      </Chip>
      <Chip desde={E.amanece + 4} hasta={E.ojo} x={540} y={300}>
        Sunrises later until <span style={{ color: ACENTO }}>early Jan.</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Farther north = <span style={{ color: ACENTO }}>closer to the solstice</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Early–mid Dec · <span style={{ color: ACENTO }}>Dec 21</span> · early Jan
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Sunset tonight? <span style={{ color: ACENTO }}>Comment the time</span>
      </Chip>
      <Fuente3D desde={E.temprano} hasta={E.ojo} texto="U.S. Naval Observatory · Sunrise and Sunset Near the Solstices" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the friend who says winter is almost over"
        guardar="Save this: earliest sunset early–mid Dec, shortest day Dec 21, latest sunrise early Jan"
        comentar="What time does the sun set where you are tonight?"
      />
      <Audio src={staticFile("en-108-solstice-sunset/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 0.8, 14], mira: [0, 0.8, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.tarde + 20} />;
export const PortadaEn108: React.FC = () => (
  <Portada arriba="Monday, Dec 21" grande="Shortest day, but sunsets are already getting later" sello="SOLSTICE" colorSello={C.azul} numero={108}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
