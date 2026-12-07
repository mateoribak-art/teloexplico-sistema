import React from "react";

// Obelisco que se va construyendo (`altura` 0→1) con un calendario de 31 casilleros que se tachan (`dias` 0→1).
// Proporciones ilustrativas, sin cifras de altura.

export type EstadoObelisco = { frame: number; altura: number; dias: number; brillo: number };

const ALTO = 5.2;
const BASE = 0.7;
const PUNTA = 0.12;

export const ObeliscoObra: React.FC<{ e: EstadoObelisco }> = ({ e }) => {
  const a = Math.min(1, Math.max(0, e.altura));
  const d = Math.min(1, Math.max(0, e.dias));
  const tronco = Math.max(0.001, ALTO * 0.9 * a);
  const radioTop = BASE + (PUNTA * 3 - BASE) * 0.9 * a;
  const conPunta = a > 0.98;
  return (
    <group position={[0, 0, 0]}>
      {/* pedestal */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[1.8, 0.3, 1.8]} />
        <meshStandardMaterial color="#9aa3b2" roughness={0.8} />
      </mesh>
      {/* fuste: tronco de pirámide de 4 lados (cilindro de 4 segmentos girado 45°) */}
      <mesh position={[0, 0.3 + tronco / 2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <cylinderGeometry args={[Math.max(0.05, radioTop), BASE, tronco, 4]} />
        <meshStandardMaterial color="#e8eaee" emissive="#ffc53d" emissiveIntensity={0.25 * e.brillo} roughness={0.6} />
      </mesh>
      {/* punta piramidal */}
      {conPunta && (
        <mesh position={[0, 0.3 + tronco + 0.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[radioTop, 0.5, 4]} />
          <meshStandardMaterial color="#f4f5f8" emissive="#ffc53d" emissiveIntensity={0.25 * e.brillo} roughness={0.5} />
        </mesh>
      )}
      {/* calendario: 31 casilleros (7 columnas), los tachados se vuelven amarillos */}
      <group position={[-3.4, 0.4, 0.2]}>
        {Array.from({ length: 31 }, (_, i) => {
          const col = i % 7;
          const fila = Math.floor(i / 7);
          const marcado = i < Math.round(d * 31);
          return (
            <mesh key={i} position={[col * 0.34, 3.4 - fila * 0.34, 0]}>
              <boxGeometry args={[0.28, 0.28, 0.06]} />
              <meshStandardMaterial
                color={marcado ? "#ffc53d" : "#3a4660"}
                emissive={marcado ? "#ffb300" : "#000000"}
                emissiveIntensity={marcado ? 0.7 : 0}
                roughness={0.6}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

export const estadoPortadaObelisco = (): EstadoObelisco => ({ frame: 20, altura: 1, dias: 1, brillo: 1 });
