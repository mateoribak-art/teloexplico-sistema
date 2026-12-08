import React from "react";

// Perro sentado a la izquierda y, a la derecha, cuatro barras (años de perro 1..4) con la edad humana
// acumulada según la guía AVMA para un perro mediano (15, 24, 29, 34). Detrás, barras fantasma rojas
// con la cuenta del mito (x7: 7, 14, 21, 28). Todo sale del frame. Piso en y = 0.

export type EstadoPerroEdad = {
  frame: number;
  mito: number; // 0..1 aparecen las barras rojas del x7
  b1: number; // 0..1 crece cada barra verde
  b2: number;
  b3: number;
  b4: number;
  resalta: number; // 0..1 brilla la 4.ª barra (perro de cuatro años)
  ladra: number; // 0..1 el perro se mueve (cola y cabeza)
};

export const PerroEdadVacio: EstadoPerroEdad = { frame: 0, mito: 0, b1: 0, b2: 0, b3: 0, b4: 0, resalta: 0, ladra: 0 };

const ESC = 0.085; // alto por año humano
const HUMANO = [15, 24, 29, 34];
const MITO = [7, 14, 21, 28];
const X0 = -0.9;
const DX = 0.95;

const Elipse: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number] }> = ({ p, s, c, r }) => (
  <mesh position={p} scale={s} rotation={r} castShadow>
    <sphereGeometry args={[1, 24, 18]} />
    <meshStandardMaterial color={c} roughness={0.85} />
  </mesh>
);

const Barra: React.FC<{ i: number; t: number; resalta: number }> = ({ i, t, resalta }) => {
  if (t < 0.01) return null;
  const h = HUMANO[i] * ESC * t;
  return (
    <mesh position={[X0 + i * DX, h / 2, 0.3]} castShadow>
      <boxGeometry args={[0.7, h, 0.7]} />
      <meshStandardMaterial
        color="#3ddc84"
        emissive="#3ddc84"
        emissiveIntensity={0.15 + 0.7 * (i === 3 ? resalta : 0)}
        roughness={0.45}
      />
    </mesh>
  );
};

export const PerroEdad: React.FC<{ e: EstadoPerroEdad }> = ({ e }) => {
  const f = e.frame;
  const cola = Math.sin(f / 4) * 0.5 * (0.3 + e.ladra);
  const inclina = Math.sin(f / 16) * 0.1 * e.ladra;
  const bs = [e.b1, e.b2, e.b3, e.b4];
  return (
    <group>
      {/* piso de la escena */}
      <mesh position={[1.4, -0.06, 0.2]} receiveShadow>
        <boxGeometry args={[8, 0.1, 3.6]} />
        <meshStandardMaterial color="#1c2a4a" roughness={0.8} />
      </mesh>

      {/* perro sentado, de frente */}
      <group position={[-2.9, 0, 0.2]} scale={0.85}>
        <Elipse p={[0, 1.15, 0]} s={[1.0, 1.25, 0.85]} c="#c9955a" />
        <Elipse p={[0, 0.95, 0.45]} s={[0.6, 0.9, 0.35]} c="#f1dcb8" />
        <mesh position={[-0.42, 0.55, 0.55]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 1.1, 18]} />
          <meshStandardMaterial color="#c9955a" roughness={0.85} />
        </mesh>
        <mesh position={[0.42, 0.55, 0.55]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 1.1, 18]} />
          <meshStandardMaterial color="#c9955a" roughness={0.85} />
        </mesh>
        <Elipse p={[-0.42, 0.08, 0.72]} s={[0.3, 0.14, 0.4]} c="#f1dcb8" />
        <Elipse p={[0.42, 0.08, 0.72]} s={[0.3, 0.14, 0.4]} c="#f1dcb8" />
        <group position={[0.9, 0.35, -0.5]} rotation={[0, 0, cola]}>
          <Elipse p={[0.3, 0.15, 0]} s={[0.55, 0.14, 0.14]} c="#b07a42" r={[0, 0, 0.3]} />
        </group>
        <group position={[0, 2.5, 0.25]} rotation={[0, 0, inclina]}>
          <Elipse p={[0, 0, 0]} s={[0.72, 0.66, 0.66]} c="#c9955a" />
          <Elipse p={[0, -0.18, 0.52]} s={[0.4, 0.3, 0.38]} c="#f1dcb8" />
          <Elipse p={[0, -0.02, 0.88]} s={[0.15, 0.11, 0.1]} c="#1b1b22" />
          <Elipse p={[-0.26, 0.14, 0.58]} s={[0.1, 0.12, 0.06]} c="#1b1b22" />
          <Elipse p={[0.26, 0.14, 0.58]} s={[0.1, 0.12, 0.06]} c="#1b1b22" />
          <Elipse p={[-0.68, 0.0, -0.05]} s={[0.2, 0.5, 0.3]} c="#8c5a2b" r={[0, 0, 0.25]} />
          <Elipse p={[0.68, 0.0, -0.05]} s={[0.2, 0.5, 0.3]} c="#8c5a2b" r={[0, 0, -0.25]} />
          <Elipse p={[0.0, -0.46, 0.66]} s={[0.1, 0.18, 0.06]} c="#ef7b8c" />
        </group>
      </group>

      {/* barras fantasma del mito x7 (rojas, detrás) */}
      {e.mito > 0.01 &&
        MITO.map((m, i) => {
          const h = m * ESC * e.mito;
          return (
            <mesh key={i} position={[X0 + i * DX, h / 2, -0.9]}>
              <boxGeometry args={[0.7, h, 0.4]} />
              <meshStandardMaterial color="#ff4a4a" transparent opacity={0.45} roughness={0.5} emissive="#ff2a2a" emissiveIntensity={0.25} />
            </mesh>
          );
        })}

      {/* barras de la guía AVMA (verdes) */}
      {bs.map((t, i) => (
        <Barra key={i} i={i} t={t} resalta={e.resalta} />
      ))}
    </group>
  );
};

export const estadoPortadaPerroEdad = (): EstadoPerroEdad => ({
  frame: 0,
  mito: 1,
  b1: 1,
  b2: 1,
  b3: 1,
  b4: 1,
  resalta: 0.6,
  ladra: 0,
});
