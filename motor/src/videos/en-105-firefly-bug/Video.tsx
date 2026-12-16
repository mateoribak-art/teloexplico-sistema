import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-105-firefly-bug/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Mapa3D, enMapa, type LonLat } from "../../kit3d/Mapa3D";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Everyday science #14: mapa 3D de EE. UU. Mancha verde-amarilla = firefly (más fuerte en el Oeste),
// mancha naranja = lightning bug (más gente en Medio Oeste y Sur según YouGov 2021). Cifras: Harvard Dialect Survey P65.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  nombre: r.f(1),
  firefly: r.f(2),
  bug: r.f(3),
  ambos: r.f(4),
  regiones: r.f(5),
  ojo: r.f(6),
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

const CENTRO: LonLat = [-96, 38.5];
const mp = (ll: LonLat) => enMapa(ll, CENTRO);
const [cx, cy] = mp([-96, 38.5]);
const [ox, oy] = mp([-116, 40]);
const [mx, my] = mp([-90, 37]);

const TOMAS: Toma[] = [
  { f: 0, pos: [cx, cy - 3, 17], mira: [cx, cy, 0], fov: 34 },
  { f: E.nombre + 6, pos: [cx, cy - 3.4, 18], mira: [cx, cy, 0], fov: 34 },
  { f: E.firefly + 6, pos: [cx - 0.4, cy - 3.2, 17], mira: [cx - 0.4, cy, 0], fov: 34 },
  { f: E.regiones + 4, pos: [ox + 1.5, oy - 2.8, 12], mira: [ox + 1.5, oy, 0], fov: 34 },
  { f: E.regiones + 60, pos: [mx, my - 2.8, 12], mira: [mx, my, 0], fov: 34 },
  { f: E.ojo + 8, pos: [cx - 0.6, cy - 3.2, 18], mira: [cx - 0.6, cy, 0], fov: 34 },
  { f: DURACION, pos: [cx - 0.4, cy - 3.4, 19], mira: [cx - 0.4, cy, 0], fov: 34 },
];

/** Mancha luminosa sobre el mapa. */
const Mancha: React.FC<{ en: LonLat; ancho: number; alto: number; color: string; v: number; z?: number }> = ({ en, ancho, alto, color, v, z = 0.5 }) => {
  if (v <= 0.01) return null;
  const [x, y] = mp(en);
  return (
    <group position={[x, y, z]} scale={[ancho * v, alto * v, 1]}>
      <mesh>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.6 * v} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[1.25, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.2 * v} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

const FIRE = "#c6ff3a";
const BUG = "#ff8a2e";

const DESTACAR = ["firefly", "lightning", "bug", "West", "Midwest", "South", "thirty", "twenty-nine", "forty", "percent", "self-selected", "Send"];
const CIFRAS: [string, string][] = [["thirty", "30"], ["twenty-nine", "29"], ["forty", "40"]];

const efectos: Efecto[] = [
  [E.nombre, "pop", 0.45],
  [E.firefly, "whoosh", 0.4],
  [E.bug, "whoosh", 0.4],
  [E.ambos, "ding", 0.45],
  [E.regiones, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const fire = k(frame, [[E.firefly, 0], [E.firefly + 14, 1]]);
  const bug = k(frame, [[E.bug, 0], [E.bug + 14, 1]]);
  const oeste = k(frame, [[E.regiones, 0], [E.regiones + 14, 1]]);
  const centro = k(frame, [[E.regiones + 50, 0], [E.regiones + 64, 1]]);
  return (
    <>
      <Mapa3D centro={CENTRO} alcance={30} resaltar={{ "United States of America": { color: "#5b7fa8", alto: 0.2 }, Canada: { color: "#3f5878", alto: 0.1 } }} />
      <Mancha en={[-100, 40]} ancho={2.4} alto={1.3} color={FIRE} v={fire * 0.5} z={0.5} />
      <Mancha en={[-92, 35]} ancho={2.4} alto={1.1} color={BUG} v={bug * 0.5} z={0.55} />
      <Mancha en={[-117, 40]} ancho={1.0} alto={1.3} color={FIRE} v={oeste} z={0.8} />
      <Mancha en={[-93, 42.5]} ancho={0.7} alto={0.55} color={BUG} v={centro} z={0.8} />
      <Mancha en={[-87, 33]} ancho={0.7} alto={0.55} color={BUG} v={centro} z={0.8} />
    </>
  );
};

export const FireflyBugEn105: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["This bug gives away", "*WHERE* you're from"]} hasta={E.nombre} />
      <Chip desde={E.nombre} hasta={E.firefly} x={540} y={300}>
        <span style={{ color: FIRE }}>Firefly</span> or <span style={{ color: BUG }}>lightning bug</span>?
      </Chip>
      <Chip desde={E.firefly} hasta={E.bug} x={540} y={300}>
        <span style={{ color: FIRE }}>Firefly</span> · about 30%
      </Chip>
      <Chip desde={E.bug} hasta={E.ambos} x={540} y={300}>
        <span style={{ color: BUG }}>Lightning bug</span> · about 29%
      </Chip>
      <Chip desde={E.ambos} hasta={E.regiones} x={540} y={300}>
        <span style={{ color: ACENTO }}>Both</span> · about 40%
      </Chip>
      <Chip desde={E.regiones} hasta={E.regiones + 60} x={540} y={300}>
        <span style={{ color: FIRE }}>Firefly</span> · strongest in the West
      </Chip>
      <Chip desde={E.regiones + 60} hasta={E.ojo} x={540} y={300}>
        <span style={{ color: BUG }}>Lightning bug</span> · Midwest and South
      </Chip>
      <Chip desde={E.ojo} hasta={E.pregunta} x={540} y={300}>
        A snapshot, <span style={{ color: ACENTO }}>not a census</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        <span style={{ color: FIRE }}>Firefly</span> or <span style={{ color: BUG }}>lightning bug</span>?
      </Chip>
      <Fuente3D desde={E.firefly} hasta={E.ojo} texto="Harvard Dialect Survey (2003) · YouGov (2021)" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the friend who says it wrong"
        guardar="Same bug: firefly or lightning bug"
        comentar="Firefly or lightning bug?"
      />
      <Audio src={staticFile("en-105-firefly-bug/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [cx - 0.4, cy - 3.2, 17], mira: [cx - 0.4, cy, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.regiones + 70} />;
export const PortadaEn105: React.FC = () => (
  <Portada arriba="what do you call it?" grande="Firefly or lightning bug?" sello="SCIENCE" colorSello={C.azul} numero={105}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
