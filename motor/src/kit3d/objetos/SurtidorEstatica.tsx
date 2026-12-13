import React from "react";

// Surtidor (izquierda) con un celular apoyado arriba, y a la derecha el asiento de un auto con una persona
// de primitivas. La persona se desliza en el asiento (estática: chispitas azules) y camina hasta el pico:
// salta la chispa. El piso está en y = 0.
// celu: 0..1 aparece el celular. tacho: 0..1 cruz roja sobre el celular. asiento: 0..1 la persona se desliza.
// estatica: 0..1 chispitas azules alrededor de la persona. llega: 0..1 camina del asiento al pico.
// chispa: 0..1 destello amarillo en el pico. check: 0..1 luz verde en el visor del surtidor.

export type EstadoSurtidorEstatica = {
  frame: number;
  celu: number;
  tacho: number;
  asiento: number;
  estatica: number;
  llega: number;
  chispa: number;
  check: number;
};

export const SurtidorEstaticaVacio: EstadoSurtidorEstatica = {
  frame: 0,
  celu: 0,
  tacho: 0,
  asiento: 0,
  estatica: 0,
  llega: 0,
  chispa: 0,
  check: 0,
};

const Cruz: React.FC<{ s: number }> = ({ s }) => (
  <group scale={[s, s, s]}>
    {[Math.PI / 4, -Math.PI / 4].map((a) => (
      <mesh key={a} rotation={[0, 0, a]}>
        <boxGeometry args={[1.4, 0.2, 0.1]} />
        <meshStandardMaterial color="#ff3b30" emissive="#ff3b30" emissiveIntensity={0.6} />
      </mesh>
    ))}
  </group>
);

export const SurtidorEstatica: React.FC<{ e: EstadoSurtidorEstatica }> = ({ e }) => {
  const f = e.frame;
  // la persona: sentada en el asiento (x = 2.1) y camina hacia el pico (x = 0.3)
  const px = 1.9 - 1.1 * e.llega;
  const desliz = Math.sin(e.asiento * Math.PI * 2) * 0.12 * (1 - e.llega);
  const paso = Math.sin(f * 0.5) * 0.06 * (e.llega > 0.02 && e.llega < 0.98 ? 1 : 0);
  const nChis = 8;
  return (
    <group>
      {/* piso */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[8, 0.04, 2.6]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>

      {/* surtidor */}
      <group position={[-1.5, 0, 0]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 2.6, 0.9]} />
          <meshStandardMaterial color="#d8dde6" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 2.15, 0.46]}>
          <boxGeometry args={[1.1, 0.5, 0.04]} />
          <meshBasicMaterial color={e.check > 0.5 ? "#4dc27b" : "#18202f"} />
        </mesh>
        <mesh position={[0, 1.5, 0.47]}>
          <boxGeometry args={[1.0, 0.22, 0.05]} />
          <meshStandardMaterial color="#5fd2ff" emissive="#5fd2ff" emissiveIntensity={0.3} roughness={0.4} />
        </mesh>
        {/* manguera y pico */}
        <mesh position={[0.95, 1.2, 0]} castShadow>
          <boxGeometry args={[0.12, 1.4, 0.12]} />
          <meshStandardMaterial color="#26303f" roughness={0.6} />
        </mesh>
        <mesh position={[1.1, 0.55, 0]} castShadow>
          <boxGeometry args={[0.4, 0.18, 0.18]} />
          <meshStandardMaterial color="#8d97a5" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* celular apoyado arriba del surtidor */}
        {e.celu > 0.01 && (
          <group position={[0, 2.62 + 0.45 * e.celu, 0.05]} scale={e.celu}>
            <mesh castShadow>
              <boxGeometry args={[0.5, 0.9, 0.08]} />
              <meshStandardMaterial color="#dfe3ea" metalness={0.7} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[0.42, 0.8, 0.02]} />
              <meshStandardMaterial color="#14233f" emissive="#2a4a80" emissiveIntensity={0.6} />
            </mesh>
            {e.tacho > 0.01 && (
              <group position={[0, 0, 0.2]} scale={[e.tacho * 0.55, e.tacho * 0.55, e.tacho * 0.55]}>
                <Cruz s={1} />
              </group>
            )}
          </group>
        )}
      </group>

      {/* asiento del auto */}
      <group position={[2.3, 0, -0.2]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.3, 1.1]} />
          <meshStandardMaterial color="#35507a" roughness={0.9} />
        </mesh>
        <mesh position={[0.6, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 1.5, 1.1]} />
          <meshStandardMaterial color="#35507a" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[1.2, 0.5, 0.8]} />
          <meshStandardMaterial color="#222a36" roughness={0.8} />
        </mesh>
      </group>

      {/* persona */}
      <group position={[px + desliz, 0, 0.35]}>
        <mesh position={[0, 1.2 + paso, 0]} castShadow>
          <boxGeometry args={[0.5, 0.8, 0.35]} />
          <meshStandardMaterial color="#ffb02e" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.8 + paso, 0]} castShadow>
          <sphereGeometry args={[0.24, 20, 16]} />
          <meshStandardMaterial color="#f1c9a5" roughness={0.6} />
        </mesh>
        <mesh position={[-0.12, 0.45, 0]} castShadow>
          <boxGeometry args={[0.18, 0.8, 0.2]} />
          <meshStandardMaterial color="#26303f" roughness={0.7} />
        </mesh>
        <mesh position={[0.12, 0.45, 0]} castShadow>
          <boxGeometry args={[0.18, 0.8, 0.2]} />
          <meshStandardMaterial color="#26303f" roughness={0.7} />
        </mesh>
        {/* brazo que se estira hacia el pico */}
        <mesh position={[-0.45 * e.llega - 0.2, 1.25, 0]} rotation={[0, 0, 0.1]} scale={[1 + 1.4 * e.llega, 1, 1]}>
          <boxGeometry args={[0.45, 0.14, 0.14]} />
          <meshStandardMaterial color="#f1c9a5" roughness={0.6} />
        </mesh>
        {/* chispitas de estática alrededor del cuerpo */}
        {e.estatica > 0.01 &&
          Array.from({ length: nChis }, (_, i) => {
            const a = f * 0.18 + (i * Math.PI * 2) / nChis;
            const on = Math.sin(f * 0.6 + i * 2.1) > -0.2 ? 1 : 0.2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.55, 1.2 + Math.sin(a * 1.3 + i) * 0.55, Math.sin(a) * 0.3]} scale={0.8 + 0.5 * on}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshBasicMaterial color="#7fd0ff" transparent opacity={e.estatica * on} toneMapped={false} />
              </mesh>
            );
          })}
      </group>

      {/* chispa en el pico */}
      {e.chispa > 0.01 && (
        <group position={[-0.45, 0.62, 0.3]} scale={0.7 + e.chispa * 0.8}>
          <mesh>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshBasicMaterial color="#ffc53d" transparent opacity={e.chispa} toneMapped={false} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.8, 0.06, 0.06]} />
            <meshBasicMaterial color="#fff3b0" transparent opacity={e.chispa} toneMapped={false} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.8, 0.06, 0.06]} />
            <meshBasicMaterial color="#fff3b0" transparent opacity={e.chispa} toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};
