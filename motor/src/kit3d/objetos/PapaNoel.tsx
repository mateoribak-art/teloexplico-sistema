import React from "react";
import * as THREE from "three";

// Papá Noel de primitivas (cuerpo, cinturón, barba, gorro) y una línea de tiempo con dos marcas:
// "antes" (minis de Santa rojo en cartelitos) y "1931" (pincel del ilustrador). Todo sale del frame.
// Unidades: Santa en x = 0, base en y = 0; línea de tiempo abajo a z = 1.

export type EstadoPapaNoel = {
  frame: number;
  santa: number; // 0..1 aparece
  rojo: number; // 0..1 cuánto se ve el rojo (0 = gris)
  viejos: number; // 0..1 cartelitos de antes
  linea: number; // 0..1 línea de tiempo dibujada
  m1931: number; // 0..1 marca de 1931 + pincel
  brillo: number; // 0..1 destello final
};

export const estadoPortadaPapaNoel = (): EstadoPapaNoel => ({ frame: 0, santa: 1, rojo: 1, viejos: 1, linea: 1, m1931: 0, brillo: 0 });

const Santa: React.FC<{ rojo: number; s?: number }> = ({ rojo, s = 1 }) => {
  const col = new THREE.Color("#7a828f").lerp(new THREE.Color("#e02424"), rojo);
  return (
    <group scale={s}>
      <mesh position={[0, 1.0, 0]} castShadow>
        <coneGeometry args={[0.95, 2.0, 28]} />
        <meshStandardMaterial color={col} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0.0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.66, 0.09, 10, 36]} />
        <meshStandardMaterial color="#1b1b24" />
      </mesh>
      <mesh position={[0, 0.55, 0.66]}>
        <boxGeometry args={[0.28, 0.28, 0.06]} />
        <meshStandardMaterial color="#e8c24a" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.3, 0]} castShadow>
        <sphereGeometry args={[0.5, 24, 18]} />
        <meshStandardMaterial color="#f2c4a0" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.05, 0.18]} scale={[1, 1.1, 0.8]}>
        <sphereGeometry args={[0.46, 24, 18]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.85, 0]}>
        <coneGeometry args={[0.5, 0.9, 24]} />
        <meshStandardMaterial color={col} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.1, 10, 28]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.9} />
      </mesh>
      <mesh position={[0.1, 3.3, 0]}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, 2.38, 0.46]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#10141f" />
        </mesh>
      ))}
    </group>
  );
};

export const PapaNoel: React.FC<{ e: EstadoPapaNoel }> = ({ e }) => {
  const sx = Math.max(0.001, e.santa);
  return (
    <group>
      {/* Santa grande */}
      <group position={[0, 0.3, 0]} scale={sx * (1 + e.brillo * 0.08)}>
        <Santa rojo={e.rojo} />
      </group>
      {e.brillo > 0.02 && <pointLight position={[0, 2.5, 3]} color="#ff6a5a" intensity={e.brillo * 6} distance={9} />}

      {/* cartelitos de antes: tres Santas chiquitos a la izquierda */}
      {e.viejos > 0.01 &&
        [-3.6, -2.6, -1.8].map((x, i) => (
          <group key={x} position={[x - 0.4, 0.6 + i * 0.1, 0.4]} scale={Math.max(0.001, e.viejos) * 0.4}>
            <mesh position={[0, 1.6, -0.2]}>
              <boxGeometry args={[2.4, 4.4, 0.12]} />
              <meshStandardMaterial color="#efe3c4" roughness={0.9} />
            </mesh>
            <Santa rojo={1} s={0.9} />
          </group>
        ))}

      {/* línea de tiempo */}
      {e.linea > 0.01 && (
        <group position={[0, -0.35, 1.2]}>
          <mesh position={[-4 + 4 * e.linea, 0, 0]} scale={[Math.max(0.001, e.linea), 1, 1]}>
            <boxGeometry args={[8, 0.1, 0.1]} />
            <meshStandardMaterial color="#58c8ff" emissive="#58c8ff" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[-2.8, 0, 0.05]}>
            <sphereGeometry args={[0.16, 14, 12]} />
            <meshStandardMaterial color="#efe3c4" emissive="#efe3c4" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}

      {/* 1931: marca roja y pincel */}
      {e.m1931 > 0.01 && (
        <group position={[2.8, -0.35, 1.25]} scale={Math.max(0.001, e.m1931)}>
          <mesh>
            <sphereGeometry args={[0.24, 16, 14]} />
            <meshStandardMaterial color="#ff4a3a" emissive="#ff4a3a" emissiveIntensity={0.8} />
          </mesh>
          <group position={[1.0, 1.5, 0]} rotation={[0, 0, -0.7]}>
            <mesh>
              <cylinderGeometry args={[0.07, 0.05, 1.8, 10]} />
              <meshStandardMaterial color="#b98a52" roughness={0.6} />
            </mesh>
            <mesh position={[0, -1.05, 0]}>
              <coneGeometry args={[0.12, 0.35, 10]} />
              <meshStandardMaterial color="#e02424" emissive="#e02424" emissiveIntensity={0.5} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
