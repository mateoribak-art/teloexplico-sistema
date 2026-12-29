import React, { useMemo } from "react";
import * as THREE from "three";

// El orden de las bebidas: dos grupos (chopp + copa de vino) que intercambian el orden, un medidor de resaca
// por grupo, una cabeza dolorida, la fila de vasos que suma cantidad, y llaves tachadas. Todo sale del estado.
// Ocupa de y = -1,3 a y = 2,6 y de x = -2,8 a x = 2,8.

export type EstadoOrden = {
  frame: number;
  cabeza: number; // 0..1 cabeza con resaca (abajo, centrada)
  grupos: number; // 0..1 los dos pares de vasos
  orden: number; // 0..1 grupo A: cerveza primero (izquierda). Siempre el grupo B va al revés
  cambio: number; // 0..1 los dos grupos dan vuelta el orden
  medidores: number; // 0..1 aparecen los medidores de resaca
  nivel: number; // 0..1 altura (la misma en los dos)
  igual: number; // 0..1 signo igual entre los medidores
  cantidad: number; // 0..5 vasos en fila
  llaves: number; // 0..1
  tachado: number; // 0..1
  duelo: number; // 0..1 chopp contra copa, grandes
};

const v = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

const Vidrio: React.FC<{ geo: THREE.BufferGeometry }> = ({ geo }) => (
  <mesh geometry={geo}>
    <meshStandardMaterial color="#cfe6f5" transparent opacity={0.28} roughness={0.08} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>
);

const Chopp: React.FC = () => {
  const vidrio = useMemo(() => new THREE.LatheGeometry(v([[0, 0], [0.42, 0], [0.46, 1.2], [0.43, 1.2]]), 36), []);
  return (
    <group>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.41, 0.38, 0.96, 32]} />
        <meshStandardMaterial color="#f0a814" emissive="#c07800" emissiveIntensity={0.3} roughness={0.3} envMapIntensity={0.3} />
      </mesh>
      {[[-0.22, 0.05], [0.02, 0.2], [0.24, 0.02], [0, -0.2], [0.18, -0.12], [-0.18, -0.14]].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.08 + (i % 2) * 0.07, z]}>
          <sphereGeometry args={[0.21, 18, 14]} />
          <meshStandardMaterial color="#fdf8ec" roughness={0.9} />
        </mesh>
      ))}
      <Vidrio geo={vidrio} />
      <mesh position={[0.46, 0.62, 0]}>
        <torusGeometry args={[0.27, 0.07, 12, 28]} />
        <meshStandardMaterial color="#dbe9f5" transparent opacity={0.7} roughness={0.1} />
      </mesh>
    </group>
  );
};

const Vino: React.FC = () => {
  const vidrio = useMemo(
    () => new THREE.LatheGeometry(v([[0, 0], [0.38, 0], [0.38, 0.06], [0.07, 0.12], [0.06, 0.62], [0.3, 0.78], [0.46, 1.12], [0.4, 1.55], [0.38, 1.55]]), 36),
    []
  );
  const liquido = useMemo(() => new THREE.LatheGeometry(v([[0, 0.72], [0.27, 0.81], [0.42, 1.12], [0.41, 1.22], [0, 1.22]]), 36), []);
  return (
    <group>
      <mesh geometry={liquido}>
        <meshStandardMaterial color="#f3e08a" emissive="#b59a28" emissiveIntensity={0.35} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>
      <Vidrio geo={vidrio} />
    </group>
  );
};

// a = 0: chopp a la izquierda (primero); a = 1: copa a la izquierda. Se cruzan en arco.
const Par: React.FC<{ x: number; a: number }> = ({ x, a }) => {
  const t = a * a * (3 - 2 * a);
  const arco = Math.sin(Math.PI * t);
  return (
    <group position={[x, 1.0, 0]}>
      <group position={[-0.6 + 1.1 * t, 0.45 * arco, 0.5 * arco]} scale={0.95}>
        <Chopp />
      </group>
      <group position={[0.55 - 1.1 * t, -0.2 * arco, -0.5 * arco]} scale={0.95}>
        <Vino />
      </group>
    </group>
  );
};

const Medidor: React.FC<{ x: number; nivel: number; esc: number; alto?: number; y?: number }> = ({ x, nivel, esc, alto = 1.8, y = -0.3 }) => (
  <group position={[x, y, 0]} scale={esc}>
    <mesh>
      <boxGeometry args={[0.7, alto, 0.3]} />
      <meshStandardMaterial color="#dfe8f5" transparent opacity={0.16} depthWrite={false} />
    </mesh>
    <mesh position={[0, -alto / 2 + (alto * 0.96 * nivel) / 2, 0]}>
      <boxGeometry args={[0.55, Math.max(0.02, alto * 0.96 * nivel), 0.34]} />
      <meshStandardMaterial color="#d11a10" emissive="#d11a10" emissiveIntensity={0.15} roughness={0.7} envMapIntensity={0.3} />
    </mesh>
    {[-alto / 2, alto / 2].map((py) => (
      <mesh key={py} position={[0, py, 0]}>
        <boxGeometry args={[0.84, 0.1, 0.4]} />
        <meshStandardMaterial color="#c7d2de" metalness={0.7} roughness={0.3} />
      </mesh>
    ))}
  </group>
);

const Cabeza: React.FC<{ frame: number; op: number }> = ({ frame, op }) => (
  <group position={[0, -0.35, 0]} scale={op}>
    <mesh>
      <sphereGeometry args={[0.9, 40, 32]} />
      <meshStandardMaterial color="#d9b08c" roughness={0.6} />
    </mesh>
    {[-0.3, 0.3].map((x) =>
      [1, -1].map((s) => (
        <mesh key={`${x}${s}`} position={[x, 0.12, 0.88]} rotation={[0, 0, (s * Math.PI) / 4]}>
          <boxGeometry args={[0.3, 0.06, 0.05]} />
          <meshBasicMaterial color="#20242e" />
        </mesh>
      ))
    )}
    <mesh position={[0, -0.35, 0.84]}>
      <torusGeometry args={[0.2, 0.04, 10, 24, Math.PI]} />
      <meshStandardMaterial color="#7a3a30" />
    </mesh>
    {/* bolsa de hielo */}
    <mesh position={[0.15, 0.9, 0.2]} scale={[1, 0.5, 0.9]} rotation={[0, 0, -0.2]}>
      <sphereGeometry args={[0.55, 28, 20]} />
      <meshStandardMaterial color="#4f9be8" roughness={0.45} />
    </mesh>
    {/* puntadas de dolor */}
    {[-1, 1].map((s) =>
      [0, 1, 2].map((i) => {
        const latido = 1 + 0.25 * Math.sin(frame / 4 + i);
        const a = 0.15 + i * 0.4;
        return (
          <mesh key={`${s}${i}`} position={[s * Math.cos(a) * 1.3 * latido, Math.sin(a) * 1.3 * latido - 0.1, 0.3]} rotation={[0, 0, s * a]}>
            <boxGeometry args={[0.36, 0.09, 0.09]} />
            <meshBasicMaterial color="#ff5a44" />
          </mesh>
        );
      })
    )}
  </group>
);

const Llaves: React.FC<{ op: number; tachado: number }> = ({ op, tachado }) => (
  <group position={[0, 0.9, 0.8]} scale={1.7 * op}>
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
          <boxGeometry args={[0.15, 1.8, 0.08]} />
          <meshBasicMaterial color="#ff4a3c" />
        </mesh>
      ))}
  </group>
);

export const BeberOrden: React.FC<{ e: EstadoOrden }> = ({ e }) => {
  const n = Math.min(5, e.cantidad);
  return (
    <group>
      {e.cabeza > 0.01 && (
        <group>
          <Cabeza frame={e.frame} op={e.cabeza} />
          <group position={[-0.95, 1.05, 0]} scale={e.cabeza}>
            <Chopp />
          </group>
          <group position={[0.95, 0.95, 0]} scale={e.cabeza}>
            <Vino />
          </group>
        </group>
      )}
      {e.grupos > 0.01 && (
        <group scale={e.grupos}>
          <Par x={-1.45} a={e.orden * e.cambio} />
          <Par x={1.45} a={1 - e.cambio} />
          <mesh position={[0, 1.2, -0.3]}>
            <boxGeometry args={[0.04, 2.4, 0.04]} />
            <meshBasicMaterial color="#5d6b86" />
          </mesh>
        </group>
      )}
      {e.medidores > 0.01 && (
        <group>
          <Medidor x={-1.45} nivel={e.nivel} esc={e.medidores} />
          <Medidor x={1.45} nivel={e.nivel} esc={e.medidores} />
        </group>
      )}
      {e.igual > 0.01 &&
        [0.18, -0.18].map((y) => (
          <mesh key={y} position={[0, -0.3 + y, 0.2]} scale={e.igual}>
            <boxGeometry args={[0.8, 0.18, 0.18]} />
            <meshStandardMaterial color="#ffc53d" emissive="#ffc53d" emissiveIntensity={0.3} />
          </mesh>
        ))}
      {n > 0.01 && (
        <group>
          {[0, 1, 2, 3, 4].map((i) => {
            const s = Math.max(0, Math.min(1, n - i));
            return s > 0.01 ? (
              <group key={i} position={[-2.2 + i * 1.1, 1.1, 0]} scale={0.9 * s}>
                {i % 2 ? <Vino /> : <Chopp />}
              </group>
            ) : null;
          })}
          <Medidor x={0} y={-0.1} alto={1.9} nivel={n / 5} esc={1} />
        </group>
      )}
      {e.llaves > 0.01 && <Llaves op={e.llaves} tachado={e.tachado} />}
      {e.duelo > 0.01 && (
        <group scale={e.duelo}>
          <group position={[-1.35, -0.4 + 0.12 * Math.sin(e.frame / 9), 0]} scale={1.8}>
            <Chopp />
          </group>
          <group position={[1.35, -0.55 - 0.12 * Math.sin(e.frame / 9), 0]} scale={1.8}>
            <Vino />
          </group>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaOrden = (): EstadoOrden => ({
  frame: 8,
  cabeza: 1,
  grupos: 0,
  orden: 0,
  cambio: 0,
  medidores: 0,
  nivel: 0,
  igual: 0,
  cantidad: 0,
  llaves: 0,
  tachado: 0,
  duelo: 0,
});
