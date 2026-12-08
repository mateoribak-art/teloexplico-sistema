import React from "react";

// Dos moldes de horno vistos desde arriba en ángulo: 9x13 (grande, derecha) y 8x8 (chico, izquierda). 0,2 unidades por pulgada.
// `grande`/`chico`: aparecen (0..1). `llenar`: la misma masa en cada uno (profundidad 1 en el grande, ~1,83 en el chico).
// `desborde`: la masa del chico se pasa del borde (rojo). `dos`: aparece el segundo 8x8 (más atrás a la izquierda).
// El piso está en y = 0.

export type EstadoMoldes = {
  frame: number;
  grande: number;
  chico: number;
  llenar: number;
  desborde: number;
  dos: number;
};

export const MoldesVacio: EstadoMoldes = { frame: 0, grande: 0, chico: 0, llenar: 0, desborde: 0, dos: 0 };

const S = 0.14;
const PARED = 0.45; // alto de la pared
const MASA = 0.25; // profundidad de la masa en el molde grande

const Molde: React.FC<{ x: number; z: number; w: number; d: number; prof: number; color: string; masa: string; k: number; sobra?: number }> = ({
  x, z, w, d, prof, color, masa, k, sobra = 0,
}) => {
  if (k < 0.01) return null;
  const e = 0.04;
  const h = PARED * k;
  const ph = Math.min(prof, PARED - 0.02);
  return (
    <group position={[x, 0, z]} scale={[1, 1, 1]}>
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 0.06, d]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, h / 2, d / 2 - e / 2]} castShadow>
        <boxGeometry args={[w, h, e]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, h / 2, -d / 2 + e / 2]} castShadow>
        <boxGeometry args={[w, h, e]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[w / 2 - e / 2, h / 2, 0]} castShadow>
        <boxGeometry args={[e, h, d]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[-w / 2 + e / 2, h / 2, 0]} castShadow>
        <boxGeometry args={[e, h, d]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.5} />
      </mesh>
      {ph > 0.01 && (
        <mesh position={[0, 0.06 + ph / 2, 0]}>
          <boxGeometry args={[w - 2 * e - 0.01, ph, d - 2 * e - 0.01]} />
          <meshStandardMaterial color={masa} roughness={0.7} />
        </mesh>
      )}
      {sobra > 0.01 && (
        <mesh position={[0, PARED + 0.06 + sobra / 2, 0]}>
          <boxGeometry args={[w - 2 * e - 0.01, sobra, d - 2 * e - 0.01]} />
          <meshStandardMaterial color="#ff5a4d" transparent opacity={0.75} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
};

export const Moldes: React.FC<{ e: EstadoMoldes }> = ({ e }) => {
  const profG = MASA * e.llenar;
  const profC = MASA * (117 / 64) * e.llenar * (1 - 0.45 * e.dos); // al repartir en dos moldes, cada uno queda casi parejo
  const sobra = Math.max(0, MASA * (117 / 64) * e.llenar - (PARED - 0.1)) * e.desborde * (1 - e.dos);
  return (
    <group>
      <Molde x={1.15} z={0} w={13 * S} d={9 * S} prof={profG} color="#8fa3b8" masa="#f2c94c" k={e.grande} />
      <Molde x={-1.35} z={0.65} w={8 * S} d={8 * S} prof={profC} color="#8fa3b8" masa="#f2c94c" k={e.chico} sobra={sobra} />
      <Molde x={-1.35} z={-0.65} w={8 * S} d={8 * S} prof={MASA * e.dos} color="#8fa3b8" masa="#f2c94c" k={e.dos} />
      <mesh position={[-0.2, -0.02, 0]} receiveShadow>
        <boxGeometry args={[6.6, 0.04, 3.8]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
    </group>
  );
};
