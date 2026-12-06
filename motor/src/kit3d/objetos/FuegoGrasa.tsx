import React from "react";
import { random } from "remotion";

// Sartén con aceite en llamas sobre una hornalla. Una tapa baja y la tapa. El agua (gotas azules) salpica fuego.
// Todo sale del frame.

export type EstadoFuegoGrasa = {
  frame: number;
  llama: number; // 0..1 tamaño del fuego
  salpica: number; // 0..1 gotas de agua cayendo y fuego salpicando
  tapa: number; // 0..1 la tapa baja y cubre la sartén
  hornalla: number; // 0..1 brillo naranja de la hornalla (1 = prendida)
  humo: number; // 0..1 humo gris
};

export const SARTEN = { r: 1.3, alto: 0.4 };

export const FuegoGrasa: React.FC<{ e: EstadoFuegoGrasa }> = ({ e }) => {
  const f = e.frame;
  const llama = e.llama * (1 - e.tapa);
  const yTapa = 0.9 + (1 - e.tapa) * 2.6;
  return (
    <group>
      {/* mesada */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.24, 3.6]} />
        <meshStandardMaterial color="#2b3144" roughness={0.6} metalness={0.3} />
      </mesh>
      {/* hornalla */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.08, 36]} />
        <meshStandardMaterial
          color={e.hornalla > 0.5 ? "#ff7a2a" : "#1a1d27"}
          emissive={e.hornalla > 0.5 ? "#ff5a10" : "#000000"}
          emissiveIntensity={e.hornalla > 0.5 ? 0.9 : 0}
          roughness={0.5}
        />
      </mesh>
      {/* sartén */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[SARTEN.r, SARTEN.r * 0.82, SARTEN.alto, 40, 1, true]} />
        <meshStandardMaterial color="#3b4152" roughness={0.35} metalness={0.8} side={2} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[SARTEN.r * 0.82, SARTEN.r * 0.82, 0.04, 40]} />
        <meshStandardMaterial color="#2a2e3b" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* mango */}
      <mesh position={[SARTEN.r + 0.85, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 1.7, 14]} />
        <meshStandardMaterial color="#14161c" roughness={0.7} />
      </mesh>
      {/* aceite */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[SARTEN.r * 0.9, SARTEN.r * 0.9, 0.04, 40]} />
        <meshStandardMaterial color="#d9a21b" roughness={0.15} metalness={0.2} emissive="#ff8a1a" emissiveIntensity={0.4 * llama} />
      </mesh>

      {/* llamas */}
      {llama > 0.02 &&
        Array.from({ length: 12 }, (_, i) => {
          const t = (f * 0.05 + i / 12 + random(`ll${i}`) * 0.3) % 1;
          const a = (i / 12) * Math.PI * 2;
          const rr = 0.2 + random(`lr${i}`) * 0.9;
          const alto = (0.5 + random(`la${i}`) * 0.9) * llama * (1 - t * 0.5);
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * rr, 0.35 + alto * 0.5, Math.sin(a) * rr]}
              scale={[0.9 - t * 0.5, 1, 0.9 - t * 0.5]}
            >
              <coneGeometry args={[0.28, alto + 0.01, 10]} />
              <meshBasicMaterial color={i % 3 === 0 ? "#ffd84a" : "#ff6a1a"} transparent opacity={0.85 * (1 - t * 0.4)} depthWrite={false} />
            </mesh>
          );
        })}

      {/* gotas de agua (mala idea) y bola de fuego que salpica */}
      {e.salpica > 0.02 &&
        Array.from({ length: 10 }, (_, i) => {
          const t = Math.min(1, e.salpica * 1.2);
          return (
            <mesh key={`g${i}`} position={[(random(`gx${i}`) - 0.5) * 1.2, 3.2 - t * 2.8, (random(`gz${i}`) - 0.5) * 1.2]}>
              <sphereGeometry args={[0.1, 10, 8]} />
              <meshBasicMaterial color="#5fd2ff" transparent opacity={0.9 * (1 - Math.max(0, e.salpica - 0.8) * 5)} depthWrite={false} />
            </mesh>
          );
        })}
      {e.salpica > 0.7 &&
        Array.from({ length: 14 }, (_, i) => {
          const t = (e.salpica - 0.7) / 0.3;
          const a = (i / 14) * Math.PI * 2;
          const d = t * (1.8 + random(`sd${i}`) * 1.6);
          return (
            <mesh key={`s${i}`} position={[Math.cos(a) * d, 0.5 + Math.sin(t * Math.PI) * (0.8 + random(`sh${i}`)), Math.sin(a) * d]}>
              <sphereGeometry args={[0.16, 10, 8]} />
              <meshBasicMaterial color="#ff7a1a" transparent opacity={0.9} depthWrite={false} />
            </mesh>
          );
        })}

      {/* tapa */}
      {e.tapa > 0.01 && (
        <group position={[0, yTapa, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[SARTEN.r * 1.05, SARTEN.r * 1.05, 0.08, 40]} />
            <meshStandardMaterial color="#b9c2d6" roughness={0.25} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.17, 0]}>
            <sphereGeometry args={[0.16, 14, 12]} />
            <meshStandardMaterial color="#14161c" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* humo */}
      {e.humo > 0.02 &&
        Array.from({ length: 8 }, (_, i) => {
          const t = (f * 0.02 + i / 8) % 1;
          return (
            <mesh key={`h${i}`} position={[(random(`hx${i}`) - 0.5) * 0.8, 1.2 + t * 2.2, (random(`hz${i}`) - 0.5) * 0.8]} scale={0.6 + t * 1.8}>
              <sphereGeometry args={[0.2, 12, 10]} />
              <meshBasicMaterial color="#8d97a8" transparent opacity={Math.sin(Math.PI * t) * 0.4 * e.humo} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};
