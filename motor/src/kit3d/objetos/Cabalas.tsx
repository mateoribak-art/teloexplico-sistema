import React from "react";
import * as THREE from "three";

// Cábalas de Año Nuevo: plato de lentejas, lenteja junto a moneda, bolsa romana entre columnas,
// reloj de las doce, manzana con alguien que da la vuelta con la valija y tarjeta. Todo sale del `frame`.

export type EstadoCabalas = {
  frame: number;
  plato: number; // 0..1 cazuela de lentejas
  sol: number; // 0..1 sol de verano
  moneda: number; // 0..1 lenteja gigante y moneda
  iguala: number; // 0..1 la moneda se acerca a la lenteja
  roma: number; // 0..1 columnas y bolsa de cuero
  reloj: number; // 0..1 reloj de las doce (con el plato chico)
  manzana: number; // 0..1 manzana y persona con valija
  vuelta: number; // 0..n vueltas dadas
  tarjeta: number; // 0..1 tarjeta y lenteja que rebota
  opciones: number; // 0..1 lentejas y valija lado a lado
};

export const estadoPortadaCabalas = (): EstadoCabalas => ({
  frame: 0, plato: 1, sol: 0, moneda: 0, iguala: 0, roma: 0, reloj: 0, manzana: 0, vuelta: 0, tarjeta: 0, opciones: 0,
});

const azar = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const TONOS = ["#b9803f", "#a56a2f", "#c89654", "#8f6a35"];

const Lenteja: React.FC<{ r?: number; color?: string }> = ({ r = 0.2, color = TONOS[0] }) => (
  <mesh castShadow scale={[1, 0.42, 1]}>
    <sphereGeometry args={[r, 24, 18]} />
    <meshPhysicalMaterial color={color} roughness={0.42} clearcoat={0.5} />
  </mesh>
);

const Cazuela: React.FC<{ frame: number; vapor?: boolean }> = ({ frame, vapor = true }) => {
  const perfil = [
    [0, 0], [1.3, 0], [1.75, 0.25], [2.05, 0.8], [2.15, 1.15], [2.02, 1.18], [1.9, 0.82], [1.62, 0.4], [1.2, 0.22], [0, 0.22],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[perfil, 64]} />
        <meshPhysicalMaterial color="#b4492c" roughness={0.35} clearcoat={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.82, 0]} scale={[1, 0.18, 1]}>
        <sphereGeometry args={[1.88, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#7d4a22" roughness={0.55} />
      </mesh>
      {Array.from({ length: 170 }, (_, i) => {
        const radio = Math.sqrt((i + 0.5) / 170) * 1.75;
        const a = i * 2.39996;
        const y = 0.86 + 0.34 * (1 - (radio / 1.88) ** 2) + azar(i) * 0.05;
        return (
          <group key={i} position={[Math.cos(a) * radio, y, Math.sin(a) * radio]} rotation={[(azar(i + 9) - 0.5) * 0.9, a, (azar(i + 5) - 0.5) * 0.9]}>
            <Lenteja r={0.17} color={TONOS[i % 4]} />
          </group>
        );
      })}
      {vapor &&
        Array.from({ length: 12 }, (_, i) => {
          const t = (frame * 0.012 + i / 12) % 1;
          return (
            <mesh key={i} position={[(azar(i) - 0.5) * 2 + Math.sin(t * 5 + i) * 0.2, 1.35 + t * 1.8, (azar(i + 3) - 0.5) * 1.2]}>
              <sphereGeometry args={[0.1 + t * 0.2, 12, 10]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.12 * Math.sin(t * Math.PI)} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};

const Sol: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[1.9, 2.3, -2.5]} rotation={[0, 0, frame / 60]} scale={0.7}>
    <mesh>
      <sphereGeometry args={[0.55, 32, 24]} />
      <meshStandardMaterial color="#ffc53d" emissive="#ffb000" emissiveIntensity={1} />
    </mesh>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0]} rotation={[0, 0, a]}>
          <boxGeometry args={[0.32, 0.09, 0.09]} />
          <meshStandardMaterial color="#ffc53d" emissive="#ffb000" emissiveIntensity={0.9} />
        </mesh>
      );
    })}
  </group>
);

const Moneda: React.FC = () => (
  <group>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[1, 1, 0.22, 64]} />
      <meshStandardMaterial color="#e8b93c" metalness={0.75} roughness={0.28} />
    </mesh>
    {[0.12, -0.12].map((z) => (
      <group key={z} position={[0, 0, z]}>
        <mesh>
          <torusGeometry args={[0.82, 0.05, 12, 64]} />
          <meshStandardMaterial color="#f6d876" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.36, 0.06, 12, 48]} />
          <meshStandardMaterial color="#f6d876" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Lenteja gigante de frente y moneda: redondas y chatas, las dos. */
const Comparacion: React.FC<{ frame: number; iguala: number }> = ({ frame, iguala }) => {
  const giro = Math.sin(frame / 18) * 0.7;
  const x = 1.45 - 0.3 * iguala;
  return (
    <group position={[0, 1.8, 0]} scale={0.74}>
      <group position={[-x, 0, 0]} rotation={[0, giro, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow scale={[1, 0.34, 1]}>
          <sphereGeometry args={[1.05, 48, 32]} />
          <meshPhysicalMaterial color="#a56a2f" roughness={0.55} clearcoat={0.3} />
        </mesh>
        <mesh>
          <torusGeometry args={[1.04, 0.05, 12, 64]} />
          <meshStandardMaterial color="#d9a866" roughness={0.6} />
        </mesh>
      </group>
      <group position={[x, 0, 0]} rotation={[0, -giro, 0]}>
        <Moneda />
      </group>
    </group>
  );
};

const Columna: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, -0.8]}>
    <mesh position={[0, 0.15, 0]} castShadow>
      <boxGeometry args={[0.95, 0.3, 0.95]} />
      <meshStandardMaterial color="#d9d2c1" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.85, 0]} castShadow>
      <cylinderGeometry args={[0.3, 0.37, 3.1, 14]} />
      <meshStandardMaterial color="#e6dfce" roughness={0.65} flatShading />
    </mesh>
    <mesh position={[0, 3.55, 0]} castShadow>
      <boxGeometry args={[1, 0.3, 1]} />
      <meshStandardMaterial color="#d9d2c1" roughness={0.7} />
    </mesh>
  </group>
);

const Roma: React.FC<{ frame: number }> = ({ frame }) => {
  const perfil = [
    [0, 0], [0.8, 0], [1.08, 0.35], [1.02, 0.9], [0.6, 1.35], [0.34, 1.55], [0.55, 1.9], [0.46, 1.92], [0.26, 1.58],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return (
    <group>
      <Columna x={-1.9} />
      <Columna x={1.9} />
      <group rotation={[0, Math.sin(frame / 30) * 0.3, 0]}>
        <mesh castShadow>
          <latheGeometry args={[perfil, 48]} />
          <meshStandardMaterial color="#8a5630" roughness={0.75} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.37, 0.07, 12, 40]} />
          <meshStandardMaterial color="#d8b25a" roughness={0.5} />
        </mesh>
      </group>
      {Array.from({ length: 26 }, (_, i) => {
        const t = (frame * 0.022 + i / 26) % 1;
        const lado = i % 2 ? 1 : -1;
        return (
          <group key={i} position={[lado * (0.25 + t * (0.5 + azar(i))), 1.9 + Math.sin(t * Math.PI) * 0.9 - t * 1.8, 0.4 + azar(i + 4) * t]} rotation={[t * 6 + i, i, t * 4]}>
            <Lenteja r={0.16} color={TONOS[i % 4]} />
          </group>
        );
      })}
    </group>
  );
};

const Reloj: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <group position={[0, 2.55, -0.6]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.25, 1.25, 0.22, 64]} />
        <meshPhysicalMaterial color="#f4efe4" roughness={0.35} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <torusGeometry args={[1.25, 0.1, 16, 80]} />
        <meshStandardMaterial color="#d8b25a" metalness={0.85} roughness={0.25} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 0.98, Math.cos(a) * 0.98, 0.15]}>
            <sphereGeometry args={[i === 0 ? 0.13 : 0.065, 14, 12]} />
            <meshStandardMaterial color={i === 0 ? "#c0392b" : "#20232b"} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.4, 0.16]}>
        <boxGeometry args={[0.09, 0.82, 0.04]} />
        <meshStandardMaterial color="#20232b" />
      </mesh>
      <mesh position={[0, 0.28, 0.2]}>
        <boxGeometry args={[0.15, 0.56, 0.04]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
    </group>
    <group position={[0, 0, 0.8]} scale={0.6}>
      <Cazuela frame={frame} />
    </group>
  </group>
);

const Valija: React.FC = () => (
  <group>
    <mesh position={[0, 0.55, 0]} castShadow>
      <boxGeometry args={[1, 0.8, 0.42]} />
      <meshPhysicalMaterial color="#e0483e" roughness={0.35} clearcoat={0.8} />
    </mesh>
    {[-0.28, 0.28].map((x) => (
      <mesh key={x} position={[x, 0.55, 0]}>
        <boxGeometry args={[0.1, 0.83, 0.45]} />
        <meshStandardMaterial color="#ffd76a" roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[0, 1.04, 0]}>
      <torusGeometry args={[0.2, 0.045, 10, 32, Math.PI]} />
      <meshStandardMaterial color="#2b2b31" roughness={0.5} />
    </mesh>
    {[-0.38, 0.38].map((x) => (
      <mesh key={x} position={[x, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.3, 16]} />
        <meshStandardMaterial color="#2b2b31" />
      </mesh>
    ))}
  </group>
);

/** Persona sin cara, con ojotas. */
const Persona: React.FC<{ paso: number }> = ({ paso }) => (
  <group>
    {[-0.16, 0.16].map((x, i) => {
      const s = Math.sin(paso + i * Math.PI) * 0.22;
      return (
        <group key={x} position={[x, 0, s]}>
          <mesh position={[0, 0.45, -s * 0.4]} castShadow>
            <capsuleGeometry args={[0.1, 0.55, 6, 14]} />
            <meshStandardMaterial color="#f0c09a" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.07, 0.06]}>
            <boxGeometry args={[0.22, 0.09, 0.4]} />
            <meshStandardMaterial color="#2f8cff" roughness={0.5} />
          </mesh>
        </group>
      );
    })}
    <mesh position={[0, 1.3, 0]} castShadow>
      <capsuleGeometry args={[0.34, 0.45, 8, 24]} />
      <meshStandardMaterial color="#4fbf8b" roughness={0.55} />
    </mesh>
    <mesh position={[0, 2.12, 0]} castShadow>
      <sphereGeometry args={[0.32, 32, 24]} />
      <meshStandardMaterial color="#f0c09a" roughness={0.5} />
    </mesh>
    <mesh position={[0, 2.21, -0.03]}>
      <sphereGeometry args={[0.345, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      <meshStandardMaterial color="#4a2f1c" roughness={0.8} />
    </mesh>
  </group>
);

const Casa: React.FC<{ x: number; z: number; alto: number; color: string }> = ({ x, z, alto, color }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, alto / 2, 0]} castShadow>
      <boxGeometry args={[0.85, alto, 0.8]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
    <mesh position={[0, alto + 0.22, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.72, 0.45, 4]} />
      <meshStandardMaterial color="#8c3f30" roughness={0.6} />
    </mesh>
    <mesh position={[0, alto * 0.55, 0.41]}>
      <boxGeometry args={[0.3, 0.3, 0.03]} />
      <meshStandardMaterial color="#ffe08a" emissive="#ffc53d" emissiveIntensity={0.8} />
    </mesh>
  </group>
);

/** La manzana: casas en el medio y la persona que da la vuelta por la vereda, arrastrando la valija. */
const Manzana: React.FC<{ vuelta: number }> = ({ vuelta }) => {
  const R = 2;
  const a = vuelta * Math.PI * 2;
  const pos = (ang: number): [number, number, number] => [Math.sin(ang) * R, 0.12, Math.cos(ang) * R * 0.85];
  return (
    <group>
      <mesh position={[0, 0.05, 0]} receiveShadow scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[2.55, 2.55, 0.1, 64]} />
        <meshStandardMaterial color="#9aa0a8" roughness={0.85} />
      </mesh>
      <Casa x={-0.6} z={-0.4} alto={1.1} color="#e8d3a8" />
      <Casa x={0.55} z={-0.45} alto={0.85} color="#9fc3e0" />
      <Casa x={0} z={0.4} alto={0.6} color="#f0b7a4" />
      {Array.from({ length: 20 }, (_, i) => {
        const ang = (i / 20) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(ang) * R, 0.12, Math.cos(ang) * R * 0.85]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#ffc53d" emissive="#ffc53d" emissiveIntensity={(vuelta % 1) * 20 > i ? 1.2 : 0.05} />
          </mesh>
        );
      })}
      <group position={pos(a)} rotation={[0, a + Math.PI / 2, 0]} scale={0.8}>
        <Persona paso={vuelta * 60} />
      </group>
      <group position={pos(a - 0.45)} rotation={[0, a - 0.45 + Math.PI / 2, 0]} scale={0.8}>
        <Valija />
      </group>
    </group>
  );
};

const Tarjeta: React.FC<{ frame: number }> = ({ frame }) => {
  const t = (frame % 24) / 24;
  return (
    <group position={[0, 1.5, 0]}>
      <group rotation={[-0.1, Math.sin(frame / 25) * 0.35, 0.06]}>
        <mesh castShadow>
          <boxGeometry args={[3.2, 2, 0.12]} />
          <meshPhysicalMaterial color="#2b4fb8" roughness={0.3} clearcoat={1} />
        </mesh>
        <mesh position={[-0.95, 0.25, 0.08]}>
          <boxGeometry args={[0.55, 0.42, 0.04]} />
          <meshStandardMaterial color="#e8b93c" metalness={0.8} roughness={0.3} />
        </mesh>
        {[-1.05, -0.35, 0.35, 1.05].map((x) => (
          <mesh key={x} position={[x, -0.35, 0.08]}>
            <boxGeometry args={[0.55, 0.14, 0.03]} />
            <meshStandardMaterial color="#dfe6f5" />
          </mesh>
        ))}
      </group>
      <group position={[0.6, 1.25 + Math.sin(t * Math.PI) * 0.8, 0.3]} rotation={[0.8, 0, t * 3]}>
        <Lenteja r={0.36} />
      </group>
    </group>
  );
};

const Presencia: React.FC<{ v: number; children: React.ReactNode }> = ({ v, children }) =>
  v <= 0.01 ? null : (
    <group position={[0, -(1 - v) * 0.8, 0]} scale={0.4 + 0.6 * v}>
      {children}
    </group>
  );

export const Cabalas: React.FC<{ e: EstadoCabalas }> = ({ e }) => (
  <group>
    <Presencia v={e.plato}>
      <group rotation={[0, e.frame / 160, 0]} scale={0.84}>
        <Cazuela frame={e.frame} />
      </group>
    </Presencia>
    <Presencia v={e.sol}>
      <Sol frame={e.frame} />
    </Presencia>
    <Presencia v={e.moneda}>
      <Comparacion frame={e.frame} iguala={e.iguala} />
    </Presencia>
    <Presencia v={e.roma}>
      <Roma frame={e.frame} />
    </Presencia>
    <Presencia v={e.reloj}>
      <Reloj frame={e.frame} />
    </Presencia>
    <Presencia v={e.manzana}>
      <group scale={0.82}>
        <Manzana vuelta={e.vuelta} />
      </group>
    </Presencia>
    <Presencia v={e.tarjeta}>
      <group scale={0.88}>
        <Tarjeta frame={e.frame} />
      </group>
    </Presencia>
    <Presencia v={e.opciones}>
      <group position={[-1.05, 0.3, 0]} scale={0.48}>
        <Cazuela frame={e.frame} />
      </group>
      <group position={[1.15, 0.3, 0]} scale={1.4}rotation={[0, -0.3 + Math.sin(e.frame / 20) * 0.2, 0]}>
        <Valija />
      </group>
    </Presencia>
  </group>
);
