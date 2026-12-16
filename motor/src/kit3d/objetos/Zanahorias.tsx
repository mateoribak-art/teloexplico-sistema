import React from "react";

// Zanahorias (izquierda) y un ojo grande de frente (centro). El piso está en y = 0, el ojo mira a +z.
// zan: 0..1 aparecen las zanahorias. mueve: 0..1 viajan hacia el ojo. mito: 0..1 aro rojo + cruz ("la vista se afila").
// salud: 0..1 aro verde (ojos sanos). gafas: 0..1 aparecen anteojos (siguen haciendo falta). grasa: 0..1 gota de aceite.
// alerta: 0..1 cruz ámbar (ir al médico de ojos).

export type EstadoZanahorias = {
  frame: number;
  zan: number;
  mueve: number;
  mito: number;
  salud: number;
  gafas: number;
  grasa: number;
  alerta: number;
};

export const ZanahoriasVacio: EstadoZanahorias = { frame: 0, zan: 1, mueve: 0, mito: 0, salud: 0, gafas: 0, grasa: 0, alerta: 0 };

const Zanahoria: React.FC<{ pos: [number, number, number]; rotZ: number; s: number }> = ({ pos, rotZ, s }) => (
  <group position={pos} rotation={[0, 0, rotZ]} scale={s}>
    <mesh castShadow>
      <coneGeometry args={[0.2, 1.3, 20]} />
      <meshStandardMaterial color="#ff8a1f" roughness={0.55} />
    </mesh>
    {[-0.07, 0, 0.07].map((dx, i) => (
      <mesh key={i} position={[dx, 0.78, 0]} rotation={[0, 0, dx * 3]} castShadow>
        <coneGeometry args={[0.05, 0.4, 8]} />
        <meshStandardMaterial color="#3fae6a" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

export const Zanahorias: React.FC<{ e: EstadoZanahorias }> = ({ e }) => {
  const pulso = 0.9 + 0.1 * Math.sin(e.frame * 0.35);
  const ojoX = 0.3;
  const ojoY = 1.7;
  const dx = 0.9 + e.mueve * 0.9;
  return (
    <group>
      {/* piso */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[8, 0.04, 3]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
      {/* tabla */}
      <mesh position={[-2.2 + dx, 0.08, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.16, 1.4]} />
        <meshStandardMaterial color="#8a5a35" roughness={0.7} />
      </mesh>
      {/* zanahorias: la punta apunta al ojo */}
      <group position={[dx, 0, 0]} scale={e.zan}>
        <Zanahoria pos={[-2.5, 0.42, 0.45]} rotZ={-Math.PI / 2 + 0.08} s={1} />
        <Zanahoria pos={[-2.2, 0.42, 0.05]} rotZ={-Math.PI / 2} s={1.05} />
        <Zanahoria pos={[-2.4, 0.42, -0.3]} rotZ={-Math.PI / 2 - 0.08} s={0.95} />
      </group>
      {/* gota de aceite */}
      {e.grasa > 0.01 && (
        <group position={[-2.2 + dx, 1.7 - 0.7 * e.grasa, 0.3]} scale={e.grasa}>
          <mesh castShadow>
            <sphereGeometry args={[0.18, 20, 16]} />
            <meshStandardMaterial color="#f2c230" emissive="#f2c230" emissiveIntensity={0.4} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <coneGeometry args={[0.12, 0.28, 16]} />
            <meshStandardMaterial color="#f2c230" emissive="#f2c230" emissiveIntensity={0.4} roughness={0.2} />
          </mesh>
        </group>
      )}
      {/* ojo */}
      <group position={[ojoX, ojoY, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.95, 40, 32]} />
          <meshStandardMaterial color="#f4f4f0" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.3, 32]} />
          <meshStandardMaterial color="#3f8fd6" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.94]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.2, 24]} />
          <meshBasicMaterial color="#0b0f18" />
        </mesh>
        {/* aro rojo del mito */}
        {e.mito > 0.01 && (
          <group>
            <mesh position={[0, 0, 0.9]} scale={(1 + 0.15 * e.mito) * pulso}>
              <torusGeometry args={[1.2, 0.07, 12, 48]} />
              <meshBasicMaterial color="#ff4d3d" transparent opacity={e.mito} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, 1.0]} rotation={[0, 0, Math.PI / 4]} scale={e.mito}>
              <boxGeometry args={[2.3, 0.14, 0.05]} />
              <meshBasicMaterial color="#ff4d3d" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, 1.0]} rotation={[0, 0, -Math.PI / 4]} scale={e.mito}>
              <boxGeometry args={[2.3, 0.14, 0.05]} />
              <meshBasicMaterial color="#ff4d3d" toneMapped={false} />
            </mesh>
          </group>
        )}
        {/* aro verde: ojos sanos */}
        {e.salud > 0.01 && (
          <mesh position={[0, 0, 0.9]} scale={(1 + 0.1 * e.salud) * pulso}>
            <torusGeometry args={[1.2, 0.07, 12, 48]} />
            <meshBasicMaterial color="#4dc27b" transparent opacity={e.salud} toneMapped={false} />
          </mesh>
        )}
        {/* anteojos */}
        {e.gafas > 0.01 && (
          <group position={[0, 0, 1.15]} scale={e.gafas}>
            <mesh position={[-0.0, 0, 0]}>
              <torusGeometry args={[0.82, 0.07, 14, 40]} />
              <meshStandardMaterial color="#10151f" roughness={0.4} />
            </mesh>
          </group>
        )}
      </group>
      {/* cruz ámbar: médico de ojos */}
      {e.alerta > 0.01 && (
        <group position={[ojoX + 2.4, 1.7, 0]} scale={e.alerta * pulso}>
          <mesh>
            <boxGeometry args={[1.0, 0.3, 0.2]} />
            <meshBasicMaterial color="#ffb02e" toneMapped={false} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.3, 1.0, 0.2]} />
            <meshBasicMaterial color="#ffb02e" toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};
