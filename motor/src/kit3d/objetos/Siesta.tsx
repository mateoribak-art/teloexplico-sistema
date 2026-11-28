import React from "react";

// Siesta de la NASA: un avión de vuelo largo y una línea de tiempo de 40 minutos (1 minuto = 0,1 unidades, de x=-2 a x=2).
// `avion` 0→1 entra el avión, `barra` 0→1 se dibuja la pausa de 40 min, `sueno` 0→1 se llena el tramo dormido
// (de 5,6 a 31,4 min = 25,8 min de sueño), `regla` 0→1 aparece la banda verde de 20 a 30 min en una segunda línea,
// `resalta` 0→1 pulso en el tramo dormido. `frame` mueve el avión.

export type EstadoSiesta = {
  frame: number;
  avion: number;
  barra: number;
  sueno: number;
  regla: number;
  resalta: number;
};

const cl = (v: number) => Math.min(1, Math.max(0, v));
const X0 = -1;
const min = (m: number) => X0 + m * 0.05;

export const Siesta: React.FC<{ e: EstadoSiesta }> = ({ e }) => {
  const avion = cl(e.avion);
  const barra = cl(e.barra);
  const sueno = cl(e.sueno);
  const regla = cl(e.regla);
  const resalta = cl(e.resalta);
  const bob = Math.sin(e.frame / 20) * 0.05;
  const ax = -3 + avion * 3;
  const pulso = 1 + resalta * Math.sin(e.frame / 5) * 0.12;
  // tramo dormido: de 5,6 a 31,4 min
  const dormIni = 5.6;
  const dormLong = 25.8 * sueno;
  return (
    <group>
      {/* avión (primitivas) */}
      <group position={[ax, 2.6 + bob, -1.5]} rotation={[0.4, -0.5, -0.04]} visible={avion > 0.01}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.26, 2.0, 8, 20]} />
          <meshStandardMaterial color="#e9eef8" roughness={0.4} metalness={0.2} />
        </mesh>
        {/* ventanillas */}
        {[-0.7, -0.4, -0.1, 0.2, 0.5, 0.8].map((x, i) => (
          <mesh key={i} position={[x, 0.08, 0.25]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color="#4aa8e8" emissive="#4aa8e8" emissiveIntensity={0.6} />
          </mesh>
        ))}
        {/* alas */}
        <mesh position={[0.1, -0.05, 0]} rotation={[0, 0.0, 0]} castShadow>
          <boxGeometry args={[0.55, 0.05, 2.6]} />
          <meshStandardMaterial color="#cfd7e6" roughness={0.5} />
        </mesh>
        {/* cola */}
        <mesh position={[-1.15, 0.3, 0]} castShadow>
          <boxGeometry args={[0.35, 0.5, 0.05]} />
          <meshStandardMaterial color="#5fd2ff" roughness={0.5} />
        </mesh>
        <mesh position={[-1.1, 0.12, 0]}>
          <boxGeometry args={[0.3, 0.04, 0.9]} />
          <meshStandardMaterial color="#cfd7e6" roughness={0.5} />
        </mesh>
      </group>

      {/* línea de tiempo de 40 minutos */}
      {barra > 0.01 && (
        <group position={[0, 0.12, 1.4]}>
          <mesh position={[X0 + (2 * barra) / 2, 0, 0]} receiveShadow>
            <boxGeometry args={[2 * barra, 0.12, 0.5]} />
            <meshStandardMaterial color="#35405c" roughness={0.8} />
          </mesh>
          {/* tramo dormido */}
          {sueno > 0.01 && (
            <mesh position={[min(dormIni) + (dormLong * 0.05) / 2, 0.05, 0]} scale={[1, pulso, 1]} castShadow>
              <boxGeometry args={[dormLong * 0.05, 0.2, 0.5]} />
              <meshStandardMaterial color="#5fd2ff" emissive="#2aa8e0" emissiveIntensity={0.6 + resalta * 0.6} />
            </mesh>
          )}
          {/* marcas de 0 y 40 */}
          {[0, 40].map((m) => (
            <mesh key={m} position={[min(m), 0.14, 0]} visible={barra > 0.95}>
              <boxGeometry args={[0.04, 0.3, 0.55]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      )}

      {/* regla guardable: banda verde de 20 a 30 min */}
      {regla > 0.01 && (
        <group position={[0, 0.12, 2.5]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2, 0.12, 0.5]} />
            <meshStandardMaterial color="#35405c" roughness={0.8} />
          </mesh>
          <mesh position={[min(20) + (0.5 * regla) / 2, 0.05, 0]} castShadow>
            <boxGeometry args={[0.5 * regla, 0.2, 0.5]} />
            <meshStandardMaterial color="#4be08a" emissive="#2fbf6a" emissiveIntensity={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaSiesta = (): EstadoSiesta => ({ frame: 0, avion: 1, barra: 1, sueno: 1, regla: 0, resalta: 0 });
