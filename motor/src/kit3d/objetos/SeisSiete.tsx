import React from "react";

// Un disco de vinilo que gira (la canción), una pelota de básquet que rebota y un jugador alto (6 pies 7 pulgadas)
// al lado de una regla. El piso está en y = 0.

export type EstadoSeisSiete = {
  frame: number;
  disco: number; // 0..1 aparece el disco
  pelota: number; // 0..1 aparece la pelota
  jugador: number; // 0..1 aparece el jugador
  brillo: number; // 0..1 destello dorado (palabra del año)
};

const Disco: React.FC<{ e: EstadoSeisSiete }> = ({ e }) => (
  <group position={[-1.9, 1.3, 0]} rotation={[Math.PI / 2.6, 0, 0]} scale={Math.max(0.001, e.disco)}>
    <group rotation={[0, e.frame * 0.12, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.9, 0.9, 0.06, 48]} />
        <meshStandardMaterial color="#14161c" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.02, 32]} />
        <meshStandardMaterial color="#f2c94c" roughness={0.5} />
      </mesh>
      <mesh position={[0.5, 0.04, 0]}>
        <boxGeometry args={[0.12, 0.01, 0.12]} />
        <meshStandardMaterial color="#5fd2ff" emissive="#5fd2ff" emissiveIntensity={0.6} />
      </mesh>
    </group>
  </group>
);

const Pelota: React.FC<{ e: EstadoSeisSiete }> = ({ e }) => {
  const rebote = Math.abs(Math.sin(e.frame * 0.11)) * 0.9;
  return (
    <group position={[0.1, 0.45 + rebote, 0.4]} scale={Math.max(0.001, e.pelota)}>
      <mesh castShadow>
        <sphereGeometry args={[0.45, 32, 32]} />
        <meshStandardMaterial color="#e8742a" roughness={0.7} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} rotation={[i ? Math.PI / 2 : 0, 0, 0]}>
          <torusGeometry args={[0.452, 0.012, 8, 48]} />
          <meshStandardMaterial color="#2a1a10" />
        </mesh>
      ))}
    </group>
  );
};

const ALTO = 2.01; // metros: 6 pies 7 pulgadas

const Jugador: React.FC<{ e: EstadoSeisSiete }> = ({ e }) => {
  const k = Math.max(0.001, e.jugador);
  const h = ALTO * k;
  return (
    <group position={[2.0, 0, 0]} visible={e.jugador > 0.02}>
      <mesh position={[0, (h - 0.3) / 2 + 0.0, 0]} castShadow>
        <capsuleGeometry args={[0.28, Math.max(0.01, h - 0.6), 8, 24]} />
        <meshStandardMaterial color="#5fd2ff" roughness={0.5} />
      </mesh>
      <mesh position={[0, h - 0.25, 0]} castShadow>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#d9a77c" roughness={0.7} />
      </mesh>
      {/* regla */}
      <mesh position={[0.75, h / 2, 0]}>
        <boxGeometry args={[0.06, h, 0.06]} />
        <meshStandardMaterial color="#f2c94c" emissive="#f2c94c" emissiveIntensity={0.3 + 0.7 * e.brillo} />
      </mesh>
    </group>
  );
};

export const SeisSiete: React.FC<{ e: EstadoSeisSiete }> = ({ e }) => (
  <group>
    <Disco e={e} />
    <Pelota e={e} />
    <Jugador e={e} />
  </group>
);

export const estadoPortadaSeisSiete = (): EstadoSeisSiete => ({ frame: 20, disco: 1, pelota: 1, jugador: 1, brillo: 1 });
