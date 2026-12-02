import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-073-soda-pop-coke/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Mapa3D, enMapa, type LonLat } from "../../kit3d/Mapa3D";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Everyday science #8: mapa real de EE. UU. Manchas de color por palabra: pop (Medio Oeste y gran parte del Oeste),
// soda (Nordeste y California), coke (Sur). Línea pop/soda por el oeste de Nueva York y Pennsylvania.
// Fondo oscuro, un acento. Fuentes: Harvard Dialect Survey, popvssoda.com, Wikipedia (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  nombre: r.f(1),
  pop: r.f(2),
  soda: r.f(3),
  coke: r.f(4),
  linea: r.f(5),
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
const [mx, my] = mp([-90, 41]);
const [nx, ny] = mp([-76, 42]);
const [sx, sy] = mp([-86, 33]);

const TOMAS: Toma[] = [
  { f: 0, pos: [cx, cy - 3, 17], mira: [cx, cy, 0], fov: 34 },
  { f: E.nombre + 6, pos: [cx, cy - 3.4, 18], mira: [cx, cy, 0], fov: 34 },
  { f: E.pop + 6, pos: [mx - 0.4, my - 2.6, 12], mira: [mx - 0.4, my, 0], fov: 34 },
  { f: E.soda + 6, pos: [nx - 0.8, ny - 2.4, 11], mira: [nx - 0.8, ny, 0], fov: 34 },
  { f: E.coke + 6, pos: [sx, sy - 2.6, 12], mira: [sx, sy, 0], fov: 34 },
  { f: E.linea + 6, pos: [nx - 0.4, ny - 2.2, 9], mira: [nx - 0.4, ny, 0], fov: 34 },
  { f: E.ojo + 8, pos: [cx, cy - 3.4, 18], mira: [cx, cy, 0], fov: 34 },
  { f: DURACION, pos: [cx, cy - 3, 17], mira: [cx, cy, 0], fov: 34 },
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

const POP = "#ff9a2e";
const SODA = "#2f8fff";
const COKE = "#ff4d5e";

const DESTACAR = ["pop", "soda", "coke", "Midwest", "West", "Northeast", "California", "South", "Sprite", "surveys", "York", "Pennsylvania", "Send"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.nombre, "pop", 0.45],
  [E.pop, "whoosh", 0.4],
  [E.soda, "whoosh", 0.4],
  [E.coke, "whoosh", 0.4],
  [E.linea, "ding", 0.45],
  [E.ojo, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const pop = k(frame, [[E.pop, 0], [E.pop + 14, 1]]);
  const soda = k(frame, [[E.soda, 0], [E.soda + 14, 1]]);
  const coke = k(frame, [[E.coke, 0], [E.coke + 14, 1]]);
  const linea = k(frame, [[E.linea, 0], [E.linea + 14, 1], [E.ojo, 1], [E.ojo + 10, 0]]);
  return (
    <>
      <Mapa3D centro={CENTRO} alcance={30} resaltar={{ "United States of America": { color: "#5b7fa8", alto: 0.2 }, Canada: { color: "#3f5878", alto: 0.1 } }} />
      <Mancha en={[-90, 41.5]} ancho={1.1} alto={0.85} color={POP} v={pop} z={0.55} />
      <Mancha en={[-112, 42]} ancho={0.9} alto={0.9} color={POP} v={pop} z={0.55} />
      <Mancha en={[-74, 42.5]} ancho={0.5} alto={0.7} color={SODA} v={soda} z={0.55} />
      <Mancha en={[-120, 37]} ancho={0.45} alto={0.8} color={SODA} v={soda} z={0.55} />
      <Mancha en={[-86, 33]} ancho={1.2} alto={0.6} color={COKE} v={coke} z={0.55} />
      <Mancha en={[-78, 42.3]} ancho={0.07} alto={0.6} color="#f4fbff" v={linea} z={0.75} />
    </>
  );
};

export const SodaPopCokeEn073: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Chip desde={0} hasta={E.nombre} x={540} y={300}>
        Where did you <span style={{ color: ACENTO }}>grow up</span>?
      </Chip>
      <Chip desde={E.nombre} hasta={E.pop} x={540} y={300}>
        <span style={{ color: POP }}>Pop</span> · <span style={{ color: SODA }}>Soda</span> · <span style={{ color: COKE }}>Coke</span>
      </Chip>
      <Chip desde={E.pop} hasta={E.soda} x={540} y={300}>
        <span style={{ color: POP }}>Pop</span> · Midwest + West
      </Chip>
      <Chip desde={E.soda} hasta={E.coke} x={540} y={300}>
        <span style={{ color: SODA }}>Soda</span> · Northeast + California
      </Chip>
      <Chip desde={E.coke} hasta={E.linea} x={540} y={300}>
        <span style={{ color: COKE }}>Coke</span> · the South
      </Chip>
      <Chip desde={E.linea} hasta={E.ojo} x={540} y={300}>
        Pop/soda line · <span style={{ color: ACENTO }}>western NY + PA</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.pregunta} x={540} y={300}>
        Borders are <span style={{ color: ACENTO }}>blurry</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        <span style={{ color: POP }}>Pop</span>, <span style={{ color: SODA }}>soda</span> or <span style={{ color: COKE }}>coke</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who insists they say it right" />
      <Audio src={staticFile("en-073-soda-pop-coke/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [cx, cy - 3, 17], mira: [cx, cy, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.linea + 20} />;
export const PortadaEn073: React.FC = () => (
  <Portada arriba="what do you call it?" grande="Pop, soda or coke?" sello="SCIENCE" colorSello={C.azul} numero={73}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
