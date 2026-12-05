import React from "react";

// Tres barras que miden minutos (ATK, vino): agua+hielo+sal 34, freezer 67, agua+hielo 105.
// Cada una con una botella arriba. El piso está en y = 0.

export type EstadoEnfriado = {
  frame: number;
  botellas: number; // 0..1 aparecen las botellas
  sal: number; // 0..1 barra de 34 min
  freezer: number; // 0..1 barra de 67 min
  hielo: number; // 0..1 barra de 105 min
  resalta: number; // 0..1 resalta la barra de la sal
};

const ESC = 0.03;
const BARRAS = [
  { x: -2, min: 34, color: "#7bd88f", clave: "sal" as const },
  { x: 0, min: 67, color: "#6fb8ff", clave: "freezer" as const },
  { x: 2, min: 105, color: "#8fa3b8", clave: "hielo" as const },
];

const Botella: React.FC<{ x: number; y: number; color: string; vis: number }> = ({ x, y, color, vis }) => (
  <group position={[x, y, 0]} scale={[Math.max(0.001, vis), Math.max(0.001, vis), Math.max(0.001, vis)]}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <cylinderGeometry args={[0.3, 0.3, 1.1, 24]} />
      <meshStandardMaterial color={color} roughness={0.25} metalness={0.2} transparent opacity={0.9} />
    </mesh>
    <mesh position={[0, 1.3, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.3, 0.4, 24]} />
      <meshStandardMaterial color={color} roughness={0.25} metalness={0.2} transparent opacity={0.9} />
    </mesh>
    <mesh position={[0, 1.6, 0]} castShadow>
      <cylinderGeometry args={[0.13, 0.13, 0.2, 16]} />
      <meshStandardMaterial color="#e9eef5" roughness={0.5} />
    </mesh>
  </group>
);

export const Enfriado: React.FC<{ e: EstadoEnfriado }> = ({ e }) => (
  <group>
    {BARRAS.map((b) => {
      const h = Math.max(0.001, b.min * ESC * e[b.clave]);
      const brillo = b.clave === "sal" ? 0.5 * e.resalta : 0;
      return (
        <group key={b.clave}>
          <mesh position={[b.x, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.1, h, 1]} />
            <meshStandardMaterial color={b.color} roughness={0.45} metalness={0.15} emissive={b.color} emissiveIntensity={brillo} />
          </mesh>
          <Botella x={b.x} y={h} color={b.color} vis={e.botellas} />
        </group>
      );
    })}
    <mesh position={[0, -0.02, 0]} receiveShadow>
      <boxGeometry args={[6.4, 0.04, 1.8]} />
      <meshStandardMaterial color="#1c2536" roughness={0.8} />
    </mesh>
  </group>
);

export const estadoPortadaEnfriado = (): EstadoEnfriado => ({ frame: 0, botellas: 1, sal: 1, freezer: 1, hielo: 1, resalta: 1 });
