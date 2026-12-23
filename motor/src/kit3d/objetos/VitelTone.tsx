import React from "react";
import * as THREE from "three";

// Fuente de vitel toné sobre la mesa y, alrededor, lo que cuenta la historia: torre Eiffel (el malentendido),
// bota de Italia con el Piamonte marcado, barco de inmigrantes, sol + arbolito (Navidad con calor) y frasco de
// mayonesa tachado. La tapa de la mesa está en y = 0. Todo sale del estado, nada de useFrame.

export type EstadoVitel = {
  frame: number;
  salsa: number;   // 0..1 cuánta salsa cubre las fetas
  abre: number;    // 0..1 las fetas se levantan y aparece la lata de atún (ternera + atún)
  paris: number;   // 0..1 torre Eiffel
  italia: number;  // 0..1 bota de Italia
  barco: number;   // 0..1 barco visible
  viaje: number;   // 0..1 posición del barco (derecha -> izquierda)
  calor: number;   // 0..1 sol y arbolito
  frio: number;    // 0..1 cristales sobre la fuente
  mayo: number;    // 0..1 frasco de mayonesa
  tacha: number;   // 0..1 cruz roja sobre el frasco
};

const c = (v: number) => Math.min(1, Math.max(0, v));
const esc = (v: number): [number, number, number] => {
  const s = c(v) + 0.0001;
  return [s, s, s];
};

const FETAS = Array.from({ length: 9 }, (_, i) => {
  if (i === 0) return { x: 0, z: 0 };
  const a = ((i - 1) / 8) * Math.PI * 2;
  return { x: Math.cos(a) * 1.25, z: Math.sin(a) * 1.05 };
});

const ALCAPARRAS = Array.from({ length: 22 }, (_, i) => {
  const a = i * 2.399963;
  const r = 0.25 + (((i * 37) % 100) / 100) * 1.45;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.85 };
});

const bota = () => {
  // silueta simplificada de Italia (x hacia la derecha, y hacia arriba)
  const p: [number, number][] = [
    [-1.35, 1.25], [-0.95, 1.55], [-0.2, 1.7], [0.45, 1.6], [0.35, 1.25], [0.05, 1.05], [0.25, 0.55],
    [0.8, 0.0], [1.3, -0.3], [1.75, -0.65], [1.6, -0.9], [1.25, -0.75], [1.1, -1.0], [1.3, -1.25],
    [0.95, -1.7], [0.75, -1.55], [0.85, -1.15], [0.45, -0.75], [-0.05, -0.45], [-0.45, 0.15],
    [-0.65, 0.6], [-1.0, 0.75], [-1.45, 0.65],
  ];
  const s = new THREE.Shape();
  s.moveTo(p[0][0], p[0][1]);
  p.slice(1).forEach(([x, y]) => s.lineTo(x, y));
  s.closePath();
  return s;
};

const piamonte = () => {
  const s = new THREE.Shape();
  s.moveTo(-1.35, 1.25);
  s.lineTo(-0.95, 1.55);
  s.lineTo(-0.55, 1.45);
  s.lineTo(-0.5, 0.95);
  s.lineTo(-1.0, 0.75);
  s.lineTo(-1.45, 0.65);
  s.closePath();
  return s;
};

const Mat: React.FC<{ color: string; r?: number; m?: number; e?: number }> = ({ color, r = 0.55, m = 0, e = 0 }) => (
  <meshStandardMaterial color={color} roughness={r} metalness={m} emissive={color} emissiveIntensity={e} />
);

export const VitelTone: React.FC<{ e: EstadoVitel }> = ({ e }) => {
  const forma = React.useMemo(bota, []);
  const region = React.useMemo(piamonte, []);
  const ab = c(e.abre);
  const salsa = c(e.salsa);
  return (
    <group>
      {/* mesa */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <boxGeometry args={[7, 0.3, 4.6]} />
        <Mat color="#6b4128" r={0.75} />
      </mesh>

      {/* fuente */}
      <group position={[0, 0.05, 0.2]}>
        <mesh scale={[1.12, 1, 0.98]} castShadow receiveShadow>
          <cylinderGeometry args={[2.15, 1.85, 0.18, 64]} />
          <Mat color="#f4f1ea" r={0.25} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.12, 0.98, 1]}>
          <torusGeometry args={[2.08, 0.07, 12, 64]} />
          <Mat color="#d9a441" r={0.3} m={0.5} />
        </mesh>
        {FETAS.map((f, i) => (
          <group key={i} position={[f.x * (1 + ab * 0.12), 0.16 + (i % 3) * 0.035 + ab * (0.25 + (i % 3) * 0.12), f.z]}>
            <mesh scale={[1, 1, 0.8]} castShadow>
              <cylinderGeometry args={[0.7, 0.7, 0.08, 36]} />
              <Mat color="#c98470" r={0.6} />
            </mesh>
            <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}>
              <torusGeometry args={[0.66, 0.045, 8, 36]} />
              <Mat color="#8d5240" />
            </mesh>
          </group>
        ))}
        {/* salsa: manchas cremosas que tapan las fetas */}
        {salsa > 0.01 &&
          FETAS.map((f, i) => (
            <mesh
              key={i}
              position={[f.x * 0.86, 0.29 + (i % 3) * 0.02 + ab * 0.9, f.z * 0.86]}
              scale={[0.68 * salsa, 0.09 * salsa, 0.55 * salsa]}
              rotation={[0, i * 1.3, 0]}
              castShadow
            >
              <sphereGeometry args={[1, 24, 16]} />
              <Mat color="#ead9a6" r={0.35} />
            </mesh>
          ))}
        {salsa > 0.5 &&
          ALCAPARRAS.map((a, i) => (
            <mesh key={i} position={[a.x, 0.41 + ab * 0.9, a.z]} castShadow>
              <sphereGeometry args={[0.085, 12, 10]} />
              <Mat color="#56702c" r={0.4} />
            </mesh>
          ))}
        {/* cristales de frío */}
        {c(e.frio) > 0.01 &&
          Array.from({ length: 18 }, (_, i) => {
            const a = i * 2.399963;
            const sube = ((e.frame * 0.012 + i * 0.137) % 1) * 1.6;
            return (
              <mesh key={i} position={[Math.cos(a) * (0.5 + (i % 5) * 0.35), 0.5 + sube, Math.sin(a) * 1.3]} rotation={[e.frame / 30, a, 0]} scale={esc(e.frio)}>
                <octahedronGeometry args={[0.11]} />
                <Mat color="#bfe8ff" r={0.2} e={0.6} />
              </mesh>
            );
          })}
      </group>

      {/* lata de atún */}
      <group position={[1.75, 1.9, 0.6]} scale={esc(ab)} rotation={[0.5, e.frame / 45, 0.15]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.65, 0.65, 0.5, 40]} />
          <Mat color="#2f6fb2" r={0.4} m={0.3} />
        </mesh>
        {[0.27, -0.27].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.67, 0.67, 0.07, 40]} />
            <Mat color="#cfd5da" r={0.25} m={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.04, 8, 24]} />
          <Mat color="#8f979e" r={0.3} m={0.8} />
        </mesh>
      </group>

      {/* torre Eiffel */}
      <group position={[0, 0, -1.9]} scale={esc(e.paris)}>
        {[-1, 1].map((x) =>
          [-1, 1].map((z) => (
            <group key={`${x}${z}`}>
              <mesh position={[x * 0.72, 0.75, z * 0.35]} rotation={[-z * 0.2, 0, x * 0.42]} castShadow>
                <boxGeometry args={[0.22, 1.65, 0.22]} />
                <Mat color="#c9a15c" r={0.35} m={0.6} />
              </mesh>
              <mesh position={[x * 0.25, 2.3, z * 0.12]} rotation={[-z * 0.08, 0, x * 0.15]} castShadow>
                <boxGeometry args={[0.14, 1.6, 0.14]} />
                <Mat color="#c9a15c" r={0.35} m={0.6} />
              </mesh>
            </group>
          )),
        )}
        {[[1.5, 1.2], [3.05, 0.55]].map(([y, a]) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[a, 0.14, a * 0.6]} />
            <Mat color="#d9b36c" r={0.35} m={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 3.7, 0]}>
          <coneGeometry args={[0.17, 1.25, 8]} />
          <Mat color="#d9b36c" r={0.35} m={0.6} />
        </mesh>
      </group>

      {/* Italia con el Piamonte */}
      <group position={[-0.1, 2.9, -0.8]} scale={esc(e.italia)} rotation={[-0.15, Math.sin(e.frame / 40) * 0.12, 0]}>
        <mesh castShadow>
          <extrudeGeometry args={[forma, { depth: 0.2, bevelEnabled: false }]} />
          <Mat color="#3f9d6a" r={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.22]}>
          <extrudeGeometry args={[region, { depth: 0.1 + Math.sin(e.frame / 6) * 0.04, bevelEnabled: false }]} />
          <Mat color="#ff6a00" r={0.5} e={0.35} />
        </mesh>
      </group>

      {/* barco de los inmigrantes sobre una franja de mar */}
      <group position={[0, 2.3, -1.4]} scale={esc(e.barco)}>
        <mesh position={[0, -0.55, 0]}>
          <boxGeometry args={[6.4, 0.22, 0.8]} />
          <Mat color="#2478c4" r={0.3} e={0.2} />
        </mesh>
        <group position={[2.0 - 4.0 * c(e.viaje), Math.sin(e.frame / 9) * 0.07, 0.1]} rotation={[0, 0, Math.sin(e.frame / 11) * 0.04]}>
          <mesh castShadow rotation={[Math.PI, 0, 0]}>
            <cylinderGeometry args={[1.15, 0.75, 0.65, 4]} />
            <Mat color="#b8402f" r={0.6} />
          </mesh>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.0, 0.45, 0.6]} />
            <Mat color="#f2efe6" />
          </mesh>
          {[-0.25, 0.25].map((x) => (
            <mesh key={x} position={[x, 1.05, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.6, 16]} />
              <Mat color="#22262e" />
            </mesh>
          ))}
          {[0, 1, 2].map((i) => {
            const t = (e.frame / 40 + i / 3) % 1;
            return (
              <mesh key={i} position={[0.25 + t * 0.9, 1.45 + t * 0.7, 0]}>
                <sphereGeometry args={[0.1 + t * 0.18, 12, 10]} />
                <meshStandardMaterial color="#dfe4ea" transparent opacity={0.7 * (1 - t)} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* sol de diciembre */}
      <group position={[1.5, 2.8, -1.5]} scale={esc(e.calor)}>
        <mesh>
          <sphereGeometry args={[0.65, 28, 20]} />
          <Mat color="#ffb020" e={1.1} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + e.frame / 70;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.32, 0.08, 0.08]} />
              <Mat color="#ffb020" e={1} />
            </mesh>
          );
        })}
      </group>
      {/* arbolito */}
      <group position={[-1.9, 0, -1.6]} scale={esc(e.calor)}>
        {[[0.6, 1.0], [1.35, 0.8], [2.05, 0.6]].map(([y, r]) => (
          <mesh key={y} position={[0, y, 0]} castShadow>
            <coneGeometry args={[r, 1.1, 24]} />
            <Mat color="#23774a" />
          </mesh>
        ))}
        {Array.from({ length: 9 }, (_, i) => {
          const y = 0.45 + i * 0.22;
          const r = 0.85 - i * 0.075;
          const a = i * 2.4;
          return (
            <mesh key={i} position={[Math.sin(a) * r, y, Math.abs(Math.cos(a)) * r]}>
              <sphereGeometry args={[0.09, 12, 10]} />
              <Mat color={i % 2 ? "#ff4d4d" : "#ffc53d"} e={0.8} />
            </mesh>
          );
        })}
        <mesh position={[0, 2.75, 0]}>
          <octahedronGeometry args={[0.2]} />
          <Mat color="#ffe27a" e={1} />
        </mesh>
      </group>

      {/* mayonesa */}
      <group position={[0.2, 2.3, 0.4]} scale={esc(e.mayo)}>
        <mesh castShadow>
          <cylinderGeometry args={[0.75, 0.75, 1.45, 40]} />
          <Mat color="#f6ecc4" r={0.2} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.765, 0.765, 0.6, 40]} />
          <Mat color="#3b7fc4" r={0.6} />
        </mesh>
        <mesh position={[0, 0.88, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.62, 0.3, 40]} />
          <Mat color="#d8dde2" r={0.3} m={0.7} />
        </mesh>
        {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
          <mesh key={a} position={[0, 0.1, 0.95]} rotation={[0, 0, a]} scale={[c(e.tacha * 2 - i) + 0.0001, c(e.tacha * 4) > 0 ? 1 : 0.0001, 1]}>
            <boxGeometry args={[2.5, 0.24, 0.12]} />
            <Mat color="#ff4d4d" e={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const estadoPortadaVitel = (): EstadoVitel => ({
  frame: 20, salsa: 1, abre: 0, paris: 1, italia: 0, barco: 0, viaje: 0, calor: 0, frio: 0, mayo: 0, tacha: 0,
});
