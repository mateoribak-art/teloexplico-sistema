import React, { useMemo } from "react";
import * as THREE from "three";

// Estrellita (bengala de mano): varilla de alambre con la mezcla que se va quemando y tira chispas, chico y grande,
// columnas de temperatura contra la olla de agua hirviendo, metal que se derrite, balde con agua, canilla sobre
// una mano y pan de manteca tachado. Todo sale del `frame`.

export type EstadoEstrellita = {
  frame: number;
  bengala: number; // 0..1 estrellita grande sola
  consumo: number; // 0..1 cuánto de la mezcla ya se quemó (de arriba hacia abajo)
  chispas: number; // 0..1 intensidad de las chispas
  alambre: number; // 0..1 alambre al rojo por encima de la mezcla
  nene: number; // 0..1 chico con estrellita
  lejos: number; // 0..1 la estrellita pasa a manos del grande, lejos del chico
  tacha: number; // 0..1 cruz roja sobre el chico
  columnas: number; // 0..1 columnas de temperatura
  sube: number; // 0..1 crecen las columnas
  metal: number; // 0..1 metal
  derrite: number; // 0..1 el metal se ablanda y chorrea
  balde: number; // 0..1 balde con agua
  cae: number; // 0..1 la varilla usada entra al balde
  piso: number; // 0..1 varilla caliente en el piso, tachada
  canilla: number; // 0..1 mano bajo el agua
  manteca: number; // 0..1 pan de manteca tachado
};

const CERO: EstadoEstrellita = {
  frame: 0, bengala: 0, consumo: 0, chispas: 0, alambre: 0, nene: 0, lejos: 0, tacha: 0, columnas: 0, sube: 0,
  metal: 0, derrite: 0, balde: 0, cae: 0, piso: 0, canilla: 0, manteca: 0,
};

export const estadoPortadaEstrellita = (): EstadoEstrellita => ({ ...CERO, frame: 11, nene: 1, chispas: 1, consumo: 0.15 });

const az = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Destellos: rayitas que salen del punto que arde, en todas las direcciones. */
const Chispas: React.FC<{ frame: number; v: number; escala?: number }> = ({ frame, v, escala = 1 }) => {
  if (v <= 0.02) return null;
  return (
    <group scale={escala}>
      {Array.from({ length: 70 }, (_, i) => {
        const vida = 9 + Math.floor(az(i) * 8);
        const ciclo = Math.floor((frame + az(i + 5) * 40) / vida);
        const t = ((frame + az(i + 5) * 40) % vida) / vida;
        const a = az(i * 3 + ciclo) * Math.PI * 2;
        const b = (az(i * 7 + ciclo) - 0.5) * 1.6;
        const largo = (0.35 + az(i + ciclo * 3) * 0.85) * v;
        const d = 0.12 + t * largo;
        const dir = new THREE.Vector3(Math.cos(a), Math.sin(a), b).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        const color = i % 3 === 0 ? "#fff6d0" : i % 3 === 1 ? "#ffc53d" : "#ff8a2b";
        return (
          <mesh key={i} position={[dir.x * d, dir.y * d - t * t * 0.2, dir.z * d]} quaternion={q} scale={[1, 1 - t * 0.7, 1]}>
            <cylinderGeometry args={[0.012, 0.012, 0.24, 5]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh>
        <sphereGeometry args={[0.13 * v, 16, 12]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.3 * v, 20, 16]} />
        <meshBasicMaterial color="#ffb43a" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <pointLight color="#ffb43a" intensity={6 * v} distance={5} />
    </group>
  );
};

/** La estrellita: base en y=0, punta en y=largo. */
const Bengala: React.FC<{ frame: number; largo?: number; grosor?: number; consumo: number; chispas: number; alambre: number; escalaChispas?: number }> = ({
  frame,
  largo = 2.6,
  grosor = 1,
  consumo,
  chispas,
  alambre,
  escalaChispas = 1,
}) => {
  const mango = largo * 0.36;
  const mezcla = (largo - mango) * (1 - consumo * 0.8);
  const punta = mango + mezcla;
  const quemado = largo - punta;
  return (
    <group>
      <mesh position={[0, largo / 2, 0]} castShadow>
        <cylinderGeometry args={[0.025 * grosor, 0.025 * grosor, largo, 12]} />
        <meshStandardMaterial color="#c9d0d8" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, mango + mezcla / 2, 0]} castShadow>
        <cylinderGeometry args={[0.075 * grosor, 0.075 * grosor, mezcla, 20]} />
        <meshStandardMaterial color="#8d8f96" roughness={0.95} />
      </mesh>
      {alambre > 0.02 && quemado > 0.05 && (
        <group position={[0, punta + quemado / 2, 0]}>
          <mesh>
            <cylinderGeometry args={[0.045 * grosor, 0.045 * grosor, quemado, 14]} />
            <meshStandardMaterial color="#ff5a1f" emissive="#ff3b00" emissiveIntensity={1.6 * alambre} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.13 * grosor, 0.13 * grosor, quemado, 16, 1, true]} />
            <meshBasicMaterial color="#ff5a1f" transparent opacity={(0.22 + 0.08 * Math.sin(frame / 4)) * alambre} depthWrite={false} />
          </mesh>
        </group>
      )}
      <group position={[0, punta, 0]}>
        <Chispas frame={frame} v={chispas} escala={escalaChispas} />
      </group>
    </group>
  );
};

/** Persona sin cara, con un brazo estirado hacia `lado`. */
const Persona: React.FC<{ escala: number; color: string; lado: number }> = ({ escala, color, lado }) => (
  <group scale={escala}>
    <mesh position={[0, 0.72, 0]} castShadow>
      <capsuleGeometry args={[0.33, 0.5, 8, 24]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    {[-0.16, 0.16].map((x) => (
      <mesh key={x} position={[x, 0.2, 0]} castShadow>
        <capsuleGeometry args={[0.11, 0.26, 6, 14]} />
        <meshStandardMaterial color="#34405c" roughness={0.6} />
      </mesh>
    ))}
    <mesh position={[0, 1.62, 0]} castShadow>
      <sphereGeometry args={[0.35, 32, 24]} />
      <meshStandardMaterial color="#f0c09a" roughness={0.5} />
    </mesh>
    <mesh position={[0, 1.72, -0.04]}>
      <sphereGeometry args={[0.375, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      <meshStandardMaterial color="#4a2f1c" roughness={0.8} />
    </mesh>
    <mesh position={[lado * 0.45, 0.98, 0.1]} rotation={[0, 0, lado * -1.25]} castShadow>
      <capsuleGeometry args={[0.09, 0.45, 6, 14]} />
      <meshStandardMaterial color="#f0c09a" roughness={0.5} />
    </mesh>
  </group>
);

const Cruz: React.FC<{ v: number; tam?: number }> = ({ v, tam = 1.6 }) =>
  v <= 0.02 ? null : (
    <group scale={1.6 - 0.6 * v}>
      {[Math.PI / 4, -Math.PI / 4].map((r) => (
        <mesh key={r} rotation={[0, 0, r]}>
          <boxGeometry args={[tam, tam * 0.11, 0.08]} />
          <meshStandardMaterial color="#ff3b3b" emissive="#ff1f1f" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );

const Chico: React.FC<{ e: EstadoEstrellita }> = ({ e }) => {
  const l = e.lejos;
  return (
    <group>
      <group position={[-0.85 - 0.35 * l, 0, 0]}>
        <Persona escala={0.92} color="#4f9be8" lado={1} />
      </group>
      {l > 0.01 && (
        <group position={[0.55 + (1 - l) * 1.6, 0, -0.2]}>
          <Persona escala={1.28} color="#e0704f" lado={1} />
        </group>
      )}
      <group position={[-0.1 + 1.25 * l, 0.72 + 0.6 * l, 0.25]} rotation={[0, 0, -0.28]}>
        <Bengala frame={e.frame} largo={2.1 - 0.5 * l} consumo={e.consumo} chispas={e.chispas * (1 - 0.35 * l)} alambre={e.alambre} />
      </group>
      <group position={[-1.2, 1.25, 0.9]}>
        <Cruz v={e.tacha} tam={1.7} />
      </group>
    </group>
  );
};

const Columnas: React.FC<{ e: EstadoEstrellita }> = ({ e }) => {
  const agua = 0.24;
  const fuego = 2.4;
  const hA = Math.max(0.03, agua * e.sube);
  const hF = Math.max(0.03, fuego * e.sube);
  return (
    <group>
      {[
        [-0.95, hA, "#4fc4ff"],
        [0.95, hF, "#ff5a2b"],
      ].map(([x, h, color]) => (
        <group key={color as string} position={[x as number, 0, 0]}>
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[1.25, 0.16, 1]} />
            <meshStandardMaterial color="#e8e2d4" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.16 + (h as number) / 2, 0]} castShadow>
            <boxGeometry args={[0.75, h as number, 0.6]} />
            <meshStandardMaterial color={color as string} emissive={color as string} emissiveIntensity={0.45} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* ollita con burbujas arriba de la columna del agua */}
      <group position={[-0.95, 0.16 + hA + 0.28, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.4, 0.36, 0.45, 40]} />
          <meshStandardMaterial color="#b9c2cc" metalness={0.9} roughness={0.25} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const t = (e.frame / 18 + az(i)) % 1;
          return (
            <mesh key={i} position={[(az(i + 2) - 0.5) * 0.6, 0.25 + t * 0.45, (az(i + 9) - 0.5) * 0.4]} scale={1 - t}>
              <sphereGeometry args={[0.07, 10, 8]} />
              <meshStandardMaterial color="#d9f3ff" />
            </mesh>
          );
        })}
      </group>
      <group position={[0.95, 0.16 + hF + 0.1, 0]}>
        <Chispas frame={e.frame} v={e.sube} escala={0.65} />
      </group>
    </group>
  );
};

/** Barrita de metal que se ablanda al rojo, con su charco. */
const Metal: React.FC<{ e: EstadoEstrellita }> = ({ e }) => {
  const d = e.derrite;
  const caliente = new THREE.Color("#c9d0d8").lerp(new THREE.Color("#ff6a1f"), d);
  return (
    <group>
      {[-1.25, 1.25].map((x) => (
        <mesh key={x} position={[x, 0.6, 0]} castShadow>
          <boxGeometry args={[0.35, 1.2, 0.6]} />
          <meshStandardMaterial color="#59606e" roughness={0.7} />
        </mesh>
      ))}
      {/* barra maciza: un tubo que se hunde en el medio */}
      <mesh castShadow>
        <tubeGeometry
          args={[
            new THREE.CatmullRomCurve3(
              Array.from({ length: 9 }, (_, i) => {
                const x = -1.45 + i * 0.3625;
                return new THREE.Vector3(x, 1.33 - Math.max(0, 1 - (x * x) / 1.1) * d * 0.65, 0);
              }),
            ),
            64,
            0.14,
            20,
          ]}
        />
        <meshStandardMaterial color={caliente} metalness={0.85} roughness={0.25} emissive="#ff3b00" emissiveIntensity={d * 0.5} />
      </mesh>
      {d > 0.3 &&
        Array.from({ length: 4 }, (_, i) => {
          const t = (e.frame / 20 + i / 4) % 1;
          return (
            <mesh key={i} position={[(i - 1.5) * 0.12, 0.55 - t * t * 0.5, 0.05]} scale={[1, 1.5, 1]}>
              <sphereGeometry args={[0.07, 12, 10]} />
              <meshStandardMaterial color="#ff8a2b" emissive="#ff4a00" emissiveIntensity={1.2} />
            </mesh>
          );
        })}
      <mesh position={[0, 0.04, 0]} scale={[d, 1, d * 0.6]}>
        <cylinderGeometry args={[0.65, 0.7, 0.07, 40]} />
        <meshStandardMaterial color="#ff7a26" emissive="#ff4a00" emissiveIntensity={0.7} metalness={0.6} roughness={0.2} />
      </mesh>
      <group position={[0, 2.45, 0]} rotation={[0, 0, Math.PI - 0.5]}>
        <Bengala frame={e.frame} largo={1.1} consumo={0} chispas={0.8} alambre={0} escalaChispas={0.7} />
      </group>
    </group>
  );
};

/** Nubecita de vapor: sprites con degradé. */
const Vapor: React.FC<{ frame: number; v: number }> = ({ frame, v }) => {
  const mapa = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(255,255,255,0.9)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  if (v <= 0.02) return null;
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const t = (frame / 36 + i / 9) % 1;
        return (
          <sprite key={i} position={[(az(i) - 0.5) * 0.7 + Math.sin(frame / 12 + i) * 0.1, t * 1.3, (az(i + 4) - 0.5) * 0.3]} scale={0.3 + t * 0.7}>
            <spriteMaterial map={mapa} transparent opacity={0.6 * (1 - t) * v} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

const Balde: React.FC<{ e: EstadoEstrellita }> = ({ e }) => {
  const y = 3.0 - 2.7 * e.cae;
  const adentro = e.cae > 0.6 ? 1 : 0;
  return (
    <group>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[1.05, 0.8, 1.5, 56, 1, true]} />
        <meshStandardMaterial color="#e0473d" roughness={0.35} side={THREE.DoubleSide} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.06, 14, 72]} />
        <meshStandardMaterial color="#ff6a5e" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.94, 0.8, 1.2, 56]} />
        <meshStandardMaterial color="#4fc4ff" transparent opacity={0.45} depthWrite={false} roughness={0.1} />
      </mesh>
      <group position={[0.15, y, 0.1]} rotation={[0, 0, -0.3]}>
        <Bengala frame={e.frame} largo={1.9} consumo={1} chispas={0} alambre={1 - adentro * 0.85} />
      </group>
      {adentro === 1 && (
        <group position={[0, 1.4, 0.2]}>
          <Vapor frame={e.frame} v={1} />
        </group>
      )}
    </group>
  );
};

const Piso: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <mesh position={[0, 0.08, 0]} receiveShadow>
      <boxGeometry args={[3.4, 0.14, 1.8]} />
      <meshStandardMaterial color="#a9713f" roughness={0.6} />
    </mesh>
    <group position={[-1.3, 0.3, 0.4]} rotation={[0, 0, -Math.PI / 2]}>
      <Bengala frame={frame} largo={2.6} consumo={1} chispas={0} alambre={1} />
    </group>
    <group position={[0, 1.6, 0]}>
      <Cruz v={1} tam={1.7} />
    </group>
  </group>
);

const Canilla: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <group position={[0.3, 2.75, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.45, 0, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 1.2, 28]} />
        <meshStandardMaterial color="#d5dde6" metalness={0.95} roughness={0.15} />
      </mesh>
      <mesh position={[-0.15, -0.2, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.14, 0.45, 28]} />
        <meshStandardMaterial color="#d5dde6" metalness={0.95} roughness={0.15} />
      </mesh>
      <mesh position={[0.45, 0.3, 0]}>
        <boxGeometry args={[0.7, 0.12, 0.16]} />
        <meshStandardMaterial color="#d5dde6" metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
    <mesh position={[0.15, 1.8, 0]}>
      <cylinderGeometry args={[0.12, 0.16, 1.4, 24, 1, true]} />
      <meshStandardMaterial color="#8fdcff" transparent opacity={0.6} depthWrite={false} />
    </mesh>
    {Array.from({ length: 22 }, (_, i) => {
      const t = (frame / 14 + i / 22) % 1;
      return (
        <mesh key={i} position={[0.15 + (az(i) - 0.5) * (0.2 + t * 1.1), 1.15 - t * t * 1.0, (az(i + 3) - 0.5) * 0.5]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#bfeaff" emissive="#4fc4ff" emissiveIntensity={0.4} />
        </mesh>
      );
    })}
    {/* mano de costado: antebrazo, palma, dedos y la zona quemada */}
    <group position={[0, 0.95, 0]}>
      <mesh position={[-1.15, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.24, 0.9, 8, 20]} />
        <meshStandardMaterial color="#eab38c" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0]} scale={[1.2, 0.45, 1]} castShadow>
        <sphereGeometry args={[0.5, 32, 24]} />
        <meshStandardMaterial color="#f0c09a" roughness={0.5} />
      </mesh>
      {[-0.3, -0.1, 0.1, 0.3].map((z) => (
        <mesh key={z} position={[0.82, -0.02, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.085, 0.45, 6, 14]} />
          <meshStandardMaterial color="#f0c09a" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0.15, 0.2, 0.05]} scale={[1, 0.3, 0.8]}>
        <sphereGeometry args={[0.22, 24, 16]} />
        <meshStandardMaterial color="#e2574c" roughness={0.5} />
      </mesh>
    </group>
  </group>
);

const Manteca: React.FC = () => (
  <group>
    <mesh position={[0, 0.3, 0]} castShadow>
      <boxGeometry args={[1.1, 0.4, 0.6]} />
      <meshStandardMaterial color="#ffd95a" roughness={0.35} />
    </mesh>
    <group position={[0, 0.4, 0.45]}>
      <Cruz v={1} tam={1.1} />
    </group>
  </group>
);

const Presencia: React.FC<{ v: number; children: React.ReactNode }> = ({ v, children }) =>
  v <= 0.01 ? null : (
    <group position={[0, -(1 - v) * 0.8, 0]} scale={0.4 + 0.6 * v}>
      {children}
    </group>
  );

export const Estrellita: React.FC<{ e: EstadoEstrellita }> = ({ e }) => (
  <group>
    <Presencia v={e.bengala}>
      <group position={[0, 0.1, 0]} rotation={[0, 0, -0.12]}>
        <Bengala frame={e.frame} largo={2.9} grosor={1.8} consumo={e.consumo} chispas={e.chispas} alambre={e.alambre} />
      </group>
    </Presencia>
    <Presencia v={e.nene}>
      <Chico e={e} />
    </Presencia>
    <Presencia v={e.columnas}>
      <Columnas e={e} />
    </Presencia>
    <Presencia v={e.metal}>
      <Metal e={e} />
    </Presencia>
    <Presencia v={e.balde}>
      <Balde e={e} />
    </Presencia>
    <Presencia v={e.piso}>
      <Piso frame={e.frame} />
    </Presencia>
    <Presencia v={e.canilla}>
      <Canilla frame={e.frame} />
    </Presencia>
    <Presencia v={e.manteca}>
      <group position={[1.1, 0, 1.0]}>
        <Manteca />
      </group>
    </Presencia>
  </group>
);
