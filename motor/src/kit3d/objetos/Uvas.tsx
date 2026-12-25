import React from "react";
import * as THREE from "three";

// Las doce uvas: plato con uvas, garganta chiquita en corte (la uva como tapón), corte en cuatro a lo largo,
// reloj de las doce y mesa con un chico sentado y un grande al lado. Todo sale del `frame`.

export type EstadoUvas = {
  frame: number;
  plato: number; // 0..1 presencia del plato con las doce uvas
  garganta: number; // 0..1 presencia del corte de la garganta
  baja: number; // 0..1 la uva baja y se traba
  reloj: number; // 0..1 reloj de las doce y chispas
  uva: number; // 0..1 presencia de la uva grande
  corte: number; // 0..1 el cuchillo baja
  abre: number; // 0..1 los cuatro cuartos se separan
  semillas: number; // 1 = se ven las semillas, 0 = afuera
  mesa: number; // 0..1 chico sentado y grande al lado
};

export const estadoPortadaUvas = (): EstadoUvas => ({
  frame: 0, plato: 0, garganta: 0, baja: 0, reloj: 0, uva: 1, corte: 0, abre: 0.75, semillas: 0, mesa: 0,
});

const VERDE = "#9fcf3c";
const PULPA = "#e4f2a6";

const Piel: React.FC<{ color?: string }> = ({ color = VERDE }) => (
  <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={1} clearcoatRoughness={0.15} />
);

/** Uva entera: esfera un poco estirada con su cabito. */
const Uva: React.FC<{ r?: number; color?: string; cabo?: boolean }> = ({ r = 0.32, color, cabo = true }) => (
  <group>
    <mesh castShadow scale={[1, 1.18, 1]}>
      <sphereGeometry args={[r, 40, 32]} />
      <Piel color={color} />
    </mesh>
    {cabo && (
      <mesh position={[0, r * 1.25, 0]}>
        <cylinderGeometry args={[r * 0.05, r * 0.08, r * 0.25, 10]} />
        <meshStandardMaterial color="#6d5a2a" roughness={0.8} />
      </mesh>
    )}
  </group>
);

const Plato: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[2.05, 1.8, 0.12, 64]} />
      <meshPhysicalMaterial color="#f1ece2" roughness={0.3} clearcoat={0.8} />
    </mesh>
    <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.92, 0.05, 12, 80]} />
      <meshStandardMaterial color="#d8b25a" metalness={0.8} roughness={0.3} />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const salto = Math.max(0, Math.sin(frame / 7 - i * 0.55)) * 0.08;
      return (
        <group key={i} position={[Math.sin(a) * 1.45, 0.48 + salto, Math.cos(a) * 1.45]} rotation={[0.25 * Math.sin(i), a, 0.3 * Math.cos(i * 2)]}>
          <Uva r={0.3} />
        </group>
      );
    })}
  </group>
);

/** Corte de una garganta chiquita: caño rosado transparente; el aire (puntos celestes) se frena en la uva. */
const Garganta: React.FC<{ frame: number; baja: number }> = ({ frame, baja }) => {
  const y = 3.7 - 2.2 * baja;
  const trabada = baja > 0.96;
  return (
    <group>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.64, 0.6, 3.4, 48, 1, true]} />
        <meshStandardMaterial color="#ff8d92" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} roughness={0.4} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[0, 0.1 + i * 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.63, 0.045, 10, 48]} />
          <meshStandardMaterial color={trabada && i >= 2 && i <= 5 ? "#ff4d4d" : "#e9767f"} roughness={0.5} />
        </mesh>
      ))}
      <group position={[0, y, 0]}>
        <Uva r={0.6} cabo={false} />
      </group>
      {Array.from({ length: 14 }, (_, i) => {
        const t = ((frame * 0.035 + i / 14) % 1);
        const tope = trabada ? 2.3 : 0.1;
        const py = 3.4 - t * (3.4 - tope);
        const px = Math.sin(i * 2.4) * (trabada && t > 0.75 ? 0.3 + (t - 0.75) * 2.4 : 0.3);
        return (
          <mesh key={i} position={[px, py, Math.cos(i * 1.7) * 0.25]}>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color="#8fe0ff" emissive="#4fc4ff" emissiveIntensity={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Un cuarto de uva a lo largo (gajo): piel por fuera y dos caras de pulpa. */
const Gajo: React.FC<{ r: number; semillas: number }> = ({ r, semillas }) => (
  <group scale={[1, 1.18, 1]}>
    <mesh castShadow>
      <sphereGeometry args={[r, 32, 32, 0, Math.PI / 2]} />
      <Piel />
    </mesh>
    {/* cara en z=0 (x negativo) y cara en x=0 (z positivo) */}
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <circleGeometry args={[r, 40, 0, Math.PI]} />
      <meshStandardMaterial color={PULPA} roughness={0.35} side={THREE.DoubleSide} />
    </mesh>
    <mesh rotation={[0, -Math.PI / 2, 0]}>
      <circleGeometry args={[r, 40, -Math.PI / 2, Math.PI]} />
      <meshStandardMaterial color={PULPA} roughness={0.35} side={THREE.DoubleSide} />
    </mesh>
    {semillas > 0.02 && (
      <mesh position={[-r * 0.2, 0.05, r * 0.2]} scale={[semillas, 1.7 * semillas, semillas]}>
        <sphereGeometry args={[r * 0.08, 12, 10]} />
        <meshStandardMaterial color="#7a5524" roughness={0.6} />
      </mesh>
    )}
  </group>
);

const UvaCortada: React.FC<{ e: EstadoUvas }> = ({ e }) => {
  const r = 1.05;
  const d = e.abre * 0.55;
  // SphereGeometry con phi 0..π/2 ocupa x<0, z>0; los otros tres gajos son giros de 90°
  return (
    <group position={[0, 1.35, 0]} rotation={[0, 0.25 + Math.sin(e.frame / 50) * 0.12, 0]}>
      {e.abre <= 0.001 ? (
        <Uva r={r} />
      ) : (
        [0, 1, 2, 3].map((i) => {
          const giro = (i * Math.PI) / 2;
          const x = -Math.cos(giro) + Math.sin(giro);
          const z = Math.cos(giro) + Math.sin(giro);
          return (
            <group key={i} position={[x * d, 0, z * d]} rotation={[0, giro, 0]}>
              <Gajo r={r} semillas={e.semillas} />
            </group>
          );
        })
      )}
      {e.corte > 0.01 && e.corte < 0.99 && (
        <group position={[0, 3.0 - 3.6 * Math.sin((e.corte * Math.PI) / 2), 0]} rotation={[0, -0.25, 0]}>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[2.6, 0.55, 0.04]} />
            <meshStandardMaterial color="#dfe6ee" metalness={0.95} roughness={0.18} />
          </mesh>
          <mesh position={[1.75, 0.1, 0]}>
            <boxGeometry args={[0.95, 0.3, 0.16]} />
            <meshStandardMaterial color="#2b2b31" roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
};

const Reloj: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <group position={[0, 1.75, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.3, 1.3, 0.25, 64]} />
        <meshPhysicalMaterial color="#f4efe4" roughness={0.35} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.13]}>
        <torusGeometry args={[1.3, 0.11, 16, 80]} />
        <meshStandardMaterial color="#d8b25a" metalness={0.85} roughness={0.25} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0.16]}>
            <sphereGeometry args={[i === 0 ? 0.13 : 0.07, 14, 12]} />
            <meshStandardMaterial color={VERDE} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.42, 0.17]}>
        <boxGeometry args={[0.09, 0.85, 0.04]} />
        <meshStandardMaterial color="#20232b" />
      </mesh>
      <mesh position={[0, 0.3, 0.2]}>
        <boxGeometry args={[0.15, 0.6, 0.04]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
    </group>
    {/* fuegos: chispas que se abren en círculo */}
    {[[-1.6, 3.1, "#ffc53d", 0], [1.6, 2.9, "#ff5d7a", 17], [1.5, 0.3, "#7fd4ff", 31]].map(([x, y, color, desfase], j) => {
      const t = ((frame + (desfase as number)) % 40) / 40;
      return Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return (
          <mesh key={`${j}-${i}`} position={[(x as number) + Math.cos(a) * t * 0.8, (y as number) + Math.sin(a) * t * 0.8 - t * t * 0.25, 0]} scale={1 - t}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color={color as string} emissive={color as string} emissiveIntensity={1.4} />
          </mesh>
        );
      });
    })}
  </group>
);

/** Persona sin cara: cabeza y cuerpo. */
const Persona: React.FC<{ escala: number; color: string }> = ({ escala, color }) => (
  <group scale={escala}>
    <mesh position={[0, 0.65, 0]} castShadow>
      <capsuleGeometry args={[0.38, 0.55, 8, 24]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.6, 0]} castShadow>
      <sphereGeometry args={[0.36, 32, 24]} />
      <meshStandardMaterial color="#f0c09a" roughness={0.5} />
    </mesh>
    <mesh position={[0, 1.7, -0.04]}>
      <sphereGeometry args={[0.385, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      <meshStandardMaterial color="#4a2f1c" roughness={0.8} />
    </mesh>
  </group>
);

const Mesa: React.FC = () => (
  <group>
    <group position={[-0.8, 0.5, -0.5]}>
      <Persona escala={0.95} color="#4f9be8" />
    </group>
    <group position={[1.0, 0.6, -0.55]}>
      <Persona escala={1.35} color="#e0704f" />
    </group>
    {/* respaldo de la silla del chico */}
    <mesh position={[-0.8, 0.9, -1.0]} castShadow>
      <boxGeometry args={[0.95, 1.8, 0.1]} />
      <meshStandardMaterial color="#8a5a32" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.0, 0.25]} castShadow receiveShadow>
      <boxGeometry args={[4, 0.16, 1.5]} />
      <meshStandardMaterial color="#a9713f" roughness={0.55} />
    </mesh>
    {[-1.8, 1.8].map((x) => (
      <mesh key={x} position={[x, 0.46, 0.25]}>
        <boxGeometry args={[0.16, 0.92, 0.16]} />
        <meshStandardMaterial color="#8a5a32" roughness={0.6} />
      </mesh>
    ))}
    {/* platito del chico con los gajos */}
    <mesh position={[-0.8, 1.11, 0.5]}>
      <cylinderGeometry args={[0.55, 0.48, 0.07, 40]} />
      <meshPhysicalMaterial color="#f1ece2" roughness={0.3} clearcoat={0.8} />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} position={[-1.06 + i * 0.18, 1.3, 0.5]} rotation={[0, i * 1.6, 0.5]}>
        <Gajo r={0.17} semillas={0} />
      </group>
    ))}
  </group>
);

const Presencia: React.FC<{ v: number; y?: number; children: React.ReactNode }> = ({ v, y = 0, children }) =>
  v <= 0.01 ? null : (
    <group position={[0, y - (1 - v) * 0.8, 0]} scale={0.4 + 0.6 * v}>
      {children}
    </group>
  );

export const Uvas: React.FC<{ e: EstadoUvas }> = ({ e }) => (
  <group>
    <Presencia v={e.plato}>
      <Plato frame={e.frame} />
    </Presencia>
    <Presencia v={e.garganta}>
      <Garganta frame={e.frame} baja={e.baja} />
    </Presencia>
    <Presencia v={e.reloj}>
      <Reloj frame={e.frame} />
    </Presencia>
    <Presencia v={e.uva}>
      <UvaCortada e={e} />
    </Presencia>
    <Presencia v={e.mesa}>
      <Mesa />
    </Presencia>
  </group>
);
