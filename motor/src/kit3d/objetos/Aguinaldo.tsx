import React from "react";

// Seis barras (julio a diciembre, alturas de ejemplo sin cifras), la más alta resaltada (el mejor mes),
// una línea al medio de esa barra y una barra nueva a la derecha: el aguinaldo = la mitad. El piso está en y = 0.

export type EstadoAguinaldo = {
  frame: number;
  barras: number; // 0..1 las seis barras crecen
  mejor: number; // 0..1 resalta la barra más alta
  mitad: number; // 0..1 línea al medio + barra del aguinaldo
};

const ALTOS = [2.0, 2.2, 2.1, 2.5, 3.2, 2.6];
const MEJOR = 4;
const X = [-2.25, -1.35, -0.45, 0.45, 1.35, 2.25];
const ANCHO = 0.7;
const X_AGUI = 3.6;

const Barra: React.FC<{ x: number; h: number; color: string; emisivo?: number }> = ({ x, h, color, emisivo = 0 }) => {
  const hh = Math.max(0.001, h);
  return (
    <mesh position={[x, hh / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[ANCHO, hh, 0.9]} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} emissive={color} emissiveIntensity={emisivo} />
    </mesh>
  );
};

export const Aguinaldo: React.FC<{ e: EstadoAguinaldo }> = ({ e }) => {
  const altoMejor = ALTOS[MEJOR];
  return (
    <group>
      {ALTOS.map((a, i) => (
        <Barra
          key={i}
          x={X[i]}
          h={a * e.barras}
          color={i === MEJOR && e.mejor > 0.5 ? "#f2c94c" : "#8fa3b8"}
          emisivo={i === MEJOR ? 0.35 * e.mejor : 0}
        />
      ))}
      {/* línea al medio del mejor mes */}
      <mesh position={[X[MEJOR], (altoMejor / 2) * e.barras, 0.5]} visible={e.mitad > 0.01}>
        <boxGeometry args={[ANCHO + 0.5 * e.mitad, 0.07, 0.1]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
      </mesh>
      {/* aguinaldo: la mitad */}
      <Barra x={X_AGUI} h={(altoMejor / 2) * e.mitad} color="#7bd88f" emisivo={0.3} />
      <mesh position={[0.7, -0.02, 0]} receiveShadow>
        <boxGeometry args={[7.6, 0.04, 1.6]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
    </group>
  );
};

export const estadoPortadaAguinaldo = (): EstadoAguinaldo => ({ frame: 0, barras: 1, mejor: 1, mitad: 1 });
