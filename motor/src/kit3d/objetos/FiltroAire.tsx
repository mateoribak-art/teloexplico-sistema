import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Split en la pared (arriba al centro) con su filtro de malla que se desliza hacia adelante y baja a la vista.
// Polvo gris sobre el filtro (0..1), aire que cruza más o menos fuerte, y una fila de cuatro cubos (meses)
// que se prenden en verde para la regla "una vez por mes". Todo sale del frame. Piso en y = 0.

export type EstadoFiltro = {
  frame: number;
  sale: number; // 0..1 el filtro sale del equipo y baja al centro
  polvo: number; // 0..1 cantidad de polvo en el filtro
  flujo: number; // 0..1 fuerza del aire que cruza
  limpio: number; // 0..1 el filtro pasa de gris a azul limpio
  meses: number; // 0..4 cubos de meses encendidos
};

export const FiltroVacio: EstadoFiltro = { frame: 0, sale: 0, polvo: 0, flujo: 0, limpio: 0, meses: 0 };
export const estadoPortadaFiltro = (): EstadoFiltro => ({ frame: 40, sale: 1, polvo: 1, flujo: 0.2, limpio: 0, meses: 0 });

const POS: [number, number, number] = [0, 4.2, 0];

export const FiltroAire: React.FC<{ e: EstadoFiltro }> = ({ e }) => {
  const f = e.frame;
  const caja = useMemo(() => new RoundedBoxGeometry(3.6, 1.1, 0.9, 4, 0.22), []);
  const polvo = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({ x: (random(`px${i}`) - 0.5) * 2.7, y: (random(`py${i}`) - 0.5) * 1.5, s: 0.05 + random(`ps${i}`) * 0.07 })),
    []
  );
  const gotas = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({ x: (random(`gx${i}`) - 0.5) * 3, v: 0.014 + random(`gv${i}`) * 0.01, fase: random(`gf${i}`) })),
    []
  );
  const colFiltro = new THREE.Color("#8c8f96").lerp(new THREE.Color("#7fd0ff"), e.limpio);
  // el filtro sale del equipo: de pegado debajo del equipo a plano frente a cámara
  const yF = THREE.MathUtils.lerp(POS[1] - 0.35, 1.9, e.sale);
  const zF = THREE.MathUtils.lerp(0.45, 1.8, e.sale);
  const rotF = THREE.MathUtils.lerp(0.35, 0, e.sale);
  const nPolvo = Math.round(e.polvo * (1 - e.limpio) * polvo.length);
  const nG = Math.round((0.15 + 0.85 * e.flujo) * gotas.length);
  const colAire = new THREE.Color("#9ad4ff");
  return (
    <group>
      <group position={POS}>
        <mesh geometry={caja} castShadow>
          <meshStandardMaterial color="#f1f4f9" roughness={0.35} />
        </mesh>
        <mesh position={[1.3, 0.15, 0.46]}>
          <boxGeometry args={[0.5, 0.16, 0.03]} />
          <meshBasicMaterial color={e.limpio > 0.5 ? "#4fe08a" : "#ff9a3d"} />
        </mesh>
      </group>

      {/* aire que sale: más débil con el filtro sucio */}
      {gotas.slice(0, nG).map((g, i) => {
        const t = (f * g.v + g.fase) % 1;
        const fuerza = 0.35 + 0.65 * Math.max(e.flujo, e.limpio);
        return (
          <mesh key={i} position={[g.x * (0.7 + t * 0.5), POS[1] - 0.7 - t * 2.2 * fuerza, 0.5]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshBasicMaterial color={colAire} transparent opacity={0.8 * Math.sin(Math.PI * t)} depthWrite={false} />
          </mesh>
        );
      })}

      {/* filtro de malla */}
      <group position={[0, yF, zF]} rotation={[-rotF, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[3.0, 1.7, 0.06]} />
          <meshStandardMaterial color={colFiltro} roughness={0.9} transparent opacity={0.85} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={`h${i}`} position={[0, -0.75 + i * 0.215, 0.04]}>
            <boxGeometry args={[3.0, 0.02, 0.02]} />
            <meshStandardMaterial color="#3b3f48" />
          </mesh>
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={`v${i}`} position={[-1.4 + i * 0.215, 0, 0.04]}>
            <boxGeometry args={[0.02, 1.7, 0.02]} />
            <meshStandardMaterial color="#3b3f48" />
          </mesh>
        ))}
        {polvo.slice(0, nPolvo).map((p, i) => (
          <mesh key={i} position={[p.x, p.y, 0.08]}>
            <sphereGeometry args={[p.s, 8, 6]} />
            <meshStandardMaterial color="#5a5148" roughness={1} />
          </mesh>
        ))}
      </group>

      {/* cuatro meses */}
      {Array.from({ length: 4 }, (_, i) => {
        const on = THREE.MathUtils.clamp(e.meses - i, 0, 1);
        if (on < 0.01 && e.meses < 0.01) return null;
        const col = new THREE.Color("#3a4150").lerp(new THREE.Color("#4fe08a"), on);
        return (
          <mesh key={i} position={[-1.7 + i * 1.15, 0.5, 1.4]} scale={0.8 + 0.2 * on} castShadow>
            <boxGeometry args={[0.9, 0.9, 0.9]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.35 * on} roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};
