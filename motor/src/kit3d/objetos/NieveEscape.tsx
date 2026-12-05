import React, { useMemo } from "react";
import { random } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Auto de costado (atrás en -x, frente en +x) con el caño de escape tapado por nieve.
// Si el caño está tapado, el gas (CO, partículas violetas) se mete en la cabina. Todo sale del frame.

export type EstadoNieveEscape = {
  frame: number;
  nieve: number; // 0..1 nieve acumulada sobre el auto y atrás
  tapon: number; // 0..1 nieve metida en el caño (tapado)
  humo: number; // 0..1 humo gris saliendo (si no está tapado)
  co: number; // 0..1 gas violeta entrando a la cabina
  limpio: number; // 0..1 la nieve del caño se limpia
};

const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

const Rueda: React.FC<{ x: number }> = ({ x }) => (
  <mesh position={[x, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
    <cylinderGeometry args={[0.42, 0.42, 1.62, 28]} />
    <meshStandardMaterial color="#14161c" roughness={0.8} />
  </mesh>
);

export const NieveEscape: React.FC<{ e: EstadoNieveEscape }> = ({ e }) => {
  const f = e.frame;
  const gCarro = useMemo(() => caja(4.2, 0.85, 1.7, 0.2), []);
  const gCabina = useMemo(() => caja(2.2, 0.8, 1.62, 0.3), []);
  const tapado = e.tapon * (1 - e.limpio);
  return (
    <group>
      <mesh geometry={gCarro} position={[0, 0.78, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#c8cfdc" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh geometry={gCabina} position={[-0.5, 1.5, 0]}>
        <meshStandardMaterial color="#3a4a66" roughness={0.1} metalness={0.3} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {/* techo con nieve */}
      <mesh position={[-0.5, 1.93, 0]} scale={[1, 0.3 + e.nieve * 0.9, 1]}>
        <boxGeometry args={[2.1, 0.12, 1.5]} />
        <meshStandardMaterial color="#f2f7ff" roughness={0.9} />
      </mesh>
      <mesh position={[2.12, 0.85, 0.5]}>
        <boxGeometry args={[0.06, 0.14, 0.3]} />
        <meshBasicMaterial color="#fff3c0" />
      </mesh>
      <mesh position={[-2.12, 0.85, 0.5]}>
        <boxGeometry args={[0.06, 0.14, 0.3]} />
        <meshBasicMaterial color="#ff3b3b" />
      </mesh>
      <Rueda x={-1.3} />
      <Rueda x={1.3} />

      {/* caño de escape */}
      <mesh position={[-2.2, 0.38, 0.45]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.3, 14]} />
        <meshStandardMaterial color="#6d7690" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* montículo de nieve atrás, tapando el caño */}
      <mesh position={[-2.45, 0.32, 0.45]} scale={[0.4 * e.nieve + 0.001, (0.35 + 0.15 * tapado) * e.nieve + 0.001, 0.5 * e.nieve + 0.001]}>
        <sphereGeometry args={[0.7, 22, 16]} />
        <meshStandardMaterial color="#f2f7ff" roughness={0.9} />
      </mesh>
      {/* tapón de nieve en la boca del caño */}
      {tapado > 0.01 && (
        <mesh position={[-2.37, 0.38, 0.45]} scale={tapado}>
          <sphereGeometry args={[0.14, 14, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
      )}

      {/* humo gris cuando el caño está libre */}
      {e.humo > 0.02 &&
        Array.from({ length: 10 }, (_, i) => {
          const t = (f * 0.022 + i / 10) % 1;
          return (
            <mesh key={i} position={[-2.4 - t * 1.9, 0.4 + t * 0.9, 0.45 + (random(`nz${i}`) - 0.5) * 0.3]} scale={0.5 + t * 1.6}>
              <sphereGeometry args={[0.16, 12, 10]} />
              <meshBasicMaterial color="#8d97a8" transparent opacity={Math.sin(Math.PI * t) * 0.5 * e.humo} depthWrite={false} />
            </mesh>
          );
        })}

      {/* gas violeta: sale del caño tapado, rodea el auto y llena la cabina */}
      {e.co > 0.02 &&
        Array.from({ length: 22 }, (_, i) => {
          const t = (f * 0.016 + i / 22) % 1;
          const x = -2.3 + t * 1.8;
          const y = 0.4 + Math.min(1, t * 2.2) * 1.1 + (random(`cy${i}`) - 0.5) * 0.15;
          const z = 0.45 - t * 0.4 + (random(`cz${i}`) - 0.5) * 0.5;
          return (
            <mesh key={i} position={[x, y, z]} scale={0.6 + t * 0.8}>
              <sphereGeometry args={[0.12, 12, 10]} />
              <meshBasicMaterial color="#c15bff" transparent opacity={Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.8 * e.co} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};
