import React from "react";

// Pan cortado al medio: la cara de la miga son cubitos de almidón que, con el frío, pasan de desordenados (beige)
// a alineados y firmes (gris azulado). Aura azul de la heladera, hielo del freezer y bolsa con tilde. Piso en y = 0.

export type EstadoPanHeladera = {
  frame: number;
  pan: number; // 0..1 aparece el pan
  frio: number; // 0..1 aura azul de heladera y copos
  orden: number; // 0..1 los cubitos de almidón se alinean y se endurecen
  congelado: number; // 0..1 hielo del freezer (casi se frena)
  bolsa: number; // 0..1 bolsa sobre el pan (afuera, el pan del día)
  tilde: number; // 0..1 tilde verde
  cruz: number; // 0..1 cruz roja
};

export const PanVacio: EstadoPanHeladera = { frame: 0, pan: 0, frio: 0, orden: 0, congelado: 0, bolsa: 0, tilde: 0, cruz: 0 };

// pseudoaleatorio fijo para cada cubito
const rnd = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const mezcla = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const hex = (c: number[]) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

export const PanHeladera: React.FC<{ e: EstadoPanHeladera }> = ({ e }) => {
  const s = Math.min(1, e.pan * 1.3);
  const colorMiga = hex(mezcla([247, 232, 196], [150, 168, 190], e.orden));
  const cubos: React.ReactNode[] = [];
  const COLS = 8;
  const FILAS = 4;
  for (let j = 0; j < FILAS; j++) {
    for (let i = 0; i < COLS; i++) {
      const n = j * COLS + i;
      const x = -1.75 + i * 0.5;
      const y = 0.55 + j * 0.42;
      const rz = (rnd(n, 1) - 0.5) * 1.6 * (1 - e.orden);
      const rx = (rnd(n, 2) - 0.5) * 1.2 * (1 - e.orden);
      const dx = (rnd(n, 3) - 0.5) * 0.12 * (1 - e.orden);
      cubos.push(
        <mesh key={n} position={[x + dx, y, 0.95]} rotation={[rx, 0, rz]} castShadow>
          <boxGeometry args={[0.36, 0.3, 0.2]} />
          <meshStandardMaterial color={colorMiga} roughness={0.6} />
        </mesh>
      );
    }
  }
  return (
    <group>
      {e.pan > 0.01 && (
        <group scale={s} position={[0, 0, 0]}>
          {/* tabla */}
          <mesh position={[0, 0.06, 0.2]} receiveShadow castShadow>
            <boxGeometry args={[5.2, 0.12, 2.8]} />
            <meshStandardMaterial color="#b88b5a" roughness={0.7} />
          </mesh>
          {/* corteza del pan (cuerpo) */}
          <mesh position={[0, 1.3, 0.1]} castShadow scale={[1, 1, 1]}>
            <boxGeometry args={[4.4, 2.2, 1.8]} />
            <meshStandardMaterial color="#c98a3c" roughness={0.65} />
          </mesh>
          {/* tapa redondeada */}
          <mesh position={[0, 2.35, 0.1]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]} castShadow>
            <cylinderGeometry args={[0.9, 0.9, 4.4, 32]} />
            <meshStandardMaterial color="#c98a3c" roughness={0.65} />
          </mesh>
          {/* cara cortada */}
          <mesh position={[0, 1.3, 0.99]}>
            <boxGeometry args={[4.3, 2.1, 0.02]} />
            <meshStandardMaterial color={colorMiga} roughness={0.7} />
          </mesh>
          {cubos}
        </group>
      )}

      {/* bolsa: el pan del día, afuera */}
      {e.bolsa > 0.02 && (
        <mesh position={[0, 1.8, 0.2]} scale={[1.2 * (0.6 + 0.4 * e.bolsa), 1.05, 1.1]}>
          <boxGeometry args={[4.6, 3.4, 2.2]} />
          <meshStandardMaterial color="#eaf6ff" transparent opacity={0.22 * e.bolsa} roughness={0.2} depthWrite={false} />
        </mesh>
      )}

      {/* aura azul de la heladera */}
      {e.frio > 0.01 && (
        <group>
          <mesh position={[0, 1.8, 0.2]}>
            <boxGeometry args={[6.2, 4.4, 3.6]} />
            <meshBasicMaterial color="#58c8ff" transparent opacity={0.16 * e.frio} depthWrite={false} />
          </mesh>
          {Array.from({ length: 14 }, (_, i) => {
            const x = -2.8 + rnd(i, 4) * 5.6;
            const z = -0.4 + rnd(i, 5) * 2.4;
            const y0 = 4.4 - (((e.frame * (0.012 + rnd(i, 6) * 0.01) + rnd(i, 7) * 4.4) % 4.4));
            return (
              <mesh key={i} position={[x, y0, z]} rotation={[e.frame * 0.03 + i, e.frame * 0.02, 0]} scale={e.frio * 0.12}>
                <octahedronGeometry args={[1, 0]} />
                <meshBasicMaterial color="#bfe9ff" />
              </mesh>
            );
          })}
        </group>
      )}

      {/* hielo del freezer: cristales grandes alrededor */}
      {e.congelado > 0.01 &&
        [-2.7, -1.4, 1.4, 2.7].map((x, i) => (
          <mesh key={i} position={[x, 0.9 + (i % 2) * 1.1, 0.2]} rotation={[0.3 * i, 0.4, 0.2]} scale={e.congelado * (0.45 + 0.1 * i)}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#d8f3ff" transparent opacity={0.7} roughness={0.1} emissive="#7fd3ff" emissiveIntensity={0.4} />
          </mesh>
        ))}

      {e.tilde > 0.01 && (
        <group position={[0, 4.5, 0.8]} scale={e.tilde * 0.9}>
          <mesh position={[-0.28, -0.12, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.6, 0.22, 0.1]} />
            <meshBasicMaterial color="#58d68d" />
          </mesh>
          <mesh position={[0.2, 0.1, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.1, 0.22, 0.1]} />
            <meshBasicMaterial color="#58d68d" />
          </mesh>
        </group>
      )}
      {e.cruz > 0.01 && (
        <group position={[0, 4.5, 0.8]} scale={e.cruz * 0.9}>
          {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]}>
              <boxGeometry args={[1.5, 0.22, 0.1]} />
              <meshBasicMaterial color="#ff5a4a" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const estadoPortadaPan = (): EstadoPanHeladera => ({ frame: 0, pan: 1, frio: 1, orden: 1, congelado: 0, bolsa: 0, tilde: 0, cruz: 1 });
