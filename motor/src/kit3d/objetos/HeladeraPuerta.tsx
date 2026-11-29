import React from "react";

// Heladera abierta: cuerpo translúcido con estantes, la puerta (con huevero y botellas) girando en la bisagra.
// Huevos en la puerta (error) y huevos en el estante del centro (lo correcto). Sin useFrame: todo sale del frame.
// Unidades: el piso está en y = 0.

export type EstadoHeladeraPuerta = {
  frame: number;
  puerta: number; // ángulo de la puerta en radianes (0 cerrada, ~1.1 abierta)
  huevosPuerta: number; // 0..1 los huevos del huevero de la puerta
  calor: number; // 0..1 brillo cálido sobre la puerta
  cruz: number; // 0..1 cruz roja sobre la puerta
  huevosCentro: number; // 0..1 cartón en el estante del centro
  tilde: number; // 0..1 tilde verde sobre el estante
  botellas: number; // 0..1 botellas y frascos en la puerta
};

const Huevo: React.FC<{ pos: [number, number, number]; color?: string; s?: number }> = ({ pos, color = "#f2e4cf", s = 1 }) => (
  <mesh position={pos} scale={[0.11 * s, 0.145 * s, 0.11 * s]} castShadow>
    <sphereGeometry args={[1, 20, 16]} />
    <meshStandardMaterial color={color} roughness={0.55} />
  </mesh>
);

const Panel: React.FC<{ pos: [number, number, number]; size: [number, number, number]; color: string; op?: number; rough?: number }> = ({
  pos,
  size,
  color,
  op = 1,
  rough = 0.4,
}) => (
  <mesh position={pos} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={rough} transparent={op < 0.99} opacity={op} depthWrite={op >= 0.99} />
  </mesh>
);

export const HeladeraPuerta: React.FC<{ e: EstadoHeladeraPuerta }> = ({ e }) => {
  const W = 3;
  const H = 4;
  const D = 1.6;
  const huevosFila = (n: number, y: number, z: number, x0: number, paso: number, mostrar: number) =>
    Array.from({ length: n }, (_, i) => (
      <Huevo key={i} pos={[x0 + i * paso, y, z]} s={Math.max(0.001, mostrar)} color={i % 2 ? "#e9d3b4" : "#f2e4cf"} />
    ));

  return (
    <group position={[0, 0, 0]}>
      {/* cuerpo: fondo, lados, techo, base */}
      <Panel pos={[0, H / 2, -D / 2]} size={[W, H, 0.1]} color="#dfe9f2" rough={0.5} />
      <Panel pos={[-W / 2, H / 2, 0]} size={[0.1, H, D]} color="#c9d6e2" op={0.55} />
      <Panel pos={[W / 2, H / 2, 0]} size={[0.1, H, D]} color="#c9d6e2" op={0.55} />
      <Panel pos={[0, H, 0]} size={[W + 0.1, 0.1, D]} color="#c9d6e2" op={0.7} />
      <Panel pos={[0, 0.05, 0]} size={[W + 0.1, 0.1, D]} color="#aebccb" />
      {/* estantes de vidrio */}
      {[1.15, 2.15, 3.15].map((y) => (
        <Panel key={y} pos={[0, y, 0]} size={[W - 0.1, 0.05, D - 0.1]} color="#9fdcff" op={0.35} rough={0.1} />
      ))}
      {/* luz interior fría */}
      <mesh position={[0, 2.1, -0.2]}>
        <boxGeometry args={[W - 0.2, H - 0.3, D - 0.3]} />
        <meshBasicMaterial color="#58c8ff" transparent opacity={0.07} depthWrite={false} />
      </mesh>

      {/* cartón en el estante del centro (y = 2.15) */}
      {e.huevosCentro > 0.01 && (
        <group position={[0, 2.18, -0.1]} scale={0.001 + e.huevosCentro}>
          <Panel pos={[0, 0.02, 0]} size={[1.9, 0.08, 0.6]} color="#c9b79a" rough={0.85} />
          {huevosFila(6, 0.17, 0.12, -0.75, 0.3, 1)}
          {huevosFila(6, 0.17, -0.12, -0.75, 0.3, 1)}
        </group>
      )}
      {e.tilde > 0.01 && (
        <group position={[0, 2.95, 0.6]} scale={e.tilde * 0.55}>
          <mesh position={[-0.28, -0.12, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.6, 0.22, 0.1]} />
            <meshBasicMaterial color="#58d68d" />
          </mesh>
          <mesh position={[0.2, 0.1, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.1, 0.22, 0.1]} />
            <meshBasicMaterial color="#58d68d" />
          </mesh>
        </group>
      )}

      {/* puerta: bisagra a la izquierda, gira hacia la cámara */}
      <group position={[-W / 2 - 0.05, 0, D / 2]} rotation={[0, -e.puerta, 0]}>
        <Panel pos={[W / 2 + 0.05, H / 2, 0]} size={[W + 0.1, H, 0.14]} color="#eef3f8" rough={0.35} />
        {/* repisa del huevero y repisas de botellas (hacia adentro de la heladera: z negativo) */}
        <Panel pos={[W / 2 + 0.05, 2.3, -0.22]} size={[W - 0.3, 0.06, 0.32]} color="#bfe6ff" op={0.6} rough={0.1} />
        <Panel pos={[W / 2 + 0.05, 1.3, -0.22]} size={[W - 0.3, 0.06, 0.32]} color="#bfe6ff" op={0.6} rough={0.1} />
        <Panel pos={[W / 2 + 0.05, 3.3, -0.22]} size={[W - 0.3, 0.06, 0.32]} color="#bfe6ff" op={0.6} rough={0.1} />
        {/* huevos en la repisa del medio (el error) */}
        {huevosFila(6, 2.43, -0.22, 0.5, 0.3, e.huevosPuerta)}
        {/* botellas y frascos */}
        {e.botellas > 0.01 && (
          <group scale={0.001 + e.botellas}>
            {[0.45, 0.95, 1.45, 2.15].map((x, i) => (
              <mesh key={i} position={[x, 3.3 + 0.03 + 0.28, -0.22]} castShadow>
                <cylinderGeometry args={[0.1, 0.13, 0.56, 16]} />
                <meshStandardMaterial color={["#3fa86a", "#d9a441", "#c8503f", "#4a8fd9"][i]} roughness={0.3} />
              </mesh>
            ))}
            {[0.6, 1.2, 1.9, 2.4].map((x, i) => (
              <mesh key={i} position={[x, 1.3 + 0.03 + 0.15, -0.22]} castShadow>
                <cylinderGeometry args={[0.15, 0.15, 0.3, 16]} />
                <meshStandardMaterial color={["#c8503f", "#d9a441", "#8a4fb0", "#3fa86a"][i]} roughness={0.35} />
              </mesh>
            ))}
          </group>
        )}
        {/* brillo cálido: se mueve la temperatura */}
        {e.calor > 0.01 && (
          <mesh position={[W / 2 + 0.05, H / 2, -0.12]}>
            <boxGeometry args={[W + 0.1, H, 0.06]} />
            <meshBasicMaterial color="#ff8a4a" transparent opacity={0.28 * e.calor * (0.8 + 0.2 * Math.sin(e.frame / 5))} depthWrite={false} />
          </mesh>
        )}
        {/* cruz roja sobre la puerta */}
        {e.cruz > 0.01 && (
          <group position={[W / 2 + 0.05, 2.9, -0.45]} scale={e.cruz * 0.55}>
            {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
              <mesh key={i} rotation={[0, 0, a]}>
                <boxGeometry args={[1.5, 0.22, 0.1]} />
                <meshBasicMaterial color="#ff5a4a" />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
};

export const estadoPortadaHeladeraPuerta = (): EstadoHeladeraPuerta => ({
  frame: 0,
  puerta: 1.0,
  huevosPuerta: 1,
  calor: 0.8,
  cruz: 1,
  huevosCentro: 1,
  tilde: 1,
  botellas: 0,
});
