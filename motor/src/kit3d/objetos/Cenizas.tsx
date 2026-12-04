import React from "react";

// Chimenea de frente con cenizas. `brasas` 0→1: brillo naranja adentro de la pila (brasas escondidas),
// `balde` 0→1: aparece el balde metálico con tapa a la derecha, `tapa` 0→1: baja la tapa,
// `casa` 0→1: aparece una casita atrás a la izquierda con la regla de 10 pies, `dias` 0→1: puntitos de los días,
// `tilde` 0→1: tilde verde. `frame` hace titilar las brasas.

export type EstadoCenizas = {
  frame: number;
  brasas: number;
  balde: number;
  tapa: number;
  casa: number;
  dias: number;
  tilde: number;
};

export const CenizasVacio: EstadoCenizas = { frame: 0, brasas: 0, balde: 0, tapa: 0, casa: 0, dias: 0, tilde: 0 };

const cl = (v: number) => Math.min(1, Math.max(0, v));

const PILA: [number, number, number][] = [
  [-0.5, 0, 0.1], [-0.2, 0.05, -0.1], [0.1, 0.08, 0.1], [0.4, 0.04, -0.05], [-0.35, 0.1, -0.2], [0.0, 0.14, 0.0], [0.3, 0.12, 0.15],
];

export const Cenizas: React.FC<{ e: EstadoCenizas }> = ({ e }) => {
  const brasas = cl(e.brasas);
  const balde = cl(e.balde);
  const tapa = cl(e.tapa);
  const casa = cl(e.casa);
  const dias = cl(e.dias);
  const tilde = cl(e.tilde);
  const tit = 0.75 + 0.25 * Math.sin(e.frame / 4);
  return (
    <group>
      {/* chimenea: marco de ladrillo */}
      <mesh position={[0, 1.8, -0.3]} castShadow>
        <boxGeometry args={[3.6, 3.6, 0.8]} />
        <meshStandardMaterial color="#9a4a3a" roughness={0.9} />
      </mesh>
      {/* hueco oscuro */}
      <mesh position={[0, 1.15, 0.12]}>
        <boxGeometry args={[2.3, 1.9, 0.1]} />
        <meshStandardMaterial color="#1b1a1f" roughness={1} />
      </mesh>
      {/* repisa */}
      <mesh position={[0, 3.7, 0.05]}>
        <boxGeometry args={[4.0, 0.2, 1.0]} />
        <meshStandardMaterial color="#5a4030" roughness={0.7} />
      </mesh>
      {/* pila de cenizas */}
      <group position={[0, 0.3, 0.3]}>
        {PILA.map((p, i) => (
          <mesh key={i} position={[p[0], p[1] + 0.12, p[2]]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[0.32, 14, 14]} />
            <meshStandardMaterial
              color="#8a8d93"
              roughness={1}
              emissive="#ff5a1a"
              emissiveIntensity={brasas * tit * (i % 3 === 0 ? 1.2 : 0.35)}
            />
          </mesh>
        ))}
      </group>
      {/* balde metálico con tapa */}
      {balde > 0.01 && (
        <group position={[3.2, 0, 1.2]} scale={[balde, balde, balde]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.5, 0.42, 1.1, 28]} />
            <meshStandardMaterial color="#aab3c2" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.1 + (1 - tapa) * 0.9, 0]}>
            <cylinderGeometry args={[0.54, 0.54, 0.08, 28]} />
            <meshStandardMaterial color="#8c95a6" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      )}
      {/* casita atrás con regla de 10 pies */}
      {casa > 0.01 && (
        <group position={[-3.6, 0, -2.2]} scale={[casa, casa, casa]}>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[1.4, 1.2, 1.2]} />
            <meshStandardMaterial color="#d9c9a8" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.2, 0.8, 4]} />
            <meshStandardMaterial color="#6b4a3a" roughness={0.8} />
          </mesh>
        </group>
      )}
      {casa > 0.01 && (
        <mesh position={[-0.2, 0.03, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.4 * casa, 0.1]} />
          <meshStandardMaterial color="#37d67a" emissive="#37d67a" emissiveIntensity={0.8} />
        </mesh>
      )}
      {/* puntitos de los días */}
      {dias > 0.01 &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => (
          <mesh key={i} position={[-1.5 + i * 0.5, 4.2, 0.3]} scale={cl(dias * 8 - i)}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color={i < 4 ? "#ffb23d" : "#5fd2ff"} emissive={i < 4 ? "#ffb23d" : "#5fd2ff"} emissiveIntensity={0.7} />
          </mesh>
        ))}
      {/* tilde */}
      {tilde > 0.01 && (
        <group position={[0, 4.9, 0.3]} scale={[tilde, tilde, tilde]}>
          <mesh position={[-0.18, -0.08, 0]} rotation={[0, 0, -0.78]}>
            <boxGeometry args={[0.1, 0.35, 0.08]} />
            <meshStandardMaterial color="#37d67a" emissive="#37d67a" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[0.1, 0.0, 0]} rotation={[0, 0, 0.78]}>
            <boxGeometry args={[0.1, 0.6, 0.08]} />
            <meshStandardMaterial color="#37d67a" emissive="#37d67a" emissiveIntensity={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
};
