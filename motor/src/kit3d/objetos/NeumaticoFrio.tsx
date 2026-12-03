import React from "react";

// Neumático de frente, translúcido, con moléculas de aire adentro, manómetro y luz ámbar del tablero.
// `frio` 0→1: el neumático se enfría (tinte azul) y las moléculas se mueven más lento.
// `aire` 0→1: el neumático se vuelve translúcido y aparecen las moléculas.
// `psi` 0→1: la aguja baja (0 = presión llena, 1 = baja). `luz` 0→1: se prende la luz ámbar.
// `sticker` 0→1: aparece la etiqueta de la puerta del conductor.

export type EstadoNeumatico = {
  frame: number;
  frio: number;
  aire: number;
  psi: number;
  luz: number;
  sticker: number;
};

const N = 22;
const MOLS = Array.from({ length: N }, (_, i) => ({
  fase: (i / N) * Math.PI * 2,
  vel: 0.9 + ((i * 37) % 10) / 12,
  dr: (((i * 53) % 10) / 10 - 0.5) * 0.55,
  dz: (((i * 29) % 10) / 10 - 0.5) * 0.55,
}));

const cl = (v: number) => Math.min(1, Math.max(0, v));

export const NeumaticoFrio: React.FC<{ e: EstadoNeumatico }> = ({ e }) => {
  const frio = cl(e.frio);
  const aire = cl(e.aire);
  const psi = cl(e.psi);
  const luz = cl(e.luz);
  const st = cl(e.sticker);
  const t = e.frame / 30;
  const pulso = 0.6 + 0.4 * Math.sin(e.frame / 4);
  const aguja = -0.9 + psi * 1.1; // radianes respecto de la vertical (hacia la izquierda = baja)
  return (
    <group position={[0, 0, 0]}>
      <group position={[0, 1.0, 0]} scale={0.6}>
      {/* neumático */}
      <mesh castShadow>
        <torusGeometry args={[1.3, 0.55, 28, 64]} />
        <meshStandardMaterial
          key={aire > 0.05 ? "t" : "o"}
          color={frio > 0.5 ? "#4a6a8f" : "#262a33"}
          roughness={0.85}
          transparent={aire > 0.05}
          opacity={aire > 0.05 ? 1 - 0.7 * aire : 1}
          depthWrite={aire <= 0.05}
        />
      </mesh>
      {/* llanta */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.5, 40]} />
        <meshStandardMaterial color="#b9c2cf" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.06, 24]} />
        <meshStandardMaterial color="#6d7787" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* moléculas de aire */}
      {aire > 0.05 &&
        MOLS.map((m, i) => {
          const vel = m.vel * (1 - 0.75 * frio);
          const a = m.fase + t * vel * 1.6;
          const r = 1.3 + m.dr;
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, m.dz]} scale={aire}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshStandardMaterial color={frio > 0.5 ? "#8fd0ff" : "#ffd27a"} emissive={frio > 0.5 ? "#4fb0ff" : "#ff9d2a"} emissiveIntensity={0.7} />
            </mesh>
          );
        })}
      </group>
      {/* manómetro */}
      <group position={[0.95, -0.55, 0.3]} scale={0.001 + aire * 0.6}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.7, 0.7, 0.14, 36]} />
          <meshStandardMaterial color="#e9edf3" roughness={0.35} />
        </mesh>
        {[-0.9, -0.45, 0, 0.45, 0.9].map((a, i) => (
          <mesh key={i} position={[Math.sin(a) * 0.52, Math.cos(a) * 0.52, 0.09]} rotation={[0, 0, -a]}>
            <boxGeometry args={[0.04, 0.12, 0.02]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        ))}
        <group position={[0, 0, 0.1]} rotation={[0, 0, aguja]}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[0.06, 0.55, 0.03]} />
            <meshStandardMaterial color="#e53b4a" emissive="#e53b4a" emissiveIntensity={0.4} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.12]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
      {/* luz ámbar del tablero */}
      {luz > 0.01 && (
        <group position={[-0.95, -0.55, 0.3]} scale={luz * 0.6}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 0.12, 36]} />
            <meshStandardMaterial color="#f0b429" emissive="#f0b429" emissiveIntensity={0.5 + pulso * 0.8} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.08, 0.08]}>
            <boxGeometry args={[0.1, 0.3, 0.03]} />
            <meshStandardMaterial color="#1b1b1b" />
          </mesh>
          <mesh position={[0, -0.22, 0.08]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color="#1b1b1b" />
          </mesh>
        </group>
      )}
      {/* etiqueta de la puerta */}
      {st > 0.01 && (
        <group position={[0, -0.55, 0.3]} scale={st * 0.8}>
          <mesh>
            <boxGeometry args={[1.3, 0.9, 0.06]} />
            <meshStandardMaterial color="#f3efe2" roughness={0.6} />
          </mesh>
          {[0.25, 0.05, -0.15].map((y, i) => (
            <mesh key={i} position={[-0.1 + (i === 2 ? 0.15 : 0), y, 0.05]}>
              <boxGeometry args={[i === 2 ? 0.7 : 0.9, 0.07, 0.01]} />
              <meshStandardMaterial color="#555" />
            </mesh>
          ))}
          <mesh position={[0.35, -0.15, 0.05]}>
            <boxGeometry args={[0.3, 0.14, 0.01]} />
            <meshStandardMaterial color="#35c46a" emissive="#35c46a" emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
};
