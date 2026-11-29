import React from "react";

// Cocina con horno a gas abierto (x=-2) que "calienta" el cuarto; la nube roja de monóxido llena el ambiente (`co` 0→1).
// `alarma` 0→1: aparece una alarma de CO en la pared sobre una cama (x=+4.2), con halo celeste.
// `sintomas` 0→1: pulso rojo suave sobre la cama.

export type EstadoHornoCO = { frame: number; co: number; alarma: number; sintomas: number };
export const HornoCOVacio: EstadoHornoCO = { frame: 0, co: 0, alarma: 0, sintomas: 0 };

const cl = (v: number) => Math.min(1, Math.max(0, v));

export const HornoCO: React.FC<{ e: EstadoHornoCO }> = ({ e }) => {
  const co = cl(e.co);
  const alarma = cl(e.alarma);
  const sint = cl(e.sintomas);
  const nubes = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const p = (e.frame / 100 + i / 9) % 1;
    const x = -2 + Math.sin(i * 2.1) * 0.9 + p * (i % 2 ? 1.6 : -0.4) + co * 1.2;
    return (
      <mesh key={i} position={[x, 1.1 + p * 1.5 + (i % 3) * 0.12, Math.cos(i * 1.7) * 0.6]} scale={0.4 + co * 0.5 + p * 0.3}>
        <sphereGeometry args={[0.5, 14, 14]} />
        <meshBasicMaterial color="#ff5a4a" transparent opacity={co * (0.26 - p * 0.16)} depthWrite={false} />
      </mesh>
    );
  });
  const pulso = 0.5 + 0.5 * Math.sin(e.frame * 0.25);
  return (
    <group>
      {/* piso y pared */}
      <mesh position={[1, -0.12, 0]} receiveShadow>
        <boxGeometry args={[11, 0.2, 5]} />
        <meshStandardMaterial color="#3a4660" roughness={0.95} />
      </mesh>
      <mesh position={[1, 1.5, -2.4]} castShadow>
        <boxGeometry args={[11, 3.2, 0.2]} />
        <meshStandardMaterial color="#5b6a8c" roughness={0.9} />
      </mesh>
      {/* cocina a gas: cuerpo */}
      <mesh position={[-2, 0.55, 0]} castShadow>
        <boxGeometry args={[1.8, 1.1, 1.4]} />
        <meshStandardMaterial color="#c9ced9" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* hornallas */}
      {[-0.4, 0.4].map((x, i) =>
        [-0.3, 0.3].map((z, j) => (
          <mesh key={`${i}${j}`} position={[-2 + x, 1.12, z]}>
            <cylinderGeometry args={[0.2, 0.2, 0.04, 20]} />
            <meshStandardMaterial color="#1c1f27" roughness={0.8} />
          </mesh>
        )),
      )}
      {/* interior del horno con brillo naranja */}
      <mesh position={[-2, 0.5, 0.71]}>
        <boxGeometry args={[1.4, 0.6, 0.02]} />
        <meshStandardMaterial color="#ff8a2a" emissive="#ff6a10" emissiveIntensity={1.4} />
      </mesh>
      {/* puerta abierta hacia adelante */}
      <mesh position={[-2, 0.2, 1.15]} rotation={[Math.PI / 2 - 0.1, 0, 0]} castShadow>
        <boxGeometry args={[1.4, 0.9, 0.08]} />
        <meshStandardMaterial color="#aab1c0" metalness={0.5} roughness={0.4} />
      </mesh>
      {nubes}
      {/* cama */}
      <group position={[4.2, 0, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[2.6, 0.5, 1.6]} />
          <meshStandardMaterial color="#5a78c8" roughness={0.8} />
        </mesh>
        <mesh position={[-0.9, 0.65, 0]} castShadow>
          <boxGeometry args={[0.7, 0.2, 1.1]} />
          <meshStandardMaterial color="#f1f3f8" roughness={0.9} />
        </mesh>
        {sint > 0.01 && (
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[2.9, 0.7, 1.9]} />
            <meshBasicMaterial color="#ff3b30" transparent opacity={sint * 0.18 * (0.6 + pulso * 0.4)} depthWrite={false} />
          </mesh>
        )}
        {/* alarma de CO en la pared */}
        {alarma > 0.01 && (
          <group position={[0, 1.9, -2.25]} scale={0.8 + alarma * 1.0}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.38, 0.38, 0.14, 28]} />
              <meshStandardMaterial color="#f1f3f8" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.1]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color="#5fd2ff" emissive="#2aa8e0" emissiveIntensity={1.5 + pulso} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <sphereGeometry args={[0.8, 20, 20]} />
              <meshBasicMaterial color="#5fd2ff" transparent opacity={0.1 * alarma} depthWrite={false} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
