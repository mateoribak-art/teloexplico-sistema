import React from "react";

// Secadora de frente. El filtro de pelusa sale por arriba (`filtro` 0→1), la pelusa se acumula (`pelusa` 0→1),
// el aire caliente sube (`calor` 0→1, brillo rojo en la puerta y el filtro), `limpio` 0→1 saca la pelusa,
// `tubo` 0→1 muestra el caño de ventilación atrás con pelusa, `tilde` 0→1 tilde verde. `frame` mueve el tambor.

export type EstadoSecadora = {
  frame: number;
  filtro: number;
  pelusa: number;
  calor: number;
  limpio: number;
  tubo: number;
  tilde: number;
};

export const SecadoraVacio: EstadoSecadora = { frame: 0, filtro: 0, pelusa: 0, calor: 0, limpio: 0, tubo: 0, tilde: 0 };

const cl = (v: number) => Math.min(1, Math.max(0, v));

const BOLITAS: [number, number, number][] = [
  [-0.4, 0.1, 0.18], [-0.15, 0.14, -0.1], [0.1, 0.12, 0.2], [0.35, 0.1, -0.12], [-0.3, 0.16, -0.22],
  [0.0, 0.18, 0.02], [0.4, 0.14, 0.15], [-0.05, 0.1, -0.25], [0.22, 0.17, 0.0], [-0.45, 0.12, 0.0],
];

export const Secadora: React.FC<{ e: EstadoSecadora }> = ({ e }) => {
  const filtro = cl(e.filtro);
  const pelusa = cl(e.pelusa) * (1 - cl(e.limpio));
  const calor = cl(e.calor);
  const tubo = cl(e.tubo);
  const tilde = cl(e.tilde);
  const giro = e.frame / 9;
  const fy = 2.72 + filtro * 1.1;
  return (
    <group>
      {/* cuerpo */}
      <mesh position={[0, 1.3, 0]} castShadow>
        <boxGeometry args={[2.4, 2.6, 2.0]} />
        <meshStandardMaterial color="#e8ecf2" roughness={0.45} />
      </mesh>
      {/* panel de control */}
      <mesh position={[0, 2.38, 1.01]}>
        <boxGeometry args={[2.4, 0.4, 0.04]} />
        <meshStandardMaterial color="#c9d0dc" roughness={0.5} />
      </mesh>
      <mesh position={[0.75, 2.38, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.06, 24]} />
        <meshStandardMaterial color="#5b6475" roughness={0.4} />
      </mesh>
      {/* ranura del filtro */}
      <mesh position={[0, 2.62, 0.3]}>
        <boxGeometry args={[1.3, 0.02, 0.9]} />
        <meshStandardMaterial color="#2c3140" />
      </mesh>
      {/* puerta: aro + vidrio */}
      <mesh position={[0, 1.2, 1.02]}>
        <torusGeometry args={[0.72, 0.1, 16, 48]} />
        <meshStandardMaterial color="#aab3c2" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.2, 1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.05, 40]} />
        <meshStandardMaterial color="#2a3550" roughness={0.2} transparent opacity={0.85} emissive="#ff4a2a" emissiveIntensity={calor * 0.9} />
      </mesh>
      {/* ropa girando */}
      <group position={[0, 1.2, 0.95]} rotation={[0, 0, giro]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0.32 * Math.cos(i * 2.1), 0.32 * Math.sin(i * 2.1), 0]}>
            <boxGeometry args={[0.32, 0.22, 0.04]} />
            <meshStandardMaterial color={["#5fd2ff", "#ffb23d", "#7be08a"][i]} roughness={0.8} />
          </mesh>
        ))}
      </group>
      {/* filtro de pelusa */}
      <group position={[0, fy, 0.3]}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.05, 0.8]} />
          <meshStandardMaterial color="#6b7488" roughness={0.6} emissive="#ff4a2a" emissiveIntensity={calor * 0.5} />
        </mesh>
        {pelusa > 0.02 &&
          BOLITAS.map((b, i) => (
            <mesh key={i} position={[b[0], 0.04 + b[1] * pelusa * 0.6, b[2]]} scale={[1, 0.55 + pelusa * 0.6, 1]}>
              <sphereGeometry args={[0.1 + pelusa * 0.17, 12, 12]} />
              <meshStandardMaterial color="#aeb2b8" roughness={1} />
            </mesh>
          ))}
      </group>
      {/* caño de ventilación atrás, con pelusa adentro */}
      {tubo > 0.01 && (
        <group position={[1.6, 1.0, -0.2]} rotation={[0, 0, 0]}>
          <mesh position={[0, 0.8 * tubo - 0.8, 0]} rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 1.6 * tubo, 24, 1, true]} />
            <meshStandardMaterial color="#9aa3b4" roughness={0.5} metalness={0.5} side={2} transparent opacity={0.55} />
          </mesh>
          {[-0.3, 0.0, 0.3, 0.55].map((y, i) => (
            <mesh key={i} position={[0.03 * (i % 2 ? 1 : -1), y, 0]} scale={[1, 0.6, 1]}>
              <sphereGeometry args={[0.18 * tubo * (1 - cl(e.limpio)), 10, 10]} />
              <meshStandardMaterial color="#aeb2b8" roughness={1} />
            </mesh>
          ))}
          <mesh position={[-0.9, -0.8, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 1.2 * tubo, 12]} />
            <meshStandardMaterial color="#9aa3b4" roughness={0.5} metalness={0.5} />
          </mesh>
        </group>
      )}
      {/* tilde */}
      {tilde > 0.01 && (
        <group position={[0, 3.9, 0.3]} scale={[tilde, tilde, tilde]}>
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
