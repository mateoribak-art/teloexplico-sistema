import React from "react";
import { random } from "remotion";

// Corte lateral de una pieza con una ventana: afuera a la izquierda (sol o luna), adentro a la derecha.
// Persiana exterior que baja desde arriba; rayos de sol que entran si está abierta; calor naranja adentro;
// de noche, aire fresco azul que entra con la ventana abierta. Todo sale del frame: sin useFrame. Piso en y = 0.

export type EstadoVentanaSol = {
  frame: number;
  sol: number; // 0..1 aparece el sol
  persiana: number; // 0 abierta .. 1 toda cerrada
  calor: number; // 0..1 calor naranja adentro
  luna: number; // 0..1 noche (luna en lugar de sol)
  abierta: number; // 0..1 ventana abierta (sin vidrio)
  fresco: number; // 0..1 aire azul entrando
};

export const estadoPortadaVentanaSol = (): EstadoVentanaSol => ({ frame: 40, sol: 1, persiana: 0, calor: 0.9, luna: 0, abierta: 0, fresco: 0 });

const VY0 = 1.2;
const VY1 = 4.4;
const D = { x: 0.8, y: -0.6 };

export const VentanaSol: React.FC<{ e: EstadoVentanaSol }> = ({ e }) => {
  const f = e.frame;
  const hPers = (VY1 - VY0) * e.persiana;
  const dia = 1 - e.luna;
  return (
    <group>
      {/* piso y pared */}
      <mesh position={[3, -0.1, 0]} receiveShadow>
        <boxGeometry args={[11, 0.2, 2.6]} />
        <meshStandardMaterial color="#1a2030" roughness={0.9} />
      </mesh>
      <mesh position={[0, VY0 / 2, 0]} castShadow>
        <boxGeometry args={[0.4, VY0, 2.4]} />
        <meshStandardMaterial color="#d9d2c4" roughness={0.8} />
      </mesh>
      <mesh position={[0, (VY1 + 5.6) / 2, 0]} castShadow>
        <boxGeometry args={[0.4, 5.6 - VY1, 2.4]} />
        <meshStandardMaterial color="#d9d2c4" roughness={0.8} />
      </mesh>
      {/* marco y vidrio */}
      <mesh position={[0, (VY0 + VY1) / 2, 0]}>
        <boxGeometry args={[0.08, VY1 - VY0, 2.3]} />
        <meshStandardMaterial color="#9fd3ff" transparent opacity={0.22 * (1 - e.abierta)} roughness={0.05} depthWrite={false} />
      </mesh>
      {/* techo de la pieza, transparente, para ver el calor */}
      <mesh position={[3, 2.9, 0]}>
        <boxGeometry args={[6, 5.6, 0.04]} />
        <meshBasicMaterial color="#ff7a3a" transparent opacity={0.04 + 0.14 * e.calor} depthWrite={false} />
      </mesh>
      {/* persiana exterior */}
      {e.persiana > 0.01 && (
        <group>
          {Array.from({ length: 12 }, (_, i) => {
            const y = VY1 - (i + 0.5) * ((VY1 - VY0) / 12);
            if (VY1 - y > hPers) return null;
            return (
              <mesh key={i} position={[-0.32, y, 0]} rotation={[0, 0, 0.35]} castShadow>
                <boxGeometry args={[0.1, 0.3, 2.4]} />
                <meshStandardMaterial color="#3b82c4" roughness={0.45} metalness={0.2} />
              </mesh>
            );
          })}
        </group>
      )}
      {/* sol */}
      {e.sol > 0.01 && dia > 0.01 && (
        <group position={[-5.2, 7.2, -1]} scale={e.sol * dia}>
          <mesh>
            <sphereGeometry args={[0.7, 28, 20]} />
            <meshBasicMaterial color="#ffd23f" />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.1, 24, 18]} />
            <meshBasicMaterial color="#ffb02e" transparent opacity={0.25} depthWrite={false} />
          </mesh>
        </group>
      )}
      {/* luna */}
      {e.luna > 0.01 && (
        <group position={[-5.2, 7.2, -1]} scale={e.luna}>
          <mesh>
            <sphereGeometry args={[0.6, 28, 20]} />
            <meshBasicMaterial color="#e8eefc" />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.0, 24, 18]} />
            <meshBasicMaterial color="#9fc4ff" transparent opacity={0.2} depthWrite={false} />
          </mesh>
        </group>
      )}
      {/* rayos de sol */}
      {e.sol > 0.01 &&
        dia > 0.01 &&
        Array.from({ length: 6 }, (_, i) => {
          const yw = 1.7 + i * 0.5;
          const tIni = 5.2 / D.x;
          const bloqueado = e.persiana > 0.85;
          const tFin = bloqueado ? tIni - 0.4 / D.x : tIni + Math.min(yw / -D.y, 5 / D.x);
          const len = tFin;
          const cx = -5.2 + (D.x * len) / 2;
          const cy = yw - D.y * tIni + (D.y * len) / 2;
          const pulso = 0.55 + 0.25 * Math.sin(f * 0.15 + i);
          return (
            <mesh key={i} position={[cx, cy, 0.9]} rotation={[0, 0, Math.atan2(D.y, D.x)]}>
              <boxGeometry args={[len, 0.1, 0.06]} />
              <meshBasicMaterial color="#ffd23f" transparent opacity={pulso * e.sol * dia} depthWrite={false} />
            </mesh>
          );
        })}
      {/* calor adentro */}
      {e.calor > 0.02 &&
        Array.from({ length: 14 }, (_, i) => {
          const t = (f * (0.012 + random(`cv${i}`) * 0.008) + random(`cf${i}`)) % 1;
          return (
            <mesh key={i} position={[0.8 + random(`cx${i}`) * 4.6, 0.5 + t * 4.2, (random(`cz${i}`) - 0.5) * 1.4]} scale={0.8 + t}>
              <sphereGeometry args={[0.28, 12, 10]} />
              <meshBasicMaterial color="#ff6a2a" transparent opacity={Math.sin(Math.PI * t) * 0.32 * e.calor} depthWrite={false} />
            </mesh>
          );
        })}
      {/* aire fresco que entra */}
      {e.fresco > 0.02 &&
        Array.from({ length: 10 }, (_, i) => {
          const t = (f * 0.022 + i / 10) % 1;
          return (
            <mesh key={i} position={[-1.2 + t * 6, 1.8 + (i % 5) * 0.55 + Math.sin(t * 6 + i) * 0.1, ((i % 3) - 1) * 0.5]} scale={[1.8, 0.5, 0.5]}>
              <sphereGeometry args={[0.12, 10, 8]} />
              <meshBasicMaterial color="#7fd0ff" transparent opacity={Math.sin(Math.PI * t) * 0.8 * e.fresco} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};
