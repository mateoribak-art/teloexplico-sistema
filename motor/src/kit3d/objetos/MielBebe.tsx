import React from "react";
import { random } from "remotion";

// Frasco de miel con cucharón y, al lado, un biberón. Esporas (puntitos oscuros) flotan sobre el frasco.
// Al final aparece una cruz roja (prohibido). Todo sale del frame.

export type EstadoMielBebe = {
  frame: number;
  esporas: number; // 0..1 aparecen los puntitos
  cruz: number; // 0..1 cruz roja de prohibido
  biberon: number; // 0..1 el biberón entra
  pulso: number; // 0..1 brillo del frasco
};

export const MielBebe: React.FC<{ e: EstadoMielBebe }> = ({ e }) => {
  const f = e.frame;
  const bx = -2.1 + (1 - e.biberon) * -3;
  return (
    <group>
      {/* mesada */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[7, 0.24, 3.6]} />
        <meshStandardMaterial color="#2b3144" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* frasco de miel */}
      <group position={[1.4, 0, 0]}>
        <mesh position={[0, 1.0, 0]} castShadow>
          <cylinderGeometry args={[0.95, 0.95, 2.0, 36]} />
          <meshStandardMaterial color="#e3a31a" roughness={0.1} metalness={0.1} transparent opacity={0.92} emissive="#ff9a10" emissiveIntensity={0.15 + 0.35 * e.pulso} />
        </mesh>
        <mesh position={[0, 2.12, 0]}>
          <cylinderGeometry args={[0.8, 0.8, 0.24, 30]} />
          <meshStandardMaterial color="#c9d1e0" roughness={0.3} metalness={0.8} />
        </mesh>
        {/* etiqueta */}
        <mesh position={[0, 1.0, 0.96]}>
          <planeGeometry args={[1.1, 0.7]} />
          <meshStandardMaterial color="#f4ead2" roughness={0.8} />
        </mesh>
        {/* cucharón */}
        <mesh position={[0.9, 2.3, 0]} rotation={[0, 0, -0.5]}>
          <cylinderGeometry args={[0.07, 0.07, 1.6, 12]} />
          <meshStandardMaterial color="#b98a4a" roughness={0.6} />
        </mesh>
        <mesh position={[0.3, 1.55, 0]}>
          <sphereGeometry args={[0.28, 16, 12]} />
          <meshStandardMaterial color="#d9921a" roughness={0.3} />
        </mesh>
        {/* esporas */}
        {e.esporas > 0.02 &&
          Array.from({ length: 16 }, (_, i) => {
            const t = (f * 0.012 + i / 16) % 1;
            const a = random(`ea${i}`) * Math.PI * 2;
            const rr = random(`er${i}`) * 0.7;
            const y = 0.3 + t * 2.6;
            return (
              <mesh key={`e${i}`} position={[Math.cos(a) * rr, y, Math.sin(a) * rr + 0.2]} scale={e.esporas}>
                <sphereGeometry args={[0.07 + random(`es${i}`) * 0.04, 8, 8]} />
                <meshBasicMaterial color="#4a1d1d" />
              </mesh>
            );
          })}
      </group>

      {/* biberón */}
      {e.biberon > 0.01 && (
        <group position={[bx, 0, 0]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 1.8, 30]} />
            <meshStandardMaterial color="#dff1ff" roughness={0.1} transparent opacity={0.65} />
          </mesh>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 1.3, 30]} />
            <meshStandardMaterial color="#f5f7fa" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.95, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 0.18, 30]} />
            <meshStandardMaterial color="#5fd2ff" roughness={0.4} />
          </mesh>
          <mesh position={[0, 2.3, 0]}>
            <sphereGeometry args={[0.32, 18, 14]} />
            <meshStandardMaterial color="#f2c78a" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* cruz roja sobre el frasco */}
      {e.cruz > 0.01 && (
        <group position={[1.4, 1.1, 1.3]} scale={e.cruz * 0.7}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[3.2, 0.3, 0.12]} />
            <meshBasicMaterial color="#ff4a4a" />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[3.2, 0.3, 0.12]} />
            <meshBasicMaterial color="#ff4a4a" />
          </mesh>
        </group>
      )}
    </group>
  );
};
