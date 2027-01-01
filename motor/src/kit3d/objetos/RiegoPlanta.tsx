import React from "react";
import * as THREE from "three";

// Planta en maceta al sol con regadera, y un corte de una hoja con una gota que hace de lente.
// Hoja lisa: la gota apoyada junta la luz POR DEBAJO de la hoja. Hoja peluda: los pelos sostienen la gota
// en alto y el punto de luz cae justo sobre la hoja (mancha quemada).

export type EstadoRiego = {
  frame: number;
  /** 0..1 altura del sol (0 = mañana, bajo; 1 = mediodía) */
  sol: number;
  /** 0..1 planta caída y tierra seca */
  seca: number;
  /** 0..1 gotas sobre las hojas */
  gotas: number;
  /** 0..1 vista del corte de la hoja (esconde la planta) */
  corte: number;
  /** 0..1 rayos que atraviesan la gota */
  rayos: number;
  /** 0..1 pelos que levantan la gota */
  pelos: number;
  /** 0..1 mancha quemada */
  quema: number;
  /** 0..1 regadera echando agua a la tierra */
  riego: number;
  /** 0..1 vapor que se escapa */
  vapor: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mezcla = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(t)).getHexString();

const Barra: React.FC<{ a: [number, number, number]; b: [number, number, number]; r: number; color: string; op?: number }> = ({ a, b, r, color, op = 1 }) => {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = va.clone().addScaledVector(d, 0.5);
  return (
    <mesh position={m} quaternion={q}>
      <cylinderGeometry args={[r, r, Math.max(0.001, d.length()), 12]} />
      <meshBasicMaterial color={color} transparent opacity={op} depthWrite={false} />
    </mesh>
  );
};

const Agua: React.FC<{ op?: number }> = ({ op = 0.55 }) => (
  <meshStandardMaterial color="#8fd6ff" emissive="#2f8fd0" emissiveIntensity={0.35} roughness={0.08} transparent opacity={op} depthWrite={false} />
);

/** Hojas: [x, y, giro, largo] */
const HOJAS: [number, number, number, number][] = [
  [-0.75, 1.45, 0.25, 1],
  [0.75, 1.65, -0.25, 1],
  [-0.65, 2.15, 0.45, 0.9],
  [0.65, 2.35, -0.45, 0.9],
  [0, 2.75, 1.57, 0.7],
];

const Planta: React.FC<{ e: EstadoRiego }> = ({ e }) => {
  const s = clamp01(e.seca);
  const verde = mezcla("#3fae4e", "#9a8a3a", s);
  return (
    <group>
      {/* maceta y tierra */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.62, 0.9, 40]} />
        <meshStandardMaterial color="#b8653a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.14, 40]} />
        <meshStandardMaterial color="#c9764a" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.04, 40]} />
        <meshStandardMaterial color={mezcla("#3b2416", "#b39470", s)} roughness={1} />
      </mesh>
      {/* grietas de tierra seca */}
      {s > 0.5 &&
        [
          [-0.4, 0.2, 0.6],
          [0.35, 0.3, -0.5],
          [0.1, -0.35, 1.3],
          [-0.25, -0.2, -1],
        ].map(([x, z, a], i) => (
          <mesh key={i} position={[x, 1.005, z]} rotation={[0, a, 0]}>
            <boxGeometry args={[0.38, 0.012, 0.03]} />
            <meshBasicMaterial color="#4a2f1c" />
          </mesh>
        ))}
      {/* tallo */}
      <Barra a={[0, 0.98, 0]} b={[0.25 * s, 2.75 - 0.35 * s, 0]} r={0.06} color={verde} />
      {HOJAS.map(([x, y, g, l], i) => {
        const lado = x === 0 ? 1 : Math.sign(x);
        const cae = s * (x === 0 ? 1.3 : 0.95);
        const yy = y - 0.5 * s;
        return (
          <group key={i}>
            <Barra a={[0.12 * s, yy - 0.2, 0]} b={[x * 0.65, yy, 0]} r={0.03} color={verde} />
            <group position={[x * (1 - 0.12 * s), yy - 0.2 * s, 0]} rotation={[0.35, 0, g - lado * cae]}>
              <mesh scale={[0.6 * l, 0.07, 0.34 * l]} castShadow>
                <sphereGeometry args={[1, 28, 18]} />
                <meshStandardMaterial color={verde} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.07, 0]}>
                <boxGeometry args={[1.0 * l, 0.012, 0.018]} />
                <meshBasicMaterial color={mezcla("#8fe08a", "#c9b866", s)} />
              </mesh>
              {e.gotas > 0.01 && x !== 0 && (
                <group position={[0.08 * lado, 0.07, 0.08]} scale={clamp01(e.gotas)}>
                  <mesh scale={[1, 0.7, 1]}>
                    <sphereGeometry args={[0.14, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <Agua op={0.8} />
                  </mesh>
                  <mesh position={[-0.04, 0.07, 0.06]}>
                    <sphereGeometry args={[0.025, 10, 10]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
};

const Regadera: React.FC<{ e: EstadoRiego }> = ({ e }) => {
  const v = clamp01(e.riego);
  if (v <= 0.01) return null;
  const pico: [number, number, number] = [0.72, 1.92, 0.7];
  return (
    <group>
      <group position={[1.55 + (1 - v) * 2, 2.05, 0.7]} rotation={[0, 0, 0.35 * v]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.42, 0.62, 32]} />
          <meshStandardMaterial color="#2f9fb8" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0.36, 0.1, 0]}>
          <torusGeometry args={[0.24, 0.05, 12, 32]} />
          <meshStandardMaterial color="#2f9fb8" roughness={0.35} />
        </mesh>
        <Barra a={[-0.35, -0.1, 0]} b={[-0.85, 0.18, 0]} r={0.075} color="#2f9fb8" />
      </group>
      {v > 0.9 &&
        Array.from({ length: 16 }, (_, i) => {
          const t = (((e.frame * 0.045 + i / 16) % 1) + 1) % 1;
          return (
            <mesh key={i} position={[pico[0] - 0.4 * t, pico[1] - 0.9 * t * t - 0.02, pico[2] - 0.3 * t]} scale={[1, 1.7, 1]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshBasicMaterial color="#9fdcff" />
            </mesh>
          );
        })}
    </group>
  );
};

/** Corte: hoja de perfil, gota grande y rayos. */
const Corte: React.FC<{ e: EstadoRiego }> = ({ e }) => {
  const p = clamp01(e.pelos);
  const R = 0.68;
  const hoja = 1.55;
  const cy = hoja + 0.09 + p * 1.0;
  // apoyada junta la luz debajo de la hoja; sostenida por los pelos, sobre la hoja
  const foco = 0.25 + p * (hoja + 0.09 - 0.25);
  const ray = clamp01(e.rayos);
  return (
    <group>
      <mesh position={[0, hoja, 0]}>
        <boxGeometry args={[4, 0.18, 1.1]} />
        <meshStandardMaterial color="#3fae4e" roughness={0.5} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, hoja - 0.1, 0]}>
        <boxGeometry args={[4, 0.04, 1.12]} />
        <meshStandardMaterial color="#2a7a37" roughness={0.6} />
      </mesh>
      {p > 0.02 &&
        Array.from({ length: 27 }, (_, i) => {
          const x = -1.75 + i * 0.135;
          const dentro = Math.abs(x) < R * 0.8;
          const alto = dentro ? cy - Math.sqrt(R * R - x * x) - hoja - 0.09 : 0.42;
          return <Barra key={i} a={[x, hoja + 0.09, 0.35]} b={[x + (i % 2 ? 0.05 : -0.05), hoja + 0.09 + Math.max(0.05, alto) * p, 0.35]} r={0.014} color="#e8f5d0" />;
        })}
      {/* gota: media esfera apoyada, esfera entera cuando la levantan los pelos */}
      <group position={[0, cy, 0]}>
        <mesh renderOrder={2}>
          <sphereGeometry args={[R, 48, 32, 0, Math.PI * 2, 0, Math.PI * (0.5 + 0.5 * p)]} />
          <Agua op={0.45} />
        </mesh>
        <mesh position={[-0.28, 0.4, 0.5]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
      </group>
      {ray > 0.01 &&
        [-0.46, -0.23, 0, 0.23, 0.46].map((x) => {
          const entra = cy + Math.sqrt(R * R - x * x);
          const sale: [number, number, number] = [x * 0.7, p > 0.5 ? cy - Math.sqrt(R * R - x * x * 0.49) : cy, 0.72];
          return (
            <group key={x}>
              <Barra a={[x, 4.1, 0.72]} b={[x, entra, 0.72]} r={0.028} color="#ffd24a" op={ray} />
              <Barra a={[x, entra, 0.72]} b={sale} r={0.028} color="#ffe38a" op={ray} />
              <Barra a={sale} b={[0, foco, 0.72]} r={0.028} color="#ffe38a" op={ray} />
            </group>
          );
        })}
      {ray > 0.5 && (
        <mesh position={[0, foco, 0.74]} scale={1 + 0.2 * Math.sin(e.frame * 0.3)}>
          <sphereGeometry args={[0.11, 20, 20]} />
          <meshBasicMaterial color={p > 0.5 ? "#ff5a2a" : "#fff2a0"} />
        </mesh>
      )}
      {e.quema > 0.01 && (
        <group position={[0, hoja, 0.57]}>
          <mesh scale={[0.4 * clamp01(e.quema), 0.12, 1]}>
            <circleGeometry args={[1, 32]} />
            <meshBasicMaterial color="#5a2d0c" />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const RiegoPlanta: React.FC<{ e: EstadoRiego }> = ({ e }) => {
  const a = (1 - clamp01(e.sol)) * 1.15;
  const solPos: [number, number, number] = [-1.65 - 0.35 * Math.sin(a), 2.0 + 1.25 * Math.cos(a), -1.4];
  const enCorte = e.corte > 0.5;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[3.6, 64]} />
        <meshStandardMaterial color="#3a4a45" roughness={1} />
      </mesh>
      <group position={enCorte ? [-1.55, 3.6, -0.4] : solPos} scale={0.72}>
        <mesh>
          <sphereGeometry args={[0.38, 32, 24]} />
          <meshBasicMaterial color="#ffd24a" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.58, 32, 24]} />
          <meshBasicMaterial color="#ffb020" transparent opacity={0.22} depthWrite={false} />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const g = (i / 10) * Math.PI * 2 + e.frame * 0.02;
          return <Barra key={i} a={[Math.cos(g) * 0.62, Math.sin(g) * 0.62, 0]} b={[Math.cos(g) * 0.84, Math.sin(g) * 0.84, 0]} r={0.03} color="#ffd24a" />;
        })}
      </group>
      {enCorte ? (
        <Corte e={e} />
      ) : (
        <group>
          <Planta e={e} />
          <Regadera e={e} />
          {e.vapor > 0.01 &&
            Array.from({ length: 18 }, (_, i) => {
              const t = (((e.frame * 0.018 + i / 18) % 1) + 1) % 1;
              return (
                <mesh key={i} position={[-1.1 + ((i * 0.618) % 1) * 2.2 + 0.1 * Math.sin(t * 7 + i), 1.4 + t * 2, 0.4]}>
                  <sphereGeometry args={[0.035 + 0.045 * t, 10, 10]} />
                  <meshBasicMaterial color="#d8f0ff" transparent opacity={0.6 * (1 - t) * clamp01(e.vapor)} depthWrite={false} />
                </mesh>
              );
            })}
        </group>
      )}
    </group>
  );
};

export const estadoPortadaRiego = (): EstadoRiego => ({ frame: 20, sol: 1, seca: 0.85, gotas: 0, corte: 0, rayos: 0, pelos: 0, quema: 0, riego: 0, vapor: 0 });
