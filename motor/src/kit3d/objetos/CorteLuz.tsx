import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Pared con tomacorriente y enchufe (con cable), una lámpara y un medidor de tensión que sube con picos.
// Un protector de tensión (cajita con luz verde) aparece al costado. Todo sale del frame.
// Unidades: pared en z = 0, tomacorriente en (0, 1.2); lámpara arriba a la derecha; medidor a la izquierda.

export type EstadoCorteLuz = {
  frame: number;
  luz: number; // 0..1 lámpara prendida
  enchufe: number; // 0..1 enchufe sacado de la pared
  tension: number; // 0..1.3 nivel del medidor (1 = normal alto; pasa de 1 = pico)
  medidor: number; // 0..1 aparece el medidor
  protector: number; // 0..1 aparece el protector
  espera: number; // 0..1 reloj de arena / barra de espera
};

export const estadoPortadaCorteLuz = (): EstadoCorteLuz => ({ frame: 0, luz: 0, enchufe: 1, tension: 1.2, medidor: 1, protector: 0, espera: 0 });

const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

export const CorteLuz: React.FC<{ e: EstadoCorteLuz }> = ({ e }) => {
  const pico = e.tension > 1.02;
  const colorT = new THREE.Color(pico ? "#ff3b3b" : "#46e08a");
  const gPlaca = React.useMemo(() => caja(1.2, 1.2, 0.1, 0.1), []);
  const gEnchufe = React.useMemo(() => caja(0.7, 0.8, 0.5, 0.12), []);
  const ex = e.enchufe * 1.1;
  const ez = e.enchufe * 1.2;
  return (
    <group>
      {/* pared */}
      <mesh position={[0, 1.6, -0.15]} receiveShadow>
        <boxGeometry args={[9, 4.2, 0.2]} />
        <meshStandardMaterial color="#2a3550" roughness={0.9} />
      </mesh>

      {/* tomacorriente */}
      <mesh geometry={gPlaca} position={[0, 1.2, 0.05]} castShadow>
        <meshStandardMaterial color="#e9edf5" roughness={0.45} />
      </mesh>
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 1.2, 0.11]}>
          <boxGeometry args={[0.07, 0.3, 0.03]} />
          <meshStandardMaterial color="#10141f" />
        </mesh>
      ))}

      {/* enchufe + cable */}
      <group position={[ex, 1.2 - e.enchufe * 0.2, 0.3 + ez]}>
        <mesh geometry={gEnchufe} castShadow>
          <meshStandardMaterial color="#1b2030" roughness={0.5} />
        </mesh>
        {[-0.17, 0.17].map((x) => (
          <mesh key={x} position={[x, 0, -0.3]}>
            <boxGeometry args={[0.06, 0.28, 0.12]} />
            <meshStandardMaterial color="#c9ced9" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, -0.9, 0.2]}>
          <cylinderGeometry args={[0.07, 0.07, 1.3, 12]} />
          <meshStandardMaterial color="#10141f" />
        </mesh>
      </group>

      {/* lámpara */}
      <group position={[2.8, 2.3, 0.4]}>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
          <meshStandardMaterial color="#8d97ab" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.5, 24, 18]} />
          <meshStandardMaterial color={e.luz > 0.5 ? "#ffe08a" : "#3a4256"} emissive="#ffd25a" emissiveIntensity={e.luz * 1.6} roughness={0.3} />
        </mesh>
        {e.luz > 0.05 && <pointLight color="#ffd25a" intensity={e.luz * 3} distance={6} />}
      </group>

      {/* medidor de tensión */}
      {e.medidor > 0.01 && (
        <group position={[-3, 0.2, 0.5]} scale={e.medidor}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 1.8, 28, 1, true]} />
            <meshStandardMaterial color="#cfe6ff" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 0.04, 28]} />
            <meshStandardMaterial color="#cfe6ff" transparent opacity={0.4} />
          </mesh>
          <mesh position={[0, 0.04 + (1.7 * Math.max(0.001, e.tension)) / 2 * 0.75, 0]} scale={[1, Math.max(0.001, e.tension) * 0.75, 1]}>
            <cylinderGeometry args={[0.5, 0.5, 1.7, 28]} />
            <meshStandardMaterial color={colorT} emissive={colorT} emissiveIntensity={0.55} transparent opacity={0.92} />
          </mesh>
          {/* línea del nivel normal */}
          <mesh position={[0, 0.04 + 1.7 * 0.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.56, 0.015, 8, 40]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      )}

      {/* protector de tensión */}
      {e.protector > 0.01 && (
        <group position={[0.2, 0.15, 1.0]} scale={e.protector}>
          <mesh castShadow>
            <boxGeometry args={[1.5, 0.28, 0.5]} />
            <meshStandardMaterial color="#e9edf5" roughness={0.4} />
          </mesh>
          <mesh position={[0.5, 0.16, 0.1]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshBasicMaterial color="#46e08a" />
          </mesh>
        </group>
      )}

      {/* barra de espera */}
      {e.espera > 0.01 && (
        <group position={[0, 3.0, 0.4]}>
          <mesh>
            <boxGeometry args={[2.4, 0.16, 0.08]} />
            <meshStandardMaterial color="#3a4256" />
          </mesh>
          <mesh position={[-1.2 + 1.2 * e.espera, 0, 0.05]} scale={[Math.max(0.001, e.espera), 1, 1]}>
            <boxGeometry args={[2.4, 0.16, 0.08]} />
            <meshStandardMaterial color="#58c8ff" emissive="#58c8ff" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};
