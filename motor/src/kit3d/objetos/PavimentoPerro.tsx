import React from "react";

// Una losa de asfalto con un perro parado de costado (a la izquierda, mira a +x), un sol arriba y, a la derecha,
// el dorso de una mano que baja a apoyarse sobre el asfalto. Un parche de pasto se desliza al centro al final.
// Todo sale del frame. Piso en y = 0, asfalto en z = 0 (ancho 10, profundidad 5).

export type EstadoPavimentoPerro = {
  frame: number;
  calor: number; // 0..1 el asfalto se pone naranja
  sol: number; // 0..1 aparece el sol
  mano: number; // 0..1 la mano baja y se apoya
  patas: number; // 0..1 las patas se ponen rojas y el perro levanta una
  pasto: number; // 0..1 entra el parche de pasto
};

const mezcla = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

const Elipse: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; rough?: number }> = ({ p, s, c, r, rough = 0.85 }) => (
  <mesh position={p} scale={s} rotation={r} castShadow>
    <sphereGeometry args={[1, 28, 20]} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);

const Pata: React.FC<{ x: number; z: number; rojo: number; alza?: number }> = ({ x, z, rojo, alza = 0 }) => (
  <group position={[x, 0.95, z]} rotation={[0, 0, alza * 0.9]}>
    <mesh position={[0, -0.45, 0]} castShadow>
      <cylinderGeometry args={[0.15, 0.17, 0.9, 16]} />
      <meshStandardMaterial color="#c9955a" roughness={0.85} />
    </mesh>
    <Elipse p={[0.05, -0.9, 0]} s={[0.26, 0.12, 0.2]} c={mezcla([241, 220, 184], [255, 70, 50], rojo)} />
  </group>
);

export const PavimentoPerro: React.FC<{ e: EstadoPavimentoPerro }> = ({ e }) => {
  const f = e.frame;
  const colorAsfalto = mezcla([48, 50, 58], [214, 96, 40], e.calor);
  const brillo = 0.55 * e.calor;
  const cola = Math.sin(f / 5) * 0.35 * (1 - e.patas);
  const salto = e.patas * Math.abs(Math.sin(f / 6)) * 0.1;
  const manoY = 0.1 + 3.0 * (1 - e.mano);
  const sp = (t: number) => Math.max(0.0001, t);
  return (
    <group>
      {/* losa de asfalto */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[10, 0.3, 5]} />
        <meshStandardMaterial color={colorAsfalto} emissive={colorAsfalto} emissiveIntensity={brillo} roughness={0.95} />
      </mesh>
      {/* piedritas del asfalto */}
      {[-4, -2.9, -1.4, 0.3, 1.7, 3.1, 4.2].map((x, i) => (
        <mesh key={i} position={[x, 0.01, ((i * 37) % 9) / 3 - 1.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.07 + (i % 3) * 0.03, 8]} />
          <meshStandardMaterial color="#7d7f88" roughness={0.9} />
        </mesh>
      ))}

      {/* ondas de calor */}
      {e.calor > 0.05 &&
        [0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-2.5 + i * 1.7, 0.7 + ((f / 28 + i * 0.3) % 1) * 1.1, 0.5]} rotation={[0, 0, Math.sin(f / 7 + i) * 0.2]}>
            <planeGeometry args={[0.9, 0.08]} />
            <meshBasicMaterial color="#ffb070" transparent opacity={0.35 * e.calor * (1 - ((f / 28 + i * 0.3) % 1))} />
          </mesh>
        ))}

      {/* perro de costado, mira a +x */}
      <group position={[-1.5, salto, 0]} scale={0.75}>
        <Elipse p={[0, 1.55, 0]} s={[1.15, 0.6, 0.55]} c="#c9955a" />
        <Elipse p={[-0.2, 1.38, 0.38]} s={[0.7, 0.3, 0.25]} c="#f1dcb8" />
        <Pata x={-0.65} z={0.25} rojo={e.patas} />
        <Pata x={-0.65} z={-0.25} rojo={e.patas} />
        <Pata x={0.7} z={0.25} rojo={e.patas} alza={e.patas} />
        <Pata x={0.7} z={-0.25} rojo={e.patas} />
        {/* cola */}
        <group position={[-1.1, 1.75, 0]} rotation={[0, 0, 0.6 + cola]}>
          <Elipse p={[-0.3, 0.1, 0]} s={[0.5, 0.11, 0.11]} c="#b07a42" />
        </group>
        {/* cabeza */}
        <group position={[1.15, 2.1, 0]} rotation={[0, 0, -0.1]}>
          <Elipse p={[0, 0, 0]} s={[0.55, 0.5, 0.48]} c="#c9955a" />
          <Elipse p={[0.5, -0.12, 0]} s={[0.35, 0.24, 0.26]} c="#f1dcb8" />
          <Elipse p={[0.82, -0.04, 0]} s={[0.1, 0.09, 0.1]} c="#1b1b22" rough={0.3} />
          <Elipse p={[0.15, 0.13, 0.4]} s={[0.09, 0.1, 0.05]} c="#1b1b22" rough={0.2} />
          <Elipse p={[0.15, 0.13, -0.4]} s={[0.09, 0.1, 0.05]} c="#1b1b22" rough={0.2} />
          <Elipse p={[-0.2, -0.05, 0.4]} s={[0.22, 0.4, 0.12]} c="#8c5a2b" r={[0, 0, 0.2]} />
          <Elipse p={[-0.2, -0.05, -0.4]} s={[0.22, 0.4, 0.12]} c="#8c5a2b" r={[0, 0, 0.2]} />
          <Elipse p={[0.55, -0.36 - 0.1 * e.patas, 0]} s={[0.1, 0.1 + 0.12 * e.patas, 0.07]} c="#ef7b8c" />
        </group>
      </group>

      {/* sol */}
      {e.sol > 0.01 && (
        <group position={[-3.2, 5.6, -2]} scale={sp(e.sol)}>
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

      {/* dorso de la mano (mira hacia arriba), baja hasta apoyarse */}
      <group position={[1.7, manoY, 0.3]} rotation={[0.05, -0.2, 0]} scale={e.mano < 0.02 ? 0.0001 : 0.65}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.28, 1.5]} />
          <meshStandardMaterial color="#e8b48c" roughness={0.6} />
        </mesh>
        {[-0.54, -0.18, 0.18, 0.54].map((z, i) => (
          <mesh key={i} position={[1.0 + (i === 1 || i === 2 ? 0.1 : 0), 0, z]} castShadow>
            <boxGeometry args={[0.9 + (i === 1 || i === 2 ? 0.2 : 0), 0.24, 0.3]} />
            <meshStandardMaterial color="#e8b48c" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[-0.2, 0, 0.95]} rotation={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.9, 0.24, 0.3]} />
          <meshStandardMaterial color="#e8b48c" roughness={0.6} />
        </mesh>
        <mesh position={[-1.1, 0, 0]} castShadow>
          <boxGeometry args={[0.8, 0.26, 1.2]} />
          <meshStandardMaterial color="#e8b48c" roughness={0.6} />
        </mesh>
      </group>

      {/* parche de pasto */}
      {e.pasto > 0.01 && (
        <group position={[0.2 + (1 - e.pasto) * 4, 0.12, 1.7]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.24, 1.4]} />
            <meshStandardMaterial color="#3f9a43" roughness={0.9} />
          </mesh>
          {Array.from({ length: 22 }).map((_, i) => (
            <mesh key={i} position={[-1.45 + (i % 11) * 0.29, 0.25, (i < 11 ? -0.3 : 0.3)]} rotation={[0, 0, ((i % 5) - 2) * 0.12]}>
              <coneGeometry args={[0.05, 0.28, 5]} />
              <meshStandardMaterial color="#58bd4f" roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const estadoPortadaPavimentoPerro = (): EstadoPavimentoPerro => ({ frame: 40, calor: 1, sol: 1, mano: 0.6, patas: 1, pasto: 0 });
