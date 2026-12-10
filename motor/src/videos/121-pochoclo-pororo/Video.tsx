import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import * as THREE from "three";
import tiemposJson from "../../../public/121-pochoclo-pororo/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Mapa3D, enMapa, type LonLat } from "../../kit3d/Mapa3D";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina en datos (debate): mapa real; cinco zonas se iluminan con la palabra para las palomitas de maíz
// (Agrofy News 2018, Wikipedia): pochoclo (casi todo el país), pororó (Nordeste y Santa Fe), pururú (Córdoba),
// ancua (norte), pipoca (Misiones). Posiciones aproximadas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  pochoclo: r.f(1),
  pororo: r.f(2),
  pururu: r.f(3),
  ancua: r.f(4),
  pipoca: r.f(5),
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

const LL: Record<string, LonLat> = {
  pochoclo: [-58.5, -34.7],
  pororo: [-59.6, -29.6],
  pururu: [-64.2, -31.4],
  ancua: [-65.4, -25.3],
  pipoca: [-54.8, -26.9],
};
const PT = {
  pochoclo: enMapa(LL.pochoclo),
  pororo: enMapa(LL.pororo),
  pururu: enMapa(LL.pururu),
  ancua: enMapa(LL.ancua),
  pipoca: enMapa(LL.pipoca),
};
const COL = { pochoclo: "#ffc53d", pororo: "#ff6a8a", pururu: "#5fd2ff", ancua: "#7bf0a8", pipoca: "#c79bff" };
const MIRA: [number, number, number] = [0.2, 0.3, 0];

const enf = (p: [number, number], z = 9): Toma["pos"] => [p[0] + 0.3, p[1] - 2.2, z];
const TOMAS: Toma[] = [
  { f: 0, pos: [0.2, -3.2, 15], mira: MIRA, fov: 34 },
  { f: E.pochoclo - 6, pos: [0.2, -3.0, 13.5], mira: MIRA, fov: 34 },
  { f: E.pororo + 6, pos: enf(PT.pororo), mira: [PT.pororo[0], PT.pororo[1], 0], fov: 34 },
  { f: E.pururu + 6, pos: enf(PT.pururu), mira: [PT.pururu[0], PT.pururu[1], 0], fov: 34 },
  { f: E.ancua + 6, pos: enf(PT.ancua), mira: [PT.ancua[0], PT.ancua[1], 0], fov: 34 },
  { f: E.pipoca + 6, pos: enf(PT.pipoca), mira: [PT.pipoca[0], PT.pipoca[1], 0], fov: 34 },
  { f: E.ojo, pos: [0.2, -3.2, 14], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0.6, -3.2, 14.5], mira: MIRA, fov: 34 },
];

const Pin: React.FC<{ x: number; y: number; v: number; color: string }> = ({ x, y, v, color }) => {
  if (v <= 0) return null;
  return (
    <group position={[x, y, 0.25]} scale={v * 1.5}>
      <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.01, 0.6, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 0.62]}>
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
    </group>
  );
};

const Halo: React.FC<{ x: number; y: number; v: number; color: string; tam?: number }> = ({ x, y, v, color, tam = 1 }) => {
  if (v <= 0) return null;
  return (
    <mesh position={[x, y, 0.75]} scale={[v * tam, v * tam, 1]}>
      <circleGeometry args={[0.5, 48]} />
      <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} blending={THREE.NormalBlending} toneMapped={false} />
    </mesh>
  );
};

const DESTACAR = ["pochoclo", "pororó", "pururú", "ancua", "pipoca", "Ojo:", "Guardalo", "Mandáselo", "Córdoba", "Misiones", "norte", "Nordeste"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.pochoclo, "whoosh", 0.35],
  [E.pororo, "pop", 0.5],
  [E.pururu, "pop", 0.5],
  [E.ancua, "pop", 0.5],
  [E.pipoca, "pop", 0.5],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Zonas: React.FC<{ v: number[]; fijo?: boolean }> = ({ v, fijo }) => {
  const claves = ["pochoclo", "pororo", "pururu", "ancua", "pipoca"] as const;
  const tams = [1.1, 0.8, 0.6, 0.7, 0.6];
  return (
    <>
      {claves.map((c, i) => (
        <React.Fragment key={c}>
          <Halo x={PT[c][0]} y={PT[c][1]} v={fijo ? 1 : v[i]} color={COL[c]} tam={tams[i]} />
          <Pin x={PT[c][0]} y={PT[c][1]} v={(fijo ? 1 : v[i]) * 0.6} color={COL[c]} />
        </React.Fragment>
      ))}
    </>
  );
};

export const PochocloPororo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const alto = k(frame, [[2, 0.1], [14, 0.5]]);
  const ini = [E.pochoclo, E.pororo, E.pururu, E.ancua, E.pipoca];
  // cada zona entra en grande y, cuando llega la siguiente, se achica para no tapar a las demás
  const vs = ini.map((e, i) => {
    const sig = ini[i + 1];
    return sig === undefined
      ? k(frame, [[e, 0], [e + 10, 1]])
      : k(frame, [[e, 0], [e + 10, 1], [sig, 1], [sig + 10, 0.4]]);
  });
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <Mapa3D alcance={40} resaltar={{ Argentina: { color: "#4d8fe0", alto } }} />
        <Zonas v={vs} />
      </Estudio>
      <Gancho3D lineas={["Tu", "*POCHOCLO*", "en otra provincia"]} hasta={E.pochoclo} />
      <Chip desde={E.pochoclo + 4} hasta={E.pororo} x={540} y={300} color={COL.pochoclo}>
        <span style={{ color: COL.pochoclo }}>Pochoclo</span> · casi todo el país
      </Chip>
      <Chip desde={E.pororo} hasta={E.pururu} x={540} y={300} color={COL.pororo}>
        <span style={{ color: COL.pororo }}>Pororó</span> · Nordeste y Santa Fe
      </Chip>
      <Chip desde={E.pururu} hasta={E.ancua} x={540} y={300} color={COL.pururu}>
        <span style={{ color: COL.pururu }}>Pururú</span> · Córdoba
      </Chip>
      <Chip desde={E.ancua} hasta={E.pipoca} x={540} y={300} color={COL.ancua}>
        <span style={{ color: COL.ancua }}>Ancua</span> · el norte
      </Chip>
      <Chip desde={E.pipoca} hasta={E.ojo} x={540} y={300} color={COL.pipoca}>
        <span style={{ color: COL.pipoca }}>Pipoca</span> · Misiones
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={300}>
        Usos <span style={{ color: ACENTO }}>regionales</span>, no fronteras
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={300}>
        <span style={{ color: COL.pororo }}>pororó</span> · <span style={{ color: COL.pururu }}>pururú</span> · <span style={{ color: COL.ancua }}>ancua</span> · <span style={{ color: COL.pipoca }}>pipoca</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿Cómo le decís <span style={{ color: ACENTO }}>vos</span>?
      </Chip>
      <Fuente3D desde={E.pochoclo} hasta={E.ojo} texto="Agrofy News, 2018 · Wikipedia" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que pide pororó en el cine"
        guardar="Guardalo: pororó = Nordeste y Santa Fe"
        comentar="¿Pochoclo o pororó?"
      />
      <Audio src={staticFile("121-pochoclo-pororo/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.2, -3.2, 15], mira: MIRA, fov: 34 }];
export const Portada121: React.FC = () => (
  <Portada arriba="en otra provincia" grande="NO ES POCHOCLO" sello="MAPA" colorSello={C.azul} numero={121}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Mapa3D alcance={40} resaltar={{ Argentina: { color: "#4d8fe0", alto: 0.5 } }} />
      <Zonas v={[]} fijo />
    </Estudio>
  </Portada>
);
