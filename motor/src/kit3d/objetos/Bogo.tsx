import React from "react";

// Dos barras de precio: la primera de $100 y la segunda de $50 (mitad de precio, con tajada roja de lo que se ahorra).
// `media` marca la línea de $75 (el promedio de cada una). `fantasma` muestra el marco de $0 que "parece gratis" no hace falta: solo la línea de $50 esperada.
// El piso está en y = 0.

export type EstadoBogo = {
  frame: number;
  a: number; // 0..1 barra de $100
  b: number; // 0..1 barra de $50 + tajada
  media: number; // 0..1 línea de $75
};

export const BogoVacio: EstadoBogo = { frame: 0, a: 0, b: 0, media: 0 };

const U = 0.024;
const ANCHO = 1.3;
const X = [-1.0, 1.0];

export const Bogo: React.FC<{ e: EstadoBogo }> = ({ e }) => {
  const ha = Math.max(0.001, 100 * U * e.a);
  const hb = Math.max(0.001, 50 * U * e.b);
  const tajada = 50 * U * e.b;
  return (
    <group>
      <mesh position={[X[0], ha / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[ANCHO, ha, 0.7]} />
        <meshStandardMaterial color="#8fa3b8" roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[X[1], hb / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[ANCHO, hb, 0.7]} />
        <meshStandardMaterial color="#f2c94c" roughness={0.45} metalness={0.15} />
      </mesh>
      {tajada > 0.002 && (
        <mesh position={[X[1], 50 * U * e.b + tajada / 2, 0]}>
          <boxGeometry args={[ANCHO, tajada, 0.7]} />
          <meshStandardMaterial color="#ff5a4d" transparent opacity={0.45} roughness={0.5} depthWrite={false} />
        </mesh>
      )}
      {e.media > 0.01 && (
        <mesh position={[0, 75 * U, 0.45]}>
          <boxGeometry args={[4.2 * e.media, 0.04, 0.04]} />
          <meshBasicMaterial color="#5fd2ff" />
        </mesh>
      )}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.04, 1.2]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
    </group>
  );
};
