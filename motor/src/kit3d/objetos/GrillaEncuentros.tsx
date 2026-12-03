import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Grilla de 234 cuadraditos (13 × 18): cada uno es un encuentro con tu viejo.
// n = cuántos están encendidos (0..234); solo = 0..1 los apaga salvo los primeros 19; atenuar apaga todo.
// Todo sale del estado (frame), nada de useFrame.

export type EstadoGrilla = {
  frame: number;
  n: number;        // cuadraditos que ya aparecieron
  solo: number;     // 0..1 se apagan todos menos los primeros 19 (una vez por año)
  atenuar: number;  // 0..1 baja el brillo de todo
};

const COLS = 13;
const FILAS = 18;
const TOTAL = COLS * FILAS; // 234
const CELDA = 0.46;
const NARANJA = new THREE.Color("#ff7a1a");
const APAGADO = new THREE.Color("#1a2342");
const geo = new RoundedBoxGeometry(0.36, 0.36, 0.22, 3, 0.07);

const Cubo: React.FC<{ i: number; e: EstadoGrilla }> = ({ i, e }) => {
  const sale = Math.min(1, Math.max(0, e.n - i)); // aparece de a uno
  if (sale <= 0.001) return null;
  const col = i % COLS;
  const fila = Math.floor(i / COLS);
  const x = (col - (COLS - 1) / 2) * CELDA;
  const y = ((FILAS - 1) / 2 - fila) * CELDA;
  const quedan = i < 19;
  const apaga = quedan ? 0 : e.solo;
  const color = NARANJA.clone().lerp(APAGADO, apaga);
  const brillo = (0.15 + 0.55 * (1 - apaga)) * (1 - 0.6 * e.atenuar);
  const esc = (0.6 + 0.4 * sale) * (quedan ? 1 + 0.12 * e.solo : 1);
  return (
    <mesh geometry={geo} position={[x, y, 0]} scale={esc} castShadow>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} roughness={0.45} metalness={0.1} transparent opacity={sale} />
    </mesh>
  );
};

export const GrillaEncuentros: React.FC<{ e: EstadoGrilla }> = ({ e }) => (
  <group position={[0, 3.3, 0]}>
    {Array.from({ length: TOTAL }, (_, i) => (
      <Cubo key={i} i={i} e={e} />
    ))}
  </group>
);

export const estadoPortadaGrilla = (): EstadoGrilla => ({ frame: 20, n: TOTAL, solo: 0, atenuar: 0 });
export const TOTAL_ENCUENTROS = TOTAL;
