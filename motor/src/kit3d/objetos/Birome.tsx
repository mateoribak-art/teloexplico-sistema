import React from "react";

// Birome (bolígrafo) modelada con primitivas: cuerpo hexagonal, cono, bolita, clip y tubo de tinta.
// Eje del objeto: Y (punta hacia -Y). `bola` 0..1 = brillo/tamaño de la bolita; `tinta` = tubo azul visible.
export type EstadoBirome = {
  bola: number;
  tinta: number;
  cuerpoOpacidad: number;
};

export const Birome: React.FC<{ estado: EstadoBirome; escala?: number }> = ({ estado, escala = 1 }) => {
  const { bola, tinta, cuerpoOpacidad } = estado;
  const trans = cuerpoOpacidad < 0.99;
  return (
    <group scale={escala}>
      {/* cuerpo */}
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 3.6, 6]} />
        <meshStandardMaterial key={trans ? "t" : "o"} color="#f4f1ea" roughness={0.35} transparent={trans} opacity={cuerpoOpacidad} depthWrite={!trans} />
      </mesh>
      {/* tubo de tinta */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 3.6, 16]} />
        <meshStandardMaterial color="#2f6bff" roughness={0.3} emissive="#2f6bff" emissiveIntensity={0.35 * tinta} transparent opacity={0.35 + 0.65 * tinta} />
      </mesh>
      {/* tapa trasera */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.45, 24]} />
        <meshStandardMaterial color="#1f3fbf" roughness={0.3} />
      </mesh>
      {/* clip */}
      <mesh position={[0.36, 1.9, 0]}>
        <boxGeometry args={[0.07, 1.1, 0.12]} />
        <meshStandardMaterial color="#c9ced8" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* cono */}
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[0.32, 0.09, 0.9, 24]} />
        <meshStandardMaterial color="#c9ced8" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* bolita */}
      <mesh position={[0, -2.05, 0]} scale={1 + bola * 0.9}>
        <sphereGeometry args={[0.11, 24, 24]} />
        <meshStandardMaterial color="#ffd54a" metalness={0.9} roughness={0.15} emissive="#ffb300" emissiveIntensity={0.9 * bola} />
      </mesh>
    </group>
  );
};
