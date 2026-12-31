import React from "react";
import * as THREE from "three";

// Playa: una persona, el sol que sube o baja y su sombra (largo = altura / tan(elevación)).
// La barra del piso compara la sombra con la altura de la persona: roja si es más corta, verde si es más larga.
// Modo `aire`: una franja de atmósfera con un rayo vertical (camino corto) y uno inclinado (camino largo).

export type EstadoSombra = {
  frame: number;
  /** elevación del sol en grados (30 = bajo, 78 = casi arriba) */
  elev: number;
  /** 0..1 barra que compara sombra y altura */
  regla: number;
  /** 0..1 franja de aire con los dos rayos (esconde el sol) */
  aire: number;
  /** 0..1 sombrilla */
  sombrilla: number;
  /** 0..1 piel enrojecida */
  quemado: number;
};

export const ALTO = 1.9;
const X0 = -0.85;
const PIEL = new THREE.Color("#e8b48a");
const ROJA = new THREE.Color("#e0604a");

const Mat: React.FC<{ color: string; rough?: number }> = ({ color, rough = 0.6 }) => <meshStandardMaterial color={color} roughness={rough} />;

const Persona: React.FC<{ quemado: number }> = ({ quemado }) => {
  const piel = "#" + PIEL.clone().lerp(ROJA, quemado).getHexString();
  return (
    <group position={[X0, 0, 0]}>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.66, 8, 20]} />
          <Mat color={piel} />
        </mesh>
      ))}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.25, 0.27, 0.32, 28]} />
        <Mat color="#2f7fd6" />
      </mesh>
      <mesh position={[0, 1.17, 0]} castShadow>
        <capsuleGeometry args={[0.23, 0.32, 10, 24]} />
        <Mat color={piel} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 0.32, 1.07, 0]} rotation={[0, 0, l * 0.14]} castShadow>
          <capsuleGeometry args={[0.07, 0.54, 8, 16]} />
          <Mat color={piel} />
        </mesh>
      ))}
      <mesh position={[0, 1.66, 0]} castShadow>
        <sphereGeometry args={[0.23, 32, 24]} />
        <Mat color={piel} />
      </mesh>
      <mesh position={[0, 1.71, -0.035]}>
        <sphereGeometry args={[0.245, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
        <Mat color="#4a2f1d" />
      </mesh>
      {[-0.08, 0.08].map((x) => (
        <mesh key={x} position={[x, 1.68, 0.21]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <Mat color="#1b1410" />
        </mesh>
      ))}
    </group>
  );
};

/** Barra entre dos puntos. */
const Barra: React.FC<{ a: [number, number, number]; b: [number, number, number]; r: number; color: string; op?: number }> = ({ a, b, r, color, op = 1 }) => {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = va.clone().addScaledVector(d, 0.5);
  return (
    <mesh position={m} quaternion={q}>
      <cylinderGeometry args={[r, r, d.length(), 16]} />
      <meshBasicMaterial color={color} transparent opacity={op} />
    </mesh>
  );
};

export const SombraSol: React.FC<{ e: EstadoSombra }> = ({ e }) => {
  const rad = (e.elev * Math.PI) / 180;
  const L = ALTO / Math.tan(rad);
  const sol: [number, number, number] = [X0 - 1.3 * Math.cos(rad), 0.9 + 2.05 * Math.sin(rad), -0.6];
  const color = L < ALTO ? "#ff4d4d" : "#4ee07a";
  const opSol = 1 - e.aire;
  return (
    <group>
      {/* arena y mar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[4.4, 64]} />
        <Mat color="#c9a468" rough={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -5]}>
        <planeGeometry args={[14, 6]} />
        <Mat color="#1f6f8f" rough={0.35} />
      </mesh>

      {/* sombra: cuerpo estirado + cabeza en la punta */}
      <group position={[X0, 0.005, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[L / 2, 0, 0]} scale={[L / 2, 0.27, 1]}>
          <circleGeometry args={[1, 40]} />
          <meshBasicMaterial color="#2b1d10" transparent opacity={0.66 * (1 - e.sombrilla * 0.6)} depthWrite={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[L, 0.003, 0]}>
          <circleGeometry args={[0.23, 32]} />
          <meshBasicMaterial color="#2b1d10" transparent opacity={0.66 * (1 - e.sombrilla * 0.6)} depthWrite={false} />
        </mesh>
      </group>

      <Persona quemado={e.quemado} />

      {/* regla: altura (parada) contra sombra (acostada) */}
      {e.regla > 0.01 && (
        <group>
          <Barra a={[X0 - 0.6, 0, 0.3]} b={[X0 - 0.6, ALTO * e.regla, 0.3]} r={0.03} color="#ffffff" />
          <Barra a={[X0, 0.07, 0.65]} b={[X0 + L * e.regla, 0.07, 0.65]} r={0.055} color={color} />
          {/* marca en el piso de cuánto mide la persona */}
          <Barra a={[X0 + ALTO, 0, 0.65]} b={[X0 + ALTO, 0.45 * e.regla, 0.65]} r={0.035} color="#ffffff" />
        </group>
      )}

      {/* sol y rayo hacia la cabeza */}
      {opSol > 0.01 && (
        <group>
          <group position={sol} scale={0.82 * opSol}>
            <mesh>
              <sphereGeometry args={[0.34, 32, 24]} />
              <meshBasicMaterial color="#ffd24a" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.52, 32, 24]} />
              <meshBasicMaterial color="#ffb020" transparent opacity={0.22} depthWrite={false} />
            </mesh>
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2 + e.frame * 0.02;
              return <Barra key={i} a={[Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0]} b={[Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0]} r={0.028} color="#ffd24a" />;
            })}
          </group>
          {Array.from({ length: 6 }, (_, i) => {
            const t = (((e.frame * 0.025 + i / 6) % 1) + 1) % 1;
            const fin = [X0, 1.85, 0];
            return (
              <mesh key={i} position={[sol[0] + (fin[0] - sol[0]) * t, sol[1] + (fin[1] - sol[1]) * t, sol[2] * (1 - t)]} scale={opSol}>
                <sphereGeometry args={[0.05, 12, 12]} />
                <meshBasicMaterial color="#ffe38a" />
              </mesh>
            );
          })}
        </group>
      )}

      {/* atmósfera: camino corto contra camino largo */}
      {e.aire > 0.01 && (
        <group>
          <mesh position={[0, 2.8, -0.2]}>
            <boxGeometry args={[9, 0.8, 0.5]} />
            <meshBasicMaterial color="#6fb6ff" transparent opacity={0.22 * e.aire} depthWrite={false} />
          </mesh>
          <Barra a={[X0, 3.75, 0.1]} b={[X0, 1.95, 0.1]} r={0.085} color="#ffd24a" op={e.aire} />
          <Barra a={[2.2, 3.55, 0.1]} b={[X0 + 0.2, 1.85, 0.1]} r={0.03} color="#ffd24a" op={0.55 * e.aire} />
          {Array.from({ length: 8 }, (_, i) => {
            const t = (((e.frame * 0.035 + i / 8) % 1) + 1) % 1;
            return (
              <mesh key={i} position={[X0, 3.75 - 1.8 * t, 0.22]} scale={e.aire}>
                <sphereGeometry args={[0.07, 12, 12]} />
                <meshBasicMaterial color="#fff2b0" />
              </mesh>
            );
          })}
        </group>
      )}

      {/* sombrilla */}
      {e.sombrilla > 0.01 && (
        <group position={[X0, 0, -0.1]} scale={[e.sombrilla, e.sombrilla, e.sombrilla]}>
          <mesh position={[0.45, 1.3, -0.15]}>
            <cylinderGeometry args={[0.035, 0.035, 2.6, 16]} />
            <Mat color="#e9e4da" rough={0.3} />
          </mesh>
          <mesh position={[0.15, 2.65, 0]} rotation={[0, 0, 0.08]}>
            <coneGeometry args={[1.05, 0.45, 10, 1, true]} />
            <meshStandardMaterial color="#e8483f" roughness={0.6} side={THREE.DoubleSide} flatShading />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.012, 0]} scale={[1.05, 0.6, 1]}>
            <circleGeometry args={[1, 40]} />
            <meshBasicMaterial color="#2b1d10" transparent opacity={0.45} depthWrite={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaSombra = (): EstadoSombra => ({ frame: 20, elev: 68, regla: 1, aire: 0, sombrilla: 0, quemado: 0.6 });
