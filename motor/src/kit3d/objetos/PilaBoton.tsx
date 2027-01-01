import React from "react";
import * as THREE from "three";

// Pila de botón: la pila grande, un juguete (robot) con su tapa de pilas atornillada, un torso en rayos X con el
// esófago, el primer plano del tejido que se quema con la corriente, un reloj de 2 horas, la puerta de la guardia
// y el frasco de gastadas en un estante alto. Todo sale del `frame`.

export type EstadoPilaBoton = {
  frame: number;
  juguete: number; // 0..1 robot de juguete
  sale: number; // 0..1 la pila sale del robot y viene al frente
  pila: number; // 0..1 pila grande sola, con moneda al lado
  torso: number; // 0..1 chico en rayos X
  baja: number; // 0..1 la pila baja por el esófago hasta trabarse
  zoom: number; // 0..1 primer plano del esófago
  corriente: number; // 0..1 arcos eléctricos y saliva
  quema: number; // 0..1 crece la quemadura
  reloj: number; // 0..1 reloj
  horas: number; // 0..1 la aguja avanza dos horas
  guardia: number; // 0..1 puerta de guardia
  tapa: number; // 0..1 parte de atrás del juguete con tapa
  tornillo: number; // 0..1 el destornillador ajusta
  frasco: number; // 0..1 gastadas en un frasco, arriba
};

const CERO: EstadoPilaBoton = {
  frame: 0, juguete: 0, sale: 0, pila: 0, torso: 0, baja: 0, zoom: 0, corriente: 0, quema: 0, reloj: 0,
  horas: 0, guardia: 0, tapa: 0, tornillo: 0, frasco: 0,
};

export const estadoPortadaPilaBoton = (): EstadoPilaBoton => ({ ...CERO, frame: 12, juguete: 1, sale: 1 });

const METAL = { color: "#dfe5ec", metalness: 0.85, roughness: 0.28 } as const;

/** Pila de botón de frente (eje hacia la cámara), radio 1. Con el signo + en relieve. */
export const Pila: React.FC<{ brillo?: number }> = ({ brillo = 0 }) => (
  <group>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[1, 1, 0.28, 56]} />
      <meshStandardMaterial {...METAL} emissive="#ff3b00" emissiveIntensity={brillo} />
    </mesh>
    <mesh position={[0, 0, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.82, 0.86, 0.08, 56]} />
      <meshStandardMaterial color="#f1f4f8" metalness={0.75} roughness={0.22} emissive="#ff3b00" emissiveIntensity={brillo} />
    </mesh>
    <mesh position={[0, 0, 0.15]}>
      <torusGeometry args={[0.94, 0.035, 10, 64]} />
      <meshStandardMaterial color="#8c97a6" metalness={0.9} roughness={0.3} />
    </mesh>
    {[0, Math.PI / 2].map((r) => (
      <mesh key={r} position={[0, 0.2, 0.23]} rotation={[0, 0, r]}>
        <boxGeometry args={[0.5, 0.1, 0.04]} />
        <meshStandardMaterial color="#3b4454" roughness={0.5} />
      </mesh>
    ))}
  </group>
);

const Robot: React.FC<{ e: EstadoPilaBoton }> = ({ e }) => (
  <group rotation={[0, Math.sin(e.frame / 30) * 0.12, 0]}>
    {[-0.45, 0.45].map((x) => (
      <mesh key={x} position={[x, 0.28, 0]} castShadow>
        <boxGeometry args={[0.5, 0.55, 0.6]} />
        <meshStandardMaterial color="#3a4766" roughness={0.5} />
      </mesh>
    ))}
    <mesh position={[0, 1.3, 0]} castShadow>
      <boxGeometry args={[1.7, 1.45, 0.95]} />
      <meshStandardMaterial color="#e0473d" roughness={0.3} />
    </mesh>
    <mesh position={[0, 1.22, 0.49]}>
      <boxGeometry args={[0.85, 0.75, 0.05]} />
      <meshStandardMaterial color="#241318" roughness={0.6} />
    </mesh>
    {[-1.07, 1.07].map((x) => (
      <mesh key={x} position={[x, 1.3, 0]} rotation={[0, 0, x * 0.18]} castShadow>
        <capsuleGeometry args={[0.17, 0.85, 8, 16]} />
        <meshStandardMaterial color="#ffc53d" roughness={0.35} />
      </mesh>
    ))}
    <mesh position={[0, 2.5, 0]} castShadow>
      <boxGeometry args={[1.25, 0.85, 0.85]} />
      <meshStandardMaterial color="#4fa8e8" roughness={0.3} />
    </mesh>
    {[-0.28, 0.28].map((x) => (
      <mesh key={x} position={[x, 2.55, 0.44]}>
        <sphereGeometry args={[0.15, 24, 16]} />
        <meshStandardMaterial color="#fff6c2" emissive="#ffd23d" emissiveIntensity={0.9} />
      </mesh>
    ))}
    <mesh position={[0, 3.08, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.35, 10]} />
      <meshStandardMaterial {...METAL} />
    </mesh>
    <mesh position={[0, 3.3, 0]}>
      <sphereGeometry args={[0.12, 20, 16]} />
      <meshStandardMaterial color="#ff5a4a" emissive="#ff2a1a" emissiveIntensity={0.5 + 0.5 * Math.sin(e.frame / 5)} />
    </mesh>
    {/* la pila: primero en su hueco, después salta al frente */}
    <group position={[0, 1.22 + 0.15 * e.sale, 0.56 + 1.6 * e.sale]} rotation={[0, Math.sin(e.frame / 14) * 0.35 * e.sale, 0]} scale={0.3 + 0.48 * e.sale}>
      <Pila brillo={0.12 * e.sale * (1 + Math.sin(e.frame / 5))} />
    </group>
  </group>
);

const Sola: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <group position={[-0.65, 2.0, 0]} rotation={[0, Math.sin(frame / 18) * 0.5, 0]} scale={1.05}>
      <Pila />
    </group>
    {/* moneda para comparar */}
    <group position={[1.15, 1.35, 0.2]} rotation={[0, Math.sin(frame / 18 + 1) * 0.4, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.16, 56]} />
        <meshStandardMaterial color="#d9a93a" metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <torusGeometry args={[0.56, 0.035, 10, 64]} />
        <meshStandardMaterial color="#a97d1f" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  </group>
);

const TUBO = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 2.35, 0.25),
  new THREE.Vector3(0, 1.9, 0.25),
  new THREE.Vector3(0.04, 1.4, 0.25),
  new THREE.Vector3(0.08, 0.95, 0.25),
  new THREE.Vector3(0.3, 0.65, 0.25),
]);

const Torso: React.FC<{ e: EstadoPilaBoton }> = ({ e }) => {
  const p = TUBO.getPoint(Math.min(0.5, e.baja * 0.5));
  const trabada = e.baja > 0.97;
  const piel = <meshStandardMaterial color="#7fb8ff" transparent opacity={0.2} depthWrite={false} roughness={0.2} />;
  return (
    <group>
      <mesh position={[0, 2.95, 0]}>
        <sphereGeometry args={[0.72, 40, 32]} />
        {piel}
      </mesh>
      <mesh position={[0, 1.15, 0]} scale={[1.25, 1, 0.75]}>
        <capsuleGeometry args={[0.85, 0.85, 12, 32]} />
        {piel}
      </mesh>
      <mesh>
        <tubeGeometry args={[TUBO, 48, 0.13, 20]} />
        <meshStandardMaterial color="#ff9b8a" transparent opacity={0.6} depthWrite={false} roughness={0.4} />
      </mesh>
      <mesh position={[0.48, 0.52, 0.25]} scale={[1.35, 1, 0.7]}>
        <sphereGeometry args={[0.33, 28, 20]} />
        <meshStandardMaterial color="#ff9b8a" transparent opacity={0.6} depthWrite={false} />
      </mesh>
      <group position={[p.x, p.y, 0.45]} scale={0.25}>
        <Pila brillo={trabada ? 0.5 + 0.4 * Math.sin(e.frame / 4) : 0} />
      </group>
      {trabada && (
        <mesh position={[p.x, p.y, 0.4]} scale={1 + 0.15 * Math.sin(e.frame / 4)}>
          <torusGeometry args={[0.42, 0.04, 10, 48]} />
          <meshBasicMaterial color="#ff4d4d" toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

/** Corte del esófago: dos paredes, la pila en el medio, saliva, arcos y la zona quemada que crece. */
const Zoom: React.FC<{ e: EstadoPilaBoton }> = ({ e }) => {
  const q = e.quema;
  return (
    <group position={[0, 1.8, 0]}>
      {[-1, 1].map((l) => (
        <group key={l} position={[l * 1.45, 0, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.45, 2.6, 12, 32]} />
            <meshStandardMaterial color="#f08a80" roughness={0.45} />
          </mesh>
          <mesh position={[-l * 0.36, 0, 0.18]} scale={[0.35, 0.3 + 1.2 * q, 0.9]}>
            <sphereGeometry args={[0.55, 32, 24]} />
            <meshStandardMaterial color={new THREE.Color("#f08a80").lerp(new THREE.Color("#3a1210"), q)} roughness={0.8} emissive="#ff2a00" emissiveIntensity={0.25 * q} />
          </mesh>
        </group>
      ))}
      <group scale={0.92}>
        <Pila brillo={0.35 * q} />
      </group>
      {/* saliva */}
      {e.corriente > 0.02 &&
        Array.from({ length: 16 }, (_, i) => {
          const t = (e.frame / 40 + i / 16) % 1;
          return (
            <mesh key={i} position={[(i % 2 ? 1 : -1) * (0.9 + 0.12 * Math.sin(i * 7)), 1.5 - t * 2.9, 0.4]} scale={[1, 1.4, 1]}>
              <sphereGeometry args={[0.07 * e.corriente, 12, 10]} />
              <meshStandardMaterial color="#aee8ff" emissive="#4fc4ff" emissiveIntensity={0.5} transparent opacity={0.85} />
            </mesh>
          );
        })}
      {/* arcos de corriente de la pila a las paredes */}
      {e.corriente > 0.02 &&
        Array.from({ length: 6 }, (_, i) => {
          const lado = i % 2 ? 1 : -1;
          const y = (Math.floor(i / 2) - 1) * 0.5;
          const s = Math.floor(e.frame / 3) + i * 5;
          const pts = Array.from({ length: 5 }, (_, j) => {
            const u = j / 4;
            const ruido = j === 0 || j === 4 ? 0 : Math.sin(s * 12.9 + j * 78.2) * 0.14;
            return new THREE.Vector3(lado * (0.75 + 0.35 * u), y + ruido, 0.35);
          });
          return (
            <mesh key={i}>
              <tubeGeometry args={[new THREE.CatmullRomCurve3(pts), 16, 0.03 * e.corriente, 6]} />
              <meshBasicMaterial color="#fff27a" toneMapped={false} />
            </mesh>
          );
        })}
    </group>
  );
};

const Reloj: React.FC<{ e: EstadoPilaBoton }> = ({ e }) => (
  <group>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.62, 0.62, 0.14, 48]} />
      <meshStandardMaterial color="#f5f1e6" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0, 0.08]}>
      <torusGeometry args={[0.62, 0.06, 12, 64]} />
      <meshStandardMaterial color="#ff5a4a" roughness={0.3} />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => (
      <mesh key={i} position={[Math.sin((i * Math.PI) / 6) * 0.48, Math.cos((i * Math.PI) / 6) * 0.48, 0.09]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#2b3242" />
      </mesh>
    ))}
    <group position={[0, 0, 0.11]} rotation={[0, 0, -(e.horas * Math.PI) / 3]}>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.08, 0.34, 0.03]} />
        <meshStandardMaterial color="#1f2533" />
      </mesh>
    </group>
    <group position={[0, 0, 0.13]} rotation={[0, 0, -e.horas * Math.PI * 4]}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.045, 0.46, 0.03]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
    </group>
  </group>
);

/** Entrada de guardia: fachada, puertas y cartel con una H. */
const Guardia: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <mesh position={[0, 1.45, -0.3]} castShadow>
      <boxGeometry args={[3.2, 2.9, 0.5]} />
      <meshStandardMaterial color="#e9eef5" roughness={0.6} />
    </mesh>
    {[-0.48, 0.48].map((x) => (
      <mesh key={x} position={[x, 0.85, 0]}>
        <boxGeometry args={[0.9, 1.7, 0.08]} />
        <meshStandardMaterial color="#7fd0ff" emissive="#2f8fd0" emissiveIntensity={0.55} roughness={0.15} />
      </mesh>
    ))}
    <group position={[0, 2.35, 0.05]} scale={1 + 0.06 * Math.sin(frame / 5)}>
      <mesh>
        <boxGeometry args={[0.95, 0.95, 0.1]} />
        <meshStandardMaterial color="#1f6fe0" emissive="#1f6fe0" emissiveIntensity={0.5} />
      </mesh>
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, 0, 0.07]}>
          <boxGeometry args={[0.13, 0.62, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.07]}>
        <boxGeometry args={[0.4, 0.13, 0.04]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  </group>
);

/** Espalda del juguete: tapa de pilas con tornillo y destornillador que gira. */
const Tapa: React.FC<{ e: EstadoPilaBoton }> = ({ e }) => (
  <group position={[0, 1.6, 0]}>
    <mesh castShadow>
      <boxGeometry args={[2.6, 2.6, 0.7]} />
      <meshStandardMaterial color="#e0473d" roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.15, 0.4]}>
      <boxGeometry args={[1.5, 1.3, 0.12]} />
      <meshStandardMaterial color="#b9352d" roughness={0.4} />
    </mesh>
    <group position={[0, -0.6, 0.5]} rotation={[0, 0, e.tornillo * Math.PI * 4]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.1, 28]} />
        <meshStandardMaterial {...METAL} />
      </mesh>
      {[0, Math.PI / 2].map((r) => (
        <mesh key={r} position={[0, 0, 0.06]} rotation={[0, 0, r]}>
          <boxGeometry args={[0.24, 0.05, 0.02]} />
          <meshStandardMaterial color="#2b3242" />
        </mesh>
      ))}
    </group>
    <group position={[0, -0.6, 0.62 + (1 - Math.min(1, e.tornillo * 4)) * 1.2]} rotation={[0.35, 0.55, 0]}>
      <group rotation={[0, 0, e.tornillo * Math.PI * 4]}>
        <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.8, 14]} />
          <meshStandardMaterial {...METAL} />
        </mesh>
        <mesh position={[0, 0, 1.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.75, 8]} />
          <meshStandardMaterial color="#ffc53d" roughness={0.35} />
        </mesh>
      </group>
    </group>
  </group>
);

/** Frasco cerrado con pilas gastadas, sobre un estante alto. */
const Frasco: React.FC<{ frame: number }> = ({ frame }) => (
  <group position={[0, 1.2, 0]}>
    <mesh position={[0, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[3.4, 0.18, 1.3]} />
      <meshStandardMaterial color="#a9713f" roughness={0.6} />
    </mesh>
    {[
      [-0.3, 0.38, 0.1],
      [0.35, 0.36, -0.1],
      [0.05, 0.8, 0.05],
      [-0.2, 1.1, 0],
    ].map(([x, y, z], i) => (
      <group key={i} position={[x, y, z]} rotation={[0.2 * i, Math.sin(frame / 25 + i) * 0.3, i]} scale={0.3}>
        <Pila />
      </group>
    ))}
    <mesh position={[0, 0.86, 0]}>
      <cylinderGeometry args={[0.85, 0.85, 1.55, 48, 1, true]} />
      <meshStandardMaterial color="#bfe6ff" transparent opacity={0.25} depthWrite={false} roughness={0.05} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.74, 0]} castShadow>
      <cylinderGeometry args={[0.9, 0.9, 0.22, 48]} />
      <meshStandardMaterial color="#ffc53d" roughness={0.3} />
    </mesh>
  </group>
);

const Presencia: React.FC<{ v: number; children: React.ReactNode }> = ({ v, children }) =>
  v <= 0.01 ? null : (
    <group position={[0, -(1 - v) * 0.8, 0]} scale={0.4 + 0.6 * v}>
      {children}
    </group>
  );

export const PilaBoton: React.FC<{ e: EstadoPilaBoton }> = ({ e }) => (
  <group>
    <Presencia v={e.juguete}>
      <Robot e={e} />
    </Presencia>
    <Presencia v={e.pila}>
      <Sola frame={e.frame} />
    </Presencia>
    <Presencia v={e.torso}>
      <Torso e={e} />
    </Presencia>
    <Presencia v={e.zoom}>
      <Zoom e={e} />
    </Presencia>
    <Presencia v={e.reloj}>
      <group position={[1.35, 2.75, 0.8]}>
        <Reloj e={e} />
      </group>
    </Presencia>
    <Presencia v={e.guardia}>
      <Guardia frame={e.frame} />
    </Presencia>
    <Presencia v={e.tapa}>
      <Tapa e={e} />
    </Presencia>
    <Presencia v={e.frasco}>
      <Frasco frame={e.frame} />
    </Presencia>
  </group>
);
