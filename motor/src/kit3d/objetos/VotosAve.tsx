import React from "react";

// Tres barras de votos (encuesta de La Razón, 1928): tero 4.002, cóndor 5.803, hornero 10.725.
// Sobre cada barra, un pájaro simple (elipsoides). Piso en y = 0. Todo sale del estado.

export type EstadoVotosAve = {
  frame: number;
  tero: number; // 0..1 crece la barra
  condor: number;
  hornero: number;
  resalta: number; // 0..1 brilla la barra del hornero
  cupones: number; // 0..1 lluvia de cupones (papelitos)
};

export const VotosAveVacio: EstadoVotosAve = { frame: 0, tero: 0, condor: 0, hornero: 0, resalta: 0, cupones: 0 };

const ESC = 0.00026; // alto por voto
const X = { tero: -1.9, condor: 0, hornero: 1.9 };

const Elipse: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number] }> = ({ p, s, c, r }) => (
  <mesh position={p} scale={s} rotation={r} castShadow>
    <sphereGeometry args={[1, 22, 16]} />
    <meshStandardMaterial color={c} roughness={0.85} />
  </mesh>
);

const Pajaro: React.FC<{ tipo: "tero" | "condor" | "hornero"; y: number; x: number; t: number }> = ({ tipo, y, x, t }) => {
  if (t < 0.05) return null;
  const col = tipo === "hornero" ? "#b5753a" : tipo === "condor" ? "#1d1d24" : "#9aa0a8";
  const pecho = tipo === "hornero" ? "#e8cfa6" : tipo === "condor" ? "#f2f2f2" : "#f5f5f5";
  const g = tipo === "condor" ? 1.25 : 1;
  return (
    <group position={[x, y, 0.3]} scale={g * Math.min(1, t * 1.5)}>
      <Elipse p={[0, 0.45, 0]} s={[0.45, 0.45, 0.4]} c={col} />
      <Elipse p={[0, 0.4, 0.2]} s={[0.3, 0.3, 0.25]} c={pecho} />
      <Elipse p={[0, 0.98, 0.1]} s={[0.26, 0.26, 0.24]} c={col} />
      {tipo === "condor" && <Elipse p={[0, 0.76, 0.1]} s={[0.3, 0.1, 0.28]} c="#f2f2f2" />}
      <mesh position={[0, 0.98, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.06, 0.2, 10]} />
        <meshStandardMaterial color="#e8b04a" />
      </mesh>
      <Elipse p={[-0.1, 1.03, 0.3]} s={[0.04, 0.04, 0.03]} c="#111" />
      <Elipse p={[0.1, 1.03, 0.3]} s={[0.04, 0.04, 0.03]} c="#111" />
      <Elipse p={[-0.42, 0.45, -0.05]} s={[0.12, 0.38, 0.28]} c={col} r={[0, 0, 0.2]} />
      <Elipse p={[0.42, 0.45, -0.05]} s={[0.12, 0.38, 0.28]} c={col} r={[0, 0, -0.2]} />
    </group>
  );
};

const Barra: React.FC<{ x: number; votos: number; t: number; color: string; brillo: number }> = ({ x, votos, t, color, brillo }) => {
  if (t < 0.01) return null;
  const h = votos * ESC * t;
  return (
    <mesh position={[x, h / 2, 0.3]} castShadow>
      <boxGeometry args={[1.5, h, 1.2]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.12 + 0.7 * brillo} roughness={0.45} />
    </mesh>
  );
};

const Cupones: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  if (t < 0.01) return null;
  const n = 26;
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((i * 37) % 100) / 100 * 7 - 3.5;
        const z = ((i * 53) % 100) / 100 * 2 - 0.5;
        const ciclo = (frame * 0.025 + i * 0.137) % 1;
        const y = 5.5 - ciclo * 5.5;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[frame * 0.03 + i, frame * 0.02, i]} scale={t}>
            <boxGeometry args={[0.6, 0.42, 0.02]} />
            <meshStandardMaterial color="#f7f1dc" roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

export const VotosAve: React.FC<{ e: EstadoVotosAve }> = ({ e }) => {
  const ht = 4002 * ESC * e.tero;
  const hc = 5803 * ESC * e.condor;
  const hh = 10725 * ESC * e.hornero;
  return (
    <group>
      <mesh position={[0, -0.06, 0.3]} receiveShadow>
        <boxGeometry args={[7.6, 0.1, 3]} />
        <meshStandardMaterial color="#1c2a4a" roughness={0.8} />
      </mesh>
      <Barra x={X.tero} votos={4002} t={e.tero} color="#8d96a3" brillo={0} />
      <Barra x={X.condor} votos={5803} t={e.condor} color="#5b7bd6" brillo={0} />
      <Barra x={X.hornero} votos={10725} t={e.hornero} color="#ffb23e" brillo={e.resalta} />
      <Pajaro tipo="tero" x={X.tero} y={ht} t={e.tero} />
      <Pajaro tipo="condor" x={X.condor} y={hc} t={e.condor} />
      <Pajaro tipo="hornero" x={X.hornero} y={hh} t={e.hornero} />
      <Cupones t={e.cupones} frame={e.frame} />
    </group>
  );
};

export const estadoPortadaVotosAve = (): EstadoVotosAve => ({ frame: 0, tero: 1, condor: 1, hornero: 1, resalta: 0.6, cupones: 0 });
