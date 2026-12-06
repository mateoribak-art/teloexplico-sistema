import React from "react";

// Dos cajas-barra: ancho = onzas (10 y 16), alto = centavos por onza (30 y 35). El área es el precio total ($3.00 y $5.60).
// `exceso` muestra la tajada roja de 5 centavos por onza que cuesta de más la caja grande. `linea` marca los 30¢ de la caja chica.
// El piso está en y = 0.

export type EstadoPrecioUnidad = {
  frame: number;
  chica: number; // 0..1
  grande: number; // 0..1
  exceso: number; // 0..1
  linea: number; // 0..1
};

export const PrecioUnidadVacio: EstadoPrecioUnidad = { frame: 0, chica: 0, grande: 0, exceso: 0, linea: 0 };

const U = 0.07;
const W = 0.1;
const XC = -1.6;
const XG = 1.1;

export const PrecioUnidad: React.FC<{ e: EstadoPrecioUnidad }> = ({ e }) => {
  const wc = 10 * W;
  const wg = 16 * W;
  const hc = Math.max(0.001, 30 * U * e.chica);
  const hg = Math.max(0.001, 30 * U * e.grande);
  const tajada = 5 * U * e.exceso;
  return (
    <group>
      <mesh position={[XC, hc / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wc, hc, 0.9]} />
        <meshStandardMaterial color="#8fa3b8" roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[XG, hg / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wg, hg, 0.9]} />
        <meshStandardMaterial color="#f2c94c" roughness={0.45} metalness={0.15} />
      </mesh>
      {tajada > 0.002 && (
        <mesh position={[XG, 30 * U * e.grande + tajada / 2, 0]}>
          <boxGeometry args={[wg, tajada, 0.9]} />
          <meshStandardMaterial color="#ff5a4d" transparent opacity={0.6} roughness={0.5} depthWrite={false} />
        </mesh>
      )}
      {e.linea > 0.01 && (
        <mesh position={[-0.25, 30 * U, 0.55]}>
          <boxGeometry args={[5.4 * e.linea, 0.04, 0.04]} />
          <meshBasicMaterial color="#5fd2ff" />
        </mesh>
      )}
      <mesh position={[-0.25, -0.02, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.04, 1.4]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
    </group>
  );
};
