import React from "react";

// Casita con tejado y tres tableros de alerta sobre un poste: amarillo (advisory), naranja (watch), rojo (warning).
// `aviso`, `vigilancia`, `alerta` 0→1: cuánto se enciende cada tablero. `nieve` 0→1: intensidad de los copos.
// `techo` 0→1: nieve acumulada sobre el techo. `frame` mueve los copos.

export type EstadoAlertaInvierno = {
  frame: number;
  aviso: number;
  vigilancia: number;
  alerta: number;
  nieve: number;
  techo: number;
};

const cl = (v: number) => Math.min(1, Math.max(0, v));

const Tablero: React.FC<{ y: number; color: string; luz: string; v: number }> = ({ y, color, luz, v }) => (
  <group position={[0, y, 0]}>
    <mesh castShadow>
      <boxGeometry args={[1.5, 0.6, 0.14]} />
      <meshStandardMaterial color="#2c313b" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0, 0.09]} scale={[1, 1, 1]}>
      <boxGeometry args={[1.3, 0.42, 0.05]} />
      <meshStandardMaterial color={color} emissive={luz} emissiveIntensity={0.05 + 0.6 * cl(v)} roughness={0.4} transparent opacity={0.35 + 0.65 * cl(v)} />
    </mesh>
  </group>
);

export const AlertaInvierno: React.FC<{ e: EstadoAlertaInvierno }> = ({ e }) => {
  const nieve = cl(e.nieve);
  const techo = cl(e.techo);
  const n = Math.round(6 + 24 * nieve);
  return (
    <group position={[0, -0.4, 0]}>
      {/* suelo nevado */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.2, 2.6]} />
        <meshStandardMaterial color="#e8f1fa" roughness={0.9} />
      </mesh>
      {/* casita */}
      <group position={[-1.2, 0, 0]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[2.2, 1.5, 1.6]} />
          <meshStandardMaterial color="#c98f5a" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.95, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
          <boxGeometry args={[1.75, 1.75, 1.7]} />
          <meshStandardMaterial color="#5b4a6b" roughness={0.8} />
        </mesh>
        {/* nieve sobre el techo */}
        {techo > 0.02 && (
          <mesh position={[0, 1.95 + 0.14 * techo, 0]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 1]}>
            <boxGeometry args={[1.75 + 0.1, 1.75 + 0.1, 1.75 * 0.0 + 1.72]} />
            <meshStandardMaterial color="#f4faff" roughness={0.9} transparent opacity={0.9 * techo} />
          </mesh>
        )}
        {/* ventana y puerta */}
        <mesh position={[0.55, 1.0, 0.81]}>
          <boxGeometry args={[0.5, 0.45, 0.04]} />
          <meshStandardMaterial color="#ffd36b" emissive="#ffb938" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[-0.5, 0.6, 0.81]}>
          <boxGeometry args={[0.5, 0.85, 0.04]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.8} />
        </mesh>
      </group>
      {/* poste con los tres tableros */}
      <group position={[1.9, 0, 0.2]}>
        <mesh position={[0, 1.35, -0.12]} castShadow>
          <boxGeometry args={[0.12, 2.5, 0.12]} />
          <meshStandardMaterial color="#59606c" roughness={0.6} />
        </mesh>
        <Tablero y={0.95} color="#ffd23f" luz="#ffb800" v={e.aviso} />
        <Tablero y={1.65} color="#ff8a2a" luz="#ff6a00" v={e.vigilancia} />
        <Tablero y={2.35} color="#ff3b30" luz="#ff1a10" v={e.alerta} />
      </group>
      {/* copos */}
      {Array.from({ length: n }, (_, i) => {
        const t = (e.frame / (60 - 25 * nieve) + i / n) % 1;
        return (
          <mesh key={i} position={[-3 + ((i * 0.73) % 1) * 6, 3.8 - t * 3.6, -0.6 + (i % 4) * 0.5]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#bfe6ff" emissiveIntensity={0.5} transparent opacity={0.4 + 0.5 * nieve} />
          </mesh>
        );
      })}
    </group>
  );
};
