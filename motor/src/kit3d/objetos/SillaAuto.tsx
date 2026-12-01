import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Silla de auto para chicos vista de frente-lado: respaldo, nene (cabeza + torso), arnés de dos tiras,
// campera gorda (`abrigo`), choque que aplasta la campera y deja el arnés flojo (`flojo`), y manta por encima (`manta`).

export type EstadoSillaAuto = {
  frame: number;
  abrigo: number; // 0..1 campera puesta debajo del arnés
  aplasta: number; // 0..1 campera aplastada (aire sale)
  flojo: number; // 0..1 arnés flojo (tiras se separan del cuerpo)
  manta: number; // 0..1 manta/campera arriba del arnés abrochado
  tilde: number; // 0..1 tilde verde (arnés bien)
};
export const SillaAutoVacio: EstadoSillaAuto = { frame: 0, abrigo: 0, aplasta: 0, flojo: 0, manta: 0, tilde: 0 };

const cl = (v: number) => Math.min(1, Math.max(0, v));
const caja = (w: number, h: number, d: number, r = 0.1) => new RoundedBoxGeometry(w, h, d, 3, r);

export const SillaAuto: React.FC<{ e: EstadoSillaAuto }> = ({ e }) => {
  const f = e.frame;
  const gRespaldo = useMemo(() => caja(3.0, 3.8, 0.5, 0.2), []);
  const gAsiento = useMemo(() => caja(2.6, 0.4, 1.4, 0.15), []);
  const gTorso = useMemo(() => caja(1.3, 1.5, 0.7, 0.3), []);
  const abrigo = cl(e.abrigo);
  const aplasta = cl(e.aplasta);
  const flojo = cl(e.flojo);
  const manta = cl(e.manta);
  const tilde = cl(e.tilde);
  // espesor de la campera: se aplasta de 1 a 0.35
  const esp = abrigo * (1 - 0.65 * aplasta);
  const sep = flojo * 0.45; // las tiras se alejan del cuerpo (hacia la cámara)
  const pulso = 0.5 + 0.5 * Math.sin(f * 0.3);

  return (
    <group position={[0, 0, 0]}>
      {/* silla */}
      <mesh geometry={gRespaldo} position={[0, 2.1, -0.75]} castShadow>
        <meshStandardMaterial color="#39435c" roughness={0.7} />
      </mesh>
      <mesh geometry={gAsiento} position={[0, 0.2, 0.0]} castShadow>
        <meshStandardMaterial color="#2f3850" roughness={0.7} />
      </mesh>
      {/* nene */}
      <mesh geometry={gTorso} position={[0, 1.7, -0.2]} castShadow>
        <meshStandardMaterial color="#f2b15a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.9, -0.2]} castShadow>
        <sphereGeometry args={[0.5, 24, 24]} />
        <meshStandardMaterial color="#f1c8a0" roughness={0.6} />
      </mesh>
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, 2.95, 0.27]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      ))}
      {/* campera gorda: bloque inflado alrededor del torso */}
      {abrigo > 0.01 && (
        <mesh position={[0, 1.7, -0.2 + 0.1 * esp]} scale={[1 + 0.5 * esp, 1 + 0.15 * esp, 1 + 1.1 * esp]}>
          <sphereGeometry args={[0.95, 28, 20]} />
          <meshStandardMaterial color="#4aa3ff" roughness={0.8} transparent opacity={0.9} />
        </mesh>
      )}
      {/* arnés: dos tiras sobre los hombros */}
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x * (1 + 0.3 * flojo), 1.75, 0.2 + 0.55 * abrigo * (1 - aplasta) + sep]}>
          <boxGeometry args={[0.16, 1.7, 0.05]} />
          <meshStandardMaterial color="#e24b4b" roughness={0.5} />
        </mesh>
      ))}
      {/* broche */}
      <mesh position={[0, 1.55, 0.25 + 0.55 * abrigo * (1 - aplasta) + sep]}>
        <boxGeometry args={[0.4, 0.22, 0.1]} />
        <meshStandardMaterial color="#c9ced9" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* hueco de aire = arnés flojo */}
      {flojo > 0.05 && (
        <mesh position={[0, 1.75, 0.35 + sep * 0.5]}>
          <planeGeometry args={[1.5, 1.6]} />
          <meshBasicMaterial color="#ff5a4a" transparent opacity={0.22 * flojo * (0.7 + pulso * 0.3)} depthWrite={false} />
        </mesh>
      )}
      {/* manta por encima del arnés */}
      {manta > 0.01 && (
        <mesh position={[0, 1.55, 0.55]} scale={[manta, manta, 1]}>
          <boxGeometry args={[1.9, 1.9, 0.12]} />
          <meshStandardMaterial color="#7a5cff" roughness={0.9} />
        </mesh>
      )}
      {tilde > 0.02 && (
        <mesh position={[1.7, 3.3, 0.2]} scale={tilde}>
          <circleGeometry args={[0.42, 24]} />
          <meshBasicMaterial color="#37d67a" />
        </mesh>
      )}
    </group>
  );
};
