import React from "react";

// Un antebrazo apoyado sobre una mesa (y = 0), con una zona roja de quemadura. A la izquierda flota una barra de manteca
// con una cruz roja; arriba, una canilla con un chorro de agua que cae sobre la quemadura. Un anillo en el dedo y dos ampollas.
// Todo sale del frame.

export type EstadoQuemadura = {
  frame: number;
  rojo: number; // 0..1 aparece la zona roja
  manteca: number; // 0..1 entra la manteca
  cruz: number; // 0..1 cruz roja sobre la manteca
  agua: number; // 0..1 el chorro de agua
  fresco: number; // 0..1 la quemadura se calma (de rojo fuerte a rosado)
  detalle: number; // 0..1 anillo y ampollas visibles
};

const mezcla = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

const PIEL = "#e8b48c";

export const Quemadura: React.FC<{ e: EstadoQuemadura }> = ({ e }) => {
  const f = e.frame;
  const sp = (t: number) => Math.max(0.0001, t);
  const colorQuem = mezcla([205, 25, 25], [236, 140, 130], e.fresco);
  const chorroAlto = 2.2 * e.agua;
  return (
    <group>
      {/* mesa */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[11, 0.3, 5]} />
        <meshStandardMaterial color="#2c3550" roughness={0.9} />
      </mesh>

      {/* antebrazo */}
      <mesh position={[-0.4, 0.5, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.5, 0.42, 3.6, 28]} />
        <meshStandardMaterial color={PIEL} roughness={0.6} />
      </mesh>
      {/* mano */}
      <mesh position={[1.9, 0.38, 0]} castShadow>
        <boxGeometry args={[1.1, 0.5, 1.0]} />
        <meshStandardMaterial color={PIEL} roughness={0.6} />
      </mesh>
      {[-0.36, -0.12, 0.12, 0.36].map((z, i) => (
        <mesh key={i} position={[2.75 + (i === 1 || i === 2 ? 0.1 : 0), 0.3, z]} castShadow>
          <boxGeometry args={[0.7 + (i === 1 || i === 2 ? 0.2 : 0), 0.22, 0.2]} />
          <meshStandardMaterial color={PIEL} roughness={0.6} />
        </mesh>
      ))}
      {/* anillo */}
      {e.detalle > 0.02 && (
        <mesh position={[2.55, 0.3, 0.12]} rotation={[0, Math.PI / 2, 0]} scale={sp(e.detalle)}>
          <torusGeometry args={[0.17, 0.045, 12, 24]} />
          <meshStandardMaterial color="#ffd23f" metalness={0.8} roughness={0.25} />
        </mesh>
      )}

      {/* zona quemada sobre el antebrazo */}
      {e.rojo > 0.01 && (
        <group position={[0.1, 0.99, 0]} scale={sp(e.rojo)}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.52, 32]} />
            <meshBasicMaterial color={colorQuem} />
          </mesh>
          {e.detalle > 0.02 &&
            [[-0.15, 0.1], [0.18, -0.12]].map(([x, z], i) => (
              <mesh key={i} position={[x, 0.04, z]} scale={[1, 0.6, 1]}>
                <sphereGeometry args={[0.1 * e.detalle, 16, 12]} />
                <meshStandardMaterial color="#f6d8d0" roughness={0.2} transparent opacity={0.85} />
              </mesh>
            ))}
        </group>
      )}

      {/* canilla */}
      <group position={[0.1, 0, 0]}>
        <mesh position={[0, 3.35, -1.2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 2.6, 16]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 3.2, -0.55]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 1.3, 16]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 3.05, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.1, 0.3, 16]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.25} />
        </mesh>
        {e.agua > 0.02 && (
          <>
            <mesh position={[0, 3.0 - chorroAlto / 2, 0]}>
              <cylinderGeometry args={[0.07, 0.09, chorroAlto, 12]} />
              <meshBasicMaterial color="#6fc3ff" transparent opacity={0.7} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh key={i} position={[Math.sin(i * 2.1 + f / 5) * 0.12, 3.0 - ((f / 14 + i / 6) % 1) * 2.0, Math.cos(i * 1.7) * 0.1]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshBasicMaterial color="#bfe6ff" />
              </mesh>
            ))}
            {/* salpicaduras */}
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[Math.cos(i * 1.6 + f / 9) * 0.55, 1.0 + ((f / 10 + i / 4) % 1) * 0.4, Math.sin(i * 1.6 + f / 9) * 0.45]}>
                <sphereGeometry args={[0.04, 8, 8]} />
                <meshBasicMaterial color="#bfe6ff" transparent opacity={0.8} />
              </mesh>
            ))}
          </>
        )}
      </group>

      {/* manteca con cruz */}
      {e.manteca > 0.01 && (
        <group position={[-1.3, 1.7 + Math.sin(f / 12) * 0.08, 0.5]} scale={sp(e.manteca)} rotation={[0, 0.3, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.5, 0.7, 0.8]} />
            <meshStandardMaterial color="#ffd96a" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[1.52, 0.04, 0.82]} />
            <meshStandardMaterial color="#fff0b0" roughness={0.3} />
          </mesh>
          {e.cruz > 0.02 && (
            <group position={[0, 0, 0.5]} scale={sp(e.cruz)}>
              {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
                <mesh key={i} rotation={[0, 0, a]}>
                  <boxGeometry args={[2.1, 0.22, 0.1]} />
                  <meshBasicMaterial color="#ff3b30" />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}
    </group>
  );
};

export const estadoPortadaQuemadura = (): EstadoQuemadura => ({ frame: 40, rojo: 1, manteca: 1, cruz: 1, agua: 0, fresco: 0, detalle: 0 });
