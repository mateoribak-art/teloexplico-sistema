import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Corte lateral de un camino que pasa de suelo a puente. x entre -2.8 y 2.8.
// Izquierda: camino sobre tierra (la tierra guarda algo de calor). Derecha: puente con aire frío arriba y abajo.
// `frio` flechas azules (arriba en todo, abajo solo bajo el puente), `tierra` brillo cálido bajo el camino,
// `hielo` capa celeste sobre el puente, `auto` posición del auto 0..1, `freno` auto patinando.

export type EstadoPuente = {
  frame: number;
  frio: number; // 0..1 flechas de aire frío
  tierra: number; // 0..1 brillo cálido de la tierra
  hielo: number; // 0..1 hielo sobre el puente
  auto: number; // 0..1 avance del auto
  freno: number; // 0..1 patinada
};
export const PuenteVacio: EstadoPuente = { frame: 0, frio: 0, tierra: 0, hielo: 0, auto: 0, freno: 0 };

const cl = (v: number) => Math.min(1, Math.max(0, v));
const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

const Flecha: React.FC<{ x: number; y: number; t: number; dir: 1 | -1; op: number }> = ({ x, y, t, dir, op }) => (
  <group position={[x, y - dir * t * 0.3, 0.7]} rotation={[0, 0, dir === 1 ? Math.PI : 0]}>
    <mesh position={[0, 0.2, 0]}>
      <boxGeometry args={[0.07, 0.4, 0.04]} />
      <meshBasicMaterial color="#5fd2ff" transparent opacity={op} depthWrite={false} />
    </mesh>
    <mesh position={[0, -0.08, 0]} rotation={[0, 0, Math.PI]}>
      <coneGeometry args={[0.14, 0.24, 3]} />
      <meshBasicMaterial color="#5fd2ff" transparent opacity={op} depthWrite={false} />
    </mesh>
  </group>
);

export const Puente: React.FC<{ e: EstadoPuente }> = ({ e }) => {
  const f = e.frame;
  const gCamino = useMemo(() => caja(2.8, 0.22, 1.6, 0.06), []);
  const gPuente = useMemo(() => caja(2.8, 0.26, 1.6, 0.06), []);
  const gTierra = useMemo(() => caja(2.8, 1.5, 1.6, 0.06), []);
  const gPilar = useMemo(() => caja(0.28, 1.5, 1.2, 0.04), []);
  const frio = cl(e.frio);
  const tierra = cl(e.tierra);
  const hielo = cl(e.hielo);
  const pulso = 0.5 + 0.5 * Math.sin(f * 0.25);
  const ax = -2.5 + 5.0 * cl(e.auto);
  const patina = cl(e.freno);
  const yAuto = 1.64 + 0.15;

  return (
    <group position={[0, 0, 0]}>
      {/* tierra bajo el camino */}
      <mesh geometry={gTierra} position={[-1.4, 0.75, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#4a3a2c" roughness={0.9} />
      </mesh>
      {tierra > 0.01 && (
        <mesh position={[-1.4, 0.95, 0.82]}>
          <planeGeometry args={[2.4, 1.1]} />
          <meshBasicMaterial color="#ff8a3a" transparent opacity={0.45 * tierra * (0.75 + pulso * 0.25)} depthWrite={false} />
        </mesh>
      )}
      {/* camino */}
      <mesh geometry={gCamino} position={[-1.4, 1.61, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2c3140" roughness={0.7} />
      </mesh>
      {/* puente */}
      <mesh geometry={gPuente} position={[1.4, 1.6, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2c3140" roughness={0.7} />
      </mesh>
      <mesh geometry={gPilar} position={[2.55, 0.75, 0]} castShadow>
        <meshStandardMaterial color="#555c70" roughness={0.6} />
      </mesh>
      <mesh geometry={gPilar} position={[0.25, 0.75, 0]} castShadow>
        <meshStandardMaterial color="#555c70" roughness={0.6} />
      </mesh>
      {/* hielo sobre el puente */}
      {hielo > 0.01 && (
        <mesh position={[1.4, 1.755, 0]} scale={[1, 1, 1]}>
          <boxGeometry args={[2.8 * hielo, 0.06, 1.6]} />
          <meshBasicMaterial color="#d6f0ff" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}
      {/* aire frío: arriba en todo, abajo solo bajo el puente */}
      {frio > 0.01 &&
        [-2.3, -1.4, -0.5, 0.5, 1.4, 2.3].map((x, i) => {
          const t = (f * 0.03 + i * 0.17) % 1;
          return <Flecha key={`a${i}`} x={x} y={2.9} t={t} dir={-1} op={0.8 * frio} />;
        })}
      {frio > 0.01 &&
        [0.9, 1.8].map((x, i) => {
          const t = (f * 0.03 + i * 0.3) % 1;
          return <Flecha key={`b${i}`} x={x} y={1.0} t={t} dir={1} op={0.8 * frio} />;
        })}
      {/* auto */}
      <group position={[ax, yAuto, 0.2]} rotation={[0, 0, patina * 0.25 * Math.sin(f * 0.5)]}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.26, 0.5]} />
          <meshStandardMaterial color="#e24b4b" roughness={0.45} />
        </mesh>
        <mesh position={[-0.05, 0.2, 0]}>
          <boxGeometry args={[0.45, 0.2, 0.46]} />
          <meshStandardMaterial color="#9fb7d6" roughness={0.2} metalness={0.2} />
        </mesh>
        {[-0.27, 0.27].map((x) => (
          <mesh key={x} position={[x, -0.15, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.06, 14]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        ))}
      </group>
    </group>
  );
};
