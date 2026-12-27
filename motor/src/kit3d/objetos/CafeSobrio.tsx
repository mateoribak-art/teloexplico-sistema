import React from "react";

// Persona vista por dentro (cabeza, torso, estómago), una taza de café que sube a la boca, dos medidores
// (despierto y juicio), ducha, reloj, llaves tachadas y un taxi. Todo sale del estado.
// Ocupa de y = -1,6 a y = 3 y de x = -2,5 a x = 2,5.

export type EstadoCafe = {
  frame: number;
  taza: number; // 0..1 la taza sube hasta la boca
  ojos: number; // 0..1 ojos cerrados a bien abiertos
  medidores: number; // 0..1 aparecen los dos medidores
  despierto: number; // 0..1 nivel del medidor verde
  juicio: number; // 0..1 nivel del medidor rojo
  estomago: number; // 0..1 bebida en el estómago que sube a la sangre
  ducha: number; // 0..1
  reloj: number; // 0..1
  hora: number; // vueltas de la aguja
  llaves: number; // 0..1
  tachado: number; // 0..1 cruz roja sobre las llaves
  taxi: number; // 0..1
};

const PIEL = "#e0a67e";

const Medidor: React.FC<{ x: number; nivel: number; color: string; esc: number }> = ({ x, nivel, color, esc }) => (
  <group position={[x, 0.15, 0]} scale={esc}>
    <mesh>
      <boxGeometry args={[0.62, 3.1, 0.3]} />
      <meshStandardMaterial color="#dfe8f5" transparent opacity={0.16} depthWrite={false} />
    </mesh>
    <mesh position={[0, -1.5 + (2.96 * nivel) / 2, 0]}>
      <boxGeometry args={[0.48, Math.max(0.02, 2.96 * nivel), 0.34]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.12} roughness={0.7} envMapIntensity={0.3} />
    </mesh>
    {[-1.56, 1.56].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <boxGeometry args={[0.74, 0.1, 0.4]} />
        <meshStandardMaterial color="#c7d2de" metalness={0.7} roughness={0.3} />
      </mesh>
    ))}
  </group>
);

const Taza: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <mesh castShadow>
      <cylinderGeometry args={[0.42, 0.34, 0.8, 32]} />
      <meshStandardMaterial color="#f4efe6" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.405, 0]}>
      <cylinderGeometry args={[0.36, 0.36, 0.02, 32]} />
      <meshStandardMaterial color="#4a2a14" roughness={0.2} />
    </mesh>
    <mesh position={[0.45, 0, 0]}>
      <torusGeometry args={[0.22, 0.07, 12, 24]} />
      <meshStandardMaterial color="#f4efe6" roughness={0.45} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => {
      const t = (frame * 0.015 + i / 5) % 1;
      return (
        <mesh key={i} position={[Math.sin(frame / 14 + i * 2) * 0.12, 0.55 + t * 0.9, 0]} scale={0.5 + t}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.22 * Math.sin(Math.PI * t)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

const Persona: React.FC<{ e: EstadoCafe }> = ({ e }) => {
  const ver = e.estomago;
  const abre = 0.12 + 0.88 * e.ojos;
  return (
    <group>
      {/* cabeza */}
      <mesh position={[0, 2.05, 0]} castShadow>
        <sphereGeometry args={[0.72, 40, 32]} />
        <meshStandardMaterial color={PIEL} roughness={0.6} />
      </mesh>
      {[-0.24, 0.24].map((x) => (
        <group key={x} position={[x, 2.18, 0.68]}>
          <mesh scale={[1, abre, 0.4]}>
            <sphereGeometry args={[0.15, 20, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.07]} scale={[1, abre, 0.5]}>
            <sphereGeometry args={[0.065, 14, 10]} />
            <meshStandardMaterial color="#1a2030" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.73, 0.65]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.035, 0.24, 4, 10]} />
        <meshStandardMaterial color="#8a4a3a" />
      </mesh>
      {/* cachetes colorados */}
      {[-0.44, 0.44].map((x) => (
        <mesh key={x} position={[x, 1.92, 0.55]} scale={[1, 0.7, 0.4]}>
          <sphereGeometry args={[0.13, 14, 10]} />
          <meshStandardMaterial color="#e2665a" transparent opacity={0.75} />
        </mesh>
      ))}
      {/* torso (se vuelve transparente para ver el estómago) */}
      <mesh position={[0, 0.05, 0]} castShadow renderOrder={2}>
        <capsuleGeometry args={[0.92, 1.0, 12, 32]} />
        <meshStandardMaterial key={ver > 0.02 ? "t" : "o"} color="#4f7ec4" roughness={0.7} transparent={ver > 0.02} opacity={1 - 0.75 * ver} depthWrite={ver <= 0.02} />
      </mesh>
      {ver > 0.02 && (
        <group>
          <mesh position={[0, -0.35, 0]} scale={[1.15, 0.9, 0.8]}>
            <sphereGeometry args={[0.55, 28, 22]} />
            <meshStandardMaterial color="#ff8a80" transparent opacity={0.45 * ver} depthWrite={false} />
          </mesh>
          <mesh position={[0, -0.48, 0]} scale={[1.1, 0.6, 0.75]}>
            <sphereGeometry args={[0.5, 24, 18]} />
            <meshStandardMaterial color="#d98a08" emissive="#b06a00" emissiveIntensity={0.3} envMapIntensity={0.3} transparent opacity={ver} />
          </mesh>
          {/* de la panza a la cabeza, por la sangre */}
          {Array.from({ length: 12 }, (_, i) => {
            const t = (e.frame * 0.014 + i / 12) % 1;
            return (
              <mesh key={i} position={[Math.sin(t * 7 + i) * 0.28, -0.2 + t * 2.1, 0.95]}>
                <sphereGeometry args={[0.085, 12, 10]} />
                <meshBasicMaterial color="#ffc53d" transparent opacity={ver * Math.min(1, 3 * Math.sin(Math.PI * t))} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

const Ducha: React.FC<{ op: number; frame: number }> = ({ op, frame }) => (
  <group scale={op}>
    <mesh position={[0, 3.45, 0]}>
      <cylinderGeometry args={[0.3, 0.75, 0.35, 32]} />
      <meshStandardMaterial color="#c7d2de" metalness={0.85} roughness={0.25} />
    </mesh>
    <mesh position={[0, 3.95, 0]}>
      <cylinderGeometry args={[0.1, 0.1, 0.8, 16]} />
      <meshStandardMaterial color="#c7d2de" metalness={0.85} roughness={0.25} />
    </mesh>
    {Array.from({ length: 30 }, (_, i) => {
      const t = (frame * 0.035 + ((i * 37) % 30) / 30) % 1;
      const x = (((i * 13) % 30) / 29 - 0.5) * 1.8;
      return (
        <mesh key={i} position={[x * (0.7 + 0.5 * t), 3.2 - t * 3.6, 0.9 + ((i % 3) - 1) * 0.2]} scale={[1, 2.6, 1]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#8fd8ff" transparent opacity={0.9 * op} />
        </mesh>
      );
    })}
  </group>
);

const Reloj: React.FC<{ op: number; vueltas: number }> = ({ op, vueltas }) => (
  <group position={[1.85, 1.35, 0.6]} scale={op}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.72, 0.72, 0.18, 40]} />
      <meshStandardMaterial color="#f7f7f2" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0, 0.1]}>
      <torusGeometry args={[0.73, 0.08, 12, 48]} />
      <meshStandardMaterial color="#ffc53d" metalness={0.6} roughness={0.3} />
    </mesh>
    {[
      [0.55, 1, 0.06],
      [0.36, 1 / 12, 0.09],
    ].map(([largo, vel, ancho], i) => (
      <group key={i} position={[0, 0, 0.13]} rotation={[0, 0, -vueltas * vel * Math.PI * 2]}>
        <mesh position={[0, largo / 2, 0]}>
          <boxGeometry args={[ancho, largo, 0.04]} />
          <meshBasicMaterial color="#1a2030" />
        </mesh>
      </group>
    ))}
  </group>
);

const Llaves: React.FC<{ op: number; tachado: number }> = ({ op, tachado }) => (
  <group position={[-1.75, 0.9, 0.8]} scale={op}>
    <mesh position={[0, 0.35, 0]}>
      <torusGeometry args={[0.28, 0.055, 12, 32]} />
      <meshStandardMaterial color="#e6e9ef" metalness={0.9} roughness={0.25} />
    </mesh>
    {[-0.3, 0.3].map((a, i) => (
      <group key={a} position={[0, 0.1, i * 0.08]} rotation={[0, 0, a]}>
        <mesh position={[0, -0.4, 0]}>
          <boxGeometry args={[0.14, 0.8, 0.07]} />
          <meshStandardMaterial color={i ? "#e8b730" : "#c7d2de"} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.12, -0.68, 0]}>
          <boxGeometry args={[0.14, 0.14, 0.07]} />
          <meshStandardMaterial color={i ? "#e8b730" : "#c7d2de"} metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    ))}
    {tachado > 0.01 &&
      [1, -1].map((s) => (
        <mesh key={s} position={[0, -0.05, 0.3]} rotation={[0, 0, (s * Math.PI) / 4]} scale={[1, tachado, 1]}>
          <boxGeometry args={[0.17, 1.8, 0.08]} />
          <meshBasicMaterial color="#ff4a3c" />
        </mesh>
      ))}
  </group>
);

const Taxi: React.FC<{ t: number }> = ({ t }) => (
  <group position={[1.4 + (1 - t) * 4, -0.9, 1.4]} scale={0.85}>
    <mesh castShadow>
      <boxGeometry args={[2, 0.6, 0.9]} />
      <meshStandardMaterial color="#ffc53d" roughness={0.35} />
    </mesh>
    <mesh position={[0.05, 0.5, 0]} castShadow>
      <boxGeometry args={[1.1, 0.45, 0.85]} />
      <meshStandardMaterial color="#ffd25c" roughness={0.35} />
    </mesh>
    <mesh position={[0.05, 0.5, 0.44]}>
      <boxGeometry args={[0.9, 0.3, 0.02]} />
      <meshStandardMaterial color="#8fd8ff" roughness={0.1} metalness={0.4} />
    </mesh>
    <mesh position={[0.05, 0.85, 0]}>
      <boxGeometry args={[0.45, 0.2, 0.3]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
    </mesh>
    {[-0.62, 0.62].map((x) => (
      <mesh key={x} position={[x, -0.32, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.18, 24]} />
        <meshStandardMaterial color="#1a1d24" roughness={0.8} />
      </mesh>
    ))}
  </group>
);

export const CafeSobrio: React.FC<{ e: EstadoCafe }> = ({ e }) => {
  const t = e.taza;
  return (
    <group>
      <Persona e={e} />
      {/* la taza va de la derecha, abajo, hasta la boca */}
      {e.taxi < 0.01 && (
        <group position={[1.25 - 0.6 * t, -0.3 + 1.9 * t, 0.9 + 0.2 * t]} rotation={[0, 0, 0.55 * t]}>
          <Taza frame={e.frame} />
        </group>
      )}
      {e.medidores > 0.01 && (
        <group>
          <Medidor x={-2.2} nivel={e.despierto} color="#12a344" esc={e.medidores} />
          <Medidor x={2.2} nivel={e.juicio} color="#d11a10" esc={e.medidores} />
        </group>
      )}
      {e.ducha > 0.01 && <Ducha op={e.ducha} frame={e.frame} />}
      {e.reloj > 0.01 && <Reloj op={e.reloj} vueltas={e.hora} />}
      {e.llaves > 0.01 && <Llaves op={e.llaves} tachado={e.tachado} />}
      {e.taxi > 0.01 && <Taxi t={e.taxi} />}
    </group>
  );
};

export const estadoPortadaCafe = (): EstadoCafe => ({
  frame: 20,
  taza: 0.55,
  ojos: 1,
  medidores: 1,
  despierto: 0.92,
  juicio: 0.18,
  estomago: 0,
  ducha: 0,
  reloj: 0,
  hora: 0,
  llaves: 0,
  tachado: 0,
  taxi: 0,
});
