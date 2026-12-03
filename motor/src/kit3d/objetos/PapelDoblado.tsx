import React from "react";

// Pila de una hoja doblada n veces: el grosor se duplica en cada doblez (0,1 mm × 2^n).
// Escala lineal: con n = 42 la pila mide H (≈ 440.000 km) y la Luna queda al 87 % (384.400 km).
// Ilustración. Todo sale del estado (frame), nada de useFrame.

export type EstadoPapel = {
  frame: number;
  n: number;      // 0..42 dobleces (continuo)
  tierra: number; // 0..1 aparece la Tierra abajo
  luna: number;   // 0..1 aparece la Luna y su línea
};

const H = 5.0;               // alto de la pila con 42 dobleces
const LUNA = H * (384400 / 439805);
const BASE = 3.2;           // dónde apoya la pila

export const alturaPila = (n: number) => Math.max(0.035, H * Math.pow(2, n - 42));

export const PapelDoblado: React.FC<{ e: EstadoPapel }> = ({ e }) => {
  const h = alturaPila(e.n);
  const pasa = Math.min(1, Math.max(0, e.n - 41)); // 0 -> 1 cuando supera la Luna
  const t = Math.min(1, Math.max(0, e.tierra));
  const l = Math.min(1, Math.max(0, e.luna));
  return (
    <group position={[0, BASE, 0]}>
      {/* Tierra */}
      {t > 0.01 && (
        <mesh position={[0, -0.4, 0]} scale={[t, t, t]} castShadow>
          <sphereGeometry args={[0.75, 40, 28]} />
          <meshStandardMaterial color="#2d6cdf" emissive="#1c3f8f" emissiveIntensity={0.4} roughness={0.6} />
        </mesh>
      )}
      {/* pila de hojas */}
      <mesh position={[0, 0.35 + h / 2, 0]} castShadow>
        <boxGeometry args={[0.9, h, 0.9]} />
        <meshStandardMaterial color="#ff7a1a" emissive="#ff7a1a" emissiveIntensity={0.3 + 0.3 * pasa} roughness={0.5} />
      </mesh>
      {/* Luna y su línea de altura */}
      {l > 0.01 && (
        <group position={[0, 0.35 + LUNA, 0]} scale={[l, l, l]}>
          <mesh position={[2.2, 0, 0]} castShadow>
            <sphereGeometry args={[0.6, 40, 28]} />
            <meshStandardMaterial color="#d6dcec" emissive="#d6dcec" emissiveIntensity={0.25 + 0.5 * pasa} roughness={0.9} />
          </mesh>
          <mesh position={[1.1, 0, 0]}>
            <boxGeometry args={[2.2, 0.03, 0.03]} />
            <meshBasicMaterial color="#8d97b5" />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaPapel = (): EstadoPapel => ({ frame: 20, n: 42, tierra: 1, luna: 1 });
