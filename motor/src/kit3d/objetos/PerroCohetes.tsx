import React from "react";

// Noche de cohetes. A la izquierda un patio con un poste y el perro atado; a la derecha un cuarto con cama, ventana con cortina y tele.
// El perro se mueve de x = -3 (patio) a x = 3.1 (cama). Fuegos artificiales detrás. Todo sale del frame.

export type EstadoPerroCohetes = {
  frame: number;
  fuego: number; // 0..1 cohetes en el cielo
  perroX: number; // posición x del perro
  atado: number; // 0..1 cuerda al poste
  prohibido: number; // 0..1 cruz roja sobre el poste
  cuarto: number; // 0..1 el cuarto aparece
  cortina: number; // 0..1 cortina cerrada
  tele: number; // 0..1 tele prendida con notas
  sol: number; // 0..1 sol del paseo
  paseo: number; // 0..1 el perro camina (saltito)
  cerca?: number; // 0..1 cerco de tablas detrás del patio
  izquierda?: boolean; // el perro mira hacia -x (quiere escapar)
  chapa?: number; // 0..1 collar con chapita de identificación
};

const sp = (t: number) => Math.max(0.0001, t);

const Elipse: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; rough?: number }> = ({ p, s, c, r, rough = 0.85 }) => (
  <mesh position={p} scale={s} rotation={r} castShadow>
    <sphereGeometry args={[1, 28, 20]} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);

const Pata: React.FC<{ x: number; z: number; giro: number }> = ({ x, z, giro }) => (
  <group position={[x, 0.95, z]} rotation={[0, 0, giro]}>
    <mesh position={[0, -0.45, 0]} castShadow>
      <cylinderGeometry args={[0.15, 0.17, 0.9, 16]} />
      <meshStandardMaterial color="#c9955a" roughness={0.85} />
    </mesh>
    <Elipse p={[0.05, -0.9, 0]} s={[0.26, 0.12, 0.2]} c="#f1dcb8" />
  </group>
);

const COL = ["#ffd23f", "#ff6b9d", "#6bd6ff", "#8cff9a"];

const Estallido: React.FC<{ f: number; x: number; y: number; fase: number; color: string }> = ({ f, x, y, fase, color }) => {
  const t = ((f + fase) % 44) / 44;
  const rad = 0.2 + t * 2.1;
  return (
    <group position={[x, y, -3.2]}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * rad, Math.sin(a) * rad - t * t * 0.5, 0]}>
            <sphereGeometry args={[0.2 * (1 - t * 0.4), 8, 6]} />
            <meshBasicMaterial color={color} transparent opacity={Math.max(0, 1.3 - t * 1.3)} />
          </mesh>
        );
      })}
    </group>
  );
};

export const PerroCohetes: React.FC<{ e: EstadoPerroCohetes }> = ({ e }) => {
  const f = e.frame;
  const miedo = e.fuego * (1 - e.cuarto * 0.9);
  const temblor = Math.sin(f * 2.7) * 0.035 * miedo;
  const saltito = e.paseo * Math.abs(Math.sin(f / 4)) * 0.12;
  const cola = Math.sin(f / 5) * 0.35 * (1 - miedo);
  const dx = e.perroX;
  const cuerdaLargo = Math.max(0.01, dx - -4.6);
  return (
    <group>
      {/* patio */}
      <mesh position={[-2.2, -0.15, 0]} receiveShadow>
        <boxGeometry args={[9, 0.3, 5]} />
        <meshStandardMaterial color="#2a3a2f" roughness={0.95} />
      </mesh>

      {/* cerco del fondo */}
      {(e.cerca ?? 0) > 0.01 && (
        <group position={[-3.4, 0, -1.4]} scale={[1, sp(e.cerca ?? 0), 1]}>
          {Array.from({ length: 13 }).map((_, i) => (
            <mesh key={i} position={[-3 + i * 0.5, 1.05, 0]} castShadow>
              <boxGeometry args={[0.4, 2.1, 0.12]} />
              <meshStandardMaterial color="#8a6a4a" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {/* poste y cuerda */}
      {e.cerca === undefined && (
        <mesh position={[-4.6, 0.9, 0.2]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.8, 12]} />
          <meshStandardMaterial color="#8a6a4a" roughness={0.9} />
        </mesh>
      )}
      {e.atado > 0.01 && (
        <mesh position={[-4.6 + cuerdaLargo / 2, 1.35 - (1 - e.atado) * 0.3, 0.2]} rotation={[0, 0, -0.25]} scale={[sp(e.atado), 1, 1]}>
          <boxGeometry args={[cuerdaLargo, 0.05, 0.05]} />
          <meshStandardMaterial color="#d9c8a0" roughness={0.9} />
        </mesh>
      )}
      {/* cruz roja */}
      {e.prohibido > 0.01 && (
        <group position={[-4.6, 2.9, 0.3]} scale={sp(e.prohibido) * 0.9}>
          {[Math.PI / 4, -Math.PI / 4].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]}>
              <boxGeometry args={[1.6, 0.26, 0.1]} />
              <meshBasicMaterial color="#ff4a3a" />
            </mesh>
          ))}
        </group>
      )}

      {/* cuarto */}
      {e.cuarto > 0.01 && (
        <group position={[4.4, 0, 0]} scale={[sp(e.cuarto), sp(e.cuarto), sp(e.cuarto)]}>
          <mesh position={[0, -0.15, 0]} receiveShadow>
            <boxGeometry args={[4.4, 0.3, 4]} />
            <meshStandardMaterial color="#b98b5e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.6, -1.9]} receiveShadow>
            <boxGeometry args={[4.4, 3.4, 0.2]} />
            <meshStandardMaterial color="#5a5f78" roughness={0.9} />
          </mesh>
          {/* ventana */}
          <mesh position={[-0.7, 1.9, -1.78]}>
            <boxGeometry args={[1.5, 1.5, 0.06]} />
            <meshBasicMaterial color={`rgb(${Math.round(40 + e.fuego * 30)},${Math.round(50 + e.fuego * 40)},${Math.round(100 + e.fuego * 60)})`} />
          </mesh>
          {/* cortina */}
          <mesh position={[-0.7 + (1 - e.cortina) * 1.0 - 0.0, 1.9, -1.68]} scale={[sp(0.2 + e.cortina * 0.8), 1, 1]}>
            <boxGeometry args={[1.6, 1.7, 0.08]} />
            <meshStandardMaterial color="#d46a6a" roughness={0.95} />
          </mesh>
          {/* cama del perro */}
          <mesh position={[-1.3, 0.12, -0.1]} castShadow>
            <cylinderGeometry args={[0.95, 1.05, 0.26, 28]} />
            <meshStandardMaterial color="#4f7fd9" roughness={0.9} />
          </mesh>
          {/* tele */}
          <group position={[1.4, 0, -1.3]}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[1.2, 0.9, 0.8]} />
              <meshStandardMaterial color="#6b4a2e" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.4, 0]} castShadow>
              <boxGeometry args={[1.6, 1.0, 0.12]} />
              <meshStandardMaterial color="#1b1b22" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.4, 0.07]}>
              <boxGeometry args={[1.45, 0.85, 0.02]} />
              <meshBasicMaterial color={e.tele > 0.5 ? "#7fd6ff" : "#2a2d3a"} />
            </mesh>
            {e.tele > 0.3 &&
              [0, 1, 2].map((i) => {
                const t = ((f / 40 + i / 3) % 1);
                return (
                  <mesh key={i} position={[-0.5 + i * 0.5, 2.1 + t * 1.1, 0.2]} scale={sp(1 - t * 0.5)}>
                    <sphereGeometry args={[0.13, 12, 10]} />
                    <meshBasicMaterial color="#ffd23f" transparent opacity={1 - t} />
                  </mesh>
                );
              })}
          </group>
        </group>
      )}

      {/* fuegos artificiales */}
      {e.fuego > 0.02 && (
        <group scale={sp(e.fuego)}>
          <Estallido f={f} x={-4.2} y={5.2} fase={0} color={COL[0]} />
          <Estallido f={f} x={-0.5} y={6.0} fase={15} color={COL[1]} />
          <Estallido f={f} x={3.2} y={5.0} fase={29} color={COL[2]} />
          <Estallido f={f} x={6.6} y={6.0} fase={8} color={COL[3]} />
        </group>
      )}

      {/* sol del paseo */}
      {e.sol > 0.01 && (
        <group position={[-5.2, 5.6, -2]} scale={sp(e.sol)}>
          <mesh>
            <sphereGeometry args={[0.8, 32, 24]} />
            <meshBasicMaterial color="#ffd23f" />
          </mesh>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <mesh key={i} position={[Math.cos((i * Math.PI) / 4 + f / 60) * 1.25, Math.sin((i * Math.PI) / 4 + f / 60) * 1.25, 0]} rotation={[0, 0, (i * Math.PI) / 4 + f / 60]}>
              <boxGeometry args={[0.34, 0.09, 0.05]} />
              <meshBasicMaterial color="#ffb02e" />
            </mesh>
          ))}
        </group>
      )}

      {/* perro de costado, mira a +x */}
      <group position={[dx + temblor, saltito, 0.6]} scale={[e.izquierda ? -0.75 : 0.75, 0.75, 0.75]}>
        {(e.chapa ?? 0) > 0.01 && (
          <group position={[0.8, 1.72, 0]}>
            <mesh rotation={[0, Math.PI / 2, -0.5]}>
              <torusGeometry args={[0.46, 0.09, 12, 40]} />
              <meshStandardMaterial color="#e8453c" roughness={0.6} />
            </mesh>
            <group position={[0.2, -0.5, 0.52]} scale={sp(e.chapa ?? 0) * (1 + 0.08 * Math.sin(f / 5))}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.26, 0.26, 0.08, 32]} />
                <meshBasicMaterial color="#ffd23f" />
              </mesh>
            </group>
          </group>
        )}
        <Elipse p={[0, 1.55, 0]} s={[1.15, 0.6, 0.55]} c="#c9955a" />
        <Elipse p={[-0.2, 1.38, 0.38]} s={[0.7, 0.3, 0.25]} c="#f1dcb8" />
        <Pata x={-0.65} z={0.25} giro={Math.sin(f / 4) * 0.35 * e.paseo} />
        <Pata x={-0.65} z={-0.25} giro={-Math.sin(f / 4) * 0.35 * e.paseo} />
        <Pata x={0.7} z={0.25} giro={-Math.sin(f / 4) * 0.35 * e.paseo} />
        <Pata x={0.7} z={-0.25} giro={Math.sin(f / 4) * 0.35 * e.paseo} />
        <group position={[-1.1, 1.75, 0]} rotation={[0, 0, 0.6 + cola - miedo * 1.1]}>
          <Elipse p={[-0.3, 0.1, 0]} s={[0.5, 0.11, 0.11]} c="#b07a42" />
        </group>
        <group position={[1.15, 2.1 - miedo * 0.25, 0]} rotation={[0, 0, -0.1 - miedo * 0.35]}>
          <Elipse p={[0, 0, 0]} s={[0.55, 0.5, 0.48]} c="#c9955a" />
          <Elipse p={[0.5, -0.12, 0]} s={[0.35, 0.24, 0.26]} c="#f1dcb8" />
          <Elipse p={[0.82, -0.04, 0]} s={[0.1, 0.09, 0.1]} c="#1b1b22" rough={0.3} />
          <Elipse p={[0.15, 0.13, 0.4]} s={[0.09, 0.1, 0.05]} c="#1b1b22" rough={0.2} />
          <Elipse p={[0.15, 0.13, -0.4]} s={[0.09, 0.1, 0.05]} c="#1b1b22" rough={0.2} />
          <Elipse p={[-0.2, -0.05, 0.4]} s={[0.22, 0.4, 0.12]} c="#8c5a2b" r={[0, 0, 0.2 + miedo * 0.6]} />
          <Elipse p={[-0.2, -0.05, -0.4]} s={[0.22, 0.4, 0.12]} c="#8c5a2b" r={[0, 0, 0.2 + miedo * 0.6]} />
        </group>
      </group>
    </group>
  );
};

export const estadoPortadaPerroCohetes = (): EstadoPerroCohetes => ({
  frame: 20,
  fuego: 1,
  perroX: -3,
  atado: 1,
  prohibido: 1,
  cuarto: 0,
  cortina: 0,
  tele: 0,
  sol: 0,
  paseo: 0,
});
