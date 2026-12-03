import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// EnvaseFecha: cartón de leche en una heladera translúcida con una etiqueta de fecha (franja roja),
// una hoja de calendario que pasa el día, tilde verde (sigue bien) y cruz roja (el mito).
// Todo sale del frame: sin useFrame. Piso en y = 0.

export type EstadoEnvaseFecha = {
  frame: number;
  frio: number; // 0..1 aparece la heladera fría
  pasa: number; // 0..1 el calendario pasa la fecha (la hoja se tiñe de rojo)
  tilde: number; // 0..1 tilde verde
  tache: number; // 0..1 cruz roja
  formula: number; // 0..1 biberón/lata de fórmula aparte (excepción)
  nariz: number; // 0..1 nariz que huele (probar con los sentidos)
};

const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

export const EnvaseFecha: React.FC<{ e: EstadoEnvaseFecha }> = ({ e }) => {
  const f = e.frame;
  const gEnvase = useMemo(() => caja(0.9, 1.5, 0.9, 0.06), []);
  const gFria = useMemo(() => caja(3.0, 3.2, 1.8, 0.08), []);
  const gLata = useMemo(() => caja(0.8, 1.0, 0.8, 0.08), []);
  const rojo = new THREE.Color("#ff5a4a").lerp(new THREE.Color("#ffffff"), 1 - e.pasa);
  const flota = Math.sin(f / 20) * 0.04;

  return (
    <group>
      {/* HELADERA FRÍA */}
      <group scale={Math.max(e.frio, 0.0001)}>
        <mesh geometry={gFria} position={[0, 1.6, 0]}>
          <meshStandardMaterial color="#8fd8ff" roughness={0.1} transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.9, 0]} receiveShadow>
          <boxGeometry args={[2.9, 0.05, 1.7]} />
          <meshStandardMaterial color="#cfe6f7" roughness={0.1} />
        </mesh>
        {/* envase de leche */}
        <group position={[-0.4, 0.95 + 0.75, 0]}>
          <mesh geometry={gEnvase} castShadow>
            <meshStandardMaterial color="#f4f1ea" roughness={0.5} />
          </mesh>
          {/* techo a dos aguas */}
          <mesh position={[0, 0.95, 0]} rotation={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.9, 0.4, 0.5]} />
            <meshStandardMaterial color="#f4f1ea" roughness={0.5} />
          </mesh>
          {/* franja azul de marca */}
          <mesh position={[0, 0.05, 0.455]}>
            <boxGeometry args={[0.8, 0.5, 0.02]} />
            <meshStandardMaterial color="#3a86ff" roughness={0.5} />
          </mesh>
          {/* etiqueta de fecha */}
          <mesh position={[0, -0.5, 0.46]}>
            <boxGeometry args={[0.7, 0.28, 0.02]} />
            <meshStandardMaterial color={rojo} roughness={0.5} />
          </mesh>
          {[-0.2, -0.05, 0.1, 0.25].map((x, i) => (
            <mesh key={i} position={[x, -0.5, 0.475]}>
              <boxGeometry args={[0.08, 0.12, 0.01]} />
              <meshBasicMaterial color="#222" />
            </mesh>
          ))}
        </group>
        {/* frío */}
        {Array.from({ length: 8 }, (_, i) => {
          const t = (f * (0.01 + (i % 3) * 0.003) + i * 0.13) % 1;
          return (
            <mesh key={i} position={[-1.2 + (i % 4) * 0.8, 1.0 + t * 2.2, -0.4 + (i % 2) * 0.6]}>
              <sphereGeometry args={[0.04, 8, 6]} />
              <meshBasicMaterial color="#d8f2ff" transparent opacity={Math.sin(Math.PI * t) * 0.7 * e.frio} depthWrite={false} />
            </mesh>
          );
        })}
      </group>

      {/* HOJA DE CALENDARIO (arriba) */}
      <group position={[-0.9, 3.9 + flota, 0.3]} scale={Math.max(e.frio, 0.0001) * 0.7}>
        <mesh>
          <boxGeometry args={[1.5, 1.2, 0.08]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.45, 0.05]}>
          <boxGeometry args={[1.5, 0.3, 0.04]} />
          <meshStandardMaterial color={rojo} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.12, 0.06]}>
          <boxGeometry args={[0.7, 0.5, 0.02]} />
          <meshBasicMaterial color="#222" transparent opacity={0.8 - 0.5 * e.pasa} />
        </mesh>
      </group>

      {/* FÓRMULA INFANTIL aparte (la excepción) */}
      {e.formula > 0.01 && (
        <group position={[0.9, 0.9, 0.6]} scale={e.formula}>
          <mesh geometry={gLata} position={[0, 0.5, 0]} castShadow>
            <meshStandardMaterial color="#ffd166" roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.5, 0.41]}>
            <boxGeometry args={[0.5, 0.4, 0.02]} />
            <meshBasicMaterial color="#ff5a4a" />
          </mesh>
        </group>
      )}

      {/* NARIZ: ojo + nariz simple */}
      {e.nariz > 0.01 && (
        <group position={[1.0, 2.2, 0.9]} scale={e.nariz * 0.7}>
          <mesh>
            <sphereGeometry args={[0.45, 20, 16]} />
            <meshStandardMaterial color="#f2b88c" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.1, 0.4]} scale={[0.6, 0.9, 0.9]}>
            <sphereGeometry args={[0.2, 16, 12]} />
            <meshStandardMaterial color="#e39a73" roughness={0.6} />
          </mesh>
          {[0, 1, 2].map((i) => {
            const t = (f * 0.02 + i * 0.33) % 1;
            return (
              <mesh key={i} position={[-0.9 - t * 0.7, -0.1 + Math.sin(t * 6) * 0.1, 0.4]}>
                <sphereGeometry args={[0.06, 8, 6]} />
                <meshBasicMaterial color="#d8f2ff" transparent opacity={Math.sin(Math.PI * t) * 0.8 * e.nariz} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* tilde verde */}
      {e.tilde > 0.01 && (
        <group position={[0.9, 3.1, 1.0]} scale={e.tilde * 0.55}>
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

      {/* cruz roja */}
      {e.tache > 0.01 && (
        <group position={[0.9, 3.1, 1.0]} scale={e.tache * 0.5}>
          {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]}>
              <boxGeometry args={[1.5, 0.22, 0.1]} />
              <meshBasicMaterial color="#ff5a4a" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
