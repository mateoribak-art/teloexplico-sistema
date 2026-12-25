import React from "react";

// Casa en corte: chimenea (hogar + tiro) que sube y atraviesa el techo, arbolito a la izquierda, bolsa a la derecha.
// `lanza` 0→1: bollos de papel de regalo vuelan al fuego; `flash` 0→1: llamarada; `sube` 0→1: brasas suben por el tiro;
// `techo` 0→1: brasas caen en las tejas y el techo se enciende; `bolsa` 0→1: bolsa y papel que va adentro;
// `no` 0→1: caja con una X roja (nada de cajas ni árbol al fuego). `frame` anima las llamas.

export type EstadoPapel = {
  frame: number;
  lanza: number;
  flash: number;
  sube: number;
  techo: number;
  bolsa: number;
  no: number;
};

export const PapelVacio: EstadoPapel = { frame: 0, lanza: 0, flash: 0, sube: 0, techo: 0, bolsa: 0, no: 0 };

const cl = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const COLORES = ["#e8453c", "#37b86b", "#3f8fe0", "#f2b632", "#b85ad6"];

const Caja: React.FC<{ pos: [number, number, number]; tam: [number, number, number]; color: string; rot?: [number, number, number]; luz?: number }> = ({ pos, tam, color, rot, luz = 0 }) => (
  <mesh position={pos} rotation={rot} castShadow>
    <boxGeometry args={tam} />
    <meshStandardMaterial color={color} roughness={0.75} emissive="#ff5a1a" emissiveIntensity={luz} />
  </mesh>
);

const Bollo: React.FC<{ pos: [number, number, number]; color: string; r: number; giro: number; brillo?: number }> = ({ pos, color, r, giro, brillo = 0 }) => (
  <mesh position={pos} rotation={[giro, giro * 0.7, 0]} castShadow>
    <icosahedronGeometry args={[r, 0]} />
    <meshStandardMaterial color={color} roughness={0.35} metalness={0.3} flatShading emissive="#ff7a1a" emissiveIntensity={brillo} />
  </mesh>
);

const Regalo: React.FC<{ pos: [number, number, number]; color: string; s: number }> = ({ pos, color, s }) => (
  <group position={pos} scale={s}>
    <Caja pos={[0, 0.3, 0]} tam={[0.7, 0.6, 0.6]} color={color} />
    <Caja pos={[0, 0.31, 0]} tam={[0.14, 0.62, 0.62]} color="#f4e9c8" />
  </group>
);

export const PapelChimenea: React.FC<{ e: EstadoPapel }> = ({ e }) => {
  const f = e.frame;
  const lanza = cl(e.lanza);
  const flash = cl(e.flash);
  const sube = cl(e.sube);
  const techo = cl(e.techo);
  const bolsa = cl(e.bolsa);
  const no = cl(e.no);
  const alto = 0.55 + flash * 0.85;
  return (
    <group>
      {/* hogar: dos pilares, dintel y fondo oscuro */}
      <Caja pos={[0, 1.5, -0.65]} tam={[3.4, 3.0, 0.3]} color="#1b1516" />
      <Caja pos={[-1.45, 1.4, 0]} tam={[0.6, 2.8, 1.1]} color="#a04c3a" />
      <Caja pos={[1.45, 1.4, 0]} tam={[0.6, 2.8, 1.1]} color="#a04c3a" />
      <Caja pos={[0, 2.55, 0]} tam={[2.3, 0.5, 1.1]} color="#8f4233" />
      <Caja pos={[0, 2.95, 0.1]} tam={[4.0, 0.22, 1.4]} color="#5a4030" />
      <Caja pos={[0, 0.1, 0.3]} tam={[3.8, 0.2, 1.6]} color="#4a4648" />
      {/* leños y llamas */}
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]} rotation={[0, x, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 1.1, 14]} />
          <meshStandardMaterial color="#5b3a22" roughness={0.9} />
        </mesh>
      ))}
      {[-0.55, -0.25, 0.05, 0.35, 0.62].map((x, i) => {
        const h = alto * (i % 2 === 0 ? 1.1 : 0.8) * (0.85 + 0.15 * Math.sin(f / 3 + i * 1.7));
        return (
          <group key={x} position={[x, 0.42, 0.15]}>
            <mesh position={[0, h / 2, 0]}>
              <coneGeometry args={[0.2 + flash * 0.1, h, 12]} />
              <meshStandardMaterial color="#ff6a1a" emissive="#ff4a00" emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, h * 0.3, 0.14]}>
              <coneGeometry args={[0.1, h * 0.6, 10]} />
              <meshStandardMaterial color="#ffd23d" emissive="#ffc21a" emissiveIntensity={1.6} />
            </mesh>
          </group>
        );
      })}
      <pointLight position={[0, 1.2, 1.4]} color="#ff8a3a" intensity={6 + flash * 30} distance={9} />
      {/* bollos de papel que vuelan al fuego */}
      {COLORES.map((c, i) => {
        const t = cl(lanza * 1.8 - i * 0.2);
        const ini: [number, number] = [1.0 + (i % 3) * 0.42, 0.42 + Math.floor(i / 3) * 0.45];
        const fin: [number, number] = [-0.5 + i * 0.25, 0.7 + (i % 2) * 0.3];
        const x = lerp(ini[0], fin[0], t);
        const y = lerp(ini[1], fin[1], t) + Math.sin(t * Math.PI) * 1.2;
        const z = lerp(1.5, 0.35, t);
        const quemado = cl(flash * 1.5 - i * 0.1);
        if (bolsa > 0.5) return null;
        return <Bollo key={c} pos={[x, y, z]} color={c} r={0.3 * (1 - quemado * 0.45)} giro={t * 5 + i} brillo={t >= 1 ? 0.5 + flash : 0} />;
      })}
      {/* tiro: chimenea en corte */}
      <Caja pos={[-0.62, 5.1, -0.1]} tam={[0.34, 4.6, 0.7]} color="#a04c3a" />
      <Caja pos={[0.62, 5.1, -0.1]} tam={[0.34, 4.6, 0.7]} color="#a04c3a" />
      <Caja pos={[0, 5.1, -0.5]} tam={[0.95, 4.6, 0.1]} color="#201a1c" />
      {/* techo a dos aguas con tejas */}
      {[-1, 1].map((lado) => (
        <group key={lado} position={[lado * 2.25, 5.0, -0.1]} rotation={[0, 0, -lado * 0.5]}>
          <Caja pos={[0, 0, 0]} tam={[3.1, 0.28, 1.3]} color="#44526e" luz={techo * 0.25} />
          {[-1.1, -0.4, 0.3, 1.0].map((x) => (
            <Caja key={x} pos={[x, 0.17, 0]} tam={[0.55, 0.1, 1.36]} color="#5a6a8c" rot={[0, 0, -lado * 0.06]} luz={techo * 0.3} />
          ))}
        </group>
      ))}
      {/* brasas que suben por el tiro */}
      {sube > 0.01 &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const t = cl(sube * 1.7 - i * 0.13);
          if (t <= 0 || (techo > 0 && t >= 1)) return null;
          return <Bollo key={i} pos={[Math.sin(t * 9 + i) * 0.22, lerp(1.3, 8.1 + (i % 3) * 0.3, t), 0.2]} color="#ff9a2a" r={0.16} giro={f / 5 + i} brillo={1.6} />;
        })}
      {/* brasas que caen en el techo y prenden */}
      {techo > 0.01 &&
        [-2.9, -1.8, -1.1, 1.2, 2.1, 3.0].map((x, i) => {
          const t = cl(techo * 1.8 - i * 0.14);
          const yTecho = 5.0 - (Math.abs(x) - 2.25) * 0.55 + 0.35;
          const y = lerp(8.2, yTecho, t);
          const h = 0.7 * t * (0.8 + 0.2 * Math.sin(f / 3 + i));
          return (
            <group key={x}>
              <Bollo pos={[lerp(0, x, t), y + Math.sin(t * Math.PI) * 0.5, 0.6]} color="#ff9a2a" r={0.15} giro={f / 6 + i} brillo={1.6} />
              {t >= 1 && (
                <mesh position={[x, yTecho + h / 2, 0.55]}>
                  <coneGeometry args={[0.22, h, 10]} />
                  <meshStandardMaterial color="#ff6a1a" emissive="#ff5a0a" emissiveIntensity={1.5} />
                </mesh>
              )}
            </group>
          );
        })}
      {/* arbolito y regalos a la izquierda */}
      <group position={[-3.0, 0, 0.6]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 0.9 + i * 0.6, 0]} castShadow>
            <coneGeometry args={[0.95 - i * 0.22, 1.0, 16]} />
            <meshStandardMaterial color="#1f7a45" roughness={0.8} />
          </mesh>
        ))}
        {[[-0.4, 0.8], [0.35, 1.15], [-0.15, 1.6], [0.2, 2.05]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.6]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color={COLORES[i]} emissive={COLORES[i]} emissiveIntensity={0.6} />
          </mesh>
        ))}
        <Regalo pos={[0.6, 0, 0.8]} color="#e8453c" s={0.9} />
      </group>
      {/* bolsa con el papel */}
      {bolsa > 0.01 && (
        <group position={[2.75, 0, 1.0]} scale={bolsa}>
          <mesh position={[0, 0.7, 0]} scale={[1, 1.05, 0.9]} castShadow>
            <sphereGeometry args={[0.75, 24, 20]} />
            <meshStandardMaterial color="#7d8799" roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <coneGeometry args={[0.28, 0.4, 14]} />
            <meshStandardMaterial color="#8d97a9" roughness={0.45} />
          </mesh>
          {COLORES.slice(0, 4).map((c, i) => (
            <Bollo key={c} pos={[-0.55 + i * 0.37, 1.35 + (i % 2) * 0.22, 0.45]} color={c} r={0.24} giro={i * 2} />
          ))}
        </group>
      )}
      {/* caja de cartón tachada */}
      {no > 0.01 && (
        <group position={[0, 0, 2.0]} scale={no}>
          <Caja pos={[0, 0.55, 0]} tam={[1.3, 1.1, 0.8]} color="#b98a52" />
          {[0.78, -0.78].map((r) => (
            <mesh key={r} position={[0, 0.65, 0.5]} rotation={[0, 0, r]}>
              <boxGeometry args={[1.8, 0.2, 0.08]} />
              <meshStandardMaterial color="#ff3b30" emissive="#ff3b30" emissiveIntensity={0.9} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
