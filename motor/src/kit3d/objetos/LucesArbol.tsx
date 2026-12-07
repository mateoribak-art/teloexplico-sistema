import React from "react";
import { Arbol } from "./Arbol";

// Dos arbolitos lado a lado: luces de siempre (izquierda, barra alta) vs led (derecha, barra baja).
// Barras en proporción cuatro a uno (Departamento de Energía de EE. UU.: led, alrededor de 75 % menos).
// `luces` 0→1 prende las dos tiras, `barras` 0→1 hace crecer las barras, `foco` -1 (izq.) .. 1 (der.) resalta uno.

export type EstadoLucesArbol = { frame: number; luces: number; barras: number; foco: number };

const ALTO_MAX = 3.2;

export const LucesArbol: React.FC<{ e: EstadoLucesArbol }> = ({ e }) => {
  const b = Math.min(1, Math.max(0, e.barras));
  const hA = ALTO_MAX * b;
  const hB = ALTO_MAX * 0.25 * b;
  return (
    <group>
      <group position={[-2.1, 0, 0]} scale={0.8}>
        <Arbol e={{ frame: e.frame, luces: e.luces, seco: 0, llama: 0, agua: 1 }} />
      </group>
      <group position={[2.1, 0, 0]} scale={0.8}>
        <Arbol e={{ frame: e.frame, luces: e.luces, seco: 0, llama: 0, agua: 1 }} />
      </group>
      {/* barras de costo: naranja (de siempre) y verde (led) */}
      <mesh position={[-3.6, hA / 2, 0.4]} castShadow>
        <boxGeometry args={[0.5, Math.max(0.001, hA), 0.5]} />
        <meshStandardMaterial color="#ff7a1a" emissive="#ff4a00" emissiveIntensity={0.25 + (e.foco < 0 ? 0.4 : 0)} roughness={0.5} />
      </mesh>
      <mesh position={[3.6, hB / 2, 0.4]} castShadow>
        <boxGeometry args={[0.5, Math.max(0.001, hB), 0.5]} />
        <meshStandardMaterial color="#3ddc84" emissive="#1fae5f" emissiveIntensity={0.25 + (e.foco > 0 ? 0.4 : 0)} roughness={0.5} />
      </mesh>
    </group>
  );
};

export const estadoPortadaLucesArbol = (): EstadoLucesArbol => ({ frame: 20, luces: 1, barras: 1, foco: 0 });
