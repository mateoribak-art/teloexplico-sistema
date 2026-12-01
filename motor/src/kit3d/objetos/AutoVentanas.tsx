import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Auto de costado al sol, con la cabina transparente que cambia de color (rojo = aire caliente, azul = aire frío).
// Ventanas que se abren y bocanadas de aire caliente que salen por arriba; rayitas azules desde el tablero.
// Todo sale del frame: sin useFrame. Piso en y = 0; el auto mide 4,2 de largo centrado en x = 0.

export type EstadoAutoVentanas = {
  frame: number;
  sol: number; // 0..1 aparece el sol
  calor: number; // 0..1 interior rojo (1 = horno)
  ventanas: number; // 0..1 ventanas abiertas (se ven las franjas negras)
  salida: number; // 0..1 intensidad de las bocanadas calientes que salen
  frio: number; // 0..1 intensidad del aire frío desde el tablero + tinte azul
};

const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

const Rueda: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.42, 0.42, 1.62, 28]} />
      <meshStandardMaterial color="#14161c" roughness={0.8} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, s * 0.82, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.02, 24]} />
        <meshStandardMaterial color="#aab3c2" metalness={0.8} roughness={0.3} />
      </mesh>
    ))}
  </group>
);

export const estadoPortadaAutoVentanas = (): EstadoAutoVentanas => ({ frame: 40, sol: 1, calor: 1, ventanas: 0, salida: 0, frio: 0 });

export const AutoVentanas: React.FC<{ e: EstadoAutoVentanas }> = ({ e }) => {
  const f = e.frame;
  const gCarro = useMemo(() => caja(4.2, 0.85, 1.7, 0.2), []);
  const tinte = new THREE.Color("#8ec9ff").lerp(new THREE.Color("#ff4a2a"), e.calor);
  return (
    <group>
      {e.sol > 0.01 && (
        <group position={[-2.6, 5.4, -1]} scale={e.sol}>
          <mesh>
            <sphereGeometry args={[0.6, 28, 20]} />
            <meshBasicMaterial color="#ffd23f" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.95, 24, 18]} />
            <meshBasicMaterial color="#ffb02e" transparent opacity={0.25} depthWrite={false} />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => {
            const t = (f * 0.03 + i / 7) % 1;
            return (
              <mesh key={i} position={[1.0 + t * 2.0, -0.7 - t * 2.9 + (i - 3) * 0.12, 0.3 + (i - 3) * 0.1]} rotation={[0, 0, -1.05]} scale={Math.sin(Math.PI * t)}>
                <boxGeometry args={[0.6, 0.06, 0.06]} />
                <meshBasicMaterial color="#ffd23f" transparent opacity={0.9} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}

      <group>
        <mesh geometry={gCarro} position={[0, 0.78, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1c2230" roughness={0.35} metalness={0.7} />
        </mesh>
        {/* techo y volumen de aire de la cabina */}
        <mesh position={[-0.1, 1.95, 0]}>
          <boxGeometry args={[2.3, 0.06, 1.5]} />
          <meshStandardMaterial color="#222a3b" roughness={0.35} metalness={0.7} />
        </mesh>
        <mesh position={[-0.1, 1.5, 0]}>
          <boxGeometry args={[2.1, 0.85, 1.4]} />
          <meshBasicMaterial color={tinte} transparent opacity={0.18 + Math.max(e.calor, e.frio) * 0.3} depthWrite={false} />
        </mesh>
        {/* vidrio de costado */}
        <mesh position={[-0.1, 1.5, 0.83]}>
          <boxGeometry args={[2.1, 0.8, 0.03]} />
          <meshStandardMaterial color={tinte} transparent opacity={0.3} roughness={0.05} emissive={tinte} emissiveIntensity={0.35} depthWrite={false} />
        </mesh>
        {/* ventanas abiertas: franja negra arriba y abajo del vidrio */}
        {e.ventanas > 0.01 && (
          <>
            <mesh position={[-0.1, 1.84, 0.85]} scale={[1, e.ventanas, 1]}>
              <boxGeometry args={[2.1, 0.14, 0.04]} />
              <meshBasicMaterial color="#05070c" />
            </mesh>
          </>
        )}
        {/* luces */}
        {[0.5, -0.5].map((z) => (
          <mesh key={z} position={[2.12, 0.85, z]}>
            <boxGeometry args={[0.06, 0.14, 0.3]} />
            <meshBasicMaterial color="#fff3c0" />
          </mesh>
        ))}
        {[0.5, -0.5].map((z) => (
          <mesh key={z} position={[-2.12, 0.85, z]}>
            <boxGeometry args={[0.06, 0.14, 0.3]} />
            <meshBasicMaterial color="#ff3b3b" />
          </mesh>
        ))}
        <Rueda x={-1.3} />
        <Rueda x={1.3} />

        {/* ondas de calor sobre el techo (auto al sol) */}
        {e.calor > 0.05 &&
          Array.from({ length: 6 }, (_, i) => {
            const t = (f * (0.014 + random(`oc${i}`) * 0.008) + random(`of${i}`)) % 1;
            return (
              <mesh key={i} position={[-1.0 + random(`ox${i}`) * 1.8, 2.1 + t * 1.0, (random(`oz${i}`) - 0.5) * 0.8]} scale={0.7 + t}>
                <sphereGeometry args={[0.14, 10, 8]} />
                <meshBasicMaterial color="#ff7a3a" transparent opacity={Math.sin(Math.PI * t) * 0.3 * e.calor} depthWrite={false} />
              </mesh>
            );
          })}

        {/* bocanadas calientes que salen por arriba */}
        {e.salida > 0.02 &&
          Array.from({ length: 12 }, (_, i) => {
            const t = (f * 0.022 + i / 12) % 1;
            const x0 = -1.0 + (i % 4) * 0.55;
            return (
              <mesh key={i} position={[x0 + t * 0.4, 1.95 + t * 2.4, 0.2 + ((i % 3) - 1) * 0.3]} scale={0.6 + t * 1.6}>
                <sphereGeometry args={[0.2, 12, 10]} />
                <meshBasicMaterial color="#ff5a2a" transparent opacity={Math.sin(Math.PI * t) * 0.55 * e.salida} depthWrite={false} />
              </mesh>
            );
          })}

        {/* aire frío desde el tablero */}
        {e.frio > 0.02 &&
          Array.from({ length: 8 }, (_, i) => {
            const t = (f * 0.03 + i / 8) % 1;
            return (
              <mesh key={i} position={[0.8 - t * 1.6, 1.45 + Math.sin(t * 6 + i) * 0.1, 0.5 - (i % 3) * 0.5]} scale={[1.6, 0.5, 0.5]}>
                <sphereGeometry args={[0.1, 10, 8]} />
                <meshBasicMaterial color="#7fd0ff" transparent opacity={Math.sin(Math.PI * t) * 0.8 * e.frio} depthWrite={false} />
              </mesh>
            );
          })}
      </group>
    </group>
  );
};
