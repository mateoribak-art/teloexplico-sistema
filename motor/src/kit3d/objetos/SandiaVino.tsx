import React, { useMemo } from "react";
import * as THREE from "three";

// Copa de vino tinto y una porción de sandía que cae adentro; detrás, un "estómago" (bolsa) que es igual que un vaso.
// Todo sale del frame. El piso está en y = 0.

export type EstadoSandiaVino = {
  frame: number;
  cae: number; // 0 = porción al costado, 1 = adentro de la copa
  mezcla: number; // 0..1 el vino se aclara/mezcla
  estomago: number; // 0..1 aparece la bolsa del estómago
  tilde: number; // 0..1 sale el tilde verde ("no pasa nada")
};

const perfilVidrio = [
  [0.0, 0.0],
  [0.6, 0.0],
  [0.6, 0.07],
  [0.12, 0.14],
  [0.07, 0.3],
  [0.07, 1.0],
  [0.25, 1.15],
  [0.55, 1.5],
  [0.7, 2.1],
  [0.7, 2.8],
  [0.68, 2.8],
].map(([x, y]) => new THREE.Vector2(x, y));

const perfilVino = [
  [0.0, 1.15],
  [0.22, 1.15],
  [0.52, 1.5],
  [0.67, 2.0],
  [0.68, 2.3],
  [0.0, 2.3],
].map(([x, y]) => new THREE.Vector2(x, y));

const Porcion: React.FC = () => {
  const forma = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.8, 0);
    s.absarc(0, 0, 0.8, Math.PI, 0, true); // media luna
    s.lineTo(-0.8, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false });
  }, []);
  return (
    <group rotation={[0, 0, Math.PI]}>
      <mesh geometry={forma} position={[0, 0, -0.17]}>
        <meshStandardMaterial color="#ff4f5e" roughness={0.5} emissive="#ff4f5e" emissiveIntensity={0.2} />
      </mesh>
      {/* cáscara */}
      <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.36, 8]} />
        <meshStandardMaterial color="#2f8a3c" />
      </mesh>
      {[-0.4, -0.15, 0.15, 0.4].map((x, i) => (
        <mesh key={i} position={[x, -0.3 - (i % 2) * 0.15, 0.19]} scale={[0.5, 1, 0.3]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#1c1c1c" />
        </mesh>
      ))}
    </group>
  );
};

export const SandiaVino: React.FC<{ e: EstadoSandiaVino }> = ({ e }) => {
  const vidrio = useMemo(() => new THREE.LatheGeometry(perfilVidrio, 40), []);
  const liquido = useMemo(() => new THREE.LatheGeometry(perfilVino, 40), []);
  const ease = e.cae * e.cae * (3 - 2 * e.cae);
  const vino = new THREE.Color("#7a1030").lerp(new THREE.Color("#b2304f"), e.mezcla).getStyle();
  // la porción baja desde arriba a la derecha hasta quedar semi-hundida en la copa
  const px = 1.8 * (1 - ease);
  const py = 4.6 - 2.1 * ease;
  return (
    <group>
      <group position={[-0.9, 0, 0]}>
        <mesh geometry={vidrio} castShadow>
          <meshStandardMaterial color="#cfe6f5" transparent opacity={0.3} roughness={0.08} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh geometry={liquido}>
          <meshStandardMaterial color={vino} roughness={0.25} emissive={vino} emissiveIntensity={0.25} side={THREE.DoubleSide} />
        </mesh>
        <group position={[px, py, 0.1]} rotation={[0, 0, 0.3 * (1 - ease)]} scale={0.75}>
          <Porcion />
        </group>
      </group>
      {e.estomago > 0.01 && (
        <group position={[2.6, 1.7, -0.4]} scale={e.estomago}>
          <mesh scale={[1.0, 1.25, 0.7]}>
            <sphereGeometry args={[0.9, 32, 24]} />
            <meshStandardMaterial color="#f2a0a0" transparent opacity={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.35, 0]} scale={[0.85, 0.7, 0.55]}>
            <sphereGeometry args={[0.9, 28, 20]} />
            <meshStandardMaterial color={vino} roughness={0.3} emissive={vino} emissiveIntensity={0.2} />
          </mesh>
        </group>
      )}
      {e.tilde > 0.01 && (
        <group position={[0.9, 4.1, 0.5]} scale={e.tilde}>
          <mesh position={[-0.22, -0.12, 0]} rotation={[0, 0, -0.8]}>
            <boxGeometry args={[0.28, 0.1, 0.1]} />
            <meshBasicMaterial color="#6fe07a" />
          </mesh>
          <mesh position={[0.1, 0.02, 0]} rotation={[0, 0, 0.8]}>
            <boxGeometry args={[0.6, 0.1, 0.1]} />
            <meshBasicMaterial color="#6fe07a" />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaSandiaVino = (): EstadoSandiaVino => ({ frame: 0, cae: 1, mezcla: 1, estomago: 0, tilde: 0 });
