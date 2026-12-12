import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-100-sub-hoagie-hero/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Mapa3D, enMapa, type LonLat } from "../../kit3d/Mapa3D";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Everyday science #12: mapa real del Nordeste de EE. UU. Manchas por palabra: sub (casi todo el país, Boston incluida),
// hoagie (Filadelfia), hero (Nueva York), grinder (partes de Connecticut, Nueva York y Nueva Jersey).
// Fondo oscuro, un acento por palabra. Fuentes: Harvard Gazette 2002 (Vaux), Philadelphia Encyclopedia (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  nombre: r.f(1),
  sub: r.f(2),
  hoagie: r.f(3),
  hero: r.f(4),
  grinder: r.f(5),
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
const [ex, ey] = mp([-75.5, 40.6]); // corredor Filadelfia - Nueva York
const [px, py] = mp([-75.2, 40]);
const [nx, ny] = mp([-74, 40.8]);
const [gx, gy] = mp([-73, 41.4]);

const TOMAS: Toma[] = [
  { f: 0, pos: [cx, cy - 3, 17], mira: [cx, cy, 0], fov: 34 },
  { f: E.nombre + 6, pos: [cx, cy - 3.4, 18], mira: [cx, cy, 0], fov: 34 },
  { f: E.sub + 6, pos: [cx - 0.6, cy - 3.2, 17], mira: [cx - 0.6, cy, 0], fov: 34 },
  { f: E.hoagie + 6, pos: [px, py - 1.4, 5], mira: [px, py, 0], fov: 34 },
  { f: E.hero + 6, pos: [nx, ny - 1.4, 5], mira: [nx, ny, 0], fov: 34 },
  { f: E.grinder + 6, pos: [gx - 0.2, gy - 1.6, 5.5], mira: [gx - 0.2, gy, 0], fov: 34 },
  { f: E.ojo + 8, pos: [ex, ey - 1.8, 6.5], mira: [ex, ey, 0], fov: 34 },
  { f: DURACION, pos: [ex, ey - 2, 7], mira: [ex, ey, 0], fov: 34 },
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

const SUB = "#2f8fff";
const HOAGIE = "#ffb02e";
const HERO = "#ff4d5e";
const GRINDER = "#5ee0a0";

const DESTACAR = ["sub", "hoagie", "hero", "grinder", "Philadelphia", "New", "York", "City", "Connecticut", "Jersey", "surveys", "Send", "country"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.nombre, "pop", 0.45],
  [E.sub, "whoosh", 0.4],
  [E.hoagie, "whoosh", 0.4],
  [E.hero, "whoosh", 0.4],
  [E.grinder, "ding", 0.45],
  [E.ojo, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const sub = k(frame, [[E.sub, 0], [E.sub + 14, 1]]);
  const hoagie = k(frame, [[E.hoagie, 0], [E.hoagie + 14, 1]]);
  const hero = k(frame, [[E.hero, 0], [E.hero + 14, 1]]);
  const grinder = k(frame, [[E.grinder, 0], [E.grinder + 14, 1]]);
  return (
    <>
      <Mapa3D centro={CENTRO} alcance={30} resaltar={{ "United States of America": { color: "#5b7fa8", alto: 0.2 }, Canada: { color: "#3f5878", alto: 0.1 } }} />
      <Mancha en={[-98, 38]} ancho={2.6} alto={1.5} color={SUB} v={sub * 0.55} z={0.5} />
      <Mancha en={[-75.3, 39.9]} ancho={0.11} alto={0.11} color={HOAGIE} v={hoagie} z={0.75} />
      <Mancha en={[-74, 40.75]} ancho={0.09} alto={0.09} color={HERO} v={hero} z={0.8} />
      <Mancha en={[-72.7, 41.5]} ancho={0.12} alto={0.1} color={GRINDER} v={grinder} z={0.75} />
      <Mancha en={[-74.6, 40.3]} ancho={0.08} alto={0.08} color={GRINDER} v={grinder} z={0.75} />
    </>
  );
};

export const SubHoagieHeroEn100: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Order it in the", "*WRONG* city"]} hasta={E.nombre} />
      <Chip desde={E.nombre} hasta={E.sub} x={540} y={300}>
        <span style={{ color: SUB }}>Sub</span> · <span style={{ color: HOAGIE }}>Hoagie</span> · <span style={{ color: HERO }}>Hero</span> · <span style={{ color: GRINDER }}>Grinder</span>
      </Chip>
      <Chip desde={E.sub} hasta={E.hoagie} x={540} y={300}>
        <span style={{ color: SUB }}>Sub</span> · most of the country
      </Chip>
      <Chip desde={E.hoagie} hasta={E.hero} x={540} y={300}>
        <span style={{ color: HOAGIE }}>Hoagie</span> · Philadelphia
      </Chip>
      <Chip desde={E.hero} hasta={E.grinder} x={540} y={300}>
        <span style={{ color: HERO }}>Hero</span> · New York City
      </Chip>
      <Chip desde={E.grinder} hasta={E.ojo} x={540} y={300}>
        <span style={{ color: GRINDER }}>Grinder</span> · parts of CT, NY, NJ
      </Chip>
      <Chip desde={E.ojo} hasta={E.pregunta} x={540} y={300}>
        Tendencies, <span style={{ color: ACENTO }}>not rules</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        <span style={{ color: SUB }}>Sub</span>, <span style={{ color: HOAGIE }}>hoagie</span>, <span style={{ color: HERO }}>hero</span> or <span style={{ color: GRINDER }}>grinder</span>?
      </Chip>
      <Fuente3D desde={E.sub} hasta={E.ojo} texto="Harvard Dialect Survey (Bert Vaux, 2002) · Philadelphia Encyclopedia" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the friend who swears they say it right"
        guardar="Same sandwich: sub, hoagie, hero, grinder"
        comentar="Sub, hoagie, hero or grinder?"
      />
      <Audio src={staticFile("en-100-sub-hoagie-hero/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [ex, ey - 2, 7], mira: [ex, ey, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.grinder + 20} />;
export const PortadaEn100: React.FC = () => (
  <Portada arriba="what do you call it?" grande="Sub, hoagie, hero or grinder?" sello="SCIENCE" colorSello={C.azul} numero={100}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
