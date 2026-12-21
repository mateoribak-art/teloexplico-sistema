import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Escena "el calor llega tarde" (desfase estacional): sol, un corte de suelo y agua que se calientan
// despacio, una olla al fuego, flechas de calor que entra y sale, diciembre contra enero y un esquema
// de dos curvas (sol y calor) con picos corridos. Todo sale del estado (nada de useFrame).

export type EstadoInercia = {
  frame: number;
  sol: number; // 0..1 sol visible
  paisaje: number; // 0..1 suelo y agua
  calor: number; // 0..1 cuánto calor acumularon suelo y agua
  olla: number; // 0..1 olla visible
  hervor: number; // 0..1 cuánto se calentó la olla
  flechas: number; // 0..1 flechas de calor que entra y sale
  meses: number; // 0..1 columnas diciembre / enero
  crece: number; // 0..1 suben las columnas
  brillaEnero: number;
  curvas: number; // 0..1 esquema visible
  dibujaSol: number;
  dibujaCalor: number;
  hojas: number; // 0..1 tres meses para la pregunta
};

const AMBAR = "#ffc233";
const ROJO = "#ff5a3c";
const FRIO = "#3f8fd8";

const texto = (t: string, w: number, h: number, px: number, color: string) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = color;
  g.font = `bold ${px}px Arial`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  // que entre entero aunque sea largo (se cortaba "ENTRA MÁS")
  g.fillText(t, w / 2, h / 2 + 4, w - 16);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

const Letrero: React.FC<{ t: string; pos: [number, number, number]; ancho: number; color?: string; op?: number }> = ({ t, pos, ancho, color = "#ffffff", op = 1 }) => {
  const tex = useMemo(() => texto(t, 512, 128, 92, color), [t, color]);
  return (
    <mesh position={pos} renderOrder={5}>
      <planeGeometry args={[ancho, ancho / 4]} />
      <meshBasicMaterial map={tex} transparent opacity={op} depthWrite={false} />
    </mesh>
  );
};

const mezcla = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));

const Sol: React.FC<{ frame: number; op: number }> = ({ frame, op }) => {
  if (op <= 0.001) return null;
  return (
    <group position={[0, 2.3, -0.4]} scale={0.76 * op}>
      <mesh>
        <sphereGeometry args={[0.78, 48, 48]} />
        <meshStandardMaterial color={AMBAR} emissive="#ff9d1c" emissiveIntensity={0.9} roughness={0.5} />
      </mesh>
      <group rotation={[0, 0, frame / 80]}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r = 1.14 + 0.06 * Math.sin(frame / 8 + i);
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a - Math.PI / 2]}>
              <capsuleGeometry args={[0.07, 0.3, 6, 12]} />
              <meshStandardMaterial color={AMBAR} emissive={AMBAR} emissiveIntensity={0.8} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

const geoBloque = new RoundedBoxGeometry(2.5, 1.5, 1.4, 5, 0.14);

const Paisaje: React.FC<{ frame: number; op: number; calor: number }> = ({ frame, op, calor }) => {
  if (op <= 0.001) return null;
  const tierra = mezcla("#6b5236", "#e0602a", calor);
  const agua = mezcla(FRIO, "#c86a6a", calor * 0.75);
  return (
    <group scale={0.9 + 0.1 * op}>
      <mesh geometry={geoBloque} position={[-1.35, 0.1, 0]} castShadow>
        <meshStandardMaterial color={tierra} roughness={0.9} />
      </mesh>
      <mesh position={[-1.35, 0.91, 0]}>
        <boxGeometry args={[2.38, 0.14, 1.28]} />
        <meshStandardMaterial color={mezcla("#4f9a4a", "#b7a23c", calor)} roughness={0.85} />
      </mesh>
      <mesh geometry={geoBloque} position={[1.35, 0.1, 0]} castShadow>
        <meshStandardMaterial color={agua} roughness={0.2} metalness={0.15} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0.55 + i * 0.52, 0.88 + 0.04 * Math.sin(frame / 7 + i * 1.8), 0.25]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.07, 0.34, 6, 12]} />
          <meshStandardMaterial color="#cdeaff" roughness={0.2} />
        </mesh>
      ))}
      <Letrero t="SUELO" pos={[-1.35, 0.05, 0.73]} ancho={2.1} />
      <Letrero t="AGUA" pos={[1.35, 0.05, 0.73]} ancho={2.1} />
    </group>
  );
};

const Olla: React.FC<{ frame: number; op: number; hervor: number }> = ({ frame, op, hervor }) => {
  if (op <= 0.001) return null;
  return (
    <group scale={op} position={[0, 0.3, 0]}>
      {/* llamas al máximo desde el primer momento */}
      {Array.from({ length: 11 }, (_, i) => {
        const x = -1.25 + i * 0.25;
        const h = 0.55 + 0.16 * Math.sin(frame / 3 + i * 2.1);
        return (
          <mesh key={i} position={[x, -0.55 + h / 2, 0.5 - (i % 2) * 0.35]}>
            <coneGeometry args={[0.14, h, 16]} />
            <meshStandardMaterial color="#5aa8ff" emissive={i % 2 ? "#ff8a1c" : "#2f7bff"} emissiveIntensity={1.2} />
          </mesh>
        );
      })}
      <mesh position={[0, -0.65, 0]}>
        <boxGeometry args={[3.6, 0.16, 1.8]} />
        <meshStandardMaterial color="#20242f" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[1.45, 1.35, 1.6, 48, 1, true]} />
        <meshStandardMaterial color="#c9d2e0" metalness={0.85} roughness={0.28} side={THREE.DoubleSide} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[1.32, 1.28, 1.15, 48]} />
        <meshStandardMaterial color={mezcla(FRIO, "#e86a4a", hervor)} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.08, 12, 64]} />
        <meshStandardMaterial color="#e8eef8" metalness={0.9} roughness={0.2} />
      </mesh>
      {[-1.68, 1.68].map((x) => (
        <mesh key={x} position={[x, 1.25, 0]}>
          <boxGeometry args={[0.5, 0.16, 0.45]} />
          <meshStandardMaterial color="#1c1f28" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

const Flecha: React.FC<{ x: number; y: number; grosor: number; baja: boolean; color: string; op: number }> = ({ x, y, grosor, baja, color, op }) => (
  <group position={[x, y, 0.8]} rotation={[0, 0, baja ? Math.PI : 0]}>
    <mesh>
      <cylinderGeometry args={[grosor, grosor, 0.62, 20]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} transparent opacity={op} />
    </mesh>
    <mesh position={[0, 0.48, 0]}>
      <coneGeometry args={[grosor * 2.2, 0.38, 24]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} transparent opacity={op} />
    </mesh>
  </group>
);

const Flechas: React.FC<{ frame: number; op: number }> = ({ frame, op }) => {
  if (op <= 0.001) return null;
  const paso = (i: number) => ((frame + i * 9) % 30) / 30;
  return (
    <group>
      {[-2.15, -1.25, -0.35].map((x, i) => (
        <Flecha key={x} x={x} y={2.05 - paso(i) * 0.6} grosor={0.15} baja color={AMBAR} op={op} />
      ))}
      <Flecha x={1.55} y={1.3 + paso(1) * 0.6} grosor={0.08} baja={false} color="#9fd4ff" op={op} />
      <Letrero t="ENTRA MÁS" pos={[-1.15, 2.75, 0.8]} ancho={2.4} color={AMBAR} op={op} />
      <Letrero t="sale menos" pos={[1.45, 2.8, 0.8]} ancho={2.2} color="#9fd4ff" op={op} />
    </group>
  );
};

const Columna: React.FC<{ x: number; mes: string; grados: string; alto: number; crece: number; brillo: number; color: string; op: number }> = ({
  x,
  mes,
  grados,
  alto,
  crece,
  brillo,
  color,
  op,
}) => {
  const h = Math.max(0.05, alto * crece);
  return (
    <group position={[x, 0.3, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[1.5, h, 0.9]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.15 + 0.55 * brillo} roughness={0.4} transparent opacity={op} />
      </mesh>
      <Letrero t={grados} pos={[0, h + 0.45, 0.5]} ancho={2.4} op={op * crece} />
      <Letrero t={mes} pos={[0, -0.4, 0.5]} ancho={2.2} op={op} />
    </group>
  );
};

const puntos = (pico: number) =>
  Array.from({ length: 40 }, (_, i) => {
    const t = i / 39;
    return new THREE.Vector3(-2.5 + t * 5, 0.2 + 2.6 * Math.exp(-Math.pow((t - pico) / 0.34, 2)), 0);
  });

const Curva: React.FC<{ pico: number; color: string; dibujo: number; z: number }> = ({ pico, color, dibujo, z }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos(pico)), 160, 0.08, 12, false), [pico]);
  if (dibujo <= 0.001) return null;
  const total = geo.index!.count;
  geo.setDrawRange(0, Math.floor((total * dibujo) / 72) * 72);
  const punta = puntos(pico)[Math.round(pico * 39)];
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.75} />
      </mesh>
      {dibujo > pico ? (
        <mesh position={[punta.x, punta.y, 0]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
        </mesh>
      ) : null}
    </group>
  );
};

const PICO_SOL = 0.3;
const PICO_CALOR = 0.68;

const Curvas: React.FC<{ op: number; sol: number; calor: number }> = ({ op, sol, calor }) => {
  if (op <= 0.001) return null;
  const xs = -2.5 + PICO_SOL * 5;
  const xc = -2.5 + PICO_CALOR * 5;
  return (
    <group position={[0, 0.1, 0]}>
      <mesh position={[0, 0, -0.1]}>
        <boxGeometry args={[5.4, 0.05, 0.05]} />
        <meshBasicMaterial color="#9fb0e6" transparent opacity={op} />
      </mesh>
      <Curva pico={PICO_SOL} color={AMBAR} dibujo={sol} z={0} />
      <Curva pico={PICO_CALOR} color={ROJO} dibujo={calor} z={0.15} />
      <Letrero t="SOL" pos={[xs, 3.3, 0.3]} ancho={1.8} color={AMBAR} op={op * (sol > PICO_SOL ? 1 : 0)} />
      <Letrero t="CALOR" pos={[xc, 3.3, 0.3]} ancho={2.2} color={ROJO} op={op * (calor > PICO_CALOR ? 1 : 0)} />
      <Letrero t="21 dic" pos={[xs, -0.45, 0.3]} ancho={1.9} op={op} />
      <Letrero t="enero" pos={[xc, -0.45, 0.3]} ancho={1.9} op={op * (calor > PICO_CALOR ? 1 : 0)} />
    </group>
  );
};

const geoHoja = new RoundedBoxGeometry(1.65, 2, 0.18, 4, 0.08);

const Hojas: React.FC<{ frame: number; op: number }> = ({ frame, op }) => {
  if (op <= 0.001) return null;
  return (
    <group position={[0, 1.2, 0]}>
      {["DIC", "ENE", "FEB"].map((m, i) => {
        const activa = Math.floor(frame / 10) % 3 === i;
        return (
          <group key={m} position={[(i - 1) * 1.9, activa ? 0.18 : 0, 0]} scale={op * (activa ? 1.08 : 1)}>
            <mesh geometry={geoHoja} castShadow>
              <meshStandardMaterial color="#f4f1e8" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.72, 0.02]}>
              <boxGeometry args={[1.66, 0.5, 0.2]} />
              <meshStandardMaterial color={ROJO} roughness={0.5} />
            </mesh>
            <Letrero t={m} pos={[0, -0.2, 0.2]} ancho={2.1} color="#141a2c" />
          </group>
        );
      })}
    </group>
  );
};

export const InerciaVerano: React.FC<{ e: EstadoInercia }> = ({ e }) => (
  <group>
    <Sol frame={e.frame} op={e.sol} />
    <Paisaje frame={e.frame} op={e.paisaje} calor={e.calor} />
    <Olla frame={e.frame} op={e.olla} hervor={e.hervor} />
    <Flechas frame={e.frame} op={e.flechas} />
    {e.meses > 0.001 ? (
      <group>
        <Columna x={-1.25} mes="DICIEMBRE" grados="29 °C" alto={2.61} crece={e.crece} brillo={0} color="#e8a13a" op={e.meses} />
        <Columna x={1.25} mes="ENERO" grados="30 °C" alto={2.7} crece={e.crece} brillo={e.brillaEnero} color={ROJO} op={e.meses} />
      </group>
    ) : null}
    <Curvas op={e.curvas} sol={e.dibujaSol} calor={e.dibujaCalor} />
    <Hojas frame={e.frame} op={e.hojas} />
  </group>
);

export const estadoPortadaInercia = (): EstadoInercia => ({
  frame: 20,
  sol: 1,
  paisaje: 1,
  calor: 0.8,
  olla: 0,
  hervor: 0,
  flechas: 0,
  meses: 0,
  crece: 0,
  brillaEnero: 0,
  curvas: 0,
  dibujaSol: 0,
  dibujaCalor: 0,
  hojas: 0,
});
