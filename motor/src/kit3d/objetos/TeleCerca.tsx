import React from "react";

// Tele de perfil (izquierda, la pantalla mira a +x) y un chico sentado que se acerca o se aleja. El piso está en y = 0.
// dist: 0 = pegado a la tele, 1 = lejos. dano: 0..1 anillo rojo (el mito: "te arruina los ojos").
// check: 0..1 pantalla/aro verde (no hay daño). gafas: 0..1 aparecen anteojos. entrecierra: 0..1 ojo achinado.

export type EstadoTeleCerca = {
  frame: number;
  dist: number;
  dano: number;
  check: number;
  gafas: number;
  entrecierra: number;
};

export const TeleCercaVacio: EstadoTeleCerca = { frame: 0, dist: 0, dano: 0, check: 0, gafas: 0, entrecierra: 0 };

export const TeleCerca: React.FC<{ e: EstadoTeleCerca }> = ({ e }) => {
  const x = -0.9 + e.dist * 3.2;
  const pulso = 0.85 + 0.15 * Math.sin(e.frame * 0.4);
  const verde = e.check > 0.5;
  const ojoY = 1.5;
  return (
    <group>
      {/* piso */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[8, 0.04, 2.6]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
      {/* mueble y tele */}
      <mesh position={[-2.6, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.7, 2.4]} />
        <meshStandardMaterial color="#3a2f2a" roughness={0.7} />
      </mesh>
      <mesh position={[-2.6, 1.55, 0]} castShadow>
        <boxGeometry args={[0.3, 1.5, 2.3]} />
        <meshStandardMaterial color="#10151f" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[-2.43, 1.55, 0]}>
        <boxGeometry args={[0.04, 1.3, 2.1]} />
        <meshStandardMaterial
          color={verde ? "#3fae6a" : "#5fb4ff"}
          emissive={verde ? "#3fae6a" : "#5fb4ff"}
          emissiveIntensity={0.9 + 0.2 * Math.sin(e.frame * 0.3)}
          roughness={0.3}
        />
      </mesh>
      {/* chico sentado */}
      <group position={[x, 0, 0]}>
        <mesh position={[0.1, 0.45, 0]} castShadow>
          <boxGeometry args={[0.8, 0.9, 0.9]} />
          <meshStandardMaterial color="#ff9d4d" roughness={0.6} />
        </mesh>
        <mesh position={[-0.2, 0.2, 0]} castShadow>
          <boxGeometry args={[0.7, 0.3, 0.6]} />
          <meshStandardMaterial color="#2c4a7a" roughness={0.7} />
        </mesh>
        <mesh position={[0.1, 1.3, 0]} castShadow>
          <sphereGeometry args={[0.46, 32, 24]} />
          <meshStandardMaterial color="#f2c9a0" roughness={0.6} />
        </mesh>
        {/* ojo */}
        <mesh position={[-0.38, ojoY - 0.03, 0.14]} scale={[0.5, 1 - e.entrecierra * 0.65, 1]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <mesh position={[-0.45, ojoY - 0.03, 0.14]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshBasicMaterial color="#10151f" />
        </mesh>
        {/* anillo del mito (rojo) o aro verde */}
        {e.dano > 0.01 && (
          <mesh position={[-0.45, ojoY - 0.03, 0.14]} rotation={[0, Math.PI / 2, 0]} scale={(0.9 + 0.3 * e.dano) * pulso}>
            <torusGeometry args={[0.28, 0.035, 12, 40]} />
            <meshBasicMaterial color="#ff4d3d" transparent opacity={e.dano} toneMapped={false} />
          </mesh>
        )}
        {e.check > 0.01 && (
          <mesh position={[-0.45, ojoY - 0.03, 0.14]} rotation={[0, Math.PI / 2, 0]} scale={0.9 + 0.2 * e.check}>
            <torusGeometry args={[0.28, 0.035, 12, 40]} />
            <meshBasicMaterial color="#4dc27b" transparent opacity={e.check} toneMapped={false} />
          </mesh>
        )}
        {/* anteojos */}
        {e.gafas > 0.01 && (
          <group position={[-0.5, ojoY - 0.03, 0.14]} scale={e.gafas}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.17, 0.025, 12, 32]} />
              <meshStandardMaterial color="#10151f" roughness={0.4} />
            </mesh>
            <mesh position={[0.2, 0, -0.14]}>
              <boxGeometry args={[0.5, 0.03, 0.03]} />
              <meshStandardMaterial color="#10151f" roughness={0.4} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
