import React from "react";

// Pileta de lona de 3 m de ancho (radio 1,5 unidades = 1,5 m) con medio metro de agua, y debajo
// 175 bidones de 20 litros (grilla de 25 × 7) que se van sumando. Ilustración a escala aproximada.
// Todo sale del estado (frame), nada de useFrame. La base de la pileta está en y = BASE.

export type EstadoPiletaLona = {
  frame: number;
  pileta: number; // 0..1 aparece la pileta
  agua: number;   // 0..1 nivel de agua (1 = medio metro)
  bidones: number; // 0..1 cuántos de los 175 bidones se ven
  brillo: number;  // 0..1 resalta el agua (el peso)
};

export const N_BIDONES = 175;
const COLS = 25;
const BASE = 2.4;
const R = 1.5;
const PARED = 0.8;
const NIVEL = 0.5;
const AGUA = "#3aa7ff";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const PiletaLona: React.FC<{ e: EstadoPiletaLona }> = ({ e }) => {
  const f = e.frame;
  const p = clamp01(e.pileta);
  const a = clamp01(e.agua);
  const n = Math.round(clamp01(e.bidones) * N_BIDONES);
  const hAgua = Math.max(0.001, NIVEL * a);
  const ola = Math.sin(f / 10) * 0.012;
  const bidones = Array.from({ length: n }, (_, i) => {
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    return { x: (c - (COLS - 1) / 2) * 0.18, y: 0.12 + r * 0.25, i };
  });
  return (
    <group>
      {/* pileta */}
      <group position={[0, BASE, 0]} scale={[0.001 + p, 0.001 + p, 0.001 + p]}>
        {/* piso de la pileta */}
        <mesh position={[0, -0.02, 0]} receiveShadow>
          <cylinderGeometry args={[R + 0.05, R + 0.05, 0.04, 56]} />
          <meshStandardMaterial color="#1d4a78" roughness={0.7} />
        </mesh>
        {/* pared de lona (abierta arriba, doble cara) */}
        <mesh position={[0, PARED / 2, 0]} castShadow>
          <cylinderGeometry args={[R, R, PARED, 56, 1, true]} />
          <meshStandardMaterial color="#e8edf7" roughness={0.55} side={2} transparent opacity={0.3} depthWrite={false} />
        </mesh>
        {/* aro superior */}
        <mesh position={[0, PARED, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R, 0.06, 12, 56]} />
          <meshStandardMaterial color="#ff7a1a" emissive="#ff7a1a" emissiveIntensity={0.25} roughness={0.5} />
        </mesh>
        {/* agua */}
        <mesh position={[0, hAgua / 2 + ola, 0]}>
          <cylinderGeometry args={[R - 0.03, R - 0.03, hAgua, 56]} />
          <meshStandardMaterial
            color={AGUA}
            emissive={AGUA}
            emissiveIntensity={0.15 + 0.5 * clamp01(e.brillo)}
            transparent
            opacity={0.8}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* bidones de 20 litros */}
      {bidones.map(({ x, y, i }) => (
        <group key={i} position={[x, y, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.2, 14]} />
            <meshStandardMaterial color={AGUA} emissive={AGUA} emissiveIntensity={0.25} roughness={0.3} transparent opacity={0.92} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.05, 10]} />
            <meshStandardMaterial color="#e8edf7" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const estadoPortadaPileta = (): EstadoPiletaLona => ({ frame: 20, pileta: 1, agua: 1, bidones: 1, brillo: 0.6 });
