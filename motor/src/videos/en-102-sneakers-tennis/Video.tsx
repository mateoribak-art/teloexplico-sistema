import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-102-sneakers-tennis/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Mapa3D, enMapa, type LonLat } from "../../kit3d/Mapa3D";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Everyday science #13: mapa 3D de EE. UU. Mancha azul = sneakers (más frecuente en Nordeste y centro-norte),
// mancha naranja = tennis shoes (menos frecuente en el Nordeste). Cifras del Harvard Dialect Survey (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  nombre: r.f(1),
  sneakers: r.f(2),
  tennis: r.f(3),
  ne: r.f(4),
  menos: r.f(5),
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
const [nx, ny] = mp([-74, 42]);

const TOMAS: Toma[] = [
  { f: 0, pos: [cx, cy - 3, 17], mira: [cx, cy, 0], fov: 34 },
  { f: E.nombre + 6, pos: [cx, cy - 3.4, 18], mira: [cx, cy, 0], fov: 34 },
  { f: E.sneakers + 6, pos: [cx - 0.4, cy - 3.2, 17], mira: [cx - 0.4, cy, 0], fov: 34 },
  { f: E.ne + 6, pos: [nx - 0.3, ny - 2.6, 10], mira: [nx - 0.3, ny, 0], fov: 34 },
  { f: E.ojo + 8, pos: [cx + 1.6, cy - 3.2, 18], mira: [cx + 1.6, cy, 0], fov: 34 },
  { f: DURACION, pos: [cx + 1.2, cy - 3.4, 19], mira: [cx + 1.2, cy, 0], fov: 34 },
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

const SNEAK = "#2f8fff";
const TENNIS = "#ffb02e";

const DESTACAR = ["sneakers", "tennis", "shoes", "Northeast", "forty-five", "forty-one", "percent", "self-selected", "Send"];
const CIFRAS: [string, string][] = [["forty-five", "45"], ["forty-one", "41"]];

const efectos: Efecto[] = [
  [E.nombre, "pop", 0.45],
  [E.sneakers, "whoosh", 0.4],
  [E.tennis, "whoosh", 0.4],
  [E.ne, "ding", 0.45],
  [E.menos, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const sneak = k(frame, [[E.sneakers, 0], [E.sneakers + 14, 1]]);
  const tennis = k(frame, [[E.tennis, 0], [E.tennis + 14, 1]]);
  const ne = k(frame, [[E.ne, 0], [E.ne + 14, 1]]);
  return (
    <>
      <Mapa3D centro={CENTRO} alcance={30} resaltar={{ "United States of America": { color: "#5b7fa8", alto: 0.2 }, Canada: { color: "#3f5878", alto: 0.1 } }} />
      <Mancha en={[-98, 39]} ancho={2.4} alto={1.3} color={SNEAK} v={sneak * 0.5} z={0.5} />
      <Mancha en={[-100, 33]} ancho={2.4} alto={1.1} color={TENNIS} v={tennis * 0.5} z={0.55} />
      <Mancha en={[-74, 42]} ancho={0.9} alto={0.7} color={SNEAK} v={ne} z={0.8} />
    </>
  );
};

export const SneakersTennisEn102: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Your shoes give away", "*WHERE* you're from"]} hasta={E.nombre} />
      <Chip desde={E.nombre} hasta={E.sneakers} x={540} y={300}>
        <span style={{ color: SNEAK }}>Sneakers</span> or <span style={{ color: TENNIS }}>tennis shoes</span>?
      </Chip>
      <Chip desde={E.sneakers} hasta={E.tennis} x={540} y={300}>
        <span style={{ color: SNEAK }}>Sneakers</span> · about 45%
      </Chip>
      <Chip desde={E.tennis} hasta={E.ne} x={540} y={300}>
        <span style={{ color: TENNIS }}>Tennis shoes</span> · about 41%
      </Chip>
      <Chip desde={E.ne} hasta={E.menos} x={540} y={300}>
        <span style={{ color: SNEAK }}>Sneakers</span> · stronger in the Northeast
      </Chip>
      <Chip desde={E.menos} hasta={E.ojo} x={540} y={300}>
        <span style={{ color: TENNIS }}>Tennis shoes</span> · less common there
      </Chip>
      <Chip desde={E.ojo} hasta={E.pregunta} x={540} y={300}>
        A snapshot, <span style={{ color: ACENTO }}>not a census</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        <span style={{ color: SNEAK }}>Sneakers</span> or <span style={{ color: TENNIS }}>tennis shoes</span>?
      </Chip>
      <Fuente3D desde={E.sneakers} hasta={E.ojo} texto="Harvard Dialect Survey (2003) · Dictionary of American Regional English" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the friend who says it wrong"
        guardar="Same shoes: sneakers or tennis shoes"
        comentar="Sneakers or tennis shoes?"
      />
      <Audio src={staticFile("en-102-sneakers-tennis/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [cx - 0.4, cy - 3.2, 17], mira: [cx - 0.4, cy, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.menos + 20} />;
export const PortadaEn102: React.FC = () => (
  <Portada arriba="what do you call them?" grande="Sneakers or tennis shoes?" sello="SCIENCE" colorSello={C.azul} numero={102}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
