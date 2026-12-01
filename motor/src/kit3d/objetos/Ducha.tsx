import React from "react";

// Una ducha (cabezal + caño) con un chorro que cae al piso (y = 0). Delante, una fila de cinco bidones de 20 litros
// que se llenan de a uno. Después aparece un balde de 10 litros bajo el chorro y se llena. Todo sale del frame.

export type EstadoDucha = {
  frame: number;
  agua: number; // 0..1 chorro
  bidones: number; // 0..5 (cuántos bidones llenos; fracción = el que se está llenando)
  vis: number; // 0..1 la fila de bidones (escala)
  balde: number; // 0..1 aparece el balde
  nivel: number; // 0..1 nivel del agua en el balde
};

const sp = (t: number) => Math.max(0.0001, t);
const METAL = "#c9ced6";

const Bidon: React.FC<{ x: number; lleno: number }> = ({ x, lleno }) => {
  const h = 1.0;
  const alto = Math.max(0.001, h * lleno);
  return (
    <group position={[x, 0, 0.9]}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[0.36, 0.36, h, 24]} />
        <meshStandardMaterial color="#a8d8ff" transparent opacity={0.22} roughness={0.1} depthWrite={false} />
      </mesh>
      <mesh position={[0, alto / 2 + 0.01, 0]}>
        <cylinderGeometry args={[0.33, 0.33, alto, 24]} />
        <meshStandardMaterial color="#2f9bff" roughness={0.25} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, h + 0.1, 0]}>
        <cylinderGeometry args={[0.17, 0.3, 0.2, 20]} />
        <meshStandardMaterial color="#a8d8ff" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh position={[0, h + 0.28, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.16, 20]} />
        <meshStandardMaterial color="#1c4fa0" roughness={0.5} />
      </mesh>
    </group>
  );
};

export const Ducha: React.FC<{ e: EstadoDucha }> = ({ e }) => {
  const f = e.frame;
  const BALDE_H = 1.2;
  const nivelAlto = Math.max(0.001, (BALDE_H - 0.1) * e.nivel);
  const piso = e.balde > 0.3 ? 0 : 0;
  const finChorro = e.nivel > 0.01 || e.balde > 0.5 ? 0.1 + nivelAlto : 0;
  const alto = 4.6 - finChorro;
  return (
    <group>
      {/* piso de baldosa */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[11, 0.3, 6]} />
        <meshStandardMaterial color="#2c3550" roughness={0.9} />
      </mesh>
      {/* pared del fondo con caño */}
      <mesh position={[0, 3.0, -1.6]}>
        <boxGeometry args={[11, 7, 0.2]} />
        <meshStandardMaterial color="#26304a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 5.4, -1.0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 1.2, 16]} />
        <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.86, -0.5]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 1.1, 16]} />
        <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.25} />
      </mesh>
      {/* cabezal */}
      <mesh position={[0, 4.78, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.16, 32]} />
        <meshStandardMaterial color={METAL} metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 4.68, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.04, 32]} />
        <meshStandardMaterial color="#8a93a3" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* chorro */}
      {e.agua > 0.02 && alto > 0.1 && (
        <>
          <mesh position={[0, finChorro + alto / 2, 0]}>
            <cylinderGeometry args={[0.38 * e.agua, 0.5 * e.agua, alto, 24, 1, true]} />
            <meshBasicMaterial color="#6fc3ff" transparent opacity={0.35} depthWrite={false} />
          </mesh>
          {Array.from({ length: 14 }).map((_, i) => {
            const fase = (f / 16 + i / 14) % 1;
            const ang = i * 2.4;
            const rad = 0.42 * Math.abs(Math.sin(i * 1.9));
            return (
              <mesh key={i} position={[Math.cos(ang) * rad, 4.6 - fase * (4.6 - finChorro), Math.sin(ang) * rad]}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshBasicMaterial color="#cfeaff" />
              </mesh>
            );
          })}
        </>
      )}

      {/* bidones */}
      {e.vis > 0.01 && (
        <group scale={sp(e.vis)}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Bidon key={i} x={(i - 2) * 0.82} lleno={Math.min(1, Math.max(0, e.bidones - i))} />
          ))}
        </group>
      )}

      {/* balde de 10 litros */}
      {e.balde > 0.01 && (
        <group position={[0, piso, 0]} scale={sp(e.balde)}>
          <mesh position={[0, BALDE_H / 2, 0]} castShadow>
            <cylinderGeometry args={[0.6, 0.45, BALDE_H, 32, 1, true]} />
            <meshStandardMaterial color="#e8453c" roughness={0.45} side={2} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.06, 32]} />
            <meshStandardMaterial color="#b8302a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.06 + nivelAlto / 2, 0]}>
            <cylinderGeometry args={[0.45 + 0.13 * (nivelAlto / BALDE_H), 0.45 + 0.13 * (nivelAlto / BALDE_H), nivelAlto, 32]} />
            <meshStandardMaterial color="#2f9bff" roughness={0.2} transparent opacity={0.9} />
          </mesh>
          {/* borde */}
          <mesh position={[0, BALDE_H, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.6, 0.03, 10, 40]} />
            <meshStandardMaterial color="#ff7a70" roughness={0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaDucha = (): EstadoDucha => ({ frame: 30, agua: 1, bidones: 5, vis: 1, balde: 0, nivel: 0 });
