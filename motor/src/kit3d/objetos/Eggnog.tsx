import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";

// Vaso grande de eggnog sobre una mesa, botella que sirve alcohol, huevos crudos, bacterias que se ven
// por dentro, maple de huevos pasteurizados, olla con termómetro y envase de eggnog comprado.
// La mesa está en y = 0. Todo sale del estado, nada de useFrame.

export type EstadoEggnog = {
  frame: number;
  vaso: number; // 0..1 vaso de eggnog
  botella: number; // 0..1 aparece la botella
  vierte: number; // 0..1 cae el chorro
  huevos: number; // 0..1 huevos crudos al lado
  bichos: number; // 0..1 bacterias visibles (el vaso se vuelve transparente)
  maple: number; // 0..1 maple de huevos pasteurizados con tilde
  olla: number; // 0..1 olla en el fuego
  temp: number; // 0..1 columna del termómetro (1 = 160 °F)
  envase: number; // 0..1 envase comprado
};

const c = (v: number) => Math.min(1, Math.max(0, v));
const esc = (v: number): [number, number, number] => {
  const s = c(v) + 0.0001;
  return [s, s, s];
};

const CREMA = "#f3dc9a";

const Mat: React.FC<{ color: string; r?: number; m?: number; e?: number }> = ({ color, r = 0.55, m = 0, e = 0 }) => (
  <meshStandardMaterial color={color} roughness={r} metalness={m} emissive={color} emissiveIntensity={e} />
);

const perfilHuevo = Array.from({ length: 25 }, (_, i) => {
  const t = (i / 24) * Math.PI;
  return new THREE.Vector2(Math.max(0.38 * Math.sin(t) * (1 + 0.14 * Math.cos(t)), 0.0001), -0.5 * Math.cos(t));
});

const Huevo: React.FC<{ escala?: number }> = ({ escala = 1 }) => {
  const g = useMemo(() => new THREE.LatheGeometry(perfilHuevo, 28), []);
  return (
    <mesh geometry={g} scale={escala} castShadow>
      <meshStandardMaterial color="#f0ddc0" roughness={0.55} />
    </mesh>
  );
};

const Tilde: React.FC = () => (
  <group>
    <mesh position={[-0.28, -0.12, 0]} rotation={[0, 0, -Math.PI / 4]}>
      <boxGeometry args={[0.6, 0.22, 0.12]} />
      <meshBasicMaterial color="#58d68d" />
    </mesh>
    <mesh position={[0.2, 0.1, 0]} rotation={[0, 0, Math.PI / 4]}>
      <boxGeometry args={[1.1, 0.22, 0.12]} />
      <meshBasicMaterial color="#58d68d" />
    </mesh>
  </group>
);

export const Eggnog: React.FC<{ e: EstadoEggnog }> = ({ e }) => {
  const f = e.frame;
  const bichos = c(e.bichos);
  return (
    <group>
      {/* mesa */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[7, 0.3, 3.6]} />
        <Mat color="#5a3522" r={0.75} />
      </mesh>

      {/* vaso con asa */}
      {e.vaso > 0.01 && (
        <group scale={esc(e.vaso)}>
          {/* líquido */}
          <mesh position={[0, 1.02, 0]} castShadow={bichos < 0.1}>
            <cylinderGeometry args={[0.86, 0.72, 1.9, 48]} />
            <meshStandardMaterial
              key={bichos > 0.01 ? "t" : "o"}
              color={CREMA}
              roughness={0.35}
              transparent={bichos > 0.01}
              opacity={1 - 0.62 * bichos}
              depthWrite={bichos <= 0.01}
            />
          </mesh>
          {/* espuma y canela */}
          <mesh position={[0, 1.98, 0]} scale={[1, 0.18, 1]}>
            <sphereGeometry args={[0.86, 40, 16]} />
            <meshStandardMaterial color="#fff3d2" roughness={0.9} transparent opacity={1 - 0.5 * bichos} />
          </mesh>
          {Array.from({ length: 40 }, (_, i) => {
            const a = i * 2.399963;
            const r = 0.7 * Math.sqrt(random(`cn${i}`));
            return (
              <mesh key={i} position={[Math.cos(a) * r, 2.13 - r * 0.12, Math.sin(a) * r]}>
                <sphereGeometry args={[0.022, 8, 6]} />
                <Mat color="#8a4a22" />
              </mesh>
            );
          })}
          {/* vidrio */}
          <mesh position={[0, 1.18, 0]}>
            <cylinderGeometry args={[0.97, 0.82, 2.32, 48, 1, true]} />
            <meshStandardMaterial color="#cfe6f5" transparent opacity={0.22} roughness={0.08} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 2.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.97, 0.045, 10, 56]} />
            <Mat color="#e8f4fb" r={0.15} />
          </mesh>
          <mesh position={[0.98, 1.2, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.55, 0.11, 12, 32, Math.PI]} />
            <meshStandardMaterial color="#cfe6f5" transparent opacity={0.55} roughness={0.1} />
          </mesh>
          {/* bacterias: bastoncitos verdes que se retuercen dentro del vaso */}
          {bichos > 0.01 &&
            Array.from({ length: 14 }, (_, i) => {
              const a = i * 2.399963;
              const r = 0.18 + 0.45 * random(`br${i}`);
              const y = 0.35 + random(`by${i}`) * 1.4 + Math.sin(f / 11 + i) * 0.09;
              return (
                <group key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r * 0.6 + 0.35]} rotation={[0, 0, a + Math.sin(f / 9 + i) * 0.4]} scale={esc(bichos)}>
                  <mesh>
                    <capsuleGeometry args={[0.075, 0.22, 6, 12]} />
                    <meshBasicMaterial color="#63d04a" />
                  </mesh>
                  {[-0.2, 0.2].map((yy) => (
                    <mesh key={yy} position={[yy * 0.35, yy * 1.25, 0]} rotation={[0, 0, yy * 3]}>
                      <cylinderGeometry args={[0.01, 0.01, 0.14, 6]} />
                      <meshBasicMaterial color="#2f8f2a" />
                    </mesh>
                  ))}
                </group>
              );
            })}
        </group>
      )}

      {/* botella inclinada sobre el vaso */}
      {e.botella > 0.01 && (
        <group position={[-1.3, 3.1, 0]} rotation={[0, 0, -1.0 - 0.55 * c(e.vierte)]} scale={esc(e.botella)}>
          <mesh castShadow>
            <cylinderGeometry args={[0.38, 0.38, 1.25, 32]} />
            <Mat color="#8a4b17" r={0.15} m={0.15} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.39, 0.39, 0.55, 32]} />
            <Mat color="#f1e6c8" r={0.7} />
          </mesh>
          <mesh position={[0, 0.82, 0]}>
            <cylinderGeometry args={[0.13, 0.36, 0.4, 24]} />
            <Mat color="#8a4b17" r={0.15} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.4, 20]} />
            <Mat color="#8a4b17" r={0.15} />
          </mesh>
        </group>
      )}
      {e.vierte > 0.05 && e.botella > 0.5 && (
        <group>
          <mesh position={[-0.08, 2.6, 0]} rotation={[0, 0, 0.12]} scale={[1, c(e.vierte), 1]}>
            <cylinderGeometry args={[0.055, 0.075, 1.05, 12]} />
            <meshStandardMaterial color="#d98a2b" emissive="#d98a2b" emissiveIntensity={0.35} transparent opacity={0.85} />
          </mesh>
          {Array.from({ length: 6 }, (_, i) => {
            const t = (f * 0.05 + i / 6) % 1;
            return (
              <mesh key={i} position={[-0.15 + (random(`gx${i}`) - 0.5) * 0.7 * t, 2.15 + Math.sin(Math.PI * t) * 0.35, 0.2]}>
                <sphereGeometry args={[0.04, 8, 6]} />
                <meshBasicMaterial color="#f0a94a" />
              </mesh>
            );
          })}
        </group>
      )}

      {/* huevos crudos */}
      {e.huevos > 0.01 && (
        <group position={[1.3, 0, 0.75]} scale={esc(e.huevos)}>
          <group position={[-0.05, 0.4, 0]} rotation={[0, 0, 0.1]}>
            <Huevo escala={0.82} />
          </group>
          <group position={[0.35, 0.28, 0.45]} rotation={[0, 0, 1.45]}>
            <Huevo escala={0.72} />
          </group>
        </group>
      )}

      {/* maple de huevos pasteurizados + tilde */}
      {e.maple > 0.01 && (
        <group position={[0, 0, 0.3]} scale={esc(e.maple)}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[3.0, 0.5, 1.5]} />
            <Mat color="#c9b79a" r={0.85} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i} position={[-1.08 + (i % 4) * 0.72, 0.72, i < 4 ? -0.35 : 0.35]}>
              <Huevo escala={0.68} />
            </group>
          ))}
          <mesh position={[0, 0.25, 0.77]}>
            <boxGeometry args={[2.3, 0.34, 0.03]} />
            <Mat color="#2f6fb2" e={0.35} />
          </mesh>
          <group position={[0, 2.3, 0]} scale={1.2 + 0.05 * Math.sin(f / 6)}>
            <Tilde />
          </group>
        </group>
      )}

      {/* olla en la hornalla + termómetro */}
      {e.olla > 0.01 && (
        <group scale={esc(e.olla)}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[1.35, 1.45, 0.16, 48]} />
            <Mat color="#22262e" r={0.4} m={0.4} />
          </mesh>
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const h = 0.8 + 0.3 * Math.sin(f / 3 + i * 2);
            return (
              <mesh key={i} position={[Math.cos(a) * 1.02, 0.16 + 0.17 * h, Math.sin(a) * 1.02]} scale={[1, h, 1]}>
                <coneGeometry args={[0.09, 0.34, 10]} />
                <meshBasicMaterial color={i % 2 ? "#4aa8ff" : "#ff9a3d"} />
              </mesh>
            );
          })}
          <mesh position={[0, 1.0, 0]} castShadow>
            <cylinderGeometry args={[1.15, 1.05, 1.15, 56, 1, true]} />
            <meshStandardMaterial color="#c3cad3" metalness={0.75} roughness={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[1.1, 1.1, 0.06, 56]} />
            <Mat color={CREMA} r={0.35} />
          </mesh>
          <mesh position={[0, 1.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.15, 0.05, 10, 56]} />
            <Mat color="#e4e9ef" r={0.2} m={0.7} />
          </mesh>
          <mesh position={[-1.65, 1.45, 0]}>
            <boxGeometry args={[1.0, 0.14, 0.24]} />
            <Mat color="#22262e" />
          </mesh>
          {/* termómetro con columna grande */}
          <group position={[0.45, 1.3, 0.35]} rotation={[0, 0, -0.18]}>
            <mesh position={[0, 1.05, 0]}>
              <boxGeometry args={[0.34, 2.1, 0.14]} />
              <Mat color="#eef2f6" r={0.4} />
            </mesh>
            <mesh position={[0, 0.15 + (1.75 * c(e.temp)) / 2, 0.09]}>
              <boxGeometry args={[0.15, 0.02 + 1.75 * c(e.temp), 0.04]} />
              <meshBasicMaterial color={e.temp > 0.98 ? "#2fbf6a" : "#ff5a3d"} />
            </mesh>
            <mesh position={[0, 1.9, 0.1]}>
              <boxGeometry args={[0.5, 0.06, 0.04]} />
              <meshBasicMaterial color="#1c2430" />
            </mesh>
            <mesh position={[0, 0.1, 0.09]}>
              <sphereGeometry args={[0.16, 16, 12]} />
              <meshBasicMaterial color={e.temp > 0.98 ? "#2fbf6a" : "#ff5a3d"} />
            </mesh>
          </group>
          {Array.from({ length: 9 }, (_, i) => {
            const t = (f * 0.015 + random(`ov${i}`)) % 1;
            return (
              <mesh key={i} position={[(random(`ox${i}`) - 0.5) * 1.6, 1.55 + t * 1.3, (random(`oz${i}`) - 0.5) * 0.8]} scale={0.7 + t * 1.6}>
                <sphereGeometry args={[0.1, 10, 8]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.18 * Math.sin(Math.PI * t) * c(e.temp)} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* envase comprado */}
      {e.envase > 0.01 && (
        <group position={[0, 0, 0.2]} rotation={[0, -0.35 + Math.sin(f / 30) * 0.12, 0]} scale={esc(e.envase)}>
          <mesh position={[0, 1.25, 0]} castShadow>
            <boxGeometry args={[1.5, 2.5, 1.1]} />
            <Mat color="#b83a32" r={0.5} />
          </mesh>
          <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.45, 1, 1.05]} castShadow>
            <coneGeometry args={[0.73, 0.55, 4]} />
            <Mat color="#8f2a24" />
          </mesh>
          <mesh position={[0, 1.3, 0.56]}>
            <boxGeometry args={[1.25, 1.2, 0.03]} />
            <Mat color="#f6ecd0" r={0.7} />
          </mesh>
          <group position={[0, 1.3, 0.62]} scale={0.7}>
            <Tilde />
          </group>
        </group>
      )}
    </group>
  );
};
