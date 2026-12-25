import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Cambio de regalos: caja que se abre con un buzo que quedó chico, local con persiana y toldo,
// ticket, almanaque de 30 días, paquete de internet con flecha de vuelta y sello de garantía en el buzo fallado.
// Todo sale del frame. Piso en y = 0.

export type EstadoCambioRegalo = {
  frame: number;
  regalo: number; // 0..1 caja con el buzo
  abre: number; // 0..1 la tapa vuela
  sube: number; // 0..1 el buzo sale de la caja
  local: number; // 0..1 fachada del local
  ticket: number; // 0..1 ticket
  almanaque: number; // 0..1 almanaque
  dias: number; // 0..30 días marcados
  paquete: number; // 0..1 paquete de internet
  vuelta: number; // 0..1 el paquete gira la flecha de vuelta
  falla: number; // 0..1 agujero en el buzo
};

const caja = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, r);

const Mat: React.FC<{ color: string; e?: number; r?: number }> = ({ color, e = 0.18, r = 0.55 }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={e} roughness={r} />
);

const Bloque: React.FC<{ t: [number, number, number]; p?: [number, number, number]; rz?: number; color: string; e?: number }> = ({
  t,
  p = [0, 0, 0],
  rz = 0,
  color,
  e,
}) => {
  const g = useMemo(() => caja(t[0], t[1], t[2], Math.min(0.08, Math.min(...t) / 2.2)), [t[0], t[1], t[2]]);
  return (
    <mesh geometry={g} position={p} rotation={[0, 0, rz]} castShadow receiveShadow>
      <Mat color={color} e={e} />
    </mesh>
  );
};

const Buzo: React.FC<{ falla: number }> = ({ falla }) => (
  <group>
    <Bloque t={[1.3, 1.4, 0.3]} color="#2f9e8f" />
    <Bloque t={[0.45, 1.1, 0.26]} p={[-0.82, 0.1, 0]} rz={-0.45} color="#2f9e8f" />
    <Bloque t={[0.45, 1.1, 0.26]} p={[0.82, 0.1, 0]} rz={0.45} color="#2f9e8f" />
    <Bloque t={[1.34, 0.2, 0.34]} p={[0, -0.68, 0]} color="#1f6f65" />
    <mesh position={[0, 0.7, 0.05]}>
      <torusGeometry args={[0.25, 0.09, 10, 24]} />
      <Mat color="#1f6f65" />
    </mesh>
    {falla > 0.02 && (
      <group position={[0.15, -0.1, 0.18]} scale={[falla, falla, falla]}>
        <mesh>
          <circleGeometry args={[0.3, 7]} />
          <meshStandardMaterial color="#0b1020" />
        </mesh>
        <mesh>
          <ringGeometry args={[0.44, 0.52, 32]} />
          <Mat color="#ff4d4d" e={0.8} />
        </mesh>
      </group>
    )}
  </group>
);

export const CambioRegalo: React.FC<{ e: EstadoCambioRegalo }> = ({ e }) => {
  const f = e.frame;
  const flota = Math.sin(f / 14) * 0.06;
  const s = (v: number): [number, number, number] => [v, v, v];

  return (
    <group>
      {/* caja de regalo con el buzo */}
      {e.regalo > 0.02 && (
        <group scale={s(e.regalo)}>
          <group rotation={[0, -0.35 + Math.sin(f / 30) * 0.12, 0]}>
            <Bloque t={[2.2, 1.2, 1.6]} p={[0, 0.6, 0]} color="#e8365d" />
            <Bloque t={[0.34, 1.22, 1.64]} p={[0, 0.6, 0]} color="#ffd23d" />
            <group position={[-e.abre * 1.5, 1.3 + e.abre * 0.2, -e.abre * 0.8]} rotation={[0, 0, e.abre * 0.9]}>
              <Bloque t={[2.36, 0.3, 1.74]} color="#c9284b" />
              <Bloque t={[0.34, 0.32, 1.76]} color="#ffd23d" />
              {[-1, 1].map((l) => (
                <mesh key={l} position={[l * 0.22, 0.3, 0]} rotation={[0, 0, l * -0.5]}>
                  <torusGeometry args={[0.22, 0.08, 10, 20]} />
                  <Mat color="#ffd23d" />
                </mesh>
              ))}
            </group>
          </group>
          {e.sube > 0.02 && (
            <group position={[0, 1.2 + e.sube * 1.5 + flota, 0.2]} scale={s(0.4 + 0.6 * e.sube)}>
              <Buzo falla={e.falla} />
            </group>
          )}
        </group>
      )}

      {/* local: fachada, vidriera, puerta y toldo a rayas */}
      {e.local > 0.02 && (
        <group position={[0, 0, -0.6]} scale={s(e.local)}>
          <Bloque t={[3.6, 3.0, 0.5]} p={[0, 1.5, 0]} color="#3d4a73" />
          <Bloque t={[1.8, 1.7, 0.1]} p={[-0.6, 1.15, 0.28]} color="#9fd0ff" e={0.45} />
          <Bloque t={[0.9, 2.0, 0.1]} p={[1.15, 1.0, 0.28]} color="#8a5a3b" />
          <Bloque t={[0.1, 0.1, 0.1]} p={[0.85, 1.0, 0.38]} color="#ffd23d" e={0.6} />
          {Array.from({ length: 8 }, (_, i) => (
            <Bloque key={i} t={[0.46, 0.14, 0.9]} p={[-1.61 + i * 0.46, 2.45, 0.55]} color={i % 2 ? "#ffffff" : "#e8365d"} />
          ))}
          <Bloque t={[2.4, 0.45, 0.15]} p={[0, 3.2, 0.1]} color="#ffc53d" e={0.35} />
        </group>
      )}

      {/* ticket */}
      {e.ticket > 0.02 && (
        <group position={[0, 1.9 + flota, 1.2]} rotation={[0, Math.sin(f / 22) * 0.18, -0.06]} scale={s(e.ticket)}>
          <Bloque t={[1.6, 2.4, 0.06]} color="#f6f1e4" e={0.35} />
          {[0.8, 0.45, 0.1, -0.25].map((y, i) => (
            <Bloque key={y} t={[1.15 - (i % 2) * 0.3, 0.1, 0.04]} p={[-(i % 2) * 0.15, y, 0.05]} color="#4a4a55" />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} position={[-0.69 + i * 0.23, -1.2, 0]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.16, 0.16, 0.06]} />
              <Mat color="#f6f1e4" e={0.35} />
            </mesh>
          ))}
          {/* tilde verde */}
          <group position={[0.3, -0.7, 0.12]}>
            <Bloque t={[0.14, 0.34, 0.06]} p={[-0.2, -0.07, 0]} rz={0.78} color="#25d366" e={0.7} />
            <Bloque t={[0.14, 0.72, 0.06]} p={[0.13, 0.06, 0]} rz={-0.7} color="#25d366" e={0.7} />
          </group>
        </group>
      )}

      {/* almanaque: 30 casillas que se van marcando */}
      {e.almanaque > 0.02 && (
        <group position={[0, 2.0, 1.0]} scale={s(e.almanaque)}>
          <Bloque t={[3.0, 3.0, 0.16]} color="#f6f1e4" e={0.25} />
          <Bloque t={[3.0, 0.55, 0.2]} p={[0, 1.5, 0.02]} color="#e8365d" />
          {Array.from({ length: 30 }, (_, i) => {
            const marcado = i < e.dias;
            return (
              <Bloque
                key={i}
                t={[0.38, 0.34, 0.08]}
                p={[-1.15 + (i % 6) * 0.46, 0.9 - Math.floor(i / 6) * 0.47, 0.13]}
                color={marcado ? "#25d366" : "#b9b3a4"}
                e={marcado ? 0.5 : 0.1}
              />
            );
          })}
        </group>
      )}

      {/* paquete de internet con la flecha de vuelta */}
      {e.paquete > 0.02 && (
        <group position={[0, 0, 0.4]} scale={s(e.paquete)}>
          <group rotation={[0, -0.5 + Math.sin(f / 26) * 0.15, 0]}>
            <Bloque t={[2.0, 1.5, 1.6]} p={[0, 0.75, 0]} color="#b98550" />
            <Bloque t={[0.4, 1.52, 1.62]} p={[0, 0.75, 0]} color="#e8d3a8" />
          </group>
          <group position={[0, 2.6, 0.3]} rotation={[0, 0, e.vuelta * Math.PI * 2]}>
            <mesh>
              <torusGeometry args={[0.75, 0.13, 12, 40, Math.PI * 1.55]} />
              <Mat color="#ffc53d" e={0.6} />
            </mesh>
            <mesh position={[0.75, -0.05, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.3, 0.45, 16]} />
              <Mat color="#ffc53d" e={0.6} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};

export const portadaCambioRegalo = (): EstadoCambioRegalo => ({
  frame: 0,
  regalo: 1,
  abre: 1,
  sube: 1,
  local: 0,
  ticket: 0,
  almanaque: 0,
  dias: 0,
  paquete: 0,
  vuelta: 0,
  falla: 0,
});
