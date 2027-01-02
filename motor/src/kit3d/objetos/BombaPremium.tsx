import React from "react";

// Surtidor de nafta con tres botones (87 / 89 / 93) y, a la derecha, un cilindro de motor con pistón
// y una pila de billetes que crece (plata de más). El piso está en y = 0.
// boton: 0 = ninguno, 1 = regular, 2 = medio, 3 = premium (se ilumina). motor: 0..1 aparece el cilindro.
// dinero: 0..1 altura de la pila. chispa: 0..1 destello de la bujía. check: 0..1 luz verde.

export type EstadoBombaPremium = {
  frame: number;
  boton: number;
  motor: number;
  dinero: number;
  chispa: number;
  check: number;
  /** Solo dos botones (verde = súper, rojo = premium), como en Argentina. */
  dos?: boolean;
  /** 0..1: destello rojo en el cilindro (la nafta explota antes de tiempo). */
  golpe?: number;
  /** 0..1: dos barras iguales (verde y roja) donde va el motor. */
  barras?: number;
  /** 0..1: chapa del auto con la tapa del tanque donde va el motor. */
  tapa?: number;
};

export const BombaPremiumVacio: EstadoBombaPremium = { frame: 0, boton: 0, motor: 0, dinero: 0, chispa: 0, check: 0 };

const COL_BOTON = ["#4dc27b", "#5fd2ff", "#ff5a4d"];

export const BombaPremium: React.FC<{ e: EstadoBombaPremium }> = ({ e }) => {
  const pist = Math.sin(e.frame * 0.35) * 0.18 * e.motor;
  const pila = Math.max(0.001, 1.6 * e.dinero);
  return (
    <group>
      {/* piso */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[7, 0.04, 2.4]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
      {/* surtidor */}
      <group position={[-1.2, 0, 0]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 2.6, 0.9]} />
          <meshStandardMaterial color="#d8dde6" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 2.15, 0.46]}>
          <boxGeometry args={[1.1, 0.5, 0.04]} />
          <meshBasicMaterial color={e.check > 0.5 ? "#4dc27b" : "#18202f"} />
        </mesh>
        {(e.dos ? [0, 2] : [0, 1, 2]).map((i) => {
          const on = e.boton === i + 1;
          return (
            <mesh key={i} position={[-0.4 + i * 0.4, 1.5, 0.47]} scale={on ? 1.25 : 1}>
              <boxGeometry args={[0.3, 0.22, 0.06]} />
              {e.dos ? (
                <meshBasicMaterial color={on ? (i === 0 ? "#12b553" : "#e8231a") : i === 0 ? "#2f6b4a" : "#7c302c"} toneMapped={false} />
              ) : (
                <meshStandardMaterial
                  color={COL_BOTON[i]}
                  emissive={COL_BOTON[i]}
                  emissiveIntensity={on ? 1.2 : 0.15}
                  roughness={0.4}
                />
              )}
            </mesh>
          );
        })}
        {/* manguera y pico */}
        <mesh position={[0.95, 1.2, 0]} castShadow>
          <boxGeometry args={[0.12, 1.4, 0.12]} />
          <meshStandardMaterial color="#26303f" roughness={0.6} />
        </mesh>
        <mesh position={[1.05, 0.5, 0]} castShadow>
          <boxGeometry args={[0.35, 0.18, 0.18]} />
          <meshStandardMaterial color="#26303f" roughness={0.5} />
        </mesh>
      </group>
      {/* cilindro del motor */}
      {e.motor > 0.01 && (
        <group position={[1.3, 1.2, 0]} scale={e.motor}>
          <mesh>
            <cylinderGeometry args={[0.55, 0.55, 1.8, 32, 1, true]} />
            <meshStandardMaterial color="#8fa3b8" transparent opacity={0.35} roughness={0.3} metalness={0.3} side={2} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.1 + pist, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.35, 32]} />
            <meshStandardMaterial color="#d8dde6" roughness={0.35} metalness={0.5} />
          </mesh>
          {e.chispa > 0.01 && (
            <mesh position={[0, 0.78, 0]} scale={0.6 + e.chispa * 0.6}>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshBasicMaterial color="#ffc53d" transparent opacity={e.chispa} toneMapped={false} />
            </mesh>
          )}
        </group>
      )}
      {(e.golpe ?? 0) > 0.01 && (
        <mesh position={[1.3, 1.75, 0]} scale={0.7 + (e.golpe ?? 0) * 0.8}>
          <sphereGeometry args={[0.4, 20, 20]} />
          <meshBasicMaterial color="#ff4d4d" transparent opacity={0.85 * (e.golpe ?? 0)} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* dos barras iguales: lo que rinde una y la otra */}
      {(e.barras ?? 0) > 0.01 &&
        [COL_BOTON[0], COL_BOTON[2]].map((col, i) => {
          const alto = 2.3 * (e.barras ?? 0);
          return (
            <mesh key={col} position={[0.75 + i * 0.85, alto / 2, 0]} castShadow>
              <boxGeometry args={[0.6, alto, 0.6]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.35} roughness={0.4} />
            </mesh>
          );
        })}
      {/* chapa del auto con la tapa del tanque abierta */}
      {(e.tapa ?? 0) > 0.01 && (
        <group position={[1.15, 1.35, 0]} scale={e.tapa}>
          <mesh castShadow>
            <boxGeometry args={[1.9, 1.7, 0.2]} />
            <meshStandardMaterial color="#3d6fd1" roughness={0.25} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.06, 40]} />
            <meshStandardMaterial color="#141c2b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.23, 0.26, 0.2, 24]} />
            <meshStandardMaterial color="#d8dde6" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[-0.82, 0, 0.35]} rotation={[0, -0.9, 0]}>
            <boxGeometry args={[0.7, 0.95, 0.08]} />
            <meshStandardMaterial color="#3d6fd1" roughness={0.25} metalness={0.5} />
          </mesh>
        </group>
      )}
      {/* pila de billetes */}
      {e.dos &&
        e.dinero > 0.01 &&
        Array.from({ length: Math.ceil(e.dinero * 11) }, (_, i) => (
          <group key={i} position={[0.15 + (i % 2) * 0.06, 0.07 + i * 0.15, 0.75]} rotation={[0, ((i % 3) - 1) * 0.12, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.95, 0.11, 0.5]} />
              <meshStandardMaterial color="#2e9e5b" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.256]}>
              <boxGeometry args={[0.22, 0.11, 0.01]} />
              <meshStandardMaterial color="#f2e9c9" roughness={0.8} />
            </mesh>
          </group>
        ))}
      {!e.dos && e.dinero > 0.01 && (
        <mesh position={[0.2, pila / 2, 0.7]} castShadow>
          <boxGeometry args={[0.9, pila, 0.5]} />
          <meshStandardMaterial color="#4dc27b" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
};
