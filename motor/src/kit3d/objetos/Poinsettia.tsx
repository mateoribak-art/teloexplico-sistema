import React from "react";

// Poinsettia en maceta (brácteas rojas en estrella) con una gota de savia y un medidor de tres tramos
// (mild / serious / deadly). `sav` 0→1: gotas de savia cayendo. `medidor` 0→1: aparece el medidor.
// `marca` 0→1: posición del marcador (0 = mild, 1 = deadly). `brillo` 0→1: halo rojo de "mito".

export type EstadoPoinsettia = {
  frame: number;
  sav: number;
  medidor: number;
  marca: number;
  brillo: number;
};

const BRACTEAS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2;
  const capa = i % 2;
  return { a, r: 0.55 + capa * 0.25, y: 1.5 - capa * 0.1, esc: capa ? 0.9 : 1.1 };
});

export const Poinsettia: React.FC<{ e: EstadoPoinsettia }> = ({ e }) => {
  const sav = Math.min(1, Math.max(0, e.sav));
  const med = Math.min(1, Math.max(0, e.medidor));
  const marca = Math.min(1, Math.max(0, e.marca));
  const brillo = Math.min(1, Math.max(0, e.brillo));
  return (
    <group position={[0, -0.9, 0]}>
      {/* maceta con papel dorado */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.62, 1, 32]} />
        <meshStandardMaterial color="#c9a24a" roughness={0.45} metalness={0.5} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.06, 32]} />
        <meshStandardMaterial color="#3b2a1e" roughness={1} />
      </mesh>
      {/* tallos */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.6, 12]} />
        <meshStandardMaterial color="#2f8a43" roughness={0.6} />
      </mesh>
      {/* hojas verdes abajo */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.65, 1.3, Math.sin(a) * 0.65]} rotation={[0, -a, 0.25]} scale={[0.6, 0.08, 0.28]} castShadow>
            <sphereGeometry args={[0.7, 16, 12]} />
            <meshStandardMaterial color="#2f8a43" roughness={0.55} />
          </mesh>
        );
      })}
      {/* brácteas rojas */}
      {BRACTEAS.map((b, i) => (
        <mesh key={i} position={[Math.cos(b.a) * b.r, b.y, Math.sin(b.a) * b.r]} rotation={[0, -b.a, 0.18]} scale={[0.75 * b.esc, 0.09, 0.3 * b.esc]} castShadow>
          <sphereGeometry args={[0.7, 20, 14]} />
          <meshStandardMaterial color="#d3202e" emissive="#ff2a3a" emissiveIntensity={0.15 + brillo * 0.5} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 1.58, 0]}>
        <sphereGeometry args={[0.13, 14, 14]} />
        <meshStandardMaterial color="#f3d54a" emissive="#f3d54a" emissiveIntensity={0.3} />
      </mesh>
      {/* gotas de savia */}
      {sav > 0.01 &&
        [0, 1, 2].map((i) => {
          const t = (e.frame / 45 + i / 3) % 1;
          return (
            <mesh key={i} position={[0.55 + i * 0.12, 1.45 - t * 1.2, 0.5]} scale={[0.7, 1.2, 0.7]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color="#f7f2e6" emissive="#ffffff" emissiveIntensity={0.3} transparent opacity={0.9 * sav * (1 - t * 0.5)} />
            </mesh>
          );
        })}
      {/* medidor: mild / serious / deadly */}
      {med > 0.01 && (
        <group position={[0, 3.2, 0]} scale={[med, med, med]}>
          {[
            ["#35c46a", -0.9],
            ["#f0b429", 0],
            ["#e53b4a", 0.9],
          ].map(([c, x], i) => (
            <mesh key={i} position={[x as number, 0, 0]}>
              <boxGeometry args={[0.86, 0.22, 0.12]} />
              <meshStandardMaterial color={c as string} emissive={c as string} emissiveIntensity={0.25} roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[-0.9 + marca * 1.8, 0.28, 0.05]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.14, 0.26, 3]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};
