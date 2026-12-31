import React from "react";
import { Arbol } from "./Arbol";

// The Christmas tree that is still up after the holidays. Each block is a presence 0→1:
// `arbol` (main tree, `seco` dries it, `agujas` drops needles, `mano` touches a branch, `corazon` Valentine's heart),
// `duelo` (watered vs. dry tree, `llama` grows: the dry one burns much bigger), `torta` (January share, `porcion` 0→1),
// `casa` (house + garage, tree crossed out), `reciclaje` (curb, tree goes to the recycling pile: `viaje` 0→1).

export type EstadoArbolEnero = {
  frame: number;
  arbol: number;
  seco: number;
  agujas: number;
  mano: number;
  corazon: number;
  duelo: number;
  llama: number;
  torta: number;
  porcion: number;
  casa: number;
  reciclaje: number;
  viaje: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const azar = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const Mat: React.FC<{ c: string; luz?: number }> = ({ c, luz = 0 }) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={luz} roughness={0.7} />;

const Caja: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; luz?: number }> = ({ p, s, c, r, luz }) => (
  <mesh position={p} rotation={r} castShadow>
    <boxGeometry args={s} />
    <Mat c={c} luz={luz} />
  </mesh>
);

/** Needles falling from the branches. */
const Agujas: React.FC<{ frame: number; n: number }> = ({ frame, n }) => (
  <>
    {Array.from({ length: Math.round(70 * clamp01(n)) }, (_, i) => {
      const t = ((frame / (38 + 20 * azar(i))) + azar(i + 3)) % 1;
      const ang = azar(i + 7) * Math.PI * 2;
      const rad = 0.45 + 0.85 * azar(i + 11);
      const y0 = 0.6 + 1.7 * azar(i + 5);
      return (
        <mesh key={i} position={[Math.cos(ang) * rad, y0 - (y0 + 0.55) * t, Math.sin(ang) * rad]} rotation={[t * 6 + i, i, t * 4]}>
          <boxGeometry args={[0.025, 0.17, 0.025]} />
          <Mat c="#c9963f" luz={0.45} />
        </mesh>
      );
    })}
  </>
);

/** Flames in front of the tree, so they are never hidden inside the cones. Size grows with `v`. */
const Fuego: React.FC<{ v: number; frame: number }> = ({ v, frame }) =>
  v > 0.02 ? (
    <>
      {Array.from({ length: 11 }, (_, i) => {
        const f = 0.8 + 0.3 * Math.sin(frame / 2.5 + i * 2.1);
        const t = i / 11;
        const x = (azar(i) - 0.5) * 2 * (1.1 - 0.8 * t);
        const s = v * f * (1.25 - 0.4 * t);
        return (
          <group key={i} position={[x, 0.5 + 2.3 * t * v, 1.25 - 0.6 * t]} scale={[s, s * 1.5, s]}>
            <mesh>
              <coneGeometry args={[0.3, 0.7, 14]} />
              <Mat c="#ff4a00" luz={0.45} />
            </mesh>
            <mesh position={[0, -0.08, 0.2]}>
              <coneGeometry args={[0.15, 0.4, 12]} />
              <Mat c="#ffb000" luz={0.45} />
            </mesh>
          </group>
        );
      })}
    </>
  ) : null;

/** A hand reaching in from the right to touch a branch. */
const Mano: React.FC<{ v: number; frame: number }> = ({ v, frame }) => (
  <group position={[1.15 + 1.6 * (1 - v) + 0.06 * Math.sin(frame / 3), 1.15, 1.0]} rotation={[0, -0.35, 0.12]}>
    <Caja p={[0.3, 0, 0]} s={[0.5, 0.5, 0.2]} c="#e8b28a" />
    {[-0.17, 0, 0.17].map((y, i) => (
      <mesh key={i} position={[-0.12, y, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.075, 0.34, 6, 12]} />
        <Mat c="#e8b28a" />
      </mesh>
    ))}
    <Caja p={[0.95, 0, 0]} s={[0.85, 0.58, 0.3]} c="#3f6fd1" />
  </group>
);

const Corazon: React.FC<{ v: number; frame: number }> = ({ v, frame }) => (
  <group position={[0, 3.55, 0.25]} scale={v * (1 + 0.08 * Math.sin(frame / 4))}>
    {[-0.2, 0.2].map((x) => (
      <mesh key={x} position={[x, 0.12, 0]}>
        <sphereGeometry args={[0.27, 24, 24]} />
        <Mat c="#ff3d6e" luz={0.5} />
      </mesh>
    ))}
    <mesh position={[0, -0.14, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.45, 0.55, 24]} />
      <Mat c="#ff3d6e" luz={0.5} />
    </mesh>
  </group>
);

const Cruz: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <Caja p={[0, 0, 0]} s={[1.1, 0.18, 0.12]} c="#ff3b3b" r={[0, 0, Math.PI / 4]} luz={0.9} />
    <Caja p={[0, 0, 0]} s={[1.1, 0.18, 0.12]} c="#ff3b3b" r={[0, 0, -Math.PI / 4]} luz={0.9} />
  </group>
);

const Casa: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, -0.6, 0]}>
    {/* house */}
    <Caja p={[-0.75, 0.85, -0.6]} s={[1.9, 1.7, 1]} c="#d8cdb8" />
    <mesh position={[-0.75, 2.25, -0.6]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.55, 1.1, 4]} />
      <Mat c="#8c3b33" />
    </mesh>
    <Caja p={[-1.1, 1.1, -0.08]} s={[0.5, 0.5, 0.05]} c="#ffd76a" luz={0.7} />
    {/* garage */}
    <Caja p={[1.05, 0.65, -0.6]} s={[1.6, 1.3, 1]} c="#bfb39c" />
    <Caja p={[1.05, 0.5, -0.08]} s={[1.2, 0.95, 0.05]} c="#2a2f3a" />
    {/* dry trees where they must not go */}
    <group position={[-1.6, 0.35, 0.3]} rotation={[0, 0, -0.28]} scale={0.42}>
      <Arbol e={{ frame, luces: 0, seco: 1, llama: 0, agua: 0 }} />
    </group>
    <group position={[1.05, 0.35, 0.15]} scale={0.38}>
      <Arbol e={{ frame, luces: 0, seco: 1, llama: 0, agua: 0 }} />
    </group>
    <Cruz p={[-1.55, 0.8, 1.1]} />
    <Cruz p={[1.05, 0.7, 0.9]} />
  </group>
);

const Reciclaje: React.FC<{ frame: number; viaje: number }> = ({ frame, viaje }) => {
  const v = clamp01(viaje);
  return (
    <group position={[0, -0.6, 0]}>
      <Caja p={[0, 0.03, 0]} s={[5, 0.06, 2]} c="#3a4150" />
      {/* recycling container */}
      <Caja p={[1.15, 0.6, 0]} s={[1.5, 1.15, 1]} c="#1f9d5b" />
      {/* recycle arrows: three arcs */}
      <group position={[1.15, 0.62, 0.53]} rotation={[0, 0, frame / 30]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <mesh>
              <torusGeometry args={[0.34, 0.05, 10, 24, 1.5]} />
              <Mat c="#ffffff" luz={0.6} />
            </mesh>
            <mesh position={[0.34 * Math.cos(1.5), 0.34 * Math.sin(1.5), 0]} rotation={[0, 0, 1.5]}>
              <coneGeometry args={[0.11, 0.2, 12]} />
              <Mat c="#ffffff" luz={0.6} />
            </mesh>
          </group>
        ))}
      </group>
      {/* the tree travels from the left to the container */}
      <group position={[-1.3 + 2.45 * v, 0.35 + 1.25 * v + Math.sin(v * Math.PI) * 0.7, 0]} rotation={[0, 0, -1.4 * v]} scale={0.55}>
        <Arbol e={{ frame, luces: 0, seco: 0.9, llama: 0, agua: 0 }} />
      </group>
    </group>
  );
};

/** Pie: the January slice (35 %) out of all home Christmas tree fires. */
const Torta: React.FC<{ porcion: number; frame: number }> = ({ porcion, frame }) => {
  const largo = Math.PI * 2 * 0.35 * clamp01(porcion);
  return (
    <group position={[0, 1.35, 0]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[1.6, 1.6, 0.35, 64]} />
        <Mat c="#56627a" />
      </mesh>
      <mesh position={[0, 0.12 + 0.03 * Math.sin(frame / 5), 0]}>
        <cylinderGeometry args={[1.66, 1.66, 0.4, 64, 1, false, 0, Math.max(0.01, largo)]} />
        <Mat c="#ff5a2a" luz={0.55} />
      </mesh>
    </group>
  );
};

export const ArbolEnero: React.FC<{ e: EstadoArbolEnero }> = ({ e }) => (
  <group>
    {e.arbol > 0.01 && (
      <group position={[0, 0.3, 0]} scale={0.9 * e.arbol}>
        <Arbol e={{ frame: e.frame, luces: 1 - 0.8 * e.seco, seco: e.seco, llama: 0, agua: 1 - e.seco }} />
        <Agujas frame={e.frame} n={e.agujas} />
        {e.mano > 0.01 && <Mano v={e.mano} frame={e.frame} />}
        {e.corazon > 0.01 && <Corazon v={e.corazon} frame={e.frame} />}
      </group>
    )}
    {e.duelo > 0.01 && (
      <group scale={e.duelo}>
        <group position={[-1.3, 0, 0]} scale={0.72}>
          <Arbol e={{ frame: e.frame, luces: 0, seco: 0, llama: 0, agua: 1 }} />
          <Fuego v={0.3 * e.llama} frame={e.frame} />
        </group>
        <group position={[1.3, 0, 0]} scale={0.72}>
          <Arbol e={{ frame: e.frame, luces: 0, seco: 1, llama: 0, agua: 0 }} />
          <Fuego v={Math.min(1, 1.5 * e.llama)} frame={e.frame} />
        </group>
      </group>
    )}
    {e.torta > 0.01 && (
      <group position={[0, 0.45, 0]} scale={0.82 * e.torta}>
        <Torta porcion={e.porcion} frame={e.frame} />
      </group>
    )}
    {e.casa > 0.01 && (
      <group scale={e.casa}>
        <Casa frame={e.frame} />
      </group>
    )}
    {e.reciclaje > 0.01 && (
      <group scale={e.reciclaje}>
        <Reciclaje frame={e.frame} viaje={e.viaje} />
      </group>
    )}
  </group>
);

export const estadoPortadaArbolEnero = (): EstadoArbolEnero => ({
  frame: 24,
  arbol: 1,
  seco: 0.85,
  agujas: 0.8,
  mano: 0,
  corazon: 0,
  duelo: 0,
  llama: 0,
  torta: 0,
  porcion: 0,
  casa: 0,
  reciclaje: 0,
  viaje: 0,
});
