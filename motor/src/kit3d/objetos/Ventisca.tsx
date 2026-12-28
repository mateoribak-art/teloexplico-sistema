import React from "react";
import { random } from "remotion";
import { NieveEscape } from "./NieveEscape";

// Ruta nevada con un auto: el viento levanta nieve vieja del suelo hasta el parabrisas y los postes
// del camino desaparecen (ventisca de suelo). Incluye regla de nieve tachable y reloj.

export type EstadoVentisca = {
  frame: number;
  viento: number; // 0..1 velocidad y rayas de viento
  levanta: number; // 0..1 nieve del suelo que sube
  niebla: number; // 0..1 tapa los postes lejanos (visibilidad)
  copos: number; // 0..1 nieve que cae del cielo
  regla: number; // 0..1 regla de pulgadas
  tachada: number; // 0..1 cruz roja sobre la regla
  reloj: number; // 0..1 reloj (presencia)
  horas: number; // 0..3 horas que marca
};

const Poste: React.FC<{ x: number; z: number; opacidad: number }> = ({ x, z, opacidad }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.8, 0]}>
      <cylinderGeometry args={[0.08, 0.08, 1.6, 12]} />
      <meshStandardMaterial color="#8a93a8" transparent opacity={opacidad} />
    </mesh>
    <mesh position={[0, 1.65, 0]}>
      <sphereGeometry args={[0.17, 16, 12]} />
      <meshBasicMaterial color="#ffb23d" transparent opacity={opacidad} />
    </mesh>
  </group>
);

export const Ventisca: React.FC<{ e: EstadoVentisca }> = ({ e }) => {
  const f = e.frame;
  return (
    <group>
      <NieveEscape e={{ frame: f, nieve: 0, tapon: 0, humo: 0, co: 0, limpio: 1 }} />

      {/* campo nevado y ruta */}
      <mesh position={[0, -0.07, -2]} receiveShadow>
        <cylinderGeometry args={[10, 10, 0.1, 56]} />
        <meshStandardMaterial color="#465579" roughness={1} />
      </mesh>
      <mesh position={[0, -0.01, 0]} receiveShadow>
        <boxGeometry args={[17, 0.02, 2.6]} />
        <meshStandardMaterial color="#3a4256" roughness={0.9} />
      </mesh>
      {/* montoncitos de nieve vieja */}
      {Array.from({ length: 22 }, (_, i) => (
        <mesh
          key={i}
          position={[random(`mx${i}`) * 14 - 7, 0, (i % 2 ? 1 : -1) * (1.7 + random(`mz${i}`) * 2)]}
          scale={[1.6, 0.35, 1]}
        >
          <sphereGeometry args={[0.3 + random(`ms${i}`) * 0.25, 16, 12]} />
          <meshStandardMaterial color="#f2f7ff" roughness={0.95} />
        </mesh>
      ))}

      {/* postes del camino, cada vez más lejos */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Poste
          key={i}
          x={1.4 + i * 0.75}
          z={-1.8 - i * 1.5}
          opacidad={Math.max(0.03, 1 - e.niebla * (0.45 + i * 0.3))}
        />
      ))}

      {/* rayas de viento */}
      {e.viento > 0.02 &&
        Array.from({ length: 16 }, (_, i) => {
          const x = ((random(`wx${i}`) * 16 + f * 0.28) % 16) - 8;
          return (
            <mesh key={i} position={[x, 0.25 + random(`wy${i}`) * 2.6, random(`wz${i}`) * 5 - 2]}>
              <boxGeometry args={[0.9, 0.018, 0.018]} />
              <meshBasicMaterial color="#9fe4ff" transparent opacity={0.7 * e.viento} depthWrite={false} />
            </mesh>
          );
        })}

      {/* nieve levantada del suelo: la altura máxima crece con `levanta` */}
      {e.levanta > 0.02 &&
        Array.from({ length: 420 }, (_, i) => {
          const v = 0.1 + random(`lv${i}`) * 0.14;
          const x = ((random(`lx${i}`) * 16 + f * v) % 16) - 8;
          const sube = Math.pow(random(`ly${i}`), 1.4) * 2.7 * e.levanta;
          const y = 0.08 + sube + Math.sin(f * 0.15 + i) * 0.08;
          return (
            <mesh key={i} position={[x, y, random(`lz${i}`) * 7 - 3]} scale={[2.6, 1, 1]}>
              <sphereGeometry args={[0.028, 6, 5]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.9 * Math.min(1, e.levanta * 2)} depthWrite={false} />
            </mesh>
          );
        })}

      {/* nieve que cae */}
      {e.copos > 0.02 &&
        Array.from({ length: 150 }, (_, i) => {
          const y = ((((random(`cy${i}`) * 6 - f * 0.05) % 6) + 6) % 6) + 0.1;
          return (
            <mesh key={i} position={[random(`cx${i}`) * 14 - 7, y, random(`cz${i}`) * 7 - 3]}>
              <sphereGeometry args={[0.05, 8, 6]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={e.copos} depthWrite={false} />
            </mesh>
          );
        })}

      {/* regla de nieve */}
      {e.regla > 0.02 && (
        <group position={[-1.0, 0, 2.1]} scale={e.regla}>
          <mesh position={[0, 1.2, 0]}>
            <boxGeometry args={[0.42, 2.4, 0.12]} />
            <meshStandardMaterial color="#ffd36b" roughness={0.6} />
          </mesh>
          {Array.from({ length: 11 }, (_, i) => (
            <mesh key={i} position={[i % 2 ? -0.11 : -0.06, 0.2 + i * 0.2, 0.07]}>
              <boxGeometry args={[i % 2 ? 0.2 : 0.3, 0.035, 0.02]} />
              <meshBasicMaterial color="#14161c" />
            </mesh>
          ))}
          {e.tachada > 0.02 &&
            [-1, 1].map((s) => (
              <mesh key={s} position={[0, 1.3, 0.16]} rotation={[0, 0, (s * Math.PI) / 4]} scale={e.tachada}>
                <boxGeometry args={[1.9, 0.18, 0.08]} />
                <meshBasicMaterial color="#ff3b3b" />
              </mesh>
            ))}
        </group>
      )}

      {/* reloj de horas */}
      {e.reloj > 0.02 && (
        <group position={[0.8, 3.1, 1]} scale={e.reloj}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.12, 40]} />
            <meshStandardMaterial color="#f4f7ff" />
          </mesh>
          <mesh>
            <torusGeometry args={[0.7, 0.07, 12, 40]} />
            <meshStandardMaterial color="#ffb23d" />
          </mesh>
          <group position={[0, 0, 0.1]} rotation={[0, 0, -(e.horas / 12) * Math.PI * 2]}>
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[0.09, 0.44, 0.04]} />
              <meshBasicMaterial color="#14161c" />
            </mesh>
          </group>
          <group position={[0, 0, 0.13]} rotation={[0, 0, -e.horas * Math.PI * 2]}>
            <mesh position={[0, 0.28, 0]}>
              <boxGeometry args={[0.05, 0.56, 0.03]} />
              <meshBasicMaterial color="#ff3b3b" />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
