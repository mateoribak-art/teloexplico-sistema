import React from "react";
import { random } from "remotion";
import * as THREE from "three";

// Calentador de agua (tanque con perilla de temperatura, a la izquierda) y una canilla con un vaso y un termómetro (a la derecha).
// El tanque pierde calor en bolitas naranjas (pérdida en espera); a más temperatura, más bolitas. Todo sale del frame: sin useFrame. Piso en y = 0.

export type EstadoCalentador = {
  frame: number;
  temp: number; // 0..1 (0 = 120 °F, 1 = 140 °F): color del agua y de la perilla
  perdida: number; // 0..1 intensidad del calor que se escapa del tanque
  fantasma: number; // 0..1 tanque transparente (se ve el agua)
  canilla: number; // 0..1 aparece la canilla con el vaso
  chorro: number; // 0..1 sale agua de la canilla
  termo: number; // 0..1 el termómetro baja al vaso
  escalda: number; // 0..1 aviso rojo sobre el chorro (escaldadura)
};

const color = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t);

export const TANQUE_POS: [number, number, number] = [-2.2, 0, 0];
export const CANILLA_POS: [number, number, number] = [2.3, 0, 0];

export const CalentadorAgua: React.FC<{ e: EstadoCalentador }> = ({ e }) => {
  const f = e.frame;
  const agua = color("#ffb347", "#ff4a3a", e.temp);
  const aro = color("#37d67a", "#ff4a3a", e.temp);
  const ang = -1.6 + e.temp * 3.2;

  return (
    <group>
      {/* tanque */}
      <group position={TANQUE_POS}>
        <mesh position={[0, 1.7, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.05, 3.4, 40]} />
          <meshStandardMaterial
            key={e.fantasma > 0.01 ? "t" : "o"}
            color="#e8edf5"
            roughness={0.4}
            metalness={0.15}
            transparent={e.fantasma > 0.01}
            opacity={1 - e.fantasma * 0.72}
            depthWrite={e.fantasma <= 0.01}
          />
        </mesh>
        <mesh position={[0, 3.45, 0]} castShadow>
          <cylinderGeometry args={[1.0, 1.05, 0.14, 40]} />
          <meshStandardMaterial color="#c9d2e0" roughness={0.4} metalness={0.3} />
        </mesh>
        {/* agua adentro */}
        {e.fantasma > 0.01 && (
          <mesh position={[0, 1.7, 0]}>
            <cylinderGeometry args={[0.9, 0.9, 3.0, 32]} />
            <meshBasicMaterial color={agua} transparent opacity={0.55 * e.fantasma} depthWrite={false} />
          </mesh>
        )}
        {/* caños de arriba */}
        <mesh position={[-0.4, 3.85, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 16]} />
          <meshStandardMaterial color="#b8734a" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0.4, 3.85, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 16]} />
          <meshStandardMaterial color="#5f8fd6" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* panel con perilla */}
        <mesh position={[0, 1.1, 1.0]} castShadow>
          <boxGeometry args={[0.95, 0.95, 0.12]} />
          <meshStandardMaterial color="#1c2436" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.1, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.045, 12, 40]} />
          <meshStandardMaterial color={aro} emissive={aro} emissiveIntensity={1.1} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.1, 1.12]} rotation={[0, 0, -ang]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.07, 0.3, 0.05]} />
            <meshStandardMaterial color="#f7f9fc" roughness={0.4} />
          </mesh>
        </mesh>
        {/* calor que se escapa */}
        {e.perdida > 0.01 &&
          Array.from({ length: 14 }, (_, i) => {
            const dir = random(`cd${i}`) * Math.PI * 2;
            const t = (f * (0.012 + random(`cv${i}`) * 0.012) * (0.4 + e.perdida) + random(`cf${i}`)) % 1;
            const r0 = 1.2 + t * 1.4;
            const vis = i / 14 < e.perdida ? Math.sin(Math.PI * t) : 0;
            return (
              <mesh key={i} position={[Math.cos(dir) * r0, 1.2 + random(`ch${i}`) * 2 + t * 0.6, Math.sin(dir) * r0 * 0.7]}>
                <sphereGeometry args={[0.1 + 0.05 * e.perdida, 12, 10]} />
                <meshBasicMaterial color="#ff9a3d" transparent opacity={0.85 * vis} depthWrite={false} />
              </mesh>
            );
          })}
      </group>

      {/* canilla, vaso y termómetro */}
      {e.canilla > 0.01 && (
        <group position={CANILLA_POS} scale={e.canilla}>
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 1.0, 1.2]} />
            <meshStandardMaterial color="#8a93a6" roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.1, -0.4]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 1.5, 16]} />
            <meshStandardMaterial color="#d7dde8" roughness={0.25} metalness={0.8} />
          </mesh>
          <mesh position={[0, 2.8, 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 1.0, 16]} />
            <meshStandardMaterial color="#d7dde8" roughness={0.25} metalness={0.8} />
          </mesh>
          {/* vaso */}
          <mesh position={[0, 1.35, 0.6]}>
            <cylinderGeometry args={[0.38, 0.3, 0.7, 24, 1, true]} />
            <meshStandardMaterial color="#cfe8ff" roughness={0.1} transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          {/* chorro */}
          {e.chorro > 0.01 && (
            <>
              <mesh position={[0, 2.1, 0.6]} scale={[1, e.chorro, 1]}>
                <cylinderGeometry args={[0.07, 0.07, 1.45, 12]} />
                <meshBasicMaterial color={agua} transparent opacity={0.85} depthWrite={false} />
              </mesh>
              <mesh position={[0, 1.2, 0.6]}>
                <cylinderGeometry args={[0.33, 0.28, 0.45, 20]} />
                <meshBasicMaterial color={agua} transparent opacity={0.6 * e.chorro} depthWrite={false} />
              </mesh>
            </>
          )}
          {e.escalda > 0.01 && (
            <mesh position={[0, 2.0, 0.6]}>
              <sphereGeometry args={[0.9 + 0.1 * Math.sin(f * 0.3), 24, 18]} />
              <meshBasicMaterial color="#ff2a2a" transparent opacity={0.25 * e.escalda} depthWrite={false} />
            </mesh>
          )}
          {/* termómetro */}
          {e.termo > 0.01 && (
            <group position={[0.12, 2.6 - 0.9 * e.termo, 0.6]}>
              <mesh>
                <cylinderGeometry args={[0.05, 0.05, 1.3, 12]} />
                <meshStandardMaterial color="#f4f6fa" roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.2, 0.05]}>
                <cylinderGeometry args={[0.025, 0.025, 0.7, 10]} />
                <meshBasicMaterial color="#ff3a3a" />
              </mesh>
            </group>
          )}
        </group>
      )}
    </group>
  );
};
