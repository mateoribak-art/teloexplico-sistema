import React, { useMemo } from "react";
import * as THREE from "three";

// Botella de espumante abierta: gas que se escapa por el cuello, cucharita con el mango hacia abajo,
// tapón a presión, frío, segunda botella para comparar y manómetros. Todo sale del estado.
// La botella está centrada en el origen y mide unas 4,6 de alto.

export type EstadoCuchara = {
  frame: number;
  cuchara: number; // 0..1 la cuchara puesta en el cuello
  fuga: number; // 0..1 gas que sale por el pico
  doble: number; // 0..1 aparece la segunda botella (sin cuchara) al lado
  medidor: number; // 0..1 manómetros sobre las botellas
  baja: number; // 0..1 las agujas caen (las dos igual)
  frio: number; // 0..1 hielo y tinte azul
  tapon: number; // 0..1 tapón a presión que baja y cierra
  corcho: number; // 0..1 corcho suelto apoyado al lado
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

const BURBUJAS = Array.from({ length: 44 }, (_, i) => ({
  x: (((i * 53) % 100) / 100 - 0.5) * 1.05,
  z: (((i * 29) % 100) / 100 - 0.5) * 0.8,
  fase: ((i * 71) % 100) / 100,
  r: 0.04 + ((i * 17) % 5) * 0.013,
}));

const Metal: React.FC = () => <meshStandardMaterial color="#e9edf4" metalness={0.85} roughness={0.22} emissive="#3a4150" emissiveIntensity={0.35} />;

const Cuchara: React.FC<{ v: number }> = ({ v }) => (
  <group position={[0, (1 - v) * 1.9, 0]}>
    {/* mango hacia abajo, dentro del cuello */}
    <mesh position={[0.04, 2.15, 0]} rotation={[0, 0, -0.05]} castShadow>
      <capsuleGeometry args={[0.065, 1.25, 8, 16]} />
      <Metal />
    </mesh>
    <mesh position={[0.1, 3.18, 0]} rotation={[0, 0, -0.08]} scale={[0.36, 0.52, 0.12]} castShadow>
      <sphereGeometry args={[1, 32, 24]} />
      <Metal />
    </mesh>
  </group>
);

const Manometro: React.FC<{ baja: number; op: number; y: number }> = ({ baja, op, y }) => (
  <group position={[0, y, 0.9]} scale={op}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.62, 0.62, 0.14, 48]} />
      <meshStandardMaterial color="#f4f1e8" roughness={0.6} />
    </mesh>
    <mesh>
      <torusGeometry args={[0.63, 0.07, 12, 48]} />
      <Metal />
    </mesh>
    <group position={[0, 0, 0.1]} rotation={[0, 0, -1.1 + baja * 2.2]}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.07, 0.5, 0.04]} />
        <meshBasicMaterial color="#e0392b" />
      </mesh>
    </group>
    <mesh position={[0, 0, 0.14]}>
      <sphereGeometry args={[0.08, 16, 12]} />
      <meshBasicMaterial color="#20252e" />
    </mesh>
  </group>
);

const Tapon: React.FC<{ v: number }> = ({ v }) => (
  <group position={[0, 2.42 + (1 - v) * 1.6, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
      <meshStandardMaterial color="#c8323c" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.14, 32]} />
      <Metal />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.4, -0.2, 0]} rotation={[0, 0, s * (v > 0.95 ? -0.12 : 0.35)]}>
        <boxGeometry args={[0.1, 0.5, 0.18]} />
        <Metal />
      </mesh>
    ))}
  </group>
);

const Botella: React.FC<{ e: EstadoCuchara; conCuchara: boolean }> = ({ e, conCuchara }) => {
  const vidrio = useMemo(() => new THREE.LatheGeometry(perfil, 56), []);
  const liquido = useMemo(() => new THREE.LatheGeometry(perfilLiquido, 48), []);
  const color = new THREE.Color("#3a9a5e").lerp(new THREE.Color("#4d9be0"), e.frio).getStyle();
  const vel = 0.016 - 0.01 * e.frio;
  const cerrado = e.tapon > 0.95;
  const fuga = cerrado ? 0 : e.fuga * (1 - 0.65 * e.frio);
  return (
    <group>
      <mesh geometry={vidrio} castShadow renderOrder={2}>
        <meshStandardMaterial color={color} transparent opacity={0.34} roughness={0.06} metalness={0.2} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh geometry={liquido}>
        <meshStandardMaterial color="#e8b84a" roughness={0.2} transparent opacity={0.8} emissive="#b47a14" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, -1.25, 0]}>
        <cylinderGeometry args={[0.815, 0.815, 0.75, 48, 1, true]} />
        <meshStandardMaterial color="#f3ead2" roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {BURBUJAS.map((b, i) => {
        const t = (b.fase + e.frame * vel) % 1;
        return (
          <mesh key={i} position={[b.x * (t > 0.85 ? 0.5 : 1), -2 + t * 2.4, b.z]}>
            <sphereGeometry args={[b.r, 10, 8]} />
            <meshBasicMaterial color="#fff8dc" transparent opacity={0.9} />
          </mesh>
        );
      })}
      {/* gas que sube por el cuello y se escapa */}
      {fuga > 0.01 &&
        Array.from({ length: 22 }, (_, i) => {
          const t = (i / 22 + e.frame * 0.017 * (1 - 0.4 * e.frio)) % 1;
          const fuera = Math.max(0, t - 0.5) * 2;
          const lado = i % 2 === 0 ? -1 : 1;
          return (
            <mesh key={i} position={[lado * (0.11 + fuera * (0.25 + (i % 5) * 0.14)), 0.7 + t * 3.1, 0.12 + ((i % 3) - 1) * 0.06]}>
              <sphereGeometry args={[0.05 + fuera * 0.06, 10, 8]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={fuga * (1 - fuera * 0.8)} />
            </mesh>
          );
        })}
      {conCuchara && e.cuchara > 0.01 && e.tapon < 0.05 && <Cuchara v={e.cuchara} />}
      {conCuchara && e.tapon > 0.01 && <Tapon v={e.tapon} />}
    </group>
  );
};

const Cubitos: React.FC<{ op: number; frame: number }> = ({ op, frame }) => (
  <group scale={op}>
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.25, -2.05 + (i % 3) * 0.16, Math.sin(a) * 1.05]} rotation={[i, i * 2 + frame * 0.005, i * 3]}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
          <meshStandardMaterial color="#d8f1ff" roughness={0.1} transparent opacity={0.8} emissive="#5fb4e8" emissiveIntensity={0.3} />
        </mesh>
      );
    })}
  </group>
);

export const ChampagneCuchara: React.FC<{ e: EstadoCuchara }> = ({ e }) => {
  const sep = 1.25 * e.doble;
  const esc = 1 - 0.2 * e.doble;
  return (
    <group>
      <group position={[-sep, 0, 0]} scale={esc}>
        <Botella e={e} conCuchara />
        {e.medidor > 0.01 && <Manometro baja={e.baja} op={e.medidor} y={-0.5} />}
      </group>
      {e.doble > 0.01 && (
        <group position={[sep + (1 - e.doble) * 4, 0, 0]} scale={esc}>
          <Botella e={e} conCuchara={false} />
          {e.medidor > 0.01 && <Manometro baja={e.baja} op={e.medidor} y={-0.5} />}
        </group>
      )}
      {e.frio > 0.01 && <Cubitos op={e.frio} frame={e.frame} />}
      {e.corcho > 0.01 && (
        <group position={[1.75, -2.0, 0.4]} rotation={[0, 0, 1.45]} scale={e.corcho}>
          <mesh castShadow>
            <cylinderGeometry args={[0.21, 0.19, 0.5, 28]} />
            <meshStandardMaterial color="#c99a62" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.32, 0]} scale={[1, 0.65, 1]} castShadow>
            <sphereGeometry args={[0.33, 28, 20]} />
            <meshStandardMaterial color="#d8ab72" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaCuchara = (): EstadoCuchara => ({
  frame: 24,
  cuchara: 1,
  fuga: 1,
  doble: 0,
  medidor: 0,
  baja: 0,
  frio: 0,
  tapon: 0,
  corcho: 1,
});
