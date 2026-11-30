import React from "react";
import { random } from "remotion";

// MasaCruda: un bowl con masa de galletas y chips, una cuchara, un montoncito de harina y espigas de trigo.
// Gérmenes (esferas rojas con puntas) flotan sobre la harina y la masa; el horno (resplandor naranja)
// los apaga y aparecen galletas horneadas. Todo sale del frame: sin useFrame. El piso está en y = 0.

export type EstadoMasaCruda = {
  frame: number;
  bowl: number; // 0..1 aparece el bowl con la masa
  trigo: number; // 0..1 espigas de trigo atrás
  harina: number; // 0..1 montoncito de harina
  germs: number; // 0..1 aparecen gérmenes
  mueren: number; // 0..1 los gérmenes se apagan (horno)
  horno: number; // 0..1 resplandor del horno
  galletas: number; // 0..1 bandeja de galletas horneadas
  tache: number; // 0..1 cruz roja sobre el bowl
  tilde: number; // 0..1 tilde verde sobre las galletas
};

export const MasaCrudaVacio: EstadoMasaCruda = {
  frame: 0,
  bowl: 1,
  trigo: 0,
  harina: 0,
  germs: 0,
  mueren: 0,
  horno: 0,
  galletas: 0,
  tache: 0,
  tilde: 0,
};

const Germen: React.FC<{ s: number }> = ({ s }) => (
  <group scale={s}>
    <mesh>
      <sphereGeometry args={[0.1, 14, 10]} />
      <meshStandardMaterial color="#ff4a3d" emissive="#a01810" emissiveIntensity={0.7} roughness={0.5} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0]}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshStandardMaterial color="#ff7a6a" emissive="#a01810" emissiveIntensity={0.5} />
        </mesh>
      );
    })}
  </group>
);

const Espiga: React.FC<{ x: number; z: number; h: number; vaiven: number }> = ({ x, z, h, vaiven }) => (
  <group position={[x, 0, z]} rotation={[0, 0, vaiven]}>
    <mesh position={[0, h / 2, 0]}>
      <cylinderGeometry args={[0.025, 0.035, h, 6]} />
      <meshStandardMaterial color="#c9a24a" roughness={0.8} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[(i % 2 ? 0.05 : -0.05), h - 0.05 + i * 0.13, 0]} rotation={[0, 0, i % 2 ? -0.5 : 0.5]} scale={[0.5, 1.4, 0.5]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#e2b955" roughness={0.7} />
      </mesh>
    ))}
  </group>
);

const POSG: [number, number, number][] = [
  [-0.55, 1.9, 0.2],
  [0.1, 2.3, 0.35],
  [0.6, 1.75, -0.1],
  [-0.15, 1.55, 0.45],
  [1.4, 1.6, 0.3],
  [1.85, 1.1, 0.1],
  [1.2, 2.0, -0.2],
];

export const MasaCruda: React.FC<{ e: EstadoMasaCruda }> = ({ e }) => {
  const f = e.frame;
  return (
    <group>
      {/* TRIGO atrás */}
      {e.trigo > 0.01 && (
        <group position={[0, 0, -1.6]} scale={e.trigo}>
          {Array.from({ length: 9 }, (_, i) => (
            <Espiga key={i} x={-2.2 + i * 0.55} z={(i % 3) * 0.2} h={1.5 + random(`tg${i}`) * 0.5} vaiven={Math.sin(f / 18 + i) * 0.05} />
          ))}
        </group>
      )}

      {/* BOWL con masa */}
      {e.bowl > 0.01 && (
        <group position={[-0.2, 0, 0]} scale={e.bowl}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[1.05, 0.75, 0.9, 40]} />
            <meshStandardMaterial color="#4a7fb0" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.92, 0]} scale={[1, 0.55, 1]} castShadow>
            <sphereGeometry args={[0.98, 28, 18]} />
            <meshStandardMaterial color="#e3c28a" roughness={0.8} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => {
            const a = i * 2.4;
            const rr = 0.2 + random(`ch${i}`) * 0.55;
            return (
              <mesh key={i} position={[Math.cos(a) * rr, 1.3 - rr * rr * 0.25, Math.sin(a) * rr]}>
                <sphereGeometry args={[0.07, 8, 6]} />
                <meshStandardMaterial color="#4a2c1a" roughness={0.6} />
              </mesh>
            );
          })}
          {/* cuchara */}
          <group position={[0.75, 1.5, 0.35]} rotation={[0.2, 0, -0.9]}>
            <mesh position={[0, 0.7, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 1.4, 8]} />
              <meshStandardMaterial color="#b8c2cc" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0]} scale={[1, 0.45, 0.4]}>
              <sphereGeometry args={[0.2, 14, 10]} />
              <meshStandardMaterial color="#e3c28a" roughness={0.8} />
            </mesh>
          </group>
        </group>
      )}

      {/* HARINA */}
      {e.harina > 0.01 && (
        <group position={[2.0, 0, 0.5]} scale={e.harina}>
          <mesh position={[0, 0.2, 0]} scale={[1, 0.55, 1]} castShadow>
            <sphereGeometry args={[0.65, 24, 14]} />
            <meshStandardMaterial color="#f4efe4" roughness={0.95} />
          </mesh>
        </group>
      )}

      {/* GÉRMENES */}
      {e.germs > 0.01 &&
        POSG.map(([x, y, z], i) => {
          const s = e.germs * (1 - e.mueren) * (1 + 0.15 * Math.sin(f / 7 + i));
          if (s < 0.02) return null;
          return (
            <group key={i} position={[x + Math.sin(f / 20 + i) * 0.08, y + Math.cos(f / 16 + i) * 0.06, z]}>
              <Germen s={s * 1.2} />
            </group>
          );
        })}

      {/* HORNO: resplandor */}
      {e.horno > 0.01 && (
        <group position={[0.2, 0.03, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          {[3.6, 2.7, 1.8].map((rad, i) => (
            <mesh key={i} position={[0, 0, i * 0.01]}>
              <circleGeometry args={[rad, 48]} />
              <meshBasicMaterial color="#ff8a2a" transparent opacity={(0.1 + 0.03 * Math.sin(f / 5)) * e.horno} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}

      {/* GALLETAS */}
      {e.galletas > 0.01 && (
        <group position={[0.2, 0, 1.4]} scale={e.galletas}>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[3.0, 0.08, 1.2]} />
            <meshStandardMaterial color="#9aa5b0" metalness={0.6} roughness={0.4} />
          </mesh>
          {[-1, 0, 1].map((i) => (
            <mesh key={i} position={[i * 0.95, 0.15, 0]} scale={[1, 0.3, 1]} castShadow>
              <sphereGeometry args={[0.38, 20, 12]} />
              <meshStandardMaterial color="#c98a4a" roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}

      {/* cruz roja sobre el bowl */}
      {e.tache > 0.01 && (
        <group position={[-0.2, 2.9, 0.9]} scale={e.tache * 0.5}>
          {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]}>
              <boxGeometry args={[1.5, 0.22, 0.1]} />
              <meshBasicMaterial color="#ff5a4a" />
            </mesh>
          ))}
        </group>
      )}

      {/* tilde verde sobre las galletas */}
      {e.tilde > 0.01 && (
        <group position={[0.2, 1.4, 1.9]} scale={e.tilde * 0.5}>
          <mesh position={[-0.28, -0.12, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.6, 0.22, 0.1]} />
            <meshBasicMaterial color="#58d68d" />
          </mesh>
          <mesh position={[0.2, 0.1, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.1, 0.22, 0.1]} />
            <meshBasicMaterial color="#58d68d" />
          </mesh>
        </group>
      )}
    </group>
  );
};
