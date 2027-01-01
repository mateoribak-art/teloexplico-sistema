import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";

// Mayonesa casera en la mesa: bowl con batidor y huevo, fuente de ensalada rusa, reloj, heladera, tacho,
// frasco comprado con huevo pasteurizado y una lupa donde las bacterias se multiplican (o quedan frías y vivas).
// Todo sale del frame (sin useFrame). La mesa está en y = 0.6.

export type EstadoMayo = {
  frame: number;
  /** 0..1 bowl de mayonesa casera */
  bowl: number;
  /** -1 = bowl a la izquierda, 0 = centro, 1 = a la derecha (adentro de la heladera) */
  bowlX: number;
  /** 0..1 huevo cayendo al bowl (0 = arriba, 1 = adentro) */
  huevo: number;
  /** 0..1 sol fuerte */
  sol: number;
  /** 0..1 fuente de ensalada rusa */
  ensalada: number;
  /** 0..1 lupa que muestra las bacterias */
  lupa: number;
  /** cantidad de bacterias visibles en la lupa (1 a 40) */
  bacterias: number;
  /** 0..1 bacterias frías (celestes, casi quietas, con hielo) */
  frio: number;
  /** 0..1 heladera a la derecha */
  heladera: number;
  /** 0..1 reloj; `hora` mueve la aguja una vuelta */
  reloj: number;
  hora: number;
  /** 0..1 tacho; `tirar` inclina el bowl hacia el tacho */
  tacho: number;
  tirar: number;
  /** 0..1 frasco comprado y huevos pasteurizados */
  frasco: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const Crema = "#fbe9a6";

const Bowl: React.FC<{ frame: number }> = ({ frame }) => {
  const g = useMemo(
    () => new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.45, 0), new THREE.Vector2(0.8, 0.3), new THREE.Vector2(0.98, 0.78)], 40),
    [],
  );
  return (
    <group>
      <mesh geometry={g} castShadow>
        <meshStandardMaterial color="#2f9fb8" roughness={0.3} metalness={0.15} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.79, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.045, 12, 48]} />
        <meshStandardMaterial color="#e8f7fb" roughness={0.3} />
      </mesh>
      {/* mayonesa con copete */}
      <mesh position={[0, 0.66, 0]} scale={[0.9, 0.3, 0.9]}>
        <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={Crema} roughness={0.45} />
      </mesh>
      {[0.42, 0.28, 0.15].map((r, i) => (
        <mesh key={i} position={[0, 0.93 + i * 0.09, 0]} rotation={[Math.PI / 2, 0, i]}>
          <torusGeometry args={[r, 0.08, 12, 40]} />
          <meshStandardMaterial color={Crema} roughness={0.4} />
        </mesh>
      ))}
      {/* batidor */}
      <group position={[0.55, 1.2, 0.1]} rotation={[0, 0, -0.6 + 0.04 * Math.sin(frame * 0.2)]}>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.7, 14]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.7} roughness={0.25} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, -0.18, 0]} rotation={[0, (i * Math.PI) / 3, 0]} scale={[0.55, 1, 1]}>
            <torusGeometry args={[0.27, 0.018, 8, 36]} />
            <meshStandardMaterial color="#c9ced6" metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const Huevo: React.FC<{ escala?: number; color?: string }> = ({ escala = 1, color = "#f2dcbb" }) => (
  <mesh scale={[0.26 * escala, 0.34 * escala, 0.26 * escala]} castShadow>
    <sphereGeometry args={[1, 28, 22]} />
    <meshStandardMaterial color={color} roughness={0.55} />
  </mesh>
);

const Ensalada: React.FC = () => (
  <group>
    <mesh position={[0, 0.13, 0]} castShadow>
      <cylinderGeometry args={[0.72, 0.55, 0.26, 36]} />
      <meshStandardMaterial color="#e9eef5" roughness={0.35} />
    </mesh>
    {Array.from({ length: 70 }, (_, i) => {
      const a = random(`ea${i}`) * Math.PI * 2;
      const d = Math.sqrt(random(`ed${i}`)) * 0.58;
      const c = ["#fbe9a6", "#fbe9a6", "#f08a2c", "#4fae4a"][i % 4];
      return (
        <mesh key={i} position={[Math.cos(a) * d, 0.28 + (0.58 - d) * 0.4, Math.sin(a) * d]} rotation={[a, d * 5, 0]}>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
          <meshStandardMaterial color={c} roughness={0.5} />
        </mesh>
      );
    })}
  </group>
);

const Lupa: React.FC<{ e: EstadoMayo }> = ({ e }) => {
  const frio = clamp01(e.frio);
  const n = Math.round(Math.max(1, Math.min(40, e.bacterias)));
  return (
    <group position={[0, 2.35, 0.4]} scale={clamp01(e.lupa)}>
      <mesh position={[0, 0, -0.25]}>
        <circleGeometry args={[1.55, 64]} />
        <meshBasicMaterial color={frio > 0.5 ? "#bfe6ff" : "#fbe9a6"} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.58, 0.1, 16, 72]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[1.25, -1.35, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.12, 0.14, 0.8, 16]} />
        <meshStandardMaterial color="#3b2a20" roughness={0.5} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const a = i * 2.39996;
        const d = 1.25 * Math.sqrt((i + 0.4) / 40);
        const mov = (1 - frio * 0.92) * 0.07;
        const x = Math.cos(a) * d + mov * Math.sin(e.frame * 0.15 + i);
        const y = Math.sin(a) * d + mov * Math.cos(e.frame * 0.12 + i * 2);
        const color = frio > 0.5 ? "#2f7fb8" : "#5c9e2f";
        return (
          <group key={i} position={[x, y, 0]} rotation={[0, 0, a + mov * Math.sin(e.frame * 0.1 + i) * 4]}>
            <mesh>
              <capsuleGeometry args={[0.075, 0.2, 6, 14]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.4} />
            </mesh>
            {[-0.03, 0.03].map((dx) => (
              <mesh key={dx} position={[dx, 0.04, 0.085]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshBasicMaterial color="#10210a" />
              </mesh>
            ))}
          </group>
        );
      })}
      {frio > 0.5 &&
        Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[(random(`ix${i}`) - 0.5) * 2.2, (random(`iy${i}`) - 0.5) * 2.2, 0.15]} rotation={[i, i * 2, e.frame * 0.01 + i]}>
            <octahedronGeometry args={[0.1]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
          </mesh>
        ))}
    </group>
  );
};

const Reloj: React.FC<{ v: number; hora: number }> = ({ v, hora }) => {
  const a = -clamp01(hora) * Math.PI * 2;
  return (
    <group position={[-1.05, 3.05, 0]} scale={clamp01(v) * 0.78}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.18, 48]} />
        <meshStandardMaterial color="#f4f6fa" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <torusGeometry args={[0.85, 0.08, 14, 56]} />
        <meshStandardMaterial color="#FF4D4D" roughness={0.35} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const g = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(g) * 0.66, Math.cos(g) * 0.66, 0.11]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color="#10182a" />
          </mesh>
        );
      })}
      <group position={[0, 0, 0.13]} rotation={[0, 0, a]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.08, 0.62, 0.03]} />
          <meshBasicMaterial color="#10182a" />
        </mesh>
      </group>
    </group>
  );
};

const Heladera: React.FC<{ v: number; frame: number }> = ({ v, frame }) => (
  <group position={[1.05 + (1 - clamp01(v)) * 2.5, 0.6, -0.1]}>
    <mesh position={[0, 1.15, -0.65]}>
      <boxGeometry args={[2.1, 2.5, 0.1]} />
      <meshStandardMaterial color="#dfeefa" roughness={0.3} />
    </mesh>
    {[-1.05, 1.05].map((x) => (
      <mesh key={x} position={[x, 1.15, 0]}>
        <boxGeometry args={[0.1, 2.5, 1.4]} />
        <meshStandardMaterial color="#dfeefa" roughness={0.3} />
      </mesh>
    ))}
    <mesh position={[0, 2.42, 0]}>
      <boxGeometry args={[2.2, 0.12, 1.4]} />
      <meshStandardMaterial color="#dfeefa" roughness={0.3} />
    </mesh>
    <mesh position={[0, 1.15, -0.55]}>
      <planeGeometry args={[2, 2.4]} />
      <meshBasicMaterial color="#58c8ff" transparent opacity={0.28 + 0.06 * Math.sin(frame / 9)} depthWrite={false} />
    </mesh>
    {Array.from({ length: 10 }, (_, i) => {
      const t = (frame * 0.01 + random(`mf${i}`)) % 1;
      return (
        <mesh key={i} position={[(random(`mx${i}`) - 0.5) * 1.8, 2.2 - t * 1.9, 0.5]}>
          <octahedronGeometry args={[0.045]} />
          <meshBasicMaterial color="#e8f7ff" transparent opacity={Math.sin(Math.PI * t) * 0.8} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

const Tacho: React.FC<{ v: number }> = ({ v }) => (
  <group position={[1.15, 0.6, 0.2]} scale={clamp01(v)}>
    <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.68, 0.52, 1.2, 36, 1, true]} />
      <meshStandardMaterial color="#6b7688" metalness={0.5} roughness={0.35} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.68, 0.06, 12, 40]} />
      <meshStandardMaterial color="#aab3c2" metalness={0.6} roughness={0.3} />
    </mesh>
  </group>
);

const Comprado: React.FC<{ v: number; soloFrasco?: boolean }> = ({ v, soloFrasco }) => (
  <group scale={clamp01(v)} position={[0, 0.6, 0]}>
    {/* frasco */}
    <group position={[0.9, 0, 0.1]}>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 1.3, 36]} />
        <meshStandardMaterial color={Crema} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.57, 0.57, 0.55, 36, 1, true]} />
        <meshStandardMaterial color="#2f6fd0" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 0.28, 36]} />
        <meshStandardMaterial color="#e8453c" roughness={0.35} />
      </mesh>
    </group>
    {/* cartón de huevo pasteurizado */}
    <group position={[-0.9, 0, 0.1]} visible={!soloFrasco}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.85, 1.2, 0.6]} />
        <meshStandardMaterial color="#f4f1e8" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.35, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.6, 0.35, 4]} />
        <meshStandardMaterial color="#f4f1e8" roughness={0.6} />
      </mesh>
      <group position={[0, 0.65, 0.34]}>
        <Huevo escala={0.9} color="#e8a23c" />
      </group>
    </group>
    {/* tilde verde */}
    <group position={[0, 2.35, 0.3]} scale={0.55} visible={!soloFrasco}>
      <mesh position={[-0.28, -0.12, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.6, 0.22, 0.1]} />
        <meshBasicMaterial color="#4ee07a" />
      </mesh>
      <mesh position={[0.2, 0.1, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[1.1, 0.22, 0.1]} />
        <meshBasicMaterial color="#4ee07a" />
      </mesh>
    </group>
  </group>
);

export const Mayonesa: React.FC<{ e: EstadoMayo }> = ({ e }) => {
  const tirar = clamp01(e.tirar);
  const huevo = clamp01(e.huevo);
  const bowlX = e.bowlX * 1.05 + tirar * 0.75;
  return (
    <group>
      {/* mesa con mantel */}
      <mesh position={[0, 0.5, 0]} receiveShadow>
        <cylinderGeometry args={[2.7, 2.7, 0.2, 64]} />
        <meshStandardMaterial color="#4a2a24" roughness={0.95} />
      </mesh>
      {/* sol */}
      {e.sol > 0.01 && (
        <group position={[1.7, 3.15, -1]} scale={clamp01(e.sol)}>
          <mesh>
            <sphereGeometry args={[0.38, 32, 24]} />
            <meshBasicMaterial color="#ffd24a" />
          </mesh>
          <mesh scale={1 + 0.06 * Math.sin(e.frame * 0.15)}>
            <sphereGeometry args={[0.6, 32, 24]} />
            <meshBasicMaterial color="#ff8a20" transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </group>
      )}
      {e.heladera > 0.01 && <Heladera v={e.heladera} frame={e.frame} />}
      {e.tacho > 0.01 && <Tacho v={e.tacho} />}
      {e.bowl > 0.01 && e.lupa < 0.5 && (
        <group position={[bowlX, 0.62 + tirar * 1.3, 0.35]} rotation={[0, 0, -2 * tirar]} scale={clamp01(e.bowl) * (e.heladera > 0.5 || e.frasco > 0.5 || tirar > 0 ? 1 : 1.2)}>
          <Bowl frame={e.frame} />
        </group>
      )}
      {tirar > 0.6 &&
        Array.from({ length: 8 }, (_, i) => {
          const t = (e.frame * 0.05 + i / 8) % 1;
          return (
            <mesh key={i} position={[1.15 + 0.12 * Math.sin(i * 3), 2.3 - t * 0.9, 0.35]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshStandardMaterial color={Crema} roughness={0.4} />
            </mesh>
          );
        })}
      {huevo > 0 && huevo < 0.97 && (
        <group position={[bowlX - 0.15, 3.3 - huevo * 1.9, 0.5]} rotation={[0, 0, huevo * 2.5]}>
          <Huevo />
        </group>
      )}
      {e.bowl > 0.5 && huevo <= 0 && e.lupa < 0.5 && (
        <group position={[bowlX + 1.25, 0.94, 1.1]}>
          <Huevo />
        </group>
      )}
      {e.ensalada > 0.01 && e.lupa < 0.5 && (
        <group position={[e.bowl < 0.5 ? 0 : -1.25, 0.6, e.bowl < 0.5 ? 0.6 : -0.7]} scale={clamp01(e.ensalada) * (e.bowl < 0.5 ? 1.7 : 1)}>
          <Ensalada />
        </group>
      )}
      {e.reloj > 0.01 && <Reloj v={e.reloj} hora={e.hora} />}
      {e.frasco > 0.01 && <Comprado v={e.frasco} soloFrasco={e.bowl > 0.5} />}
      {e.lupa > 0.01 && <Lupa e={e} />}
    </group>
  );
};

export const estadoPortadaMayo = (): EstadoMayo => ({
  frame: 20,
  bowl: 1,
  bowlX: 0.35,
  huevo: 0.4,
  sol: 1,
  ensalada: 1,
  lupa: 0,
  bacterias: 1,
  frio: 0,
  heladera: 0,
  reloj: 0,
  hora: 0,
  tacho: 0,
  tirar: 0,
  frasco: 0,
});
