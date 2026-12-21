import React from "react";

// Cinco columnas (Chile 18, Brasil 19, Colombia 19, México 20, Argentina 21): la altura es la hora del pico de cena.
// Sobre cada columna, un reloj con las agujas en esa hora y un plato. Piso en y = 0. Todo sale del estado.

export type EstadoHoraCena = {
  frame: number;
  chile: number; // 0..1 crece la columna
  brasil: number;
  colombia: number;
  mexico: number;
  argentina: number;
  resalta: number; // 0..1 brilla la de Argentina
};

export const HoraCenaVacio: EstadoHoraCena = { frame: 0, chile: 0, brasil: 0, colombia: 0, mexico: 0, argentina: 0, resalta: 0 };

const ESC = 0.38; // alto por hora (desde las 12)
const PAISES = [
  { id: "chile", hora: 18, x: -3.6, color: "#5b7bd6" },
  { id: "brasil", hora: 19, x: -1.8, color: "#4fa87a" },
  { id: "colombia", hora: 19, x: 0, color: "#d6b35b" },
  { id: "mexico", hora: 20, x: 1.8, color: "#c0694f" },
  { id: "argentina", hora: 21, x: 3.6, color: "#ffb23e" },
] as const;

const Reloj: React.FC<{ hora: number; t: number; y: number; x: number }> = ({ hora, t, y, x }) => {
  if (t < 0.15) return null;
  const aHora = -(((hora % 12) / 12) * Math.PI * 2);
  const s = Math.min(1, (t - 0.15) * 2);
  return (
    <group position={[x, y + 0.75, 0.95]} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.65, 0.65, 0.12, 36]} />
        <meshStandardMaterial color="#f4f1e8" roughness={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
        <cylinderGeometry args={[0.7, 0.7, 0.1, 36]} />
        <meshStandardMaterial color="#222a3d" roughness={0.6} />
      </mesh>
      {/* aguja de la hora */}
      <group position={[0, 0, 0.09]} rotation={[0, 0, aHora]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.07, 0.4, 0.04]} />
          <meshStandardMaterial color="#c8352b" />
        </mesh>
      </group>
      {/* aguja de los minutos, siempre en las 12 */}
      <mesh position={[0, 0.29, 0.08]}>
        <boxGeometry args={[0.04, 0.58, 0.03]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  );
};

const Plato: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  if (t < 0.5) return null;
  return (
    <group position={[x, y + 0.04, 0.3]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.6, 0.45, 0.08, 28]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.06, 24]} />
        <meshStandardMaterial color="#e2a85a" roughness={0.8} />
      </mesh>
    </group>
  );
};

export const HoraCena: React.FC<{ e: EstadoHoraCena }> = ({ e }) => {
  return (
    <group>
      <mesh position={[0, -0.06, 0.4]} receiveShadow>
        <boxGeometry args={[9.6, 0.1, 3]} />
        <meshStandardMaterial color="#1c2a4a" roughness={0.8} />
      </mesh>
      {PAISES.map((p) => {
        const t = e[p.id];
        if (t < 0.01) return null;
        const h = (p.hora - 12) * ESC * t;
        const brillo = p.id === "argentina" ? e.resalta : 0;
        return (
          <group key={p.id}>
            <mesh position={[p.x, h / 2, 0.3]} castShadow>
              <boxGeometry args={[1.4, h, 1.1]} />
              <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.12 + 0.7 * brillo} roughness={0.45} />
            </mesh>
            <Plato x={p.x} y={h} t={t} />
            <Reloj hora={p.hora} t={t} y={h} x={p.x} />
          </group>
        );
      })}
    </group>
  );
};

export const estadoPortadaHoraCena = (): EstadoHoraCena => ({ frame: 0, chile: 1, brasil: 1, colombia: 1, mexico: 1, argentina: 1, resalta: 0.6 });
