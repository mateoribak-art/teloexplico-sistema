import React from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Calle inundada: regla de profundidad con marcas a 6, 12 y 24 pulgadas, un auto (se va flotando a 12 in)
// y una persona (se cae a 6 in). 1 pulgada = 0.1 unidades. Todo sale del frame.

export type EstadoInundacion = {
  frame: number;
  agua: number; // altura del agua en pulgadas (0..26)
  auto: number; // 0..1 el auto flota y se desplaza
  persona: number; // 0..1 la persona se cae
  barricada: number; // 0..1 aparece la barricada
};

const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);
const gCarro = caja(3.4, 0.7, 1.5, 0.18);
const gCabina = caja(1.8, 0.65, 1.4, 0.25);

const MARCAS: [number, string][] = [
  [6, "#ffb23d"],
  [12, "#ff5a5a"],
  [24, "#c15bff"],
];

export const Inundacion: React.FC<{ e: EstadoInundacion }> = ({ e }) => {
  const h = e.agua * 0.1;
  const carX = -2.6 + e.auto * 1.6;
  const carY = 0.3 + e.auto * 0.9 + Math.sin(e.frame * 0.12) * 0.05 * e.auto;
  const carRot = e.auto * 0.18;
  return (
    <group>
      {/* calle */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[12, 0.1, 4]} />
        <meshStandardMaterial color="#2b303b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.005, 0.2]}>
        <boxGeometry args={[12, 0.01, 0.1]} />
        <meshBasicMaterial color="#e8c84a" />
      </mesh>

      {/* auto */}
      <group position={[carX, carY, 0.9]} rotation={[0, 0, carRot]}>
        <mesh geometry={gCarro} position={[0, 0.5, 0]} castShadow>
          <meshStandardMaterial color="#d6dbe6" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh geometry={gCabina} position={[-0.2, 1.1, 0]}>
          <meshStandardMaterial color="#3a4a66" roughness={0.1} metalness={0.3} transparent opacity={0.5} depthWrite={false} />
        </mesh>
        {[-1.0, 1.0].map((x) => (
          <mesh key={x} position={[x, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 1.55, 24]} />
            <meshStandardMaterial color="#14161c" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* persona */}
      <group position={[1.7, 0, 0.9]} rotation={[0, 0, -e.persona * 1.35]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.7, 6, 14]} />
          <meshStandardMaterial color="#ffb23d" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.18, 16, 14]} />
          <meshStandardMaterial color="#f1c9a5" roughness={0.7} />
        </mesh>
      </group>

      {/* regla de profundidad */}
      <mesh position={[3.9, 1.3, 0.2]}>
        <boxGeometry args={[0.12, 2.6, 0.12]} />
        <meshStandardMaterial color="#e9ecf4" roughness={0.5} />
      </mesh>
      {MARCAS.map(([pulg, color]) => (
        <mesh key={pulg} position={[3.62, pulg * 0.1, 0.2]}>
          <boxGeometry args={[0.5, 0.07, 0.14]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}

      {/* barricada */}
      {e.barricada > 0.01 && (
        <group position={[-4.8, 0, 1.6]} scale={e.barricada}>
          <mesh position={[0, 0.9, 0]}>
            <boxGeometry args={[0.1, 1.8, 0.1]} />
            <meshStandardMaterial color="#ddd" />
          </mesh>
          {[0.55, 1.1, 1.65].map((y, i) => (
            <mesh key={y} position={[0, y, 0.0]}>
              <boxGeometry args={[0.14, 0.2, 2.6]} />
              <meshStandardMaterial color={i % 2 ? "#fff" : "#ff5a2a"} />
            </mesh>
          ))}
        </group>
      )}

      {/* agua */}
      {h > 0.005 && (
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[11.8, h, 3.9]} />
          <meshStandardMaterial color="#2b86d9" roughness={0.2} metalness={0.2} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};
