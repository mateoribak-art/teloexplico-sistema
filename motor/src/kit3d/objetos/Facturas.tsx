import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Tres facturas sobre tres pedestales: vigilante (izq.), bola de fraile (centro), cañoncito (der.).
// Sobre cada una flota el "blanco" de la burla: gorra de policía, cruz, casco militar. Todo sale del frame.

export type EstadoFacturas = {
  frame: number;
  /** 0..1: aparece cada factura */
  f1: number;
  f2: number;
  f3: number;
  /** 0..1: aparece el símbolo sobre cada una */
  s1: number;
  s2: number;
  s3: number;
  /** 0..1: signos de duda amarillos sobre las tres */
  dudas: number;
};

export const FacturasVacio: EstadoFacturas = { frame: 0, f1: 1, f2: 1, f3: 1, s1: 0, s2: 0, s3: 0, dudas: 0 };

const X = [-3.2, 0, 3.2];
const COL = ["#4f8cff", "#e8e1d0", "#7be04e"];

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

const Vigilante: React.FC = () => (
  <group position={[0, 0.85, 0]} rotation={[0, 0.35, 0]}>
    <mesh castShadow scale={[2.1, 0.5, 0.6]}>
      <sphereGeometry args={[0.5, 24, 16]} />
      <meshStandardMaterial color="#d9a35c" roughness={0.7} />
    </mesh>
    {[-0.3, 0.3].map((z) => (
      <mesh key={z} position={[0, 0.22, z * 0.5]} scale={[1.9, 0.12, 0.14]}>
        <sphereGeometry args={[0.5, 16, 10]} />
        <meshStandardMaterial color="#c2402a" roughness={0.4} />
      </mesh>
    ))}
  </group>
);

const BolaFraile: React.FC = () => (
  <group position={[0, 1.2, 0]}>
    <mesh castShadow>
      <sphereGeometry args={[0.65, 28, 20]} />
      <meshStandardMaterial color="#c98a45" roughness={0.75} />
    </mesh>
    {Array.from({ length: 26 }, (_, i) => {
      const a = i * 2.4;
      const h = Math.acos(1 - ((i + 0.5) / 26) * 1.2);
      const r = 0.66;
      return (
        <mesh key={i} position={[Math.sin(h) * Math.cos(a) * r, Math.cos(h) * r, Math.sin(h) * Math.sin(a) * r]}>
          <sphereGeometry args={[0.045, 6, 5]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
      );
    })}
  </group>
);

const Canoncito: React.FC = () => (
  <group position={[0, 1.15, 0]} rotation={[0, 0, -Math.PI / 2.6]}>
    <mesh castShadow>
      <coneGeometry args={[0.55, 1.7, 24]} />
      <meshStandardMaterial color="#d9a35c" roughness={0.7} />
    </mesh>
    <mesh position={[0, -0.86, 0]}>
      <sphereGeometry args={[0.5, 18, 12]} />
      <meshStandardMaterial color="#fff2cf" roughness={0.6} />
    </mesh>
  </group>
);

/** gorra de policía */
const Gorra: React.FC = () => (
  <group>
    <mesh>
      <cylinderGeometry args={[0.55, 0.62, 0.35, 24]} />
      <meshStandardMaterial color="#1f4fa8" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.7, 0.55, 0.12, 24]} />
      <meshStandardMaterial color="#2a62c8" roughness={0.6} />
    </mesh>
    <mesh position={[0, -0.12, 0.55]} rotation={[0.2, 0, 0]} scale={[1, 0.1, 0.6]}>
      <cylinderGeometry args={[0.5, 0.5, 1, 20]} />
      <meshStandardMaterial color="#10234d" roughness={0.5} />
    </mesh>
  </group>
);

/** cruz */
const Cruz: React.FC = () => (
  <group>
    <mesh>
      <boxGeometry args={[0.28, 1.1, 0.2]} />
      <meshStandardMaterial color="#f2e7c8" emissive="#f2e7c8" emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <boxGeometry args={[0.75, 0.28, 0.2]} />
      <meshStandardMaterial color="#f2e7c8" emissive="#f2e7c8" emissiveIntensity={0.35} />
    </mesh>
  </group>
);

/** casco militar */
const Casco: React.FC = () => (
  <group>
    <mesh>
      <sphereGeometry args={[0.62, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#4b6b2f" roughness={0.7} />
    </mesh>
    <mesh position={[0, -0.02, 0]} scale={[1, 0.1, 1]}>
      <cylinderGeometry args={[0.8, 0.8, 1, 24]} />
      <meshStandardMaterial color="#3a5424" roughness={0.7} />
    </mesh>
  </group>
);

const Simbolo: React.FC<{ x: number; s: number; frame: number; children: React.ReactNode }> = ({ x, s, frame, children }) => (
  <group position={[x, 3.1 + Math.sin(frame / 10 + x) * 0.08, 0]} scale={Math.max(0.001, s)} rotation={[0, Math.sin(frame / 25 + x) * 0.3, 0]}>
    {children}
  </group>
);

const Duda: React.FC<{ x: number; s: number; frame: number }> = ({ x, s, frame }) => (
  <group position={[x, 4.1 + Math.sin(frame / 10 + x) * 0.07, 0]} scale={Math.max(0.001, s)}>
    <mesh>
      <sphereGeometry args={[0.3, 16, 12]} />
      <meshStandardMaterial color="#ffd84a" emissive="#ffd84a" emissiveIntensity={0.6} />
    </mesh>
  </group>
);

export const Facturas: React.FC<{ e: EstadoFacturas }> = ({ e }) => {
  const f = e.frame;
  return (
    <group>
      <Pedestal x={X[0]} color={COL[0]} s={e.f1} />
      <Pedestal x={X[1]} color={COL[1]} s={e.f2} />
      <Pedestal x={X[2]} color={COL[2]} s={e.f3} />

      <group position={[X[0], 0, 0]} scale={Math.max(0.001, e.f1)}>
        <Vigilante />
      </group>
      <group position={[X[1], 0, 0]} scale={Math.max(0.001, e.f2)}>
        <BolaFraile />
      </group>
      <group position={[X[2], 0, 0]} scale={Math.max(0.001, e.f3)}>
        <Canoncito />
      </group>

      {e.s1 > 0.02 && (
        <Simbolo x={X[0]} s={e.s1} frame={f}>
          <Gorra />
        </Simbolo>
      )}
      {e.s2 > 0.02 && (
        <Simbolo x={X[1]} s={e.s2} frame={f}>
          <Cruz />
        </Simbolo>
      )}
      {e.s3 > 0.02 && (
        <Simbolo x={X[2]} s={e.s3} frame={f}>
          <Casco />
        </Simbolo>
      )}

      {e.dudas > 0.02 && X.map((x) => <Duda key={x} x={x} s={e.dudas} frame={f} />)}
    </group>
  );
};

export const estadoPortadaFacturas = (): EstadoFacturas => ({ ...FacturasVacio, frame: 20, s1: 1, s2: 1, s3: 1 });
