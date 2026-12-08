import React, { useMemo } from "react";
import { random } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// QuesoMoho: a la izquierda un bloque de queso duro con una mancha de moho arriba (se marca el corte de 1 pulgada
// y el pedazo con moho se separa); a la derecha una pila de queso rallado con moho (se tira).
// Todo sale del frame: sin useFrame. Unidades: el piso está en y = 0.

export type EstadoQuesoMoho = {
  frame: number;
  moho: number; // 0..1 aparecen las manchas verdes
  zona: number; // 0..1 caja roja translúcida alrededor del moho (1 pulgada)
  corte: number; // 0..1 el pedazo con moho se separa del bloque
  rallado: number; // 0..1 aparece la pila de queso rallado
  hongo: number; // 0..1 hilos de moho bajo la superficie (rallado)
  tache: number; // 0..1 cruz roja sobre el rallado
  tilde: number; // 0..1 tilde verde sobre el bloque
};

const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

const MANCHAS: [number, number, number][] = [
  [-0.35, 0.28, 0.5],
  [-0.1, 0.1, 0.8],
  [-0.5, -0.05, 0.6],
  [-0.2, 0.3, 0.35],
  [0.0, 0.2, 0.55],
];

export const QuesoMoho: React.FC<{ e: EstadoQuesoMoho }> = ({ e }) => {
  const f = e.frame;
  const gBloque = useMemo(() => caja(2.2, 1.2, 1.5, 0.06), []);
  const gTrozo = useMemo(() => caja(1.0, 1.2, 1.5, 0.06), []);
  const gResto = useMemo(() => caja(1.1, 1.2, 1.5, 0.06), []);
  const sep = e.corte * 0.45;

  return (
    <group>
      {/* BLOQUE DURO */}
      <group position={[-1.7, 0, 0]}>
        {e.corte < 0.01 ? (
          <mesh geometry={gBloque} position={[0, 0.6, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#f2b632" roughness={0.6} />
          </mesh>
        ) : (
          <>
            {/* trozo con moho (izquierda), se aleja y se apaga */}
            <mesh geometry={gTrozo} position={[-0.6 - sep * 0.9, 0.6, 0]} rotation={[0, 0, sep * 0.1]} castShadow>
              <meshStandardMaterial color="#d9a52c" roughness={0.6} transparent opacity={1 - sep * 0.55} />
            </mesh>
            <mesh geometry={gResto} position={[0.55, 0.6, 0]} castShadow receiveShadow>
              <meshStandardMaterial color="#f2b632" roughness={0.6} />
            </mesh>
          </>
        )}
        {/* moho en la cara superior-izquierda (sobre el trozo) */}
        {e.moho > 0.01 && (
          <group position={[e.corte < 0.01 ? 0 : -sep * 0.9, 0, 0]} rotation={[0, 0, e.corte < 0.01 ? 0 : sep * 0.1]}>
            {MANCHAS.map(([x, z, s], i) => (
              <mesh key={i} position={[x - 0.4, 1.22, z - 0.2]} scale={[s * e.moho, 0.35 * e.moho, s * e.moho]}>
                <sphereGeometry args={[0.26, 14, 10]} />
                <meshStandardMaterial color={i % 2 ? "#4a9a6a" : "#5fb585"} roughness={0.95} />
              </mesh>
            ))}
          </group>
        )}
        {/* zona de corte: 1 pulgada alrededor */}
        {e.zona > 0.01 && e.corte < 0.5 && (
          <mesh position={[-0.55, 0.6, 0]} scale={[1, e.zona, 1]}>
            <boxGeometry args={[1.1, 1.26, 1.56]} />
            <meshBasicMaterial color="#ff5a5a" transparent opacity={0.28 + 0.1 * Math.sin(f / 5)} depthWrite={false} />
          </mesh>
        )}
        {/* cuchillo (línea de corte) */}
        {e.zona > 0.01 && e.corte < 0.5 && (
          <mesh position={[0.0, 1.5 - (1 - e.zona) * 0.7, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.06, 1.8, 1.7]} />
            <meshStandardMaterial color="#e5e8ec" metalness={0.7} roughness={0.25} />
          </mesh>
        )}
        {/* tilde */}
        {e.tilde > 0.01 && (
          <group position={[0.3, 2.5, 0.9]} scale={e.tilde * 0.5}>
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
      </group>

      {/* RALLADO */}
      {e.rallado > 0.01 && (
        <group position={[1.9, 0, 0]} scale={e.rallado}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[1.0, 1.0, 0.12, 36]} />
            <meshStandardMaterial color="#e8e8ec" roughness={0.4} />
          </mesh>
          {Array.from({ length: 70 }, (_, i) => {
            const a = random(`qa${i}`) * Math.PI * 2;
            const rr = Math.sqrt(random(`qr${i}`)) * 0.8;
            const h = 0.12 + (1 - rr / 0.8) * 0.45 * random(`qh${i}`) + (1 - rr / 0.8) * 0.2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * rr, h, Math.sin(a) * rr]}
                rotation={[random(`qx${i}`) * 3, random(`qy${i}`) * 3, random(`qz${i}`) * 3]}
                castShadow
              >
                <boxGeometry args={[0.28, 0.05, 0.05]} />
                <meshStandardMaterial color="#f5c542" roughness={0.6} />
              </mesh>
            );
          })}
          {/* moho en la pila */}
          {e.moho > 0.01 &&
            [0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[-0.3 + i * 0.18, 0.62 - Math.abs(i - 1.5) * 0.1, (i % 2) * 0.2 - 0.1]} scale={[e.moho, 0.5 * e.moho, e.moho]}>
                <sphereGeometry args={[0.2, 12, 8]} />
                <meshStandardMaterial color="#4a9a6a" roughness={0.95} />
              </mesh>
            ))}
          {/* hilos de moho por debajo */}
          {e.hongo > 0.01 &&
            Array.from({ length: 14 }, (_, i) => {
              const a = random(`ha${i}`) * Math.PI * 2;
              const rr = random(`hr${i}`) * 0.6;
              return (
                <mesh key={i} position={[Math.cos(a) * rr, 0.25 * e.hongo, Math.sin(a) * rr]} scale={e.hongo}>
                  <sphereGeometry args={[0.07, 8, 6]} />
                  <meshBasicMaterial color="#7be0a0" transparent opacity={0.8} />
                </mesh>
              );
            })}
          {/* cruz roja */}
          {e.tache > 0.01 && (
            <group position={[0, 1.8, 0.8]} scale={e.tache * 0.5}>
              {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
                <mesh key={i} rotation={[0, 0, a]}>
                  <boxGeometry args={[1.5, 0.22, 0.1]} />
                  <meshBasicMaterial color="#ff5a4a" />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}
    </group>
  );
};
