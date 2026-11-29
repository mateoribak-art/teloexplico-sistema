import React from "react";

// Pizzas vistas desde arriba: ancho en pulgadas -> radio (0.2 por pulgada).
// Fase 1: una de 8" y una de 16". Después cuatro de 8" se acomodan sobre la de 16".
// Fase 2: una de 10" y una de 14" (casi el doble de área).

export type EstadoPizzas = {
  frame: number;
  chica: number; // 0..1 aparece la de 8"
  grande: number; // 0..1 aparece la de 16"
  cuatro: number; // 0..1 las cuatro de 8" se acomodan sobre la grande
  grupo1: number; // 1..0 el primer grupo se va
  diez: number; // 0..1 aparece la de 10"
  catorce: number; // 0..1 aparece la de 14"
};

const R = 0.2;
const ALTO = 0.1;

const Pizza: React.FC<{ pulg: number; x: number; z: number; y?: number; k: number }> = ({ pulg, x, z, y = 0, k }) => {
  if (k <= 0.001) return null;
  const r = pulg * R;
  const peps = pulg <= 8 ? 3 : pulg <= 10 ? 5 : pulg <= 14 ? 8 : 12;
  return (
    <group position={[x, y, z]} scale={[k, k, k]}>
      <mesh position={[0, ALTO / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[r, r, ALTO, 48]} />
        <meshStandardMaterial color="#c98a3a" roughness={0.7} />
      </mesh>
      <mesh position={[0, ALTO + 0.01, 0]} castShadow>
        <cylinderGeometry args={[r * 0.86, r * 0.86, 0.03, 48]} />
        <meshStandardMaterial color="#f4c542" roughness={0.55} />
      </mesh>
      {Array.from({ length: peps }).map((_, i) => {
        const a = i * 2.4;
        const d = r * 0.6 * Math.sqrt((i + 0.5) / peps);
        return (
          <mesh key={i} position={[Math.cos(a) * d, ALTO + 0.04, Math.sin(a) * d]}>
            <cylinderGeometry args={[r * 0.11, r * 0.11, 0.03, 20]} />
            <meshStandardMaterial color="#c0392b" roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Pizzas: React.FC<{ e: EstadoPizzas }> = ({ e }) => {
  const g = e.grupo1;
  const bx = 0.9; // centro de la grande
  const r8 = 8 * R;
  // espacios de las cuatro chicas sobre la grande (2x2)
  const slots: [number, number][] = [
    [-r8, -r8],
    [r8, -r8],
    [-r8, r8],
    [r8, r8],
  ];
  return (
    <group>
      <Pizza pulg={16} x={bx} z={0} k={e.grande * g} />
      {/* la chica original viaja a su lugar; las otras tres aparecen en el suyo */}
      <Pizza
        pulg={8}
        x={lerp(-2.0, bx + slots[0][0], e.cuatro)}
        z={lerp(0, slots[0][1], e.cuatro)}
        y={lerp(0, 0.2, e.cuatro)}
        k={e.chica * g}
      />
      {slots.slice(1).map(([sx, sz], i) => (
        <Pizza key={i} pulg={8} x={bx + sx} z={sz} y={0.2} k={e.cuatro * g} />
      ))}
      <Pizza pulg={10} x={-1.5} z={0} k={e.diez} />
      <Pizza pulg={14} x={1.0} z={0} k={e.catorce} />
      <mesh position={[0, -0.03, 0]} receiveShadow>
        <boxGeometry args={[7, 0.06, 5]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
    </group>
  );
};
