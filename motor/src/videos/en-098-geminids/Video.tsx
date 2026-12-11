import React from "react";
import * as THREE from "three";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-098-geminids/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Estrellas, LluviaMeteoros, Meteoro, Suelo } from "../../kit3d/cielo";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (Geminidas, pico noche 13-14/12/2026). Un solo mundo: cielo de noche con estrellas y suelo con
// luces de ciudad lejanas. Un celular encendido en primer plano apaga la lluvia de meteoros (la vista se
// arruina), después desaparece y la lluvia se enciende. Una luna fina se pone cerca del horizonte.
// Fondo oscuro, tono noche. Fuente: NASA "Watch the Skies" 8/12/2026 (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  pico: r.f(1),
  ojos: r.f(2),
  cielo: r.f(3),
  luna: r.f(4),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 1.2, 16], mira: [0, 1.4, 0], fov: 34 },
  { f: E.pico + 6, pos: [0, 2.2, 15], mira: [0, 2.6, 0], fov: 34 },
  { f: E.ojos + 6, pos: [0, 0.4, 13], mira: [0, 0.2, 0], fov: 34 },
  { f: E.cielo + 6, pos: [0, 1.0, 16], mira: [0, 3.0, 0], fov: 34 },
  { f: E.luna + 6, pos: [-1.0, 1.4, 15], mira: [-1.2, 1.6, 0], fov: 34 },
  { f: E.ojo + 6, pos: [0, 0.8, 16], mira: [0, 1.0, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [0, 2.0, 16], mira: [0, 3.0, 0], fov: 34 },
  { f: DURACION, pos: [0, 2.0, 16], mira: [0, 3.0, 0], fov: 34 },
];

const DESTACAR = ["phone", "ruin", "Geminids", "fifty", "thirty", "minutes", "screen", "telescope", "three", "dark", "Send", "Save"];
const CIFRAS: [string, string][] = [["fifty", "50"], ["thirty", "30"], ["nine", "9"], ["three", "3"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.pico, "whoosh", 0.4],
  [E.ojos, "scratch", 0.35],
  [E.cielo, "ding", 0.45],
  [E.luna, "pop", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Celular: React.FC<{ pantalla: number }> = ({ pantalla }) => {
  if (pantalla <= 0.01) return null;
  return (
    <group position={[0, -1.6, 4]} rotation={[-0.35, 0, 0]} scale={pantalla}>
      <mesh>
        <boxGeometry args={[1.5, 2.9, 0.14]} />
        <meshStandardMaterial color="#10141f" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[1.32, 2.7]} />
        <meshBasicMaterial color="#e8f2ff" />
      </mesh>
      <mesh position={[0, 0, 0.5]} scale={[3.4, 4.2, 1]}>
        <sphereGeometry args={[0.6, 20, 20]} />
        <meshBasicMaterial color="#9cc8ff" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
};

const Luna: React.FC<{ y: number }> = ({ y }) => (
  <group position={[-3.4, y, -4]} rotation={[0, 0, 0.6]}>
    <mesh>
      <torusGeometry args={[0.9, 0.16, 12, 40, Math.PI * 0.8]} />
      <meshBasicMaterial color="#fff2cf" />
    </mesh>
    <mesh>
      <torusGeometry args={[0.9, 0.5, 12, 40, Math.PI * 0.8]} />
      <meshBasicMaterial color="#ffe9b0" transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  </group>
);

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  // celular encendido desde el gancho hasta "skip the telescope"
  const pantalla = k(frame, [[0, 1], [E.cielo - 4, 1], [E.cielo + 4, 0]]);
  // la lluvia casi no se ve con el celular, y se enciende cuando se guarda
  const lluvia = k(frame, [[0, 0.25], [E.pico, 0.35], [E.ojos + 20, 0.2], [E.cielo, 1.1], [E.ojo, 1.1], [E.ojo + 14, 0.5], [E.guardar, 1.2]]);
  const luces = k(frame, [[0, 0.2], [E.ojo - 4, 0.2], [E.ojo + 8, 1], [E.guardar, 0.2]]);
  const lunaY = k(frame, [[0, 2.6], [E.luna, 2.6], [E.ojo, -1.4]]);
  const lunaVisible = frame >= E.luna && frame < E.guardar;
  // un meteoro grande que cruza justo en el golpe de "peak"
  const p = k(frame, [[E.pico, 0], [E.pico + 22, 1]]);
  const cabeza: [number, number, number] = [3 - 8 * p, 8 - 7 * p, -6];
  return (
    <>
      <Estrellas />
      <LluviaMeteoros cantidad={14} intensidad={lluvia} seed="gem" />
      {frame >= E.pico && p < 1 && <Meteoro cabeza={cabeza} dir={[-0.75, -0.65, 0]} largo={4.2} grosor={0.1} brillo={Math.sin(Math.PI * p) * 1.2} />}
      {lunaVisible && <Luna y={lunaY} />}
      <Suelo luces={luces} />
      <Celular pantalla={pantalla} />
    </>
  );
};

export const GeminidsEn098: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Your phone can *RUIN*", "this weekend's meteor shower"]} hasta={E.pico} />
      <Chip desde={E.pico + 4} hasta={E.ojos} x={540} y={300}>
        Geminids · <span style={{ color: ACENTO }}>~50 per hour</span> in dark skies
      </Chip>
      <Chip desde={E.ojos} hasta={E.cielo} x={540} y={300}>
        Eyes need <span style={{ color: ACENTO }}>30+ min</span> in the dark
      </Chip>
      <Chip desde={E.cielo + 4} hasta={E.luna} x={540} y={300}>
        No telescope · <span style={{ color: ACENTO }}>watch the whole sky</span>
      </Chip>
      <Chip desde={E.luna} hasta={E.ojo} x={540} y={300}>
        Best near <span style={{ color: ACENTO }}>3 a.m.</span> · moon sets ~9 p.m.
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        City lights hide the <span style={{ color: ACENTO }}>faint ones</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Dark spot · no screens · <span style={{ color: ACENTO }}>30 min</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Staying up for it? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.ojos} hasta={E.ojo} texto="NASA · Watch the Skies · Dec. 8, 2026" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the friend who'll scroll through the whole show"
        guardar="Save this: dark spot, no screens, 30 min, look up after midnight"
        comentar="Staying up for it? Yes or no."
      />
      <Audio src={staticFile("en-098-geminids/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.6, 12], mira: [0, 2.0, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.cielo + 40} />;
export const PortadaEn098: React.FC = () => (
  <Portada arriba="this weekend" grande="Your phone can RUIN the meteor shower" sello="DEC 13-14" colorSello={C.azul} numero={98}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
