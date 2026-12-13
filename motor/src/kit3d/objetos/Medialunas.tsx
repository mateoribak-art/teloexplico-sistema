import React from "react";

// Bandeja de medialunas con un cartel encima y dos bloques de grasa que cambian de lugar:
// manteca (amarillo) y grasa (blanco hueso). Piso en y = 0. Todo sale del estado.

export type EstadoMedialunas = {
  frame: number;
  bandeja: number; // 0..1 aparece la bandeja con medialunas
  manteca: number; // 0..1 bloque de manteca
  grasa: number; // 0..1 bloque de grasa
  cartel: number; // 0..1 cartel sobre la bandeja
  duda: number; // 0..1 el cartel pasa a rojo (signo de pregunta)
  verde: number; // 0..1 el cartel pasa a verde (el "ojo")
  cambio: number; // 0..1 los bloques se intercambian de lugar
};

export const MedialunasVacio: EstadoMedialunas = { frame: 0, bandeja: 0, manteca: 0, grasa: 0, cartel: 0, duda: 0, verde: 0, cambio: 0 };

const Luna: React.FC<{ p: [number, number, number]; rot: number; s?: number }> = ({ p, rot, s = 1 }) => (
  <group position={p} rotation={[0, rot, 0]} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1.5]} castShadow>
      <torusGeometry args={[0.55, 0.16, 16, 32, Math.PI * 1.1]} />
      <meshStandardMaterial color="#d9923a" roughness={0.55} />
    </mesh>
    <mesh position={[0.55, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
      <coneGeometry args={[0.17, 0.3, 14]} />
      <meshStandardMaterial color="#c9822c" roughness={0.6} />
    </mesh>
    <mesh position={[-0.2, 0, 0.47]} rotation={[0, 0, Math.PI / 2 + 0.7]} castShadow>
      <coneGeometry args={[0.17, 0.3, 14]} />
      <meshStandardMaterial color="#c9822c" roughness={0.6} />
    </mesh>
  </group>
);

const Bloque: React.FC<{ x: number; y: number; t: number; color: string; frame: number }> = ({ x, y, t, color, frame }) => {
  if (t < 0.02) return null;
  return (
    <group position={[x, y, 0.4]} rotation={[0, frame * 0.02, 0]} scale={Math.min(1, t * 1.4)}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.8, 0.9]} />
        <meshStandardMaterial color={color} roughness={0.35} emissive={color} emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[0, 0.43, 0]}>
        <boxGeometry args={[1.5, 0.06, 0.9]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} transparent opacity={0.35} />
      </mesh>
    </group>
  );
};

export const Medialunas: React.FC<{ e: EstadoMedialunas }> = ({ e }) => {
  const sube = Math.min(1, e.bandeja * 1.3);
  const cartelColor = e.verde > 0.5 ? "#35c46a" : e.duda > 0.5 ? "#e8453c" : "#ffb23e";
  const xM = -1.9 + 3.8 * e.cambio;
  const xG = 1.9 - 3.8 * e.cambio;
  return (
    <group>
      {e.bandeja > 0.01 && (
        <group scale={sube} position={[0, 0, 0]}>
          <mesh position={[0, 0.08, 0.3]} receiveShadow castShadow>
            <cylinderGeometry args={[3.1, 3.3, 0.16, 48]} />
            <meshStandardMaterial color="#e8e2d4" roughness={0.4} />
          </mesh>
          <Luna p={[-1.3, 0.45, 0.5]} rot={0.3} />
          <Luna p={[0.2, 0.45, 0.2]} rot={-0.4} />
          <Luna p={[1.4, 0.45, 0.6]} rot={0.9} />
          <Luna p={[-0.2, 0.45, 1.3]} rot={2.4} s={0.9} />
        </group>
      )}
      <Bloque x={xM} y={2.2} t={e.manteca} color="#ffd54a" frame={e.frame} />
      <Bloque x={xG} y={2.2} t={e.grasa} color="#eee6cf" frame={e.frame} />
      {e.cartel > 0.02 && (
        <group position={[0, 3.9 + 0.12 * Math.sin(e.frame * 0.1), 0.2]} scale={Math.min(1, e.cartel * 1.4)}>
          <mesh castShadow>
            <boxGeometry args={[3.2, 0.7, 0.16]} />
            <meshStandardMaterial color={cartelColor} emissive={cartelColor} emissiveIntensity={0.35 + 0.25 * Math.sin(e.frame * 0.25) * e.duda} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.6, 0]}>
            <boxGeometry args={[0.1, 0.5, 0.1]} />
            <meshStandardMaterial color="#8a8f9c" />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaMedialunas = (): EstadoMedialunas => ({ frame: 0, bandeja: 1, manteca: 1, grasa: 1, cartel: 1, duda: 1, verde: 0, cambio: 0 });
