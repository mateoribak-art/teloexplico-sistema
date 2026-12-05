import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Hamburguesa cortada (cara interior visible) con un termómetro clavado y una columna de temperatura al lado.
// Mecanismo: el color de afuera/adentro engaña; lo que manda es la temperatura del centro.

export type EstadoTermoCarne = {
  frame: number;
  /** color de la cara cortada: 0 = rosada, 1 = marrón (aparente) */
  interior: number;
  /** temperatura del centro, 0..1 (1 = 200 °F) */
  temp: number;
  /** 0..1: cuánto se pasó la marca de "seguro" (la columna se pone verde) */
  seguro: number;
  /** 0..1: termómetro clavado (baja desde arriba) */
  termo: number;
  /** 0..1: vapor sobre la hamburguesa */
  vapor: number;
  /** 0..1: marca de la línea de seguro en la columna */
  marca: number;
};

const ROSA = new THREE.Color("#c9707a");
const MARRON = new THREE.Color("#7a5238");
const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, r);

export const TermoCarne: React.FC<{ e: EstadoTermoCarne }> = ({ e }) => {
  const bife = useMemo(() => caja(2.6, 0.55, 1.6, 0.18), []);
  const pan = useMemo(() => caja(2.9, 0.22, 1.9, 0.1), []);
  const col = ROSA.clone().lerp(MARRON, e.interior);
  const alto = 2.4;
  const hLleno = Math.max(0.02, alto * e.temp);
  const colTemp = new THREE.Color("#ff8a3d").lerp(new THREE.Color("#37d67a"), e.seguro);
  const yMarca = alto * 0.8; // 160 / 200
  const bajada = (1 - e.termo) * 0.5;
  return (
    <group>
      {/* tabla */}
      <mesh geometry={pan} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8a6a46" roughness={0.8} />
      </mesh>
      {/* hamburguesa: corteza por afuera */}
      <mesh geometry={bife} position={[0, 0.5, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#4a2c18" roughness={0.9} />
      </mesh>
      {/* cara cortada */}
      <mesh position={[0, 0.5, 0.805]}>
        <planeGeometry args={[2.35, 0.44]} />
        <meshStandardMaterial color={col} roughness={0.85} />
      </mesh>
      {Array.from({ length: 22 }, (_, i) => (
        <mesh key={i} position={[(random(`tx${i}`) - 0.5) * 2.1, 0.5 + (random(`ty${i}`) - 0.5) * 0.34, 0.81]}>
          <circleGeometry args={[0.025 + random(`tr${i}`) * 0.03, 8]} />
          <meshBasicMaterial color={col.clone().multiplyScalar(0.8)} />
        </mesh>
      ))}
      {/* termómetro: sonda + cabeza con pantalla */}
      <group position={[0.35, 0.5 + bajada, 0.2]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.02, 1.1, 12]} />
          <meshStandardMaterial color="#d9dde3" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[0.7, 0.55, 0.22]} />
          <meshStandardMaterial color="#1d2430" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.38, 0.115]}>
          <planeGeometry args={[0.55, 0.3]} />
          <meshBasicMaterial color={colTemp} />
        </mesh>
      </group>
      {/* columna de temperatura */}
      <group position={[-2.4, 0.2, 0]}>
        <mesh position={[0, alto / 2, 0]}>
          <boxGeometry args={[0.5, alto, 0.3]} />
          <meshStandardMaterial color="#2a3140" roughness={0.6} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, hLleno / 2, 0.03]}>
          <boxGeometry args={[0.38, hLleno, 0.3]} />
          <meshBasicMaterial color={colTemp} />
        </mesh>
        <mesh position={[0, yMarca, 0.2]} scale={[1, 1, 1]}>
          <boxGeometry args={[0.95 * e.marca, 0.06, 0.1]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* vapor */}
      {e.vapor > 0.02 &&
        Array.from({ length: Math.round(9 * e.vapor) }, (_, i) => {
          const t = (e.frame * 0.017 + random(`vp${i}`)) % 1;
          return (
            <mesh key={i} position={[(random(`vx${i}`) - 0.5) * 2.2, 0.9 + t * 1.2, (random(`vz${i}`) - 0.5) * 1.0]} scale={0.7 + t * 1.5}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.2 * e.vapor * Math.sin(Math.PI * t)} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};
