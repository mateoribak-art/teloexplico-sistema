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
        {[0, 1, 2].map((i) => {
          const on = e.boton === i + 1;
          return (
            <mesh key={i} position={[-0.4 + i * 0.4, 1.5, 0.47]} scale={on ? 1.25 : 1}>
              <boxGeometry args={[0.3, 0.22, 0.06]} />
              <meshStandardMaterial
                color={COL_BOTON[i]}
                emissive={COL_BOTON[i]}
                emissiveIntensity={on ? 1.2 : 0.15}
                roughness={0.4}
              />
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
      {/* pila de billetes */}
      {e.dinero > 0.01 && (
        <mesh position={[0.2, pila / 2, 0.7]} castShadow>
          <boxGeometry args={[0.9, pila, 0.5]} />
          <meshStandardMaterial color="#4dc27b" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
};
