import React from "react";
import * as THREE from "three";

// New Year's Day lucky table: black-eyed peas, coins, collard greens, paper money, cornbread, gold bar,
// pork and sauerkraut, a pig walking forward and a wallet. Everything comes from `frame`.

export type EstadoSuerte = {
  frame: number;
  peas: number; // 0..1 big bowl of black-eyed peas, center
  coins: number; // 0..1 peas bowl (left) and coin stacks (right)
  greens: number; // 0..1 collard leaves (left) and dollar bills (right)
  corn: number; // 0..1 cornbread (left) and gold bar (right)
  kraut: number; // 0..1 bowl of sauerkraut with sausages
  pig: number; // 0..1 pig presence
  walk: number; // 0..1 how far the pig has walked
  wallet: number; // 0..1 wallet with no change
  duel: number; // 0..1 both bowls side by side
  seconds: number; // 0..1 an extra serving drops in
};

export const estadoPortadaSuerte = (): EstadoSuerte => ({
  frame: 0, peas: 0, coins: 0, greens: 0, corn: 0, kraut: 0, pig: 0, walk: 0, wallet: 0, duel: 1, seconds: 0,
});

const azar = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const Bowl: React.FC<{ color: string; fill: string }> = ({ color, fill }) => {
  const profile = [
    [0, 0], [0.9, 0], [1.4, 0.3], [1.68, 0.85], [1.74, 1.1], [1.62, 1.12], [1.52, 0.86], [1.28, 0.42], [0.85, 0.2], [0, 0.2],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 64]} />
        <meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.8, 0]} scale={[1, 0.18, 1]}>
        <sphereGeometry args={[1.5, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={fill} roughness={0.55} />
      </mesh>
    </group>
  );
};

const Steam: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {Array.from({ length: 10 }, (_, i) => {
      const t = (frame * 0.012 + i / 10) % 1;
      return (
        <mesh key={i} position={[(azar(i) - 0.5) * 1.6 + Math.sin(t * 5 + i) * 0.2, 1.4 + t * 1.6, (azar(i + 3) - 0.5)]}>
          <sphereGeometry args={[0.08 + t * 0.16, 12, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.11 * Math.sin(t * Math.PI)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** Black-eyed pea: cream bean with a dark "eye". */
const Pea: React.FC<{ r?: number }> = ({ r = 0.19 }) => (
  <group>
    <mesh castShadow scale={[1.15, 0.7, 0.85]}>
      <sphereGeometry args={[r, 18, 14]} />
      <meshPhysicalMaterial color="#bf9a62" roughness={0.6} clearcoat={0.2} />
    </mesh>
    <mesh position={[0, r * 0.62, 0]} scale={[1.2, 0.35, 0.8]}>
      <sphereGeometry args={[r * 0.38, 12, 10]} />
      <meshStandardMaterial color="#2a1a12" roughness={0.5} />
    </mesh>
  </group>
);

export const PeaBowl: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <Bowl color="#b4492c" fill="#8a6436" />
    {Array.from({ length: 80 }, (_, i) => {
      const radius = Math.sqrt((i + 0.5) / 80) * 1.38;
      const a = i * 2.39996;
      const y = 0.9 + 0.32 * (1 - (radius / 1.5) ** 2) + azar(i) * 0.06;
      return (
        <group key={i} position={[Math.cos(a) * radius, y, Math.sin(a) * radius]} rotation={[(azar(i + 9) - 0.3) * 0.7, a * 3, (azar(i + 5) - 0.5) * 0.7]}>
          <Pea />
        </group>
      );
    })}
    <Steam frame={frame} />
  </group>
);

export const KrautBowl: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <Bowl color="#2f5f9e" fill="#cfc37e" />
    {Array.from({ length: 130 }, (_, i) => {
      const radius = Math.sqrt((i + 0.5) / 130) * 1.3;
      const a = i * 2.39996;
      const y = 0.95 + 0.34 * (1 - (radius / 1.5) ** 2) + azar(i) * 0.1;
      return (
        <mesh key={i} position={[Math.cos(a) * radius, y, Math.sin(a) * radius]} rotation={[Math.PI / 2 + (azar(i) - 0.5), 0, azar(i + 2) * 6]}>
          <torusGeometry args={[0.16, 0.028, 6, 16, Math.PI * (0.7 + azar(i + 1) * 0.6)]} />
          <meshStandardMaterial color={i % 3 ? "#efe6a8" : "#dfd58c"} roughness={0.5} />
        </mesh>
      );
    })}
    {[-0.42, 0.42].map((z, i) => (
      <mesh key={z} position={[(i ? 0.15 : -0.15), 1.45, z]} rotation={[0, i ? 0.3 : -0.2, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.24, 1.25, 8, 20]} />
        <meshPhysicalMaterial color="#b0603a" roughness={0.35} clearcoat={0.7} />
      </mesh>
    ))}
    <Steam frame={frame} />
  </group>
);

const Coin: React.FC = () => (
  <group>
    <mesh castShadow>
      <cylinderGeometry args={[0.55, 0.55, 0.13, 40]} />
      <meshStandardMaterial color="#e8b93c" metalness={0.75} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.38, 0.035, 10, 40]} />
      <meshStandardMaterial color="#f6d876" metalness={0.8} roughness={0.25} />
    </mesh>
  </group>
);

const Coins: React.FC<{ v: number; frame: number }> = ({ v, frame }) => (
  <group>
    {[[-0.55, 5], [0.55, 8]].map(([x, n]) =>
      Array.from({ length: n }, (_, i) => {
        const fall = Math.max(0, i * 0.11 - v) * 5;
        return (
          <group key={`${x}-${i}`} position={[x + (azar(i) - 0.5) * 0.08, 0.08 + i * 0.14 + fall, 0]}>
            <Coin />
          </group>
        );
      }),
    )}
    <group position={[0, 2 + Math.sin(frame / 12) * 0.12, 0.2]} rotation={[Math.PI / 2, 0, frame / 14]}>
      <Coin />
    </group>
  </group>
);

const Leaf: React.FC<{ color: string }> = ({ color }) => (
  <group>
    <mesh castShadow scale={[0.62, 1, 0.09]}>
      <sphereGeometry args={[1, 32, 24]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    <mesh position={[0, -0.25, 0.09]}>
      <cylinderGeometry args={[0.02, 0.07, 1.9, 8]} />
      <meshStandardMaterial color="#b9d99a" roughness={0.6} />
    </mesh>
    {[-0.3, 0.05, 0.4].map((y) =>
      [-1, 1].map((s) => (
        <mesh key={`${y}-${s}`} position={[s * 0.18, y + 0.12, 0.09]} rotation={[0, 0, -s * 0.9]}>
          <cylinderGeometry args={[0.012, 0.022, 0.45, 6]} />
          <meshStandardMaterial color="#a9cf8a" roughness={0.6} />
        </mesh>
      )),
    )}
  </group>
);

const Greens: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {[-1, 0, 1].map((i) => (
      <group key={i} position={[i * 0.45, 1.35 - Math.abs(i) * 0.15, -Math.abs(i) * 0.15]} rotation={[0, 0, -i * 0.5 + Math.sin(frame / 20 + i) * 0.04]}>
        <Leaf color={i ? "#2f7d46" : "#3c9457"} />
      </group>
    ))}
  </group>
);

const Bills: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, 1.3, 0]}>
    {[0, 1, 2].map((i) => (
      <group key={i} position={[(i - 1) * 0.18, (i - 1) * 0.35, i * 0.09]} rotation={[0, Math.sin(frame / 22 + i) * 0.25, (i - 1) * -0.18]}>
        <mesh castShadow>
          <boxGeometry args={[1.8, 0.82, 0.05]} />
          <meshStandardMaterial color="#8fcf8a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <torusGeometry args={[0.24, 0.035, 10, 32]} />
          <meshStandardMaterial color="#2f6d3f" />
        </mesh>
        {[-0.68, 0.68].map((x) => (
          <mesh key={x} position={[x, 0, 0.035]}>
            <boxGeometry args={[0.22, 0.5, 0.01]} />
            <meshStandardMaterial color="#2f6d3f" />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

const Cornbread: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, 0.3, 0]} rotation={[0, 0.5 + Math.sin(frame / 30) * 0.2, 0]}>
    <mesh position={[0, -0.18, 0]} receiveShadow>
      <cylinderGeometry args={[1.25, 1.1, 0.2, 40]} />
      <meshStandardMaterial color="#35363d" metalness={0.5} roughness={0.5} />
    </mesh>
    {[[-0.35, 0.2, 0], [0.45, 0.2, 0.2], [0, 0.75, 0.05]].map(([x, y, z], i) => (
      <group key={i} position={[x, y, z]} rotation={[0, i * 0.4, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.75, 0.5, 0.75]} />
          <meshStandardMaterial color="#f0c24e" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <boxGeometry args={[0.77, 0.08, 0.77]} />
          <meshStandardMaterial color="#c8862c" roughness={0.8} />
        </mesh>
      </group>
    ))}
  </group>
);

const GoldBar: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, 0.7, 0]} rotation={[0.1, -0.5 + Math.sin(frame / 25) * 0.3, 0]}>
    <mesh castShadow rotation={[0, Math.PI / 4, 0]} scale={[1.5, 1, 0.8]}>
      <cylinderGeometry args={[0.66, 0.95, 0.75, 4]} />
      <meshStandardMaterial color="#f2c23a" metalness={0.8} roughness={0.22} emissive="#6b4b00" emissiveIntensity={0.35} flatShading />
    </mesh>
  </group>
);

/** Round pink pig, facing +x. */
const Pig: React.FC<{ step: number }> = ({ step }) => {
  const skin = <meshPhysicalMaterial color="#f2a0a6" roughness={0.45} clearcoat={0.3} />;
  return (
    <group>
      <mesh position={[0, 1.15, 0]} scale={[1.3, 0.95, 0.95]} castShadow>
        <sphereGeometry args={[0.85, 40, 32]} />
        {skin}
      </mesh>
      <group position={[1.05, 1.45, 0]} rotation={[0, 0, -0.1 + Math.sin(step) * 0.08]}>
        <mesh castShadow>
          <sphereGeometry args={[0.55, 32, 24]} />
          {skin}
        </mesh>
        <mesh position={[0.52, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.24, 0.27, 0.25, 24]} />
          <meshStandardMaterial color="#e37e8a" roughness={0.5} />
        </mesh>
        {[-0.09, 0.09].map((z) => (
          <mesh key={z} position={[0.66, -0.08, z]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color="#7a3440" />
          </mesh>
        ))}
        {[-0.32, 0.32].map((z) => (
          <group key={z}>
            <mesh position={[-0.05, 0.52, z]} rotation={[z, 0, -0.2]}>
              <coneGeometry args={[0.18, 0.4, 12]} />
              {skin}
            </mesh>
            <mesh position={[0.42, 0.16, z * 0.72]}>
              <sphereGeometry args={[0.065, 12, 10]} />
              <meshStandardMaterial color="#20151a" />
            </mesh>
          </group>
        ))}
      </group>
      {[[-0.6, -0.4], [-0.6, 0.4], [0.6, -0.4], [0.6, 0.4]].map(([x, z], i) => (
        <group key={i} position={[x, 0.7, z]} rotation={[0, 0, Math.sin(step + (i % 3 ? Math.PI : 0)) * 0.3]}>
          <mesh position={[0, -0.35, 0]} castShadow>
            <capsuleGeometry args={[0.17, 0.35, 6, 14]} />
            {skin}
          </mesh>
        </group>
      ))}
      <mesh position={[-1.15, 1.35, 0]} rotation={[0, 0, step / 8]}>
        <torusGeometry args={[0.17, 0.045, 8, 24, Math.PI * 1.6]} />
        {skin}
      </mesh>
    </group>
  );
};

const ForwardArrow: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {[0, 1, 2].map((i) => {
      const on = Math.floor(frame / 8) % 3 === i;
      return (
        <mesh key={i} position={[-0.8 + i * 0.8, 3.15, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.36, 0.5, 3]} />
          <meshStandardMaterial color="#4ee08a" emissive="#4ee08a" emissiveIntensity={on ? 1.1 : 0.15} />
        </mesh>
      );
    })}
  </group>
);

const Wallet: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, 1.6, 0]} rotation={[-0.15, Math.sin(frame / 25) * 0.35, 0]}>
    <mesh castShadow>
      <boxGeometry args={[2.3, 1.45, 0.4]} />
      <meshPhysicalMaterial color="#4a2410" roughness={0.75} clearcoat={0.1} />
    </mesh>
    <mesh position={[0, 0.5, 0.22]}>
      <boxGeometry args={[2.1, 0.06, 0.02]} />
      <meshStandardMaterial color="#e6c58f" />
    </mesh>
    <mesh position={[0.82, -0.05, 0.24]}>
      <boxGeometry args={[0.75, 0.45, 0.08]} />
      <meshStandardMaterial color="#5c351d" roughness={0.6} />
    </mesh>
    <mesh position={[0.6, -0.05, 0.3]}>
      <sphereGeometry args={[0.09, 16, 12]} />
      <meshStandardMaterial color="#e8b93c" metalness={0.8} roughness={0.3} />
    </mesh>
  </group>
);

const Presence: React.FC<{ v: number; children: React.ReactNode }> = ({ v, children }) =>
  v <= 0.01 ? null : (
    <group position={[0, -(1 - v) * 0.8, 0]} scale={0.4 + 0.6 * v}>
      {children}
    </group>
  );

const Side: React.FC<{ x: number; s: number; y?: number; children: React.ReactNode }> = ({ x, s, y = 0, children }) => (
  <group position={[x, y, 0]} scale={s}>
    {children}
  </group>
);

export const MesaSuerte: React.FC<{ e: EstadoSuerte }> = ({ e }) => (
  <group>
    <Presence v={e.peas}>
      <group position={[0, 0.5, 0]} rotation={[0.12, e.frame / 170, 0]} scale={1.15}>
        <PeaBowl frame={e.frame} />
      </group>
    </Presence>
    <Presence v={e.coins}>
      <Side x={-1.08} s={0.62} y={0.4}><PeaBowl frame={e.frame} /></Side>
      <Side x={1.15} s={0.85} y={0.4}><Coins v={e.coins} frame={e.frame} /></Side>
    </Presence>
    <Presence v={e.greens}>
      <Side x={-1.05} s={0.92} y={0.3}><Greens frame={e.frame} /></Side>
      <Side x={1.1} s={0.95} y={0.3}><Bills frame={e.frame} /></Side>
    </Presence>
    <Presence v={e.corn}>
      <Side x={-1} s={0.9} y={0.6}><Cornbread frame={e.frame} /></Side>
      <Side x={1.15} s={0.85} y={0.6}><GoldBar frame={e.frame} /></Side>
    </Presence>
    <Presence v={e.kraut}>
      <group position={[0, 0.5, 0]} rotation={[0.12, Math.sin(e.frame / 40) * 0.4, 0]} scale={1.15}>
        <KrautBowl frame={e.frame} />
      </group>
    </Presence>
    <Presence v={e.pig}>
      <group position={[-0.9 + e.walk * 1.5, 0.15, 0]} rotation={[0, -0.25, 0]} scale={0.95}>
        <Pig step={e.walk * 26} />
      </group>
      <ForwardArrow frame={e.frame} />
    </Presence>
    <Presence v={e.wallet}>
      <Wallet frame={e.frame} />
    </Presence>
    <Presence v={e.duel}>
      <Side x={-1.08} s={0.62} y={0.9}><PeaBowl frame={e.frame} /></Side>
      <Side x={1.08} s={0.62} y={0.9}><KrautBowl frame={e.frame} /></Side>
      {e.seconds > 0.01 && (
        <Side x={0} s={0.45 * Math.min(1, e.seconds * 2)} y={2.5 + (1 - e.seconds) * 1.5}>
          <PeaBowl frame={e.frame} />
        </Side>
      )}
    </Presence>
  </group>
);
