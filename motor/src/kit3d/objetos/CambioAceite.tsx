import React from "react";

// Ruta con un auto que avanza, postes de millaje (3.000 / 7.500 / 10.000), una lata de aceite y el manual.
// El piso está en y = 0. carro: 0..1 posición del auto sobre la ruta. pegatina: 0..1 etiqueta amarilla en el parabrisas.
// tacha: 0..1 cruz roja sobre el poste de 3.000. marcas: 0..1 aparecen los postes lejanos (7.500 y 10.000).
// manual: 0..1 libro azul de manual (aparece adelante). aceite: 0..1 nivel de aceite oscuro en la lata (se ve ámbar si es bajo).
// check: 0..1 luz verde sobre el manual. alerta: 0..1 señal ámbar (uso severo).

export type EstadoCambioAceite = {
  frame: number;
  carro: number;
  pegatina: number;
  tacha: number;
  marcas: number;
  manual: number;
  aceite: number;
  check: number;
  alerta: number;
};

export const CambioAceiteVacio: EstadoCambioAceite = {
  frame: 0,
  carro: 0,
  pegatina: 0,
  tacha: 0,
  marcas: 0,
  manual: 0,
  aceite: 0.7,
  check: 0,
  alerta: 0,
};

const Poste: React.FC<{ x: number; alto: number; color: string; escala?: number }> = ({ x, alto, color, escala = 1 }) => (
  <group position={[x, 0, -0.9]} scale={escala}>
    <mesh position={[0, alto / 2, 0]} castShadow>
      <boxGeometry args={[0.16, alto, 0.16]} />
      <meshStandardMaterial color="#d8dde6" roughness={0.5} />
    </mesh>
    <mesh position={[0, alto + 0.18, 0]} castShadow>
      <boxGeometry args={[0.7, 0.36, 0.1]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.4} />
    </mesh>
  </group>
);

export const CambioAceite: React.FC<{ e: EstadoCambioAceite }> = ({ e }) => {
  const xAuto = -3 + 6 * e.carro;
  const rueda = e.carro * 40;
  return (
    <group>
      {/* piso y ruta */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[9, 0.04, 3.4]} />
        <meshStandardMaterial color="#1c2536" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.005, 0.2]} receiveShadow>
        <boxGeometry args={[8.6, 0.02, 1.3]} />
        <meshStandardMaterial color="#2b3547" roughness={0.9} />
      </mesh>
      {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((x) => (
        <mesh key={x} position={[x, 0.025, 0.2]}>
          <boxGeometry args={[0.5, 0.01, 0.06]} />
          <meshStandardMaterial color="#e9edf5" roughness={0.6} />
        </mesh>
      ))}

      {/* postes de millaje */}
      <Poste x={-1.5} alto={1.2} color="#ff5a4d" />
      {e.tacha > 0.01 && (
        <group position={[-1.5, 1.38, -0.82]} scale={e.tacha}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.95, 0.1, 0.06]} />
            <meshBasicMaterial color="#ff2e2e" toneMapped={false} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.95, 0.1, 0.06]} />
            <meshBasicMaterial color="#ff2e2e" toneMapped={false} />
          </mesh>
        </group>
      )}
      {e.marcas > 0.01 && <Poste x={1.0} alto={1.9} color="#4dc27b" escala={e.marcas} />}
      {e.marcas > 0.4 && <Poste x={2.5} alto={2.5} color="#5fd2ff" escala={Math.min(1, (e.marcas - 0.4) / 0.6)} />}

      {/* auto */}
      <group position={[xAuto, 0, 0.2]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[1.8, 0.4, 0.8]} />
          <meshStandardMaterial color="#c8d3e3" roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[-0.1, 0.72, 0]} castShadow>
          <boxGeometry args={[1.0, 0.36, 0.74]} />
          <meshStandardMaterial color="#9fb0c8" roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position={[0.42, 0.72, 0]}>
          <boxGeometry args={[0.06, 0.3, 0.68]} />
          <meshStandardMaterial color="#1b2a3f" roughness={0.2} metalness={0.2} />
        </mesh>
        {e.pegatina > 0.01 && (
          <mesh position={[0.46, 0.8, 0.22]} scale={e.pegatina}>
            <boxGeometry args={[0.04, 0.12, 0.16]} />
            <meshBasicMaterial color="#ffc53d" toneMapped={false} />
          </mesh>
        )}
        {[-0.6, 0.6].flatMap((x) =>
          [-0.42, 0.42].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.18, z]} rotation={[rueda, 0, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.14, 18]} />
              <meshStandardMaterial color="#10151f" roughness={0.8} />
            </mesh>
          )),
        )}
      </group>

      {/* lata de aceite */}
      <group position={[-3.4, 0, 1.1]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.8, 24]} />
          <meshStandardMaterial color="#e8a317" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[0.09, 0.14, 0.2, 16]} />
          <meshStandardMaterial color="#d8dde6" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.02 + 0.2 * e.aceite, 0.285]}>
          <boxGeometry args={[0.12, 0.4 * e.aceite + 0.01, 0.02]} />
          <meshBasicMaterial color="#201406" toneMapped={false} />
        </mesh>
      </group>

      {/* manual del auto */}
      {e.manual > 0.01 && (
        <group position={[0.2, 0, 1.25]} scale={e.manual}>
          <mesh position={[0, 0.4, 0]} rotation={[-0.25, 0, 0]} castShadow>
            <boxGeometry args={[0.9, 1.1, 0.12]} />
            <meshStandardMaterial color="#2f6fdc" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.5, 0.08]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[0.55, 0.14, 0.02]} />
            <meshBasicMaterial color="#f4f7fb" toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshBasicMaterial color={e.check > 0.5 ? "#4dc27b" : "#18202f"} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* señal de uso severo */}
      {e.alerta > 0.01 && (
        <group position={[3.0, 0.9, 1.0]} scale={e.alerta}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.7, 0.7, 0.1]} />
            <meshStandardMaterial color="#ffb02e" emissive="#ffb02e" emissiveIntensity={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.02, 0.07]}>
            <boxGeometry args={[0.08, 0.3, 0.02]} />
            <meshBasicMaterial color="#1b1205" toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};
