import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Escena: un plato sucio, el grifo abierto a la izquierda (columna de galones que sube hasta 20) y un lavavajillas abierto a la derecha.
// Mecanismo: enjuagar antes gasta agua; raspar la comida suelta y meterlo al lavavajillas alcanza.

export type EstadoEnjuague = {
  frame: number;
  /** 0..1 comida sobre el plato */
  comida: number;
  /** 0..1 chorro del grifo */
  agua: number;
  /** 0..1 columna de agua gastada (1 = 20 galones) */
  galones: number;
  /** 0..1 el plato viaja del fregadero (0) al lavavajillas (1) */
  viaje: number;
  /** 0..1 puerta del lavavajillas abierta */
  puerta: number;
  /** 0..1 chorros dentro del lavavajillas */
  lava: number;
  /** 0..1 el plato brilla de limpio */
  limpio: number;
};

const caja = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, r);
const perfilPlato = [
  [0.0, 0.0],
  [0.5, 0.0],
  [0.58, 0.03],
  [0.95, 0.14],
  [0.98, 0.14],
].map(([x, y]) => new THREE.Vector2(x, y));

export const Enjuague: React.FC<{ e: EstadoEnjuague }> = ({ e }) => {
  const f = e.frame;
  const mueble = useMemo(() => caja(2.3, 1.1, 1.8, 0.08), []);
  const lavav = useMemo(() => caja(2.5, 2.4, 1.9, 0.1), []);
  const puertaG = useMemo(() => caja(2.4, 1.9, 0.12, 0.05), []);
  const plato = useMemo(() => new THREE.LatheGeometry(perfilPlato, 40), []);
  const trozos = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        x: (random(`cx${i}`) - 0.5) * 1.1,
        z: (random(`cz${i}`) - 0.5) * 1.1,
        s: 0.08 + random(`cs${i}`) * 0.09,
        c: ["#c0803a", "#8a3b2a", "#d8c37a", "#6a8f3c"][i % 4],
      })),
    []
  );
  const gotas = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: (random(`gx${i}`) - 0.5) * 0.12, v: 0.05 + random(`gv${i}`) * 0.03, fase: random(`gf${i}`) })), []);
  const alto = 2.6;
  const hAgua = Math.max(0.02, alto * e.galones);
  const px = -2.7 + e.viaje * 5.0;
  const py = 1.15 + Math.sin(Math.PI * e.viaje) * 0.8 - 0.62 * e.viaje;
  const pz = 0.2 + 1.7 * e.viaje;
  const nComida = Math.round(e.comida * trozos.length);
  const abre = e.puerta * (Math.PI / 2);
  return (
    <group>
      {/* mueble con fregadero */}
      <mesh geometry={mueble} position={[-2.7, 0.55, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#c9ced6" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[-2.7, 1.102, 0]}>
        <boxGeometry args={[1.5, 0.01, 1.1]} />
        <meshStandardMaterial color="#8d95a3" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* grifo */}
      <mesh position={[-2.7, 1.75, -0.55]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 1.3, 16]} />
        <meshStandardMaterial color="#d9dde3" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[-2.7, 2.4, -0.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.6, 16]} />
        <meshStandardMaterial color="#d9dde3" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* chorro */}
      {e.agua > 0.02 && e.viaje < 0.05 &&
        gotas.map((g, i) => {
          const t = (f * g.v + g.fase) % 1;
          return (
            <mesh key={i} position={[-2.7 + g.x, 2.35 - t * 1.25, -0.05]} scale={[0.6, 1.5, 0.6]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshBasicMaterial color="#5fd2ff" transparent opacity={0.85 * e.agua} />
            </mesh>
          );
        })}
      {/* columna de galones */}
      <group position={[-0.5, 0.0, 0.2]}>
        <mesh position={[0, alto / 2, 0]}>
          <boxGeometry args={[0.55, alto, 0.35]} />
          <meshStandardMaterial color="#2a3140" roughness={0.6} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, hAgua / 2, 0.03]}>
          <boxGeometry args={[0.42, hAgua, 0.35]} />
          <meshBasicMaterial color="#5fd2ff" />
        </mesh>
      </group>
      {/* lavavajillas */}
      <mesh geometry={lavav} position={[2.5, 1.2, -0.05]} castShadow receiveShadow>
        <meshStandardMaterial color="#e3e6eb" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[2.5, 1.12, 0.92]}>
        <boxGeometry args={[2.1, 1.7, 0.05]} />
        <meshStandardMaterial color="#1a1f2b" roughness={0.9} />
      </mesh>
      {/* puerta abierta hacia afuera, bisagra abajo */}
      <group position={[2.5, 0.3, 1.0]} rotation={[abre, 0, 0]}>
        <mesh geometry={puertaG} position={[0, 0.95, 0]} castShadow>
          <meshStandardMaterial color="#cfd3da" roughness={0.35} metalness={0.4} />
        </mesh>
      </group>
      {/* rejilla con platos dentro */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[1.85 + i * 0.65, 1.05, 0.35]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.7, 0.7, 0.04, 28]} />
          <meshStandardMaterial color="#f4f1ea" roughness={0.3} />
        </mesh>
      ))}
      {/* chorros del lavavajillas */}
      {e.lava > 0.02 &&
        gotas.map((g, i) => {
          const t = (f * g.v * 1.5 + g.fase) % 1;
          return (
            <mesh key={`l${i}`} position={[1.9 + i * 0.14, 0.4 + t * 1.5, 0.45 + g.x]} scale={0.8}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshBasicMaterial color="#9fe5ff" transparent opacity={0.8 * e.lava * Math.sin(Math.PI * t)} depthWrite={false} />
            </mesh>
          );
        })}
      {/* plato que viaja */}
      <group position={[px, py, pz]}>
        <mesh geometry={plato} castShadow>
          <meshStandardMaterial color={e.limpio > 0.5 ? "#ffffff" : "#f4f1ea"} roughness={0.25} emissive="#ffffff" emissiveIntensity={0.25 * e.limpio} side={THREE.DoubleSide} />
        </mesh>
        {trozos.slice(0, nComida).map((t, i) => (
          <mesh key={i} position={[t.x, 0.12 + t.s * 0.5, t.z]} scale={[1.3, 0.7, 1]} castShadow>
            <sphereGeometry args={[t.s, 10, 8]} />
            <meshStandardMaterial color={t.c} roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
