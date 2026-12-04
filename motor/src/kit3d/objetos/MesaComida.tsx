import React from "react";

// Mesa de patio con tres fuentes de comida, un sol arriba y un reloj de arena de bacterias:
// los puntitos verdes se multiplican con el tiempo (ilustración, no a escala). La tapa de la mesa
// está en y = TAPA. Todo sale del estado (frame), nada de useFrame.

export type EstadoMesaComida = {
  frame: number;
  mesa: number;     // 0..1 aparece la mesa
  sol: number;      // 0..1 fuerza del sol (0 = nada)
  bacterias: number; // 0..1 cuántas se ven
  alerta: number;   // 0..1 las fuentes se tiñen de rojo (pasó el tiempo)
  guardar: number;  // 0..1 las fuentes pasan a verde (a la heladera)
};

const TAPA = 1.6;
const N = 90;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ROJO = "#ff4d4d";
const VERDE = "#3ddc84";
const ACENTO3 = "#ffb020";

// posiciones fijas de las bacterias, repartidas sobre las fuentes (pseudoaleatorio determinista)
const PUNTOS = Array.from({ length: N }, (_, i) => {
  const a = i * 2.399963;
  const rr = 0.2 + ((i * 37) % 100) / 100 * 1.75;
  return { x: Math.cos(a) * rr, z: Math.sin(a) * rr * 0.55, s: 0.035 + ((i * 13) % 7) * 0.006 };
});

const FUENTES: { x: number; z: number; color: string }[] = [
  { x: -1.1, z: 0.0, color: "#c9854a" },
  { x: 0.0, z: 0.1, color: "#e8d9a8" },
  { x: 1.1, z: -0.05, color: "#d95f4b" },
];

export const MesaComida: React.FC<{ e: EstadoMesaComida }> = ({ e }) => {
  const m = clamp01(e.mesa);
  const sol = clamp01(e.sol);
  const n = Math.round(clamp01(e.bacterias) * N);
  const al = clamp01(e.alerta);
  const gu = clamp01(e.guardar);
  const tinte = gu > 0.5 ? VERDE : al > 0.5 ? ROJO : "#ffffff";
  const emi = Math.max(al, gu) * 0.35;
  const latido = 1 + Math.sin(e.frame / 5) * 0.05 * sol;
  return (
    <group scale={[0.001 + m, 0.001 + m, 0.001 + m]}>
      {/* patas */}
      {[-1.9, 1.9].map((x) =>
        [-0.7, 0.7].map((z) => (
          <mesh key={`${x}${z}`} position={[x, TAPA / 2, z]} castShadow>
            <boxGeometry args={[0.12, TAPA, 0.12]} />
            <meshStandardMaterial color="#5b3a22" roughness={0.8} />
          </mesh>
        ))
      )}
      {/* tapa */}
      <mesh position={[0, TAPA + 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.1, 1.8]} />
        <meshStandardMaterial color="#8a5a34" roughness={0.7} />
      </mesh>
      {/* fuentes de comida */}
      {FUENTES.map((f, i) => (
        <group key={i} position={[f.x, TAPA + 0.1, f.z]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.5, 0.42, 0.12, 36]} />
            <meshStandardMaterial color="#f2f2f2" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow>
            <sphereGeometry args={[0.4, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={tinte === "#ffffff" ? f.color : tinte} emissive={tinte === "#ffffff" ? "#000000" : tinte} emissiveIntensity={emi} roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* bacterias */}
      {PUNTOS.slice(0, n).map((p, i) => (
        <mesh key={i} position={[p.x, TAPA + 0.55 + (i % 3) * 0.03, p.z]}>
          <sphereGeometry args={[p.s, 8, 8]} />
          <meshStandardMaterial color={VERDE} emissive={VERDE} emissiveIntensity={0.9} />
        </mesh>
      ))}
      {/* sol */}
      <group position={[1.9, 4.4, -1.2]} scale={[0.6 * sol * latido + 0.001, 0.6 * sol * latido + 0.001, 0.6 * sol * latido + 0.001]}>
        <mesh>
          <sphereGeometry args={[0.8, 24, 24]} />
          <meshStandardMaterial color={ACENTO3} emissive={ACENTO3} emissiveIntensity={1.2} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + e.frame / 80;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.35, 0.07, 0.07]} />
              <meshStandardMaterial color={ACENTO3} emissive={ACENTO3} emissiveIntensity={1} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

export const estadoPortadaMesa = (): EstadoMesaComida => ({ frame: 20, mesa: 1, sol: 1, bacterias: 1, alerta: 1, guardar: 0 });
