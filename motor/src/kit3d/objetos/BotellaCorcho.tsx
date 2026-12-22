import React, { useMemo } from "react";
import * as THREE from "three";

// Botella de espumante con corcho, bozal de alambre, burbujas, trapo, mano y un ojo como blanco.
// Se puede inclinar y "ver por dentro" (vidrio transparente, presión en rojo). Todo sale del estado.
// El centro de la botella está en el origen; mide unas 4,6 de alto.

export type EstadoCorcho = {
  frame: number;
  inclina: number; // radianes, positivo = el pico apunta a la derecha
  presion: number; // 0..1 flechas rojas y gas que empujan adentro
  vuela: number; // 0..1 el corcho sale disparado
  agita: number; // 0..1 temblor de la botella
  frio: number; // 0..1 hielo y tinte azul
  bozal: number; // 1 = alambre puesto, 0 = sacado
  palma: number; // 0..1 mano sobre el corcho
  trapo: number; // 0..1 trapo que tapa el pico
  giro: number; // ángulo de giro de la botella (con la mano firme en el corcho)
  ojo: number; // 0..1 aparece el ojo al que apunta
  cubo: number; // 0..1 balde con hielo
};

const perfil = [
  [0.0, -2.2],
  [0.72, -2.2],
  [0.8, -2.05],
  [0.8, 0.2],
  [0.74, 0.55],
  [0.5, 0.95],
  [0.3, 1.35],
  [0.25, 1.75],
  [0.25, 2.15],
  [0.31, 2.2],
  [0.31, 2.32],
  [0.22, 2.34],
].map(([x, y]) => new THREE.Vector2(x, y));

const perfilLiquido = [
  [0.0, -2.12],
  [0.73, -2.12],
  [0.73, 0.15],
  [0.66, 0.45],
  [0.0, 0.45],
].map(([x, y]) => new THREE.Vector2(x, y));

const BURBUJAS = Array.from({ length: 34 }, (_, i) => ({
  x: (((i * 53) % 100) / 100 - 0.5) * 1.05,
  z: (((i * 29) % 100) / 100 - 0.5) * 0.8,
  fase: ((i * 71) % 100) / 100,
  r: 0.035 + ((i * 17) % 5) * 0.012,
}));

const Flecha: React.FC<{ pos: [number, number, number]; ang: number; esc: number }> = ({ pos, ang, esc }) => (
  <group position={pos} rotation={[0, 0, ang]} scale={esc}>
    <mesh position={[0, 0.18, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 0.38, 12]} />
      <meshBasicMaterial color="#ff5a3c" />
    </mesh>
    <mesh position={[0, 0.49, 0]}>
      <coneGeometry args={[0.17, 0.27, 16]} />
      <meshBasicMaterial color="#ff5a3c" />
    </mesh>
  </group>
);

const Corcho: React.FC = () => (
  <group>
    <mesh position={[0, 0.02, 0]} castShadow>
      <cylinderGeometry args={[0.21, 0.19, 0.5, 28]} />
      <meshStandardMaterial color="#c99a62" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.34, 0]} scale={[1, 0.65, 1]} castShadow>
      <sphereGeometry args={[0.33, 28, 20]} />
      <meshStandardMaterial color="#d8ab72" roughness={0.9} />
    </mesh>
  </group>
);

const Bozal: React.FC<{ op: number }> = ({ op }) => (
  <group position={[0, (1 - op) * 0.9, (1 - op) * 0.6]} scale={op}>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} rotation={[0, (i * Math.PI) / 4, 0]} position={[0, 2.34, 0]}>
        <torusGeometry args={[0.36, 0.022, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#e6e9ef" metalness={0.9} roughness={0.25} />
      </mesh>
    ))}
    <mesh position={[0, 2.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.35, 0.03, 8, 32]} />
      <meshStandardMaterial color="#e6e9ef" metalness={0.9} roughness={0.25} />
    </mesh>
  </group>
);

const Mano: React.FC = () => (
  <group>
    {/* palma sobre el corcho, con dedos que bajan por el costado */}
    <mesh scale={[1, 0.42, 0.8]} castShadow>
      <sphereGeometry args={[0.55, 28, 20]} />
      <meshStandardMaterial color="#e0a67e" roughness={0.6} />
    </mesh>
    {[-0.36, -0.12, 0.12, 0.36].map((x) => (
      <mesh key={x} position={[x, -0.28, 0.4]} rotation={[0.25, 0, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.4, 6, 12]} />
        <meshStandardMaterial color="#e0a67e" roughness={0.6} />
      </mesh>
    ))}
    <mesh position={[0.9, 0.05, 0]} rotation={[0, 0, -1.35]} castShadow>
      <capsuleGeometry args={[0.24, 0.8, 8, 16]} />
      <meshStandardMaterial color="#e0a67e" roughness={0.6} />
    </mesh>
  </group>
);

const Ojo: React.FC<{ op: number; frame: number }> = ({ op, frame }) => (
  <group position={[2.85, 2.25, 0.2]} scale={op * 0.78}>
    <mesh>
      <sphereGeometry args={[0.55, 32, 24]} />
      <meshStandardMaterial color="#f7f7f2" roughness={0.35} />
    </mesh>
    <mesh position={[-0.36, -0.12, 0.38]}>
      <sphereGeometry args={[0.23, 24, 18]} />
      <meshStandardMaterial color="#3b7ab8" roughness={0.3} />
    </mesh>
    <mesh position={[-0.45, -0.15, 0.53]}>
      <sphereGeometry args={[0.11, 20, 14]} />
      <meshStandardMaterial color="#10151d" roughness={0.3} />
    </mesh>
    <mesh rotation={[0, 0, 0]} scale={1 + 0.05 * Math.sin(frame / 4)}>
      <torusGeometry args={[0.82, 0.05, 10, 48]} />
      <meshBasicMaterial color="#ff5a3c" />
    </mesh>
  </group>
);

const Cubo: React.FC<{ op: number }> = ({ op }) => (
  <group scale={op}>
    <mesh position={[0, -1.55, 0]}>
      <cylinderGeometry args={[1.35, 1.05, 1.6, 40, 1, true]} />
      <meshStandardMaterial color="#c7d2de" metalness={0.8} roughness={0.25} side={THREE.DoubleSide} transparent opacity={0.55} depthWrite={false} />
    </mesh>
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.04, -1.05 + (i % 3) * 0.14, Math.sin(a) * 1.04]} rotation={[i, i * 2, i * 3]}>
          <boxGeometry args={[0.36, 0.36, 0.36]} />
          <meshStandardMaterial color="#d8f1ff" roughness={0.1} transparent opacity={0.8} emissive="#5fb4e8" emissiveIntensity={0.25} />
        </mesh>
      );
    })}
  </group>
);

export const BotellaCorcho: React.FC<{ e: EstadoCorcho }> = ({ e }) => {
  const vidrio = useMemo(() => new THREE.LatheGeometry(perfil, 56), []);
  const liquido = useMemo(() => new THREE.LatheGeometry(perfilLiquido, 48), []);
  const temblor = e.agita * Math.sin(e.frame * 1.9) * 0.14;
  const color = new THREE.Color("#2f7d4a").lerp(new THREE.Color("#3f86c9"), e.frio).getStyle();
  const vel = 0.012 + 0.03 * Math.max(e.agita, e.presion);
  const v = e.vuela;
  return (
    <group>
      {e.cubo > 0.01 && <Cubo op={e.cubo} />}
      {e.ojo > 0.01 && <Ojo op={e.ojo} frame={e.frame} />}
      <group position={[temblor, 0, 0]} rotation={[0, 0, -e.inclina + temblor * 0.5]}>
        <group rotation={[0, e.giro, 0]}>
          <mesh geometry={vidrio} castShadow renderOrder={2}>
            <meshStandardMaterial color={color} transparent opacity={0.34} roughness={0.06} metalness={0.2} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh geometry={liquido}>
            <meshStandardMaterial color="#e8b84a" roughness={0.2} transparent opacity={0.8} emissive="#b47a14" emissiveIntensity={0.3} />
          </mesh>
          {/* etiqueta: una franja por detrás del frente, para que se vea lo de adentro */}
          <mesh position={[0, -1, 0]}>
            <cylinderGeometry args={[0.815, 0.815, 0.95, 48, 1, true]} />
            <meshStandardMaterial color="#f3ead2" roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -1, 0]}>
            <cylinderGeometry args={[0.825, 0.825, 0.18, 48, 1, true]} />
            <meshStandardMaterial color="#c8323c" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {BURBUJAS.map((b, i) => {
          const t = (b.fase + e.frame * vel) % 1;
          return (
            <mesh key={i} position={[b.x * (t > 0.85 ? 0.5 : 1), -2 + t * 2.4, b.z]}>
              <sphereGeometry args={[b.r * (1 + e.presion * 0.5), 10, 8]} />
              <meshBasicMaterial color="#fff6d0" transparent opacity={0.85} />
            </mesh>
          );
        })}
        {e.presion > 0.01 && (
          <group>
            {/* el gas del cuello, en rojo, y flechas que empujan para afuera y contra el corcho */}
            <mesh position={[0, 1.15, 0]}>
              <cylinderGeometry args={[0.2, 0.55, 1.2, 28]} />
              <meshBasicMaterial color="#ff5a3c" transparent opacity={0.45 * e.presion} depthWrite={false} />
            </mesh>
            {[
              [-0.95, -0.1, Math.PI / 2],
              [0.95, -0.1, -Math.PI / 2],
              [-0.95, 0.45, Math.PI / 2],
              [0.95, 0.45, -Math.PI / 2],
            ].map(([x, y, a], i) => (
              <Flecha key={i} pos={[x + Math.sign(x) * 0.08 * Math.sin(e.frame / 3), y, 0.2]} ang={a} esc={e.presion} />
            ))}
            <Flecha pos={[0, 1.2 + 0.1 * Math.sin(e.frame / 2.5), 0.45]} ang={0} esc={e.presion * 1.15} />
          </group>
        )}
        {v > 0 && v < 1 && (
          <group>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <mesh key={i} position={[(i % 3 - 1) * 0.16 * (1 + v * 3), 2.4 + ((v * 3 + i * 0.12) % 1.4), 0]}>
                <sphereGeometry args={[0.09, 10, 8]} />
                <meshBasicMaterial color="#fff6d0" transparent opacity={1 - v} />
              </mesh>
            ))}
          </group>
        )}
        <group position={[0, 2.38 + v * 2.6, 0]} rotation={[0, 0, v * 7]}>
          <Corcho />
        </group>
        {e.bozal > 0.01 && v <= 0 && <Bozal op={e.bozal} />}
        {e.trapo > 0.01 && (
          <group position={[0, 2.35 + (1 - e.trapo) * 1.8, 0]} scale={e.trapo}>
            <mesh position={[0, 0.05, 0]} castShadow>
              <coneGeometry args={[0.85, 1.05, 9, 1, true]} />
              <meshStandardMaterial color="#e8e2d4" roughness={1} side={THREE.DoubleSide} flatShading />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <torusGeometry args={[0.55, 0.07, 8, 9]} />
              <meshStandardMaterial color="#c8323c" roughness={1} />
            </mesh>
          </group>
        )}
        {e.palma > 0.01 && (
          <group position={[0, 3.02 + (1 - e.palma) * 1.2 + e.trapo * 0.12, 0]} scale={e.palma}>
            <Mano />
          </group>
        )}
      </group>
    </group>
  );
};

export const estadoPortadaCorcho = (): EstadoCorcho => ({
  frame: 20,
  inclina: 0.55,
  presion: 0,
  vuela: 0.3,
  agita: 0,
  frio: 0,
  bozal: 0,
  palma: 0,
  trapo: 0,
  giro: 0,
  ojo: 1,
  cubo: 0,
});
