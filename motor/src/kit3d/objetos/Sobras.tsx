import React from "react";

// Fuente de sobras de fiesta (ternera en fetas con salsa, ensalada y medio pan dulce) con capas que
// aparecen según lo que dice la voz: caja de heladera, bacterias, termómetro, hielo de freezer,
// sol y vapor de recalentado. La fuente apoya en y = 0 y mide unas 4 unidades de ancho.
// Las bacterias son una ilustración, no a escala. Todo sale del estado, nada de useFrame.

export type EstadoSobras = {
  frame: number;
  bacterias: number; // 0..1 cuántas se ven
  quietas: number; // 0..1 frenadas por el frío (se ponen celestes y no se mueven)
  heladera: number; // 0..1 caja de vidrio alrededor
  alerta: number; // 0..1 la comida se tiñe de rojo (pasó el plazo)
  vapor: number; // 0..1 recalentado
  termo: number; // 0..1 aparece el termómetro
  grados: number; // 0..1 columna del termómetro
  hielo: number; // 0..1 cubos de freezer
  sol: number; // 0..1 calor de verano
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const VERDE = "#4ee08a";
const CELESTE = "#7fd4ff";
const ROJO = "#ff4d4d";

const BACTERIAS = Array.from({ length: 70 }, (_, i) => {
  const a = i * 2.399963;
  const rr = Math.sqrt((i + 0.5) / 70) * 1.7;
  return { x: Math.cos(a) * rr, z: Math.sin(a) * rr * 0.65, y: 0.82 + ((i * 29) % 11) * 0.05, s: 0.05 + ((i * 13) % 7) * 0.007 };
});

const CUBOS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return { x: Math.cos(a) * 2.2, z: Math.sin(a) * 1.55, s: 0.3 + ((i * 7) % 5) * 0.04, giro: i * 0.7 };
});

const Comida: React.FC<{ alerta: number; us?: boolean }> = ({ alerta, us }) => {
  const rojo = (
    <meshStandardMaterial color="#d9473f" emissive={ROJO} emissiveIntensity={0.25 * alerta} roughness={0.6} />
  );
  const mat = (color: string) => (alerta > 0.5 ? rojo : <meshStandardMaterial color={color} roughness={0.6} />);
  return (
    <group>
      {/* fuente */}
      <mesh position={[0, 0.08, 0]} scale={[1, 1, 0.72]} castShadow receiveShadow>
        <cylinderGeometry args={[2.05, 1.8, 0.16, 56]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]}>
        <torusGeometry args={[1.96, 0.07, 12, 64]} />
        <meshStandardMaterial color="#c9d4e6" roughness={0.35} />
      </mesh>
      {/* fetas con salsa */}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-1.25 + i * 0.27, 0.3 + i * 0.015, 0.15]} rotation={[0, 0.25, -0.35]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.09, 28]} />
            {mat(us ? "#e8837f" : "#c4826a")}
          </mesh>
          <mesh position={[0, 0.06, 0]} scale={[1, 0.4, 1]}>
            <sphereGeometry args={[0.36, 20, 12]} />
            {mat(us ? "#f0a39a" : "#e8d7a6")}
          </mesh>
        </group>
      ))}
      {/* ensalada */}
      {Array.from({ length: 26 }, (_, i) => {
        const a = i * 2.399963;
        const rr = Math.sqrt(i / 26) * 0.55;
        const color = ["#e8a13c", "#6fae4a", "#efe6c8", "#d9524a"][i % 4];
        return (
          <mesh key={i} position={[0.95 + Math.cos(a) * rr, 0.3 + (1 - rr) * 0.35, -0.25 + Math.sin(a) * rr]} rotation={[a, a, 0]} castShadow>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
            {mat(color)}
          </mesh>
        );
      })}
      {/* en EE. UU.: pancitos de la cena en vez de pan dulce */}
      {us &&
        [[0.3, 0.75], [0.95, 0.7], [0.62, 0.35]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0.36, z]} scale={[1, 0.7, 1]} castShadow>
            <sphereGeometry args={[0.32, 24, 16]} />
            {mat("#d99a45")}
          </mesh>
        ))}
      {/* medio pan dulce */}
      {!us && <group position={[0.65, 0.16, 0.75]}>
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.38, 0.52, 28]} />
          {mat("#d99a45")}
        </mesh>
        <mesh position={[0, 0.52, 0]} scale={[1, 0.62, 1]} castShadow>
          <sphereGeometry args={[0.47, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          {mat("#8a4f22")}
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos(i * 1.4) * 0.25, 0.77, Math.sin(i * 1.4) * 0.25]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color={i % 2 ? "#c23b3b" : "#3f8f5a"} />
          </mesh>
        ))}
      </group>}
    </group>
  );
};

export const Sobras: React.FC<{ e: EstadoSobras; us?: boolean }> = ({ e, us }) => {
  const n = Math.round(clamp01(e.bacterias) * BACTERIAS.length);
  const q = clamp01(e.quietas);
  const h = clamp01(e.heladera);
  const t = clamp01(e.termo);
  const g = clamp01(e.grados);
  const hi = clamp01(e.hielo);
  const sol = clamp01(e.sol);
  const vap = clamp01(e.vapor);
  const frio = q > 0.5;
  const altoCol = 0.1 + g * 1.85;
  return (
    <group>
      <Comida alerta={clamp01(e.alerta)} us={us} />
      {/* bacterias */}
      {BACTERIAS.slice(0, n).map((b, i) => {
        const mov = (1 - q) * 0.07;
        return (
          <mesh
            key={i}
            position={[b.x + Math.sin(e.frame / 6 + i) * mov, b.y + Math.cos(e.frame / 7 + i * 2) * mov, b.z]}
            rotation={[0, 0, i]}
            scale={[1.7, 1, 1]}
          >
            <sphereGeometry args={[b.s, 10, 8]} />
            <meshStandardMaterial color={frio ? CELESTE : VERDE} emissive={frio ? CELESTE : VERDE} emissiveIntensity={0.8} />
          </mesh>
        );
      })}
      {/* heladera: caja de vidrio con marco */}
      {h > 0.01 && (
        <group position={[0, 1.25, 0]} scale={0.6 + 0.4 * h}>
          <mesh>
            <boxGeometry args={[4.6, 2.9, 3.2]} />
            <meshStandardMaterial color="#bfe6ff" transparent opacity={0.1 * h} roughness={0.05} depthWrite={false} />
          </mesh>
          {[-2.3, 2.3].map((x) =>
            [-1.6, 1.6].map((z) => (
              <mesh key={`v${x}${z}`} position={[x, 0, z]}>
                <boxGeometry args={[0.09, 2.9, 0.09]} />
                <meshStandardMaterial color="#e8eef7" metalness={0.5} roughness={0.3} />
              </mesh>
            ))
          )}
          {[-1.45, 1.45].map((y) =>
            [-1.6, 1.6].map((z) => (
              <mesh key={`h${y}${z}`} position={[0, y, z]}>
                <boxGeometry args={[4.69, 0.09, 0.09]} />
                <meshStandardMaterial color="#e8eef7" metalness={0.5} roughness={0.3} />
              </mesh>
            ))
          )}
          <pointLight position={[0, 1.2, 0.5]} intensity={5 * h} distance={4} color={CELESTE} />
        </group>
      )}
      {/* cubos de hielo (freezer) */}
      {hi > 0.01 &&
        CUBOS.map((c, i) => (
          <mesh key={i} position={[c.x, c.s / 2 + (1 - hi) * 3, c.z]} rotation={[0, c.giro, 0]} scale={hi} castShadow>
            <boxGeometry args={[c.s, c.s, c.s]} />
            <meshStandardMaterial color="#a9e0ff" transparent opacity={0.75} roughness={0.08} emissive="#3b8fc4" emissiveIntensity={0.25} />
          </mesh>
        ))}
      {/* vapor del recalentado */}
      {vap > 0.01 &&
        Array.from({ length: 18 }, (_, i) => {
          const f = ((e.frame * 0.018 + i / 18) % 1 + 1) % 1;
          return (
            <mesh key={i} position={[((i * 53) % 29) / 10 - 1.4 + Math.sin(e.frame / 15 + i) * 0.12, 0.8 + f * 1.8, ((i * 17) % 9) / 10 - 0.4]}>
              <sphereGeometry args={[0.07 + f * 0.17, 12, 10]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.22 * vap * (1 - f)} depthWrite={false} />
            </mesh>
          );
        })}
      {/* termómetro, clavado en las fetas */}
      {t > 0.01 && (
        <group position={[-0.55, 0.45 + (1 - t) * 2, 0.55]} rotation={[0, 0, 0.16]}>
          <mesh position={[0, 1.2, 0]}>
            <boxGeometry args={[0.42, 2.3, 0.14]} />
            <meshStandardMaterial color="#f4f6fb" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.15 + altoCol / 2, 0.09]}>
            <boxGeometry args={[0.16, altoCol, 0.04]} />
            <meshBasicMaterial color={g > 0.95 ? VERDE : ROJO} />
          </mesh>
          <mesh position={[0, 0.17, 0.08]}>
            <sphereGeometry args={[0.15, 18, 14]} />
            <meshBasicMaterial color={g > 0.95 ? VERDE : ROJO} />
          </mesh>
          {/* marca de 74 */}
          <mesh position={[0.29, 2.0, 0.05]}>
            <boxGeometry args={[0.26, 0.07, 0.07]} />
            <meshBasicMaterial color={VERDE} />
          </mesh>
          <mesh position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.04, 0.02, 0.7, 10]} />
            <meshStandardMaterial color="#c7ccd6" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      )}
      {/* sol de verano */}
      {sol > 0.01 && (
        <group position={[1.6, 3.5, -1]} scale={0.55 * sol}>
          <mesh>
            <sphereGeometry args={[0.8, 24, 24]} />
            <meshStandardMaterial color="#ffb020" emissive="#ffb020" emissiveIntensity={1.2} />
          </mesh>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 + e.frame / 80;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[0.38, 0.09, 0.09]} />
                <meshStandardMaterial color="#ffb020" emissive="#ffb020" emissiveIntensity={1} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

export const estadoPortadaSobras = (): EstadoSobras => ({
  frame: 20,
  bacterias: 1,
  quietas: 0,
  heladera: 0,
  alerta: 0,
  vapor: 0,
  termo: 0,
  grados: 0,
  hielo: 0,
  sol: 0,
});
