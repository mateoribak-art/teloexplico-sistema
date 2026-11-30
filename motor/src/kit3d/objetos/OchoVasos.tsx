import React from "react";

// Ocho vasos en fila (la "regla" del mito) y un tanque grande de "agua total":
// el tanque se llena con bebidas (azul, 80 %) y comida (verde, 20 %). Piso en y = 0.
// vasos 0..1: cuántos vasos llenos aparecen (escala de la fila). tanque 0..1: nivel total.
// comida 0..1: cuánto de la capa verde (20 %) se muestra. sed 0..1: gota que pulsa (la sed como guía).

export type EstadoOchoVasos = {
  frame: number;
  vasos: number; // 0..1 fila de ocho vasos visible
  tanque: number; // 0..1 nivel del tanque
  comida: number; // 0..1 capa de comida
  sed: number; // 0..1 gota de sed
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ALTO = 3.6;

const Vaso: React.FC<{ x: number; lleno: number }> = ({ x, lleno }) => (
  <group position={[x, 0, 0]} scale={lleno}>
    <mesh position={[0, 0.5, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.3, 1.0, 20]} />
      <meshStandardMaterial color="#cfe8ff" transparent opacity={0.28} roughness={0.1} />
    </mesh>
    <mesh position={[0, 0.4, 0]}>
      <cylinderGeometry args={[0.33, 0.29, 0.78, 20]} />
      <meshStandardMaterial color="#1f6fd6" emissive="#1250a8" emissiveIntensity={0.5} />
    </mesh>
  </group>
);

export const OchoVasos: React.FC<{ e: EstadoOchoVasos }> = ({ e }) => {
  const v = clamp01(e.vasos);
  const t = clamp01(e.tanque);
  const c = clamp01(e.comida);
  const bebida = t * 0.8 * ALTO;
  const comida = t * 0.2 * ALTO * c;
  const pulso = 1 + 0.12 * Math.sin(e.frame / 5);
  return (
    <group>
      {/* fila de ocho vasos */}
      {v > 0.02 &&
        Array.from({ length: 8 }, (_, i) => (
          <Vaso key={i} x={-2.8 + i * 0.8} lleno={clamp01(v * 8 - i)} />
        ))}
      {/* tanque de agua total */}
      {t > 0.02 && (
        <group position={[0, 0, 0]}>
          <mesh position={[0, bebida / 2, 0]} castShadow>
            <cylinderGeometry args={[1.5, 1.5, Math.max(bebida, 0.01), 40]} />
            <meshStandardMaterial color="#1f6fd6" emissive="#1250a8" emissiveIntensity={0.5} roughness={0.5} />
          </mesh>
          {c > 0.02 && (
            <mesh position={[0, bebida + comida / 2, 0]} castShadow>
              <cylinderGeometry args={[1.5, 1.5, Math.max(comida, 0.01), 40]} />
              <meshStandardMaterial color="#3fc21e" emissive="#2a8f12" emissiveIntensity={0.6} roughness={0.5} />
            </mesh>
          )}
          {/* aro del borde superior: marca el tope del tanque */}
          <mesh position={[0, ALTO, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.5, 0.05, 10, 48]} />
            <meshStandardMaterial color="#9fb8ff" emissive="#9fb8ff" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
      {/* gota de sed */}
      {e.sed > 0.02 && (
        <group position={[0, ALTO + 1.0, 0]} scale={e.sed * pulso}>
          <mesh>
            <sphereGeometry args={[0.45, 24, 18]} />
            <meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={1.3} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <coneGeometry args={[0.36, 0.7, 24]} />
            <meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={1.3} />
          </mesh>
        </group>
      )}
    </group>
  );
};
