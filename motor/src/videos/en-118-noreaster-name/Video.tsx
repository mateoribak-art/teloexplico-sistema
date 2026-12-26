import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-118-noreaster-name/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Mapa3D, enMapa, type LonLat } from "../../kit3d/Mapa3D";
import { Ciclon, EtiquetaMapa, Flecha } from "../../kit3d/objetos/Ciclon";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Weather explained: why is it called a nor'easter? Real map of the US East Coast; the storm forms
// off the southern coast, moves northeast and spins counterclockwise, so the coast gets wind FROM the northeast.
// Sources: National Weather Service / NOAA, on screen only.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  forma: r.f(1),
  viaja: r.f(2),
  gira: r.f(3),
  viento: r.f(4),
  nombre: r.f(5),
  antes: r.f(6),
  sueltas: r.w(6, "bring"),
  agua: r.w(6, "never"),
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

const CENTRO: LonLat = [-75, 38];
const mp = (ll: LonLat) => enMapa(ll, CENTRO);
const [ox, oy] = mp([-75, 38]);
const [sx, sy] = mp([-76, 32.5]); // where it forms
const [mx, my] = mp([-72, 38.5]); // off New Jersey
const [nx, ny] = mp([-68.5, 41.5]); // off New England

const toma = (f: number, x: number, y: number, d: number): Toma => ({ f, pos: [x, y - d * 0.28, d], mira: [x, y - 0.15, 0], fov: 34 });
const TOMAS: Toma[] = [
  toma(0, ox, oy + 0.1, 9),
  toma(E.forma - 4, ox, oy + 0.1, 8.6),
  toma(E.forma + 14, sx + 0.05, sy + 0.25, 7.6),
  toma(E.viaja - 4, sx + 0.05, sy + 0.25, 7.4),
  toma(E.viaja + 30, mx - 0.25, my, 9.2),
  toma(E.gira + 14, mx - 0.1, my, 6.4),
  toma(E.viento + 14, mx - 0.4, my + 0.15, 7.4),
  toma(E.nombre + 10, mx - 0.4, my + 0.15, 7),
  toma(E.antes + 14, ox + 0.3, oy + 0.2, 10),
  toma(DURACION, ox, oy + 0.1, 10.5),
];

const COSTA: LonLat[] = [
  [-79.8, 31.6],
  [-78.4, 32.8],
  [-76.6, 33.8],
  [-74.8, 35.2],
  [-74.6, 36.8],
  [-74, 38.3],
  [-73.2, 39.6],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const x = k(frame, [[0, sx], [E.viaja, sx], [E.viaja + 60, mx], [E.antes, mx], [E.pregunta, nx]]);
  const y = k(frame, [[0, sy], [E.viaja, sy], [E.viaja + 60, my], [E.antes, my], [E.pregunta, ny]]);
  const radio = k(frame, [[0, 0.4], [E.forma, 0.4], [E.viaja, 0.45], [E.viaja + 60, 0.62]]);
  const giro = frame * (frame < E.gira ? 0.07 : 0.11);
  const zona = k(frame, [[E.forma + 8, 0], [E.forma + 20, 1], [E.viaja + 20, 1], [E.viaja + 34, 0]]);
  // the wrong idea: an arrow coming down from Canada, crossed out
  const mal = k(frame, [[0, 1], [E.forma - 6, 1], [E.forma + 4, 0], [E.cta, 0], [E.cta + 8, 1]]);
  const tacha = k(frame, [[20, 0], [28, 1]]);
  const [ax, ay] = mp([-78.5, 43]);
  const camino = k(frame, [[E.viaja + 6, 0], [E.viaja + 50, 1], [E.gira - 6, 1], [E.gira + 6, 0]]);
  const rot = k(frame, [[E.gira + 8, 0], [E.gira + 20, 1], [E.viento - 4, 1], [E.viento + 8, 0]]);
  const viento = k(frame, [[E.viento + 6, 0], [E.viento + 20, 1], [E.antes - 4, 1], [E.antes + 8, 0]]);
  const et = k(frame, [[E.forma + 10, 0], [E.forma + 18, 1], [E.viaja + 30, 1], [E.viaja + 40, 0]]);
  const [gx, gy] = mp([-82.2, 32.6]);
  const [jx, jy] = mp([-76.6, 40.3]);
  const coast: [number, number][] = ([[-72.8, 42.2], [-74.6, 40.6], [-76, 39]] as LonLat[]).map(mp);
  const fase = (frame % 30) / 30;
  return (
    <>
      <Mapa3D centro={CENTRO} alcance={30} mar="#04122a" resaltar={{ "United States of America": { color: "#2f5580", alto: 0.1 }, Canada: { color: "#22395c", alto: 0.05 } }} />
      <Flecha x={ax} y={ay} ang={-Math.PI / 2 - 0.12} largo={0.9} ancho={0.15} color="#1d2c4a" v={mal} />
      <Flecha x={ax - 0.34} y={ay - 0.72} ang={Math.PI / 4} largo={0.8} ancho={0.11} color={ROJO} v={mal * tacha} z={0.7} punta={false} />
      <Flecha x={ax - 0.34} y={ay - 0.15} ang={-Math.PI / 4} largo={0.8} ancho={0.11} color={ROJO} v={mal * tacha} z={0.72} punta={false} />
      {zona > 0.01 &&
        COSTA.map((ll, i) => {
          const [cx, cy] = mp(ll);
          return (
            <mesh key={i} position={[cx, cy, 0.3]}>
              <circleGeometry args={[0.1 + 0.015 * Math.sin(frame / 5 + i), 32]} />
              <meshBasicMaterial color={ACENTO} transparent opacity={0.75 * zona} toneMapped={false} depthWrite={false} />
            </mesh>
          );
        })}
      <EtiquetaMapa x={gx} y={gy} texto="GEORGIA" alto={0.2} v={et} />
      <EtiquetaMapa x={jx} y={jy} texto="NEW JERSEY" alto={0.2} v={et} />
      {[0, 1, 2, 3].map((i) => (
        <Flecha
          key={i}
          x={sx + (mx - sx) * (i / 3.4) + 0.3}
          y={sy + (my - sy) * (i / 3.4)}
          ang={Math.atan2(my - sy, mx - sx)}
          largo={0.32}
          color={ACENTO}
          v={k(camino, [[i * 0.2, 0], [i * 0.2 + 0.3, 1]])}
        />
      ))}
      <Ciclon x={x} y={y} radio={radio} giro={giro} />
      {/* counterclockwise: tangent arrows that orbit the center */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + frame * 0.05;
        return <Flecha key={i} x={x + Math.cos(a) * 0.78} y={y + Math.sin(a) * 0.78} ang={a + Math.PI / 2} largo={0.42} color={ACENTO} v={rot} />;
      })}
      {/* wind on the coast: blows from the northeast toward the southwest */}
      {coast.map(([cx, cy], i) => {
        const p = (fase + i * 0.33) % 1;
        const d = 0.35 - p * 0.3;
        return <Flecha key={i} x={cx + d * 0.7} y={cy + d * 0.7} ang={(-3 * Math.PI) / 4} largo={0.55} ancho={0.09} color={ACENTO} v={viento} />;
      })}
      <EtiquetaMapa x={coast[0][0] - 0.55} y={coast[0][1] + 0.42} texto="NORTHEAST WIND" alto={0.17} color={ACENTO} v={viento} />
    </>
  );
};

const DESTACAR = ["wrong", "north", "Georgia", "Jersey", "northeast", "counterclockwise", "wind", "phone", "loose", "floodwater", "rain", "snow", "Canada"];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 24, "sello", 0.45],
  [E.forma, "whoosh", 0.4],
  [E.forma + 14, "ding", 0.35],
  [E.viaja, "latigo", 0.4],
  [E.viaja + 36, "tic", 0.4],
  [E.gira, "whoosh", 0.35],
  [E.gira + 12, "pop", 0.4],
  [E.viento, "whoosh", 0.4],
  [E.viento + 30, "tic", 0.4],
  [E.nombre, "sello", 0.45],
  [E.antes, "whoosh", 0.35],
  [E.sueltas, "tic", 0.4],
  [E.agua, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const NoreasterNameEn118: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["This nor'easter", "is NOT from the", "*NORTH*"]} hasta={E.forma} />
      <Chip desde={E.forma + 4} hasta={E.viaja} x={540} y={300}>
        Born <span style={{ color: ACENTO }}>off the coast</span>
      </Chip>
      <Chip desde={E.viaja + 4} hasta={E.gira} x={540} y={300}>
        Usually moves <span style={{ color: ACENTO }}>northeast</span>
      </Chip>
      <Chip desde={E.gira + 4} hasta={E.viento} x={540} y={300}>
        Spins <span style={{ color: ACENTO }}>counterclockwise</span>
      </Chip>
      <Chip desde={E.viento + 4} hasta={E.nombre} x={540} y={300}>
        Coast wind: <span style={{ color: ACENTO }}>from the NE</span>
      </Chip>
      <Chip desde={E.nombre + 4} hasta={E.antes} x={540} y={300}>
        Named for its <span style={{ color: ACENTO }}>WIND</span>
      </Chip>
      <Chip desde={E.antes + 4} hasta={E.pregunta} x={540} y={300}>
        1 · <span style={{ color: ACENTO }}>Charge</span> your phone
      </Chip>
      <Chip desde={E.sueltas} hasta={E.pregunta} x={540} y={410}>
        2 · Bring in <span style={{ color: ACENTO }}>loose stuff</span>
      </Chip>
      <Chip desde={E.agua} hasta={E.pregunta} x={540} y={520} color={ROJO}>
        3 · Never drive into <span style={{ color: ROJO }}>floodwater</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Where you are: <span style={{ color: ACENTO }}>rain or snow?</span>
      </Chip>
      <Fuente3D desde={E.forma} hasta={E.pregunta} texto="National Weather Service · NOAA" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to whoever blames Canada"
        guardar="Save: charge, bring in, never drive into water"
        comentar="Rain or snow where you are?"
      />
      <Audio src={staticFile("en-118-noreaster-name/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [toma(0, ox, oy, 10.5)];
export const PortadaEn118: React.FC = () => (
  <Portada arriba="this nor'easter is not from the" grande="NORTH" sello="WEATHER" colorSello={C.azul} numero={118}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Escena frame={40} />
    </Estudio>
  </Portada>
);
