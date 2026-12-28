import React from "react";

// Bacha con hielo y botellas, vaso de fernet, mano que revuelve, dos bolsas y cuchara.
// Todo 0→1: `tina` (presencia), `viaje` (cajas y estante), `mugre` (manchas en botellas), `agua` (hielo derretido),
// `sucia` (la mugre pasa al agua y al hielo), `mano` (entra a revolver), `vaso` (presencia), `cubo` (cae al vaso),
// `bichos` (bacterias en el vaso), `quedan` (se mueren algunas), `veto` (aro rojo), `bolsas`, `cuchara`.

export type EstadoHielera = {
  frame: number;
  tina: number;
  viaje: number;
  mugre: number;
  agua: number;
  sucia: number;
  mano: number;
  vaso: number;
  cubo: number;
  bichos: number;
  quedan: number;
  veto: number;
  bolsas: number;
  cuchara: number;
};

const cl = (v: number) => Math.min(1, Math.max(0, v));
const mezcla = (a: string, b: string, t: number) => {
  const x = parseInt(a.slice(1), 16);
  const y = parseInt(b.slice(1), 16);
  const c = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `rgb(${c(16)},${c(8)},${c(0)})`;
};

const MANCHAS: [number, number][] = [
  [-0.6, 0.15], [0.3, 0.45], [0.7, 0.8], [-0.2, 0.95], [0.1, 0.05], [-0.8, 0.65], [0.55, 0.3],
];

const Botella: React.FC<{ x: number; z: number; color: string; mugre: number; incl?: number }> = ({ x, z, color, mugre, incl = 0 }) => (
  <group position={[x, 0.3, z]} rotation={[0, 0, incl]}>
    <mesh position={[0, 0.75, 0]} castShadow>
      <cylinderGeometry args={[0.34, 0.34, 1.5, 28]} />
      <meshStandardMaterial color={color} roughness={0.18} metalness={0.2} />
    </mesh>
    <mesh position={[0, 1.62, 0]}>
      <cylinderGeometry args={[0.13, 0.34, 0.28, 28]} />
      <meshStandardMaterial color={color} roughness={0.18} metalness={0.2} />
    </mesh>
    <mesh position={[0, 1.95, 0]}>
      <cylinderGeometry args={[0.12, 0.12, 0.42, 20]} />
      <meshStandardMaterial color={color} roughness={0.18} metalness={0.2} />
    </mesh>
    <mesh position={[0, 2.2, 0]}>
      <cylinderGeometry args={[0.14, 0.14, 0.12, 20]} />
      <meshStandardMaterial color="#d9b44a" roughness={0.35} metalness={0.6} />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.352, 0.352, 0.5, 28]} />
      <meshStandardMaterial color="#efe6cf" roughness={0.8} />
    </mesh>
    {mugre > 0.02 &&
      MANCHAS.map(([a, y], i) => (
        <mesh key={i} position={[Math.sin(a) * 0.36, 0.55 + y * 1.0, Math.cos(a) * 0.36]} scale={cl(mugre * 1.6 - i * 0.08)}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <meshStandardMaterial color="#c8892a" emissive="#8a5010" emissiveIntensity={0.6} roughness={0.9} />
        </mesh>
      ))}
  </group>
);

const HIELOS: [number, number, number][] = [
  [-1.35, 0.55, 0.55], [-0.95, 0.75, 0.6], [-0.45, 0.55, 0.65], [0.05, 0.72, 0.62], [0.55, 0.55, 0.66], [1.0, 0.78, 0.55],
  [1.38, 0.55, 0.5], [-1.3, 0.85, 0.1], [1.35, 0.9, 0.05], [-0.7, 0.95, 0.5], [0.35, 0.98, 0.5], [0.75, 0.95, 0.2],
  [-0.2, 0.9, 0.1], [-1.0, 0.95, -0.4], [1.0, 0.95, -0.4], [0.1, 0.95, -0.5],
];

const Cubo: React.FC<{ p: [number, number, number]; color: string; giro: number; lado?: number }> = ({ p, color, giro, lado = 0.34 }) => (
  <mesh position={p} rotation={[giro, giro * 1.7, giro * 0.6]}>
    <boxGeometry args={[lado, lado, lado]} />
    <meshStandardMaterial color={color} emissive="#3a7fb8" emissiveIntensity={0.25} roughness={0.1} transparent opacity={0.85} />
  </mesh>
);

const Mano: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p} rotation={[0.15, 0, -0.35]}>
    <mesh position={[0, 0.55, 0]}>
      <capsuleGeometry args={[0.28, 0.25, 6, 16]} />
      <meshStandardMaterial color="#d99b74" roughness={0.7} />
    </mesh>
    {[-0.24, -0.08, 0.08, 0.24].map((x) => (
      <mesh key={x} position={[x, 0.05, 0]}>
        <capsuleGeometry args={[0.07, 0.42, 4, 10]} />
        <meshStandardMaterial color="#d99b74" roughness={0.7} />
      </mesh>
    ))}
    <mesh position={[0.36, 0.42, 0.05]} rotation={[0, 0, 0.7]}>
      <capsuleGeometry args={[0.09, 0.3, 4, 10]} />
      <meshStandardMaterial color="#d99b74" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.35, 0]}>
      <cylinderGeometry args={[0.27, 0.24, 1.0, 20]} />
      <meshStandardMaterial color="#c4453a" roughness={0.8} />
    </mesh>
  </group>
);

const Bolsa: React.FC<{ x: number; color: string; cerrada: boolean; marca: string }> = ({ x, color, cerrada, marca }) => (
  <group position={[x, 0, 0]}>
    <mesh position={[0, 0.95, 0]} scale={[1, 1.25, 0.65]}>
      <sphereGeometry args={[0.75, 28, 28]} />
      <meshStandardMaterial color={color} roughness={0.15} transparent opacity={0.4} depthWrite={false} />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => (
      <Cubo key={i} p={[((i % 3) - 1) * 0.36, 0.4 + Math.floor(i / 3) * 0.34, (i % 2) * 0.1]} color="#cfeeff" giro={i * 0.4} lado={0.3} />
    ))}
    {cerrada ? (
      <mesh position={[0, 2.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.18, 0.08, 10, 24]} />
        <meshStandardMaterial color={marca} emissive={marca} emissiveIntensity={0.5} />
      </mesh>
    ) : null}
    <mesh position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.8, 0.8, 0.1, 32]} />
      <meshStandardMaterial color={marca} emissive={marca} emissiveIntensity={0.45} />
    </mesh>
  </group>
);

export const Hielera: React.FC<{ e: EstadoHielera }> = ({ e }) => {
  const tina = cl(e.tina);
  const agua = cl(e.agua);
  const sucia = cl(e.sucia);
  const colorHielo = mezcla("#cfeeff", "#b99a5e", sucia);
  const vaso = cl(e.vaso);
  const bolsas = cl(e.bolsas);
  const cubo = cl(e.cubo);
  // con el vaso en escena la bacha se corre atrás y se achica
  const atras = vaso;
  return (
    <group>
      {tina > 0.02 && (
        <group position={[-0.45 * atras, 0, -2.4 * atras]} scale={tina}>
          <mesh position={[0, 0.12, 0]} receiveShadow>
            <boxGeometry args={[3.5, 0.24, 1.9]} />
            <meshStandardMaterial color="#2f6fb0" roughness={0.4} />
          </mesh>
          {[[0, 0.5, -0.92, 3.5, 1.0, 0.1], [-1.72, 0.5, 0, 0.1, 1.0, 1.9], [1.72, 0.5, 0, 0.1, 1.0, 1.9]].map(([x, y, z, w, h, d], i) => (
            <mesh key={i} position={[x, y, z]} castShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color="#2f6fb0" roughness={0.4} />
            </mesh>
          ))}
          {/* frente transparente: se ve adentro */}
          <mesh position={[0, 0.5, 0.92]}>
            <boxGeometry args={[3.5, 1.0, 0.06]} />
            <meshStandardMaterial color="#7fc0ff" transparent opacity={0.18} depthWrite={false} />
          </mesh>
          <mesh position={[0, 1.02, 0.94]}>
            <boxGeometry args={[3.56, 0.09, 0.1]} />
            <meshStandardMaterial color="#5aa2e6" roughness={0.3} />
          </mesh>
          <Botella x={-0.85} z={-0.1} color="#1f5a32" mugre={e.mugre} incl={0.1} />
          <Botella x={0.05} z={-0.3} color="#4a2410" mugre={e.mugre} />
          <Botella x={0.9} z={-0.05} color="#1f5a32" mugre={e.mugre} incl={-0.12} />
          {HIELOS.map(([x, y, z], i) => (
            <Cubo key={i} p={[x, y - 0.18 * agua, z]} color={colorHielo} giro={i * 0.7} lado={0.36 - 0.1 * agua} />
          ))}
          {agua > 0.02 && (
            <mesh position={[0, 0.24 + 0.3 * agua, 0]}>
              <boxGeometry args={[3.34, 0.6 * agua, 1.78]} />
              <meshStandardMaterial color={mezcla("#6fc4f0", "#a8823c", sucia)} transparent opacity={0.45} depthWrite={false} roughness={0.1} />
            </mesh>
          )}
          {sucia > 0.05 &&
            Array.from({ length: 22 }, (_, i) => (
              <mesh key={i} position={[-1.55 + ((i * 0.618) % 1) * 3.1, 0.35 + ((i * 0.37) % 1) * 0.55 + Math.sin(e.frame / 14 + i) * 0.04, 0.75 + (i % 3) * 0.06]} scale={sucia}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshStandardMaterial color="#f0a030" emissive="#c87010" emissiveIntensity={0.8} />
              </mesh>
            ))}
          {e.mano > 0.02 && (
            <Mano p={[0.45 + Math.sin(e.frame / 7) * 0.35 * cl(e.mano), 3.4 - 2.4 * cl(e.mano), 0.45]} />
          )}
        </group>
      )}

      {/* de dónde vienen: caja de cartón y estante */}
      {e.viaje > 0.02 && (
        <group position={[0, 2.75, -0.6]} scale={cl(e.viaje)}>
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[3.6, 0.12, 0.8]} />
            <meshStandardMaterial color="#9aa3ad" metalness={0.5} roughness={0.35} />
          </mesh>
          {[-1.2, 0, 1.2].map((x, i) => (
            <group key={x} position={[x, 0.42 + Math.abs(Math.sin(e.frame / 9 + i)) * 0.06, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.9, 0.85, 0.7]} />
                <meshStandardMaterial color="#b98a52" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0, 0.36]}>
                <boxGeometry args={[0.18, 0.86, 0.02]} />
                <meshStandardMaterial color="#e3c28c" roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* vaso de fernet */}
      {vaso > 0.02 && (
        <group position={[0.35 * (1 - bolsas), 0, 1.1]} scale={vaso}>
          <mesh position={[0, 0.78, 0]}>
            <cylinderGeometry args={[0.6, 0.5, 1.5, 36]} />
            <meshStandardMaterial color="#3a1c0c" roughness={0.15} transparent opacity={0.88} />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <cylinderGeometry args={[0.62, 0.6, 0.18, 36]} />
            <meshStandardMaterial color="#d8b98a" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[0.68, 0.55, 2.0, 36, 1, true]} />
            <meshStandardMaterial color="#dff3ff" transparent opacity={0.22} depthWrite={false} roughness={0.05} side={2} />
          </mesh>
          <mesh position={[0, 2.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68, 0.035, 10, 48]} />
            <meshStandardMaterial color="#ffffff" roughness={0.1} />
          </mesh>
          {cubo > 0.02 && <Cubo p={[0.05, 3.6 - 1.85 * cubo, 0.15]} color={colorHielo} giro={0.5 + (1 - cubo) * 3} lado={0.52} />}
          {e.bichos > 0.02 &&
            Array.from({ length: 16 }, (_, i) => {
              const vive = i % 3 === 0;
              const s = cl(e.bichos * 1.5 - i * 0.03) * (vive ? 1 + 0.5 * cl(e.quedan) : 1 - cl(e.quedan));
              return s > 0.02 ? (
                <mesh
                  key={i}
                  position={[-0.45 + ((i * 0.618) % 1) * 0.9 + Math.sin(e.frame / 9 + i) * 0.05, 0.3 + ((i * 0.37) % 1) * 1.15, 0.66]}
                  rotation={[0, 0, i]}
                  scale={s}
                >
                  <capsuleGeometry args={[0.05, 0.11, 4, 8]} />
                  <meshStandardMaterial color="#7dff6a" emissive="#3ad020" emissiveIntensity={0.9} />
                </mesh>
              ) : null;
            })}
          {e.veto > 0.02 && (
            <group position={[0, 1.55, 0.85]} scale={cl(e.veto)}>
              <mesh>
                <torusGeometry args={[0.85, 0.11, 14, 48]} />
                <meshStandardMaterial color="#ff4a3d" emissive="#e0201a" emissiveIntensity={0.7} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[1.7, 0.2, 0.12]} />
                <meshStandardMaterial color="#ff4a3d" emissive="#e0201a" emissiveIntensity={0.7} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* dos bolsas: enfriar (azul) y tomar (verde, cerrada) */}
      {bolsas > 0.02 && (
        <group position={[0, 0, 0.3]} scale={bolsas}>
          <Bolsa x={-1.0} color="#7fc0ff" cerrada={false} marca="#4aa3ff" />
          <Bolsa x={1.0} color="#8affc0" cerrada={e.cuchara < 0.05} marca="#4ee08a" />
        </group>
      )}

      {/* cuchara que lleva un cubo */}
      {e.cuchara > 0.02 && (
        <group position={[0.55, 2.55 + Math.sin(e.frame / 8) * 0.1, 0.6]} rotation={[0, 0, -0.35]} scale={cl(e.cuchara)}>
          <mesh scale={[1, 0.45, 0.8]}>
            <sphereGeometry args={[0.42, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#cfd6de" metalness={0.8} roughness={0.25} side={2} />
          </mesh>
          <mesh position={[0.85, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 1.0, 14]} />
            <meshStandardMaterial color="#cfd6de" metalness={0.8} roughness={0.25} />
          </mesh>
          <Cubo p={[0, 0.08, 0]} color="#cfeeff" giro={0.4} lado={0.32} />
        </group>
      )}
    </group>
  );
};

export const estadoPortadaHielera = (): EstadoHielera => ({
  frame: 40, tina: 1, viaje: 0, mugre: 1, agua: 0.7, sucia: 0.8, mano: 0, vaso: 1, cubo: 1,
  bichos: 0, quedan: 0, veto: 0, bolsas: 0, cuchara: 0,
});
