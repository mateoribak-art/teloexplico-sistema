import React from "react";
import { random } from "remotion";

// Juguito congelado en sachet (sin logos): uno grande, la fila de seis sabores, el freezer de kiosco,
// la fábrica con persiana (cierra y vuelve a abrir), los trabajadores y el duelo final.
// Todo sale del frame (sin useFrame). El piso está en y = 0.6.

export const SABORES = ["#e85d00", "#3f9e0c", "#e0a800", "#d90f38", "#8fc400", "#5a2408"];

export type EstadoNaranju = {
  frame: number;
  /** 0..1 sachet grande del centro */
  grande: number;
  /** color del sachet grande (índice de SABORES) */
  color: number;
  /** cuántos sabores de la fila se ven (0..6, con decimales para la entrada) */
  fila: number;
  /** 0..1 freezer de kiosco */
  freezer: number;
  /** 0..1 fábrica */
  fabrica: number;
  /** 0..1 persiana bajada */
  persiana: number;
  /** 0..1 trabajadores */
  gente: number;
  /** 0..1 sachets que salen de la fábrica */
  salen: number;
  /** 0..1 dos sachets enfrentados */
  duelo: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const Sachet: React.FC<{ color: string; frame: number; alto?: number; ancho?: number; semilla?: string }> = ({
  color,
  frame,
  alto = 2.4,
  ancho = 0.62,
  semilla = "s",
}) => {
  const r = ancho / 2;
  return (
    <group>
      {/* hielo de color */}
      <mesh scale={[1, 1, 0.55]} castShadow>
        <capsuleGeometry args={[r * 0.86, alto - ancho - 0.1, 10, 28]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.04} roughness={0.4} />
      </mesh>
      {/* plástico */}
      <mesh scale={[1, 1, 0.62]}>
        <capsuleGeometry args={[r, alto - ancho, 10, 28]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.17} roughness={0.08} metalness={0.2} depthWrite={false} />
      </mesh>
      {/* brillo */}
      <mesh position={[-r * 0.42, 0.05, r * 0.6]}>
        <capsuleGeometry args={[r * 0.08, alto * 0.55, 6, 10]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} depthWrite={false} />
      </mesh>
      {/* sellado de las puntas */}
      {[1, -1].map((s) => (
        <group key={s} position={[0, s * (alto / 2 + 0.07), 0]}>
          <mesh>
            <boxGeometry args={[ancho * 0.86, 0.2, 0.06]} />
            <meshStandardMaterial color="#dfeaf5" transparent opacity={0.75} roughness={0.2} />
          </mesh>
          {[-2, -1, 0, 1, 2].map((i) => (
            <mesh key={i} position={[i * ancho * 0.17, 0, 0.04]}>
              <boxGeometry args={[0.025, 0.2, 0.02]} />
              <meshBasicMaterial color="#9fb4c8" />
            </mesh>
          ))}
        </group>
      ))}
      {/* escarcha */}
      {Array.from({ length: 16 }, (_, i) => (
        <mesh
          key={i}
          position={[(random(`${semilla}x${i}`) - 0.5) * ancho * 0.85, (random(`${semilla}y${i}`) - 0.5) * (alto - 0.4), r * 0.63]}
          rotation={[i, i * 2, frame * 0.02 + i]}
        >
          <octahedronGeometry args={[0.025 + random(`${semilla}t${i}`) * 0.025]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.5 + 0.4 * Math.sin(frame * 0.12 + i * 1.7)} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

const Freezer: React.FC<{ v: number; frame: number }> = ({ v, frame }) => (
  <group position={[0, 0.6, 0]} scale={clamp01(v)}>
    <mesh position={[0, 0.65, 0]} castShadow>
      <boxGeometry args={[3.3, 1.3, 1.4]} />
      <meshStandardMaterial color="#e9eef5" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.65, 0.71]}>
      <boxGeometry args={[3.3, 0.34, 0.03]} />
      <meshStandardMaterial color="#e8453c" roughness={0.45} />
    </mesh>
    {/* tapa abierta */}
    <mesh position={[0, 2.05, -0.85]} rotation={[-0.25, 0, 0]}>
      <boxGeometry args={[3.3, 1.4, 0.1]} />
      <meshStandardMaterial color="#9fd8ff" transparent opacity={0.45} roughness={0.1} />
    </mesh>
    {SABORES.map((c, i) => (
      <group key={i} position={[-1.35 + i * 0.54, 1.55 + 0.04 * Math.sin(frame * 0.1 + i), (i % 2) * 0.22 - 0.1]} rotation={[0, 0, (i - 2.5) * -0.09]}>
        <Sachet color={c} frame={frame} alto={1.3} ancho={0.4} semilla={`f${i}`} />
      </group>
    ))}
    {Array.from({ length: 14 }, (_, i) => {
      const t = (frame * 0.012 + random(`vf${i}`)) % 1;
      return (
        <mesh key={i} position={[(random(`vx${i}`) - 0.5) * 3, 1.35 + t * 1.3, 0.5]}>
          <sphereGeometry args={[0.07 + t * 0.08, 8, 8]} />
          <meshBasicMaterial color="#dff3ff" transparent opacity={Math.sin(Math.PI * t) * 0.18} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

const Fabrica: React.FC<{ e: EstadoNaranju }> = ({ e }) => {
  const p = clamp01(e.persiana);
  const abierta = 1 - p;
  return (
    <group position={[0, 0.6, -0.4]} scale={clamp01(e.fabrica)}>
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[3.4, 2.3, 1]} />
        <meshStandardMaterial color={p > 0.5 ? "#6d5a58" : "#c4674a"} roughness={0.8} />
      </mesh>
      {[-1.13, 0, 1.13].map((x) => (
        <mesh key={x} position={[x, 2.55, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.72, 0.72, 0.96]} />
          <meshStandardMaterial color={p > 0.5 ? "#5a4d50" : "#a8523a"} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[1.35, 3.05, -0.2]}>
        <cylinderGeometry args={[0.17, 0.2, 1.3, 20]} />
        <meshStandardMaterial color="#8d95a3" roughness={0.5} />
      </mesh>
      {abierta > 0.5 &&
        Array.from({ length: 5 }, (_, i) => {
          const t = (e.frame * 0.015 + i / 5) % 1;
          return (
            <mesh key={i} position={[1.35 - t * 0.6, 3.75 + t * 0.7, -0.2]}>
              <sphereGeometry args={[0.13 + t * 0.2, 14, 14]} />
              <meshBasicMaterial color="#e8edf5" transparent opacity={0.4 * (1 - t)} depthWrite={false} />
            </mesh>
          );
        })}
      {/* ventanas */}
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} position={[x, 1.55, 0.52]}>
          <boxGeometry args={[0.7, 0.5, 0.04]} />
          <meshBasicMaterial color={p > 0.5 ? "#1a2032" : "#ffd873"} />
        </mesh>
      ))}
      {/* portón y persiana */}
      <mesh position={[0, 0.65, 0.52]}>
        <boxGeometry args={[1.3, 1.3, 0.03]} />
        <meshBasicMaterial color={p > 0.5 ? "#141a28" : "#ffc95a"} />
      </mesh>
      {p > 0.01 && (
        <group position={[0, 1.3 - (1.3 * p) / 2, 0.57]}>
          <mesh>
            <boxGeometry args={[1.34, 1.3 * p, 0.05]} />
            <meshStandardMaterial color="#aab3c2" metalness={0.6} roughness={0.35} />
          </mesh>
          {Array.from({ length: Math.floor(p * 8) }, (_, i) => (
            <mesh key={i} position={[0, -(1.3 * p) / 2 + 0.08 + i * 0.16, 0.035]}>
              <boxGeometry args={[1.34, 0.025, 0.02]} />
              <meshBasicMaterial color="#5c6577" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

const Persona: React.FC<{ color: string; frame: number; i: number }> = ({ color, frame, i }) => {
  const salto = Math.abs(Math.sin(frame * 0.16 + i * 1.3)) * 0.07;
  return (
    <group position={[0, salto, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.36, 8, 18]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <sphereGeometry args={[0.17, 24, 18]} />
        <meshStandardMaterial color={i % 2 ? "#e0ac85" : "#c68a66"} roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.24, 0.72, 0]} rotation={[0, 0, -s * 0.6]}>
          <capsuleGeometry args={[0.06, 0.34, 6, 10]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
};

export const Naranju: React.FC<{ e: EstadoNaranju }> = ({ e }) => {
  const f = e.frame;
  return (
    <group>
      <mesh position={[0, 0.5, 0]} receiveShadow>
        <cylinderGeometry args={[2.7, 2.7, 0.2, 64]} />
        <meshStandardMaterial color="#1d3557" roughness={0.95} />
      </mesh>
      {e.grande > 0.01 && (
        <group position={[0, 2.15 + 0.06 * Math.sin(f / 14), 0.4]} rotation={[0, 0.35 * Math.sin(f / 30), -0.14]} scale={clamp01(e.grande)}>
          <Sachet color={SABORES[e.color]} frame={f} alto={2.5} ancho={0.82} semilla="g" />
        </group>
      )}
      {SABORES.map((c, i) => {
        const v = clamp01(e.fila - i);
        if (v <= 0.01) return null;
        return (
          <group key={i} position={[-1.55 + i * 0.62, 1.95 + 0.05 * Math.sin(f / 10 + i), 0.3]} rotation={[0, 0, (i - 2.5) * -0.05]} scale={v}>
            <Sachet color={c} frame={f} alto={2} ancho={0.46} semilla={`l${i}`} />
          </group>
        );
      })}
      {e.freezer > 0.01 && <Freezer v={e.freezer} frame={f} />}
      {e.fabrica > 0.01 && <Fabrica e={e} />}
      {e.gente > 0.01 &&
        ["#2f9fb8", "#FFC53D", "#e8453c", "#4fae4a"].map((c, i) => (
          <group key={i} position={[[-1.65, -1.05, 1.05, 1.65][i], 0.6, 0.9]} scale={clamp01(e.gente * 1.6 - i * 0.2)}>
            <Persona color={c} frame={f} i={i} />
          </group>
        ))}
      {e.salen > 0.01 &&
        [0, 1, 2].map((i) => {
          const t = (f * 0.022 + i / 3) % 1;
          return (
            <group key={i} position={[(i - 1) * 0.75 * t, 1.2 + Math.sin(Math.PI * t) * 0.9, 0.3 + t * 1.3]} rotation={[0, 0, t * 4 + i]} scale={clamp01(e.salen) * Math.sin(Math.PI * t)}>
              <Sachet color={SABORES[i * 2 > 4 ? 3 : i * 2]} frame={f} alto={1} ancho={0.32} semilla={`o${i}`} />
            </group>
          );
        })}
      {e.duelo > 0.01 &&
        [-1, 1].map((s) => (
          <group key={s} position={[s * 0.95, 2 + 0.07 * Math.sin(f / 11 + s), 0.3]} rotation={[0, 0, s * (0.2 + 0.05 * Math.sin(f / 13))]} scale={clamp01(e.duelo)}>
            <Sachet color={s < 0 ? SABORES[0] : SABORES[3]} frame={f} alto={2.2} ancho={0.7} semilla={`d${s}`} />
          </group>
        ))}
    </group>
  );
};

export const estadoPortadaNaranju = (): EstadoNaranju => ({
  frame: 20,
  grande: 1,
  color: 0,
  fila: 0,
  freezer: 0,
  fabrica: 0,
  persiana: 0,
  gente: 0,
  salen: 0,
  duelo: 0,
});
