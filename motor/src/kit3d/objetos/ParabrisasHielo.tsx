import React, { useMemo } from "react";
import { random } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Parabrisas congelado visto de afuera: vidrio centrado en x=0, y entre 0.9 y 3.3, capa de hielo,
// una pava que vuelca agua caliente (`agua`), mancha caliente (`calor`), grietas (`grieta`),
// hielo que se vuelve a formar (`rehielo`) y, al final, defroster + raspador (`defrost`, `raspa`).

export type EstadoParabrisasHielo = {
  frame: number;
  hielo: number; // 0..1 cuánto hielo cubre
  agua: number; // 0..1 pava vertiendo
  calor: number; // 0..1 mancha de calor (un solo punto hinchado)
  grieta: number; // 0..1 grietas creciendo
  rehielo: number; // 0..1 película de agua que vuelve a congelarse
  defrost: number; // 0..1 flechas tibias del defroster + vidrio que se despeja de abajo
  raspa: number; // 0..1 raspador cruzando
};
export const ParabrisasHieloVacio: EstadoParabrisasHielo = {
  frame: 0, hielo: 1, agua: 0, calor: 0, grieta: 0, rehielo: 0, defrost: 0, raspa: 0,
};

const cl = (v: number) => Math.min(1, Math.max(0, v));
const caja = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, r);

const GRIETAS: [number, number][][] = [
  [[-1.0, 2.1], [-0.7, 1.7], [-0.3, 1.5], [0.1, 1.0], [0.3, 0.5]],
  [[-0.7, 1.7], [-1.1, 1.3], [-1.5, 1.2]],
  [[-0.3, 1.5], [0.2, 1.8], [0.8, 1.7]],
  [[0.1, 1.0], [-0.3, 0.6], [-0.4, 0.2]],
];

export const ParabrisasHielo: React.FC<{ e: EstadoParabrisasHielo }> = ({ e }) => {
  const f = e.frame;
  const gMarco = useMemo(() => caja(5.2, 2.7, 0.18, 0.12), []);
  const gTablero = useMemo(() => caja(5.8, 0.7, 1.2, 0.2), []);
  const cristales = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        x: (random(`hx${i}`) - 0.5) * 4.8,
        y: 0.1 + random(`hy${i}`) * 2.3,
        s: 0.06 + random(`hs${i}`) * 0.12,
        r: random(`hr${i}`) * 3,
      })),
    [],
  );
  const grieta = cl(e.grieta);
  const hielo = cl(e.hielo) * (1 - cl(e.defrost));
  const visibles = cristales.filter((c) => c.y > 0.1 + 2.4 * cl(e.defrost));
  const pulso = 0.5 + 0.5 * Math.sin(f * 0.3);
  const rasX = -2.2 + 4.4 * cl(e.raspa);

  return (
    <group position={[0, 0.9, 0]}>
      <mesh geometry={gMarco} position={[0, 1.2, -0.12]} castShadow>
        <meshStandardMaterial color="#10141f" roughness={0.6} />
      </mesh>
      <mesh geometry={gTablero} position={[0, -0.2, 0.2]} castShadow receiveShadow>
        <meshStandardMaterial color="#1b2132" roughness={0.55} metalness={0.2} />
      </mesh>
      {/* vidrio */}
      <mesh position={[0, 1.2, 0]}>
        <planeGeometry args={[5.0, 2.5]} />
        <meshStandardMaterial color="#5a7ba8" transparent opacity={0.2} roughness={0.05} depthWrite={false} />
      </mesh>
      {/* hielo */}
      <mesh position={[0, 1.2, 0.03]}>
        <planeGeometry args={[5.0, 2.5]} />
        <meshBasicMaterial color="#d6ecff" transparent opacity={0.6 * hielo} depthWrite={false} />
      </mesh>
      {hielo > 0.02 &&
        visibles.map((c, i) => (
          <mesh key={i} position={[c.x, c.y, 0.06]} rotation={[0, 0, c.r]} scale={hielo}>
            <boxGeometry args={[c.s * 2.2, c.s * 0.35, 0.02]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} depthWrite={false} />
          </mesh>
        ))}
      {/* mancha de calor: un punto hinchado */}
      {e.calor > 0.01 && (
        <mesh position={[-1.0, 2.0, 0.08]}>
          <circleGeometry args={[0.55 + e.calor * 0.35, 28]} />
          <meshBasicMaterial color="#ff7a2a" transparent opacity={0.45 * e.calor * (0.7 + pulso * 0.3)} depthWrite={false} />
        </mesh>
      )}
      {/* grietas */}
      {grieta > 0.01 &&
        GRIETAS.map((seg, si) =>
          seg.slice(0, -1).map((p, i) => {
            const q = seg[i + 1];
            const t = cl(grieta * (seg.length - 1) - i);
            if (t <= 0) return null;
            const dx = q[0] - p[0];
            const dy = q[1] - p[1];
            const len = Math.hypot(dx, dy) * t;
            const ang = Math.atan2(dy, dx);
            return (
              <mesh
                key={`${si}${i}`}
                position={[p[0] + (Math.cos(ang) * len) / 2, p[1] + (Math.sin(ang) * len) / 2, 0.1]}
                rotation={[0, 0, ang]}
              >
                <boxGeometry args={[len, 0.05, 0.02]} />
                <meshBasicMaterial color="#10141f" />
              </mesh>
            );
          }),
        )}
      {/* agua que vuelve a congelarse: película celeste con cristales */}
      {e.rehielo > 0.01 && (
        <mesh position={[0, 1.2, 0.09]}>
          <planeGeometry args={[5.0, 2.5]} />
          <meshBasicMaterial color="#9fe0ff" transparent opacity={0.3 * e.rehielo} depthWrite={false} />
        </mesh>
      )}
      {/* pava vertiendo desde arriba a la izquierda */}
      {e.agua > 0.01 && (
        <group position={[-1.6, 3.0, 0.9]} rotation={[0, 0, 0.7 * e.agua]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.38, 0.5, 0.8, 24]} />
            <meshStandardMaterial color="#c9ced9" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0.5, 0.2, 0]} rotation={[0, 0, -0.9]}>
            <cylinderGeometry args={[0.07, 0.1, 0.5, 12]} />
            <meshStandardMaterial color="#c9ced9" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )}
      {e.agua > 0.3 && (
        <mesh position={[-1.0, 2.5, 0.5]} rotation={[0.25, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.3, 10]} />
          <meshBasicMaterial color="#9fd8ff" transparent opacity={0.8} depthWrite={false} />
        </mesh>
      )}
      {/* defroster: ondas tibias desde abajo */}
      {e.defrost > 0.02 &&
        [-1.5, -0.5, 0.5, 1.5].map((x, i) => {
          const t = (f * 0.02 + i * 0.25) % 1;
          return (
            <mesh key={i} position={[x, 0.2 + t * 1.8, 0.2]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshBasicMaterial color="#ffb070" transparent opacity={Math.sin(Math.PI * t) * 0.4 * e.defrost} depthWrite={false} />
            </mesh>
          );
        })}
      {/* raspador */}
      {e.raspa > 0.01 && e.raspa < 0.99 && (
        <mesh position={[rasX, 1.2, 0.2]} rotation={[0, 0, 0.2]} castShadow>
          <boxGeometry args={[0.35, 1.3, 0.1]} />
          <meshStandardMaterial color="#37d67a" roughness={0.5} />
        </mesh>
      )}
    </group>
  );
};
