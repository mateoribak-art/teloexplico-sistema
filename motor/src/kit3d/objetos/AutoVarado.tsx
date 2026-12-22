import React from "react";
import { random } from "remotion";
import { NieveEscape } from "./NieveEscape";

// Auto varado en la nieve (usa el auto de NieveEscape): ventisca que tapa las luces de una casa, una persona que
// sale caminando y se desvía, la que se queda adentro, luz de techo, aire por la ventanilla y el kit de invierno.

export type EstadoAutoVarado = {
  frame: number;
  ventisca: number; // 0..1 nieve volando de costado
  casa: number; // 0..1 luces de la casa a lo lejos
  camina: number; // 0..1 recorrido de la persona que sale a caminar (0 = no está)
  adentro: number; // 0..1 persona sentada en la cabina
  motor: number; // 0..1 humo del escape (motor prendido)
  aire: number; // 0..1 aire fresco entrando por la ventanilla
  luz: number; // 0..1 luz de techo
  kit: number; // 0..1 manta, linterna, agua y snacks
};

const Persona: React.FC<{ paso: number; color: string; opacidad?: number }> = ({ paso, color, opacidad = 1 }) => {
  const m = <meshStandardMaterial color={color} roughness={0.7} transparent opacity={opacidad} />;
  return (
    <group>
      <mesh position={[0, 1.0, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.45, 6, 14]} />
        {m}
      </mesh>
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.2, 18, 14]} />
        <meshStandardMaterial color="#f0c29a" roughness={0.6} transparent opacity={opacidad} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0.66, s * 0.11]} rotation={[0, 0, Math.sin(paso) * 0.5 * s]}>
          <mesh position={[0, -0.3, 0]}>
            <capsuleGeometry args={[0.08, 0.48, 4, 10]} />
            {m}
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const AutoVarado: React.FC<{ e: EstadoAutoVarado }> = ({ e }) => {
  const f = e.frame;
  // la persona arranca hacia las luces y, sin ver nada, se va torciendo
  const c = e.camina;
  const px = 2.5 + Math.min(c, 0.55) * 3.6 - Math.max(0, c - 0.55) * 1.4;
  const pz = 1.0 + Math.max(0, c - 0.45) * 4.5;
  return (
    <group>
      <NieveEscape e={{ frame: f, nieve: 1, tapon: 0, humo: e.motor, co: 0, limpio: 1 }} />

      {/* suelo nevado */}
      <mesh position={[0, -0.06, -1]} scale={[1, 1, 0.8]} receiveShadow>
        <cylinderGeometry args={[7.5, 7.5, 0.1, 48]} />
        <meshStandardMaterial color="#4a5a80" roughness={1} />
      </mesh>

      {/* casa con ventanas encendidas, lejos */}
      {e.casa > 0.02 && (
        <group position={[4.4, 0, -5]}>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[2, 1.6, 1]} />
            <meshStandardMaterial color="#2a3350" transparent opacity={e.casa} />
          </mesh>
          <mesh position={[0, 2.0, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.6, 0.9, 4]} />
            <meshStandardMaterial color="#e8eefc" transparent opacity={e.casa} />
          </mesh>
          {[-0.5, 0.5].map((x) => (
            <mesh key={x} position={[x, 0.85, 0.52]}>
              <boxGeometry args={[0.45, 0.45, 0.05]} />
              <meshBasicMaterial color="#ffd36b" transparent opacity={e.casa} />
            </mesh>
          ))}
        </group>
      )}

      {/* persona que sale a caminar, con huellas */}
      {c > 0.001 && (
        <>
          <group position={[px, 0, pz]}>
            <Persona paso={f * 0.3} color="#ff5a4d" opacidad={1 - Math.max(0, c - 0.75) * 2.8} />
          </group>
          {Array.from({ length: 16 }, (_, i) => {
            const t = i / 16;
            if (t > c) return null;
            const x = 2.5 + Math.min(t, 0.55) * 3.6 - Math.max(0, t - 0.55) * 1.4;
            const z = 1.0 + Math.max(0, t - 0.45) * 4.5;
            return (
              <mesh key={i} position={[x, 0.02, z + (i % 2 ? 0.12 : -0.12)]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.08, 12]} />
                <meshBasicMaterial color="#ff5a4d" />
              </mesh>
            );
          })}
        </>
      )}

      {/* persona que se queda, sentada en la cabina */}
      {e.adentro > 0.02 && (
        <group position={[-0.3, 1.0, 0.35]} scale={e.adentro}>
          <mesh position={[0, 0.3, 0]}>
            <capsuleGeometry args={[0.2, 0.25, 6, 14]} />
            <meshStandardMaterial color="#37d67a" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.19, 18, 14]} />
            <meshStandardMaterial color="#f0c29a" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* luz de techo */}
      {e.luz > 0.02 && (
        <group position={[-0.5, 1.82, 0.5]}>
          <mesh>
            <sphereGeometry args={[0.12, 16, 12]} />
            <meshBasicMaterial color="#fff2b0" />
          </mesh>
          <mesh scale={1 + Math.sin(f * 0.2) * 0.08}>
            <sphereGeometry args={[0.55, 24, 18]} />
            <meshBasicMaterial color="#ffd96b" transparent opacity={0.22 * e.luz} depthWrite={false} />
          </mesh>
          <pointLight intensity={8 * e.luz} color="#ffd96b" distance={5} />
        </group>
      )}

      {/* aire fresco entrando por la ventanilla apenas abierta */}
      {e.aire > 0.02 &&
        Array.from({ length: 12 }, (_, i) => {
          const t = (f * 0.025 + i / 12) % 1;
          return (
            <mesh key={i} position={[0.1 - t * 0.4, 2.5 - t * 0.85, 1.05 - t * 0.3]}>
              <sphereGeometry args={[0.065, 10, 8]} />
              <meshBasicMaterial color="#5fe0ff" transparent opacity={Math.sin(Math.PI * t) * e.aire} depthWrite={false} />
            </mesh>
          );
        })}

      {/* kit de invierno delante del auto */}
      {e.kit > 0.02 && (
        <group position={[0, 0, 2.3]}>
          {/* manta enrollada */}
          <group position={[-1.3, 0.35, 0]} scale={Math.min(1, e.kit * 4)}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.3, 0.3, 0.8, 24]} />
              <meshStandardMaterial color="#e8483f" roughness={0.95} />
            </mesh>
            {[-0.2, 0.2].map((x) => (
              <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.32, 0.32, 0.09, 24]} />
                <meshStandardMaterial color="#ffd36b" />
              </mesh>
            ))}
          </group>
          {/* linterna */}
          <group position={[-0.3, 0.45, 0]} rotation={[0, 0, 0.5]} scale={Math.min(1, Math.max(0, e.kit * 4 - 1))}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, 0.6, 20]} />
              <meshStandardMaterial color="#3c4358" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0.38, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <cylinderGeometry args={[0.22, 0.14, 0.2, 20]} />
              <meshStandardMaterial color="#ffc53d" />
            </mesh>
            <mesh position={[0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <coneGeometry args={[0.3, 0.8, 20, 1, true]} />
              <meshBasicMaterial color="#fff2b0" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          </group>
          {/* botella de agua */}
          <group position={[0.65, 0, 0]} scale={Math.min(1, Math.max(0, e.kit * 4 - 2))}>
            <mesh position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.19, 0.19, 0.75, 24]} />
              <meshStandardMaterial color="#4fc3ff" transparent opacity={0.8} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.86, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.14, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
          {/* snacks */}
          <group position={[1.35, 0.32, 0]} rotation={[0, -0.3, 0.12]} scale={Math.min(1, Math.max(0, e.kit * 4 - 3))}>
            <mesh>
              <boxGeometry args={[0.55, 0.62, 0.22]} />
              <meshStandardMaterial color="#ff9f2e" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.05, 0.12]}>
              <boxGeometry args={[0.4, 0.18, 0.02]} />
              <meshStandardMaterial color="#fff4dc" />
            </mesh>
          </group>
        </group>
      )}

      {/* ventisca: copos que cruzan de costado */}
      {e.ventisca > 0.02 &&
        Array.from({ length: 260 }, (_, i) => {
          const v = 0.09 + random(`vv${i}`) * 0.1;
          const x = ((random(`vx${i}`) * 16 + f * v) % 16) - 7;
          const y = ((((random(`vy${i}`) * 6 - f * 0.018) % 6) + 6) % 6) + 0.1;
          const z = random(`vz${i}`) * 9 - 5;
          return (
            <mesh key={i} position={[x, y, z]} scale={[2.2, 1, 1]}>
              <sphereGeometry args={[0.028, 6, 5]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.85 * e.ventisca} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};
