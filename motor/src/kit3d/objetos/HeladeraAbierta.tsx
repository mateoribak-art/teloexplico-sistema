import React, { useMemo } from "react";
import { random } from "remotion";
import { Heladera, HELADERA_X, MESADA_X, type EstadoHeladera } from "./Heladera";

// Heladera con la puerta abierta de par en par: frío azul que se escapa por adelante y cae, calor naranja que sale por
// los costados y arriba hacia la cocina, un rayito de electricidad en un cable, y un termómetro de la cocina sobre la
// mesada (la columna sube). Reusa la Heladera del kit. Todo sale del frame: sin useFrame.

export type EstadoHeladeraAbierta = {
  frame: number;
  puerta: number; // 0..1
  fantasma: number; // 0..1 puerta transparente
  frio: number; // 0..1 bocanada de frío que se escapa
  calor: number; // 0..1 calor naranja que sale por atrás/costados
  rayo: number; // 0..1 cable con electricidad
  termo: number; // 0..1 aparece el termómetro de la cocina
  cocina: number; // 0..1 la columna sube
  escarcha: number; // 0..1
};

const BX = HELADERA_X;
const T_X = MESADA_X - 0.6;
const T_BASE = 1.25;
const T_ALTO = 2.2;

const Calores: React.FC<{ n: number; frame: number }> = ({ n, frame }) => {
  const ps = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        lado: random(`hl${i}`) < 0.55 ? 1 : 0,
        y: 0.6 + random(`hy${i}`) * 2.6,
        vel: 0.012 + random(`hv${i}`) * 0.01,
        fase: random(`hf${i}`),
        z: -0.5 + random(`hz${i}`) * 0.6,
        r: 0.1 + random(`hr${i}`) * 0.09,
      })),
    []
  );
  const cuantos = Math.round(n * ps.length);
  return (
    <group>
      {ps.slice(0, cuantos).map((p, i) => {
        const t = (frame * p.vel + p.fase) % 1;
        const a = Math.sin(Math.PI * t) * 0.7 * n;
        // lado 1: sale por el costado derecho; lado 0: sube por arriba de la heladera
        const x = p.lado ? BX + 0.95 + t * 1.3 : BX - 0.6 + random(`hx${i}`) * 1.2 + Math.sin(frame / 12 + i) * 0.1;
        const y = p.lado ? p.y + t * 0.5 : 3.5 + t * 1.2;
        const z = p.z + t * 1.6;
        return (
          <mesh key={i} position={[x, y, z]} scale={0.7 + t * 1.5}>
            <sphereGeometry args={[p.r, 12, 10]} />
            <meshBasicMaterial color={i % 3 === 0 ? "#ffb347" : "#ff6a3a"} transparent opacity={a} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Frios: React.FC<{ n: number; frame: number }> = ({ n, frame }) => {
  const ps = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: BX - 0.6 + random(`fx${i}`) * 1.2,
        y: 1.0 + random(`fy${i}`) * 2.0,
        vel: 0.02 + random(`fv${i}`) * 0.012,
        fase: random(`ff${i}`),
        r: 0.1 + random(`fr${i}`) * 0.08,
      })),
    []
  );
  const cuantos = Math.round(n * ps.length);
  return (
    <group>
      {ps.slice(0, cuantos).map((p, i) => {
        const t = (frame * p.vel + p.fase) % 1;
        const a = Math.sin(Math.PI * t) * 0.6 * n;
        return (
          <mesh key={i} position={[p.x - t * 0.5, p.y - t * 0.8, 0.9 + t * 1.2]} scale={0.7 + t}>
            <sphereGeometry args={[p.r, 12, 10]} />
            <meshBasicMaterial color="#7fd0ff" transparent opacity={a} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const HeladeraAbierta: React.FC<{ e: EstadoHeladeraAbierta }> = ({ e }) => {
  const base: EstadoHeladera = {
    frame: e.frame,
    puerta: e.puerta,
    fantasmaPuerta: e.fantasma,
    ollaT: 0,
    tapa: 1,
    vapor: 0,
    tuppers: 0,
    freezerT: 0,
    papel: 0,
    reloj: 0,
    relojOn: 0,
    dias: 0,
    escarcha: e.escarcha,
  };
  const alto = 0.1 + e.cocina * (T_ALTO - 0.3);
  const colorT = e.cocina > 0.4 ? "#ff5a3a" : "#ffb02e";
  const pulso = 0.6 + 0.4 * Math.sin(e.frame / 3);
  return (
    <group>
      <Heladera e={base} />
      <Frios n={e.frio} frame={e.frame} />
      <Calores n={e.calor} frame={e.frame} />

      {/* cable con electricidad al costado de la heladera */}
      {e.rayo > 0.01 && (
        <group scale={e.rayo}>
          <mesh position={[BX + 1.45, 0.5, 0]}>
            <boxGeometry args={[1.2, 0.07, 0.07]} />
            <meshStandardMaterial color="#20283a" roughness={0.6} />
          </mesh>
          <group position={[BX + 2.1, 1.25, 0.2]} rotation={[0, 0, -0.2]}>
            <mesh position={[0.05, 0.28, 0]} rotation={[0, 0, 0.45]}>
              <boxGeometry args={[0.16, 0.6, 0.08]} />
              <meshBasicMaterial color="#ffe14a" />
            </mesh>
            <mesh position={[-0.05, -0.2, 0]} rotation={[0, 0, 0.45]}>
              <boxGeometry args={[0.16, 0.55, 0.08]} />
              <meshBasicMaterial color="#ffe14a" />
            </mesh>
            <mesh position={[0, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.12, 0.36, 0.08]} />
              <meshBasicMaterial color="#ffe14a" />
            </mesh>
            <pointLight intensity={2.5 * pulso} distance={2.6} color="#ffd24a" />
          </group>
        </group>
      )}

      {/* termómetro de la cocina, sobre la mesada */}
      {e.termo > 0.01 && (
        <group position={[T_X, 0, 0.1]} scale={e.termo}>
          <mesh position={[0, T_BASE + T_ALTO / 2 + 0.1, 0]}>
            <cylinderGeometry args={[0.11, 0.11, T_ALTO + 0.3, 24]} />
            <meshStandardMaterial color="#cfe6ff" transparent opacity={0.28} roughness={0.05} depthWrite={false} />
          </mesh>
          <mesh position={[0, T_BASE, 0]}>
            <sphereGeometry args={[0.22, 28, 20]} />
            <meshStandardMaterial color={colorT} roughness={0.2} emissive={colorT} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, T_BASE + alto / 2, 0]}>
            <cylinderGeometry args={[0.06, 0.06, alto, 20]} />
            <meshStandardMaterial color={colorT} roughness={0.25} emissive={colorT} emissiveIntensity={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaHeladeraAbierta = (): EstadoHeladeraAbierta => ({
  frame: 20,
  puerta: 0.9,
  fantasma: 0,
  frio: 0.8,
  calor: 1,
  rayo: 1,
  termo: 1,
  cocina: 0.8,
  escarcha: 0.6,
});
