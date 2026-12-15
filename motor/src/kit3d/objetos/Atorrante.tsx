import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DoubleSide } from "three";

// Tres versiones del origen de "atorrante" sobre tres pedestales: caño de desagüe (izq.), granos de café
// tostándose en una sartén (centro) y un volcán (Nápoles, der.). Todo sale del frame: sin useFrame.

export type EstadoAtorrante = {
  frame: number;
  /** 0..1: aparece cada versión */
  v1: number;
  v2: number;
  v3: number;
  /** 0..1: cruz roja "sin documento" sobre el caño */
  sinDoc: number;
  /** 0..1: signos de pregunta amarillos sobre las tres */
  dudas: number;
};

export const AtorranteVacio: EstadoAtorrante = { frame: 0, v1: 1, v2: 1, v3: 1, sinDoc: 0, dudas: 0 };

const X = [-3.2, 0, 3.2];

const Pedestal: React.FC<{ x: number; color: string; s: number }> = ({ x, color, s }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(2.4, 0.5, 2.4, 4, 0.1), []);
  return (
    <group position={[x, 0, 0]} scale={Math.max(0.001, s)}>
      <mesh geometry={geo} position={[0, 0.25, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#1c2a4a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.05, 32]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
};

const Canio: React.FC = () => (
  <group position={[0, 1.45, 0]} rotation={[0, 0.5, Math.PI / 2]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.85, 0.85, 1.9, 32, 1, true]} />
      <meshStandardMaterial color="#9aa3b2" roughness={0.7} side={DoubleSide} />
    </mesh>
    <mesh position={[0, 0.95, 0]}>
      <torusGeometry args={[0.85, 0.07, 10, 32]} />
      <meshStandardMaterial color="#c9d0dc" roughness={0.5} />
    </mesh>
    <mesh position={[0, -0.95, 0]}>
      <torusGeometry args={[0.85, 0.07, 10, 32]} />
      <meshStandardMaterial color="#c9d0dc" roughness={0.5} />
    </mesh>
    {/* marca "A. TORRANT": franja naranja en el costado */}
    <mesh position={[0.86, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[1.3, 0.35]} />
      <meshBasicMaterial color="#ff9a3c" />
    </mesh>
  </group>
);

const Cafe: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, 0.58, 0]}>
    <mesh position={[0, 0.12, 0]} castShadow>
      <cylinderGeometry args={[0.95, 0.8, 0.24, 32]} />
      <meshStandardMaterial color="#3a3a44" roughness={0.5} metalness={0.4} />
    </mesh>
    <mesh position={[1.35, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.07, 0.07, 0.9, 12]} />
      <meshStandardMaterial color="#2a2a30" />
    </mesh>
    {Array.from({ length: 14 }, (_, i) => {
      const a = i * 2.4;
      const rr = 0.12 + (i % 5) * 0.14;
      const salto = Math.max(0, Math.sin(frame / 5 + i * 1.7)) * 0.18;
      return (
        <mesh
          key={i}
          position={[Math.cos(a) * rr, 0.3 + salto, Math.sin(a) * rr]}
          scale={[1, 0.7, 0.75]}
          rotation={[0, a, 0]}
        >
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color={i % 3 === 0 ? "#6b3a1e" : "#4a2713"} roughness={0.6} />
        </mesh>
      );
    })}
  </group>
);

const Volcan: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, 0.55, 0]}>
    <mesh position={[0, 0.7, 0]} castShadow>
      <coneGeometry args={[1.0, 1.4, 24, 1, true]} />
      <meshStandardMaterial color="#6a5a4a" roughness={0.9} side={DoubleSide} />
    </mesh>
    <mesh position={[0, 1.38, 0]}>
      <sphereGeometry args={[0.2, 12, 10]} />
      <meshBasicMaterial color="#ff6a2a" />
    </mesh>
    {[0, 1, 2].map((i) => {
      const t = ((frame + i * 14) % 42) / 42;
      return (
        <mesh key={i} position={[(i - 1) * 0.15, 1.5 + t * 0.9, 0]} scale={1 - t * 0.6}>
          <sphereGeometry args={[0.09, 8, 6]} />
          <meshBasicMaterial color="#ffb347" />
        </mesh>
      );
    })}
  </group>
);

const Duda: React.FC<{ x: number; s: number; frame: number }> = ({ x, s, frame }) => (
  <group position={[x, 3.5 + Math.sin(frame / 10 + x) * 0.07, 0]} scale={Math.max(0.001, s)}>
    <mesh>
      <sphereGeometry args={[0.32, 16, 12]} />
      <meshStandardMaterial color="#ffd84a" emissive="#ffd84a" emissiveIntensity={0.6} />
    </mesh>
  </group>
);

export const Atorrante: React.FC<{ e: EstadoAtorrante }> = ({ e }) => {
  const f = e.frame;
  return (
    <group>
      <Pedestal x={X[0]} color="#ff9a3c" s={e.v1} />
      <Pedestal x={X[1]} color="#c58b5a" s={e.v2} />
      <Pedestal x={X[2]} color="#7be04e" s={e.v3} />

      <group position={[X[0], 0, 0]} scale={Math.max(0.001, e.v1)}>
        <Canio />
      </group>
      <group position={[X[1], 0, 0]} scale={Math.max(0.001, e.v2)}>
        <Cafe frame={f} />
      </group>
      <group position={[X[2], 0, 0]} scale={Math.max(0.001, e.v3)}>
        <Volcan frame={f} />
      </group>

      {e.sinDoc > 0.02 && (
        <group position={[X[0], 1.5, 1.2]} scale={e.sinDoc}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.8, 0.2, 0.1]} />
            <meshBasicMaterial color="#ff4a3a" />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[1.8, 0.2, 0.1]} />
            <meshBasicMaterial color="#ff4a3a" />
          </mesh>
        </group>
      )}

      {e.dudas > 0.02 && X.map((x) => <Duda key={x} x={x} s={e.dudas} frame={f} />)}
    </group>
  );
};

export const estadoPortadaAtorrante = (): EstadoAtorrante => ({ ...AtorranteVacio, frame: 20, dudas: 1 });
