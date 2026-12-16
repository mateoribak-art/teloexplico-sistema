import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Teléfono público de ficha (cospel): cuerpo con ranura, tubo colgado, luz de línea, una ficha que cae.
// Todo sale del frame (nada de useFrame).

export type EstadoFicha = {
  frame: number;
  /** 0..1: aparece el teléfono */
  tel: number;
  /** 0..1: aparece la ficha grande que gira a un costado */
  grande: number;
  /** 0..1: la ficha chica cae hasta la ranura */
  cae: number;
  /** 0..1: se enciende la luz verde (línea abierta) */
  linea: number;
  /** 0..1: se enciende la lamparita de la idea */
  idea: number;
  /** 0..1: signos de duda */
  duda: number;
};

export const FichaVacio: EstadoFicha = { frame: 0, tel: 1, grande: 0, cae: 0, linea: 0, idea: 0, duda: 0 };

const Ficha: React.FC<{ r: number }> = ({ r }) => (
  <group rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[r, r, r * 0.22, 36]} />
      <meshStandardMaterial color="#d9a431" metalness={0.8} roughness={0.3} emissive="#6b4a08" emissiveIntensity={0.5} />
    </mesh>
    <mesh position={[0, r * 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[r * 0.62, r * 0.07, 10, 36]} />
      <meshStandardMaterial color="#ffd86b" metalness={0.8} roughness={0.25} emissive="#a0720f" emissiveIntensity={0.5} />
    </mesh>
    <mesh position={[0, r * 0.12, 0]}>
      <boxGeometry args={[r * 0.12, r * 0.04, r * 0.9]} />
      <meshStandardMaterial color="#8a6410" metalness={0.7} roughness={0.4} />
    </mesh>
  </group>
);

export const FichaTelefono: React.FC<{ e: EstadoFicha }> = ({ e }) => {
  const f = e.frame;
  const cuerpo = useMemo(() => new RoundedBoxGeometry(2.4, 3.6, 1.1, 4, 0.14), []);
  const s = Math.max(0.001, e.tel);
  const fy = 6.4 - 3.4 * Math.min(1, e.cae);
  const fichaVisible = e.cae > 0.01 && e.cae < 0.97;
  return (
    <group>
      <group scale={s}>
        {/* cuerpo */}
        <mesh geometry={cuerpo} position={[0, 2.3, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#2f5fb8" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[1.0, 0.5, 0.8]} />
          <meshStandardMaterial color="#1a2a4c" roughness={0.6} />
        </mesh>
        {/* ranura */}
        <mesh position={[0.55, 3.4, 0.56]}>
          <boxGeometry args={[0.7, 0.1, 0.06]} />
          <meshStandardMaterial color="#05080f" />
        </mesh>
        {/* disco de marcar (botones) */}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-0.6 + (i % 3) * 0.6, 2.35 - Math.floor(i / 3) * 0.5, 0.58]}>
            <cylinderGeometry args={[0.17, 0.17, 0.08, 16]} />
            <meshStandardMaterial color="#e8e1d0" roughness={0.5} />
          </mesh>
        ))}
        {/* luz de línea */}
        <mesh position={[-0.6, 3.4, 0.58]}>
          <sphereGeometry args={[0.15, 16, 12]} />
          <meshStandardMaterial
            color={e.linea > 0.5 ? "#4cff7a" : "#1d2a22"}
            emissive={e.linea > 0.5 ? "#4cff7a" : "#000000"}
            emissiveIntensity={e.linea > 0.5 ? 1.2 : 0}
          />
        </mesh>
        {/* tubo colgado */}
        <mesh position={[-1.45, 2.6, 0.2]} rotation={[0, 0, 0]} castShadow>
          <capsuleGeometry args={[0.16, 1.5, 8, 14]} />
          <meshStandardMaterial color="#10162a" roughness={0.5} />
        </mesh>
        <mesh position={[-1.45, 3.45, 0.2]}>
          <sphereGeometry args={[0.28, 14, 10]} />
          <meshStandardMaterial color="#10162a" roughness={0.5} />
        </mesh>
        <mesh position={[-1.45, 1.75, 0.2]}>
          <sphereGeometry args={[0.28, 14, 10]} />
          <meshStandardMaterial color="#10162a" roughness={0.5} />
        </mesh>
      </group>

      {/* ficha que cae por la ranura */}
      {fichaVisible && (
        <group position={[0.55, fy, 0.62]} rotation={[0, 0, Math.sin(f / 6) * 0.1]}>
          <Ficha r={0.34} />
        </group>
      )}

      {/* ficha grande que gira */}
      {e.grande > 0.02 && (
        <group position={[2.6, 2.8 + Math.sin(f / 14) * 0.12, 1.2]} scale={Math.max(0.001, e.grande)} rotation={[0, f / 14, 0]}>
          <Ficha r={1.0} />
        </group>
      )}

      {/* lamparita de la idea */}
      {e.idea > 0.02 && (
        <group position={[0, 5.6 + Math.sin(f / 10) * 0.08, 0.3]} scale={Math.max(0.001, e.idea)}>
          <mesh>
            <sphereGeometry args={[0.5, 24, 18]} />
            <meshStandardMaterial color="#ffe36b" emissive="#ffd84a" emissiveIntensity={1.1} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <cylinderGeometry args={[0.22, 0.2, 0.3, 14]} />
            <meshStandardMaterial color="#9aa3b5" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* dudas */}
      {e.duda > 0.02 &&
        [-1.6, 0, 1.6].map((x) => (
          <mesh key={x} position={[x, 5.6 + Math.sin(f / 10 + x) * 0.1, 0.3]} scale={Math.max(0.001, e.duda)}>
            <sphereGeometry args={[0.28, 16, 12]} />
            <meshStandardMaterial color="#ffd84a" emissive="#ffd84a" emissiveIntensity={0.6} />
          </mesh>
        ))}
    </group>
  );
};

export const estadoPortadaFicha = (): EstadoFicha => ({ ...FichaVacio, frame: 20, grande: 1, idea: 1 });
