import React from "react";

// Cuatro columnas en escalera (mango, gamba, luca, palo), alturas esquemáticas (no a escala real).
// Cada una aparece cuando la voz la nombra; la que está en foco brilla. El piso está en y = 0.

export type EstadoEscaleraPlata = {
  frame: number;
  mango: number; // 0..1 sube la columna
  gamba: number;
  luca: number;
  palo: number;
  foco: number; // 0 ninguna, 1..4 cuál brilla
};

const ALTOS = [0.7, 1.7, 2.9, 4.6];
const X = [-3.45, -1.15, 1.15, 3.45];
const COLORES = ["#8fa3b8", "#4aa3ff", "#f2c94c", "#7bd88f"];
const ANCHO = 1.5;

const Columna: React.FC<{ i: number; t: number; foco: number }> = ({ i, t, foco }) => {
  const h = Math.max(0.001, ALTOS[i] * t);
  const brilla = foco === i + 1;
  return (
    <group position={[X[i], 0, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow visible={t > 0.01}>
        <boxGeometry args={[ANCHO, h, 1.3]} />
        <meshStandardMaterial
          color={COLORES[i]}
          roughness={0.4}
          metalness={0.2}
          emissive={COLORES[i]}
          emissiveIntensity={brilla ? 0.55 : 0.08}
        />
      </mesh>
      {/* tapa más clara: da volumen */}
      <mesh position={[0, h + 0.03, 0]} visible={t > 0.01}>
        <boxGeometry args={[ANCHO + 0.08, 0.06, 1.38]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} emissive="#ffffff" emissiveIntensity={brilla ? 0.5 : 0.1} />
      </mesh>
    </group>
  );
};

export const EscaleraPlata: React.FC<{ e: EstadoEscaleraPlata }> = ({ e }) => (
  <group>
    <Columna i={0} t={e.mango} foco={e.foco} />
    <Columna i={1} t={e.gamba} foco={e.foco} />
    <Columna i={2} t={e.luca} foco={e.foco} />
    <Columna i={3} t={e.palo} foco={e.foco} />
    <mesh position={[0, -0.02, 0]} receiveShadow>
      <boxGeometry args={[9.6, 0.04, 2.2]} />
      <meshStandardMaterial color="#1c2536" roughness={0.8} />
    </mesh>
  </group>
);

export const estadoPortadaEscaleraPlata = (): EstadoEscaleraPlata => ({
  frame: 0,
  mango: 1,
  gamba: 1,
  luca: 1,
  palo: 1,
  foco: 3,
});
