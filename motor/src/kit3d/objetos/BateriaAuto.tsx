import React from "react";
import * as THREE from "three";
import { AutoMotor } from "./AutoMotor";

// Auto parado con el capó transparente: se ve la batería adentro y, al costado, un medidor grande de carga
// (verde lleno → rojo vacío). Reusa AutoMotor para el auto. Todo sale del frame.
// Unidades: piso en y = 0; auto de 4,2 de largo centrado en x = 0, frente hacia +x.

export type EstadoBateriaAuto = {
  frame: number;
  carga: number; // 0..1 nivel de carga del medidor
  medidor: number; // 0..1 aparece el medidor
  capo: number; // 0..1 capó transparente
  rueda: number; // 0..1 el auto anda (ruedas y rayas)
  vibra: number; // 0..1 motor prendido parado
  sol: number; // 0..1 calor (resplandor naranja sobre el auto)
};

export const estadoPortadaBateriaAuto = (): EstadoBateriaAuto => ({ frame: 0, carga: 0.18, medidor: 1, capo: 1, rueda: 0, vibra: 0, sol: 0 });

export const BateriaAuto: React.FC<{ e: EstadoBateriaAuto }> = ({ e }) => {
  const color = new THREE.Color().lerpColors(new THREE.Color("#ff4a3a"), new THREE.Color("#46e08a"), Math.min(1, e.carga * 1.4));
  return (
    <group>
      <AutoMotor e={{ frame: e.frame, vibra: e.vibra, humo: 0, motor: 0, rueda: e.rueda, frasco: 0, frascoOn: 0, capo: e.capo }} />

      {/* batería adentro del capó */}
      <group position={[1.9, 1.2, 0.35]} scale={0.6 + e.capo * 0.4}>
        <mesh castShadow>
          <boxGeometry args={[0.55, 0.36, 0.34]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25 + e.capo * 0.35} roughness={0.5} />
        </mesh>
        {[-0.15, 0.15].map((x) => (
          <mesh key={x} position={[x, 0.22, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 14]} />
            <meshStandardMaterial color="#c9ced9" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* resplandor de calor */}
      {e.sol > 0.02 && (
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[3.2, 24, 16]} />
          <meshBasicMaterial color="#ff9a3a" transparent opacity={0.07 * e.sol} depthWrite={false} side={THREE.BackSide} />
        </mesh>
      )}

      {/* medidor de carga */}
      {e.medidor > 0.01 && (
        <group position={[3.5, 0, 0.6]} scale={e.medidor}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 1.8, 28, 1, true]} />
            <meshStandardMaterial color="#cfe6ff" transparent opacity={0.22} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 0.04, 28]} />
            <meshStandardMaterial color="#cfe6ff" transparent opacity={0.4} />
          </mesh>
          <mesh position={[0, 0.04 + (1.7 * Math.max(0.001, e.carga)) / 2, 0]} scale={[1, Math.max(0.001, e.carga), 1]}>
            <cylinderGeometry args={[0.5, 0.5, 1.7, 28]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} transparent opacity={0.92} />
          </mesh>
        </group>
      )}
    </group>
  );
};
