import React from "react";
import * as THREE from "three";
import { random, useCurrentFrame } from "remotion";
import { Meteoro } from "../cielo";

// Radiante de una lluvia de meteoros sobre un horizonte: el punto del que "salen" las estrellas fugaces
// sube por el cielo durante la noche. Con el punto bajo, la mitad de las estelas queda detrás de la loma;
// con el punto alto se ven para todos lados. Más una persona acostada mirando y un celular que se apaga.

export type EstadoRadiante = {
  altura: number; // 0 = bajo, pegado al horizonte (hora de dormir); 1 = alto (antes del amanecer)
  meteoros: number; // 0..1 cuántas estelas
  marca: number; // 0..1 visibilidad del punto radiante y su recorrido
  nubes: number; // 0..1
};

type V3 = [number, number, number];

/** posición del radiante según la altura (arco desde abajo a la izquierda). */
export const posRadiante = (a: number): V3 => [-1.6 + 1.9 * a, 0.4 + 2.4 * Math.sin((a * Math.PI) / 2), -0.5];

const Loma: React.FC = () => (
  <group>
    <mesh position={[0, -16, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[16, 16, 0.5, 160]} />
      <meshBasicMaterial color="#0a1122" />
    </mesh>
    {/* borde de la loma, apenas iluminado */}
    <mesh position={[0, -16, 0.7]}>
      <torusGeometry args={[16, 0.035, 8, 400]} />
      <meshBasicMaterial color="#3d5a8c" />
    </mesh>
  </group>
);

const Marca: React.FC<{ altura: number; v: number; frame: number }> = ({ altura, v, frame }) => {
  if (v <= 0.01) return null;
  const p = posRadiante(altura);
  const pulso = 1 + 0.08 * Math.sin(frame / 6);
  return (
    <group>
      {Array.from({ length: 22 }).map((_, i) => (
        <mesh key={i} position={posRadiante(i / 21)}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshBasicMaterial color="#9fc0ff" transparent opacity={0.55 * v} depthWrite={false} />
        </mesh>
      ))}
      <group position={p} scale={pulso}>
        <mesh>
          <torusGeometry args={[0.34, 0.035, 10, 48]} />
          <meshBasicMaterial color="#FFC53D" transparent opacity={v} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color="#fff4d6" transparent opacity={v} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.55, 20, 20]} />
          <meshBasicMaterial color="#FFC53D" transparent opacity={0.16 * v} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};

const Estelas: React.FC<{ altura: number; intensidad: number; frame: number }> = ({ altura, intensidad, frame }) => {
  const c = posRadiante(altura);
  const cantidad = Math.round(22 * intensidad);
  return (
    <>
      {Array.from({ length: cantidad }).map((_, i) => {
        const vida = 16 + random(`rad-v${i}`) * 10;
        const ciclo = vida + 10 + random(`rad-c${i}`) * 22;
        const age = (frame + random(`rad-t${i}`) * ciclo) % ciclo;
        if (age > vida) return null;
        const p = age / vida;
        const ang = (i * 2.39996) % (Math.PI * 2);
        const dir: V3 = [Math.cos(ang), Math.sin(ang), 0];
        const d = 0.7 + p * (1.6 + random(`rad-s${i}`) * 1.4);
        const cabeza: V3 = [c[0] + dir[0] * d, c[1] + dir[1] * d, c[2]];
        return <Meteoro key={i} cabeza={cabeza} dir={dir} largo={0.55 + p * 0.5} grosor={0.04} brillo={Math.sin(Math.PI * p)} />;
      })}
    </>
  );
};

const Nubes: React.FC<{ v: number }> = ({ v }) => {
  if (v <= 0.01) return null;
  const bolas: [number, number, number][] = [
    [-1.1, 0, 0.75], [-0.35, 0.28, 0.95], [0.5, 0.05, 0.8], [1.15, -0.1, 0.55], [0.05, -0.15, 0.8],
  ];
  const grupo = (x: number, y: number, e: number, key: string) => (
    <group key={key} position={[x, y, 0.6]} scale={e}>
      {bolas.map(([bx, by, r], i) => (
        <mesh key={i} position={[bx, by, 0]} scale={[r, r * 0.72, r * 0.6]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color="#6d7891" roughness={1} transparent opacity={0.93 * v} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
  return (
    <>
      {grupo(-4.6 + 3.7 * v, 2.2, 1, "a")}
      {grupo(5.0 - 3.9 * v, 0.9, 0.85, "b")}
    </>
  );
};

/** persona acostada boca arriba sobre una manta, mirando el cielo. */
export const Observador: React.FC<{ escala?: number }> = ({ escala = 1 }) => (
  <group scale={escala}>
    <mesh position={[0, -0.2, 0]}>
      <boxGeometry args={[2.3, 0.14, 0.7]} />
      <meshStandardMaterial color="#b8443c" roughness={1} />
    </mesh>
    {/* cuerpo abrigado */}
    <mesh position={[0.05, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.24, 0.8, 8, 20]} />
      <meshStandardMaterial color="#3f79c9" roughness={0.8} />
    </mesh>
    {/* piernas */}
    <mesh position={[0.78, 0.02, 0.08]} rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.13, 0.5, 6, 16]} />
      <meshStandardMaterial color="#39435e" roughness={0.9} />
    </mesh>
    {/* cabeza con gorro */}
    <mesh position={[-0.78, 0.14, 0]}>
      <sphereGeometry args={[0.27, 24, 24]} />
      <meshStandardMaterial color="#e0a87e" roughness={0.8} />
    </mesh>
    <mesh position={[-0.86, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
      <sphereGeometry args={[0.285, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#FFC53D" roughness={0.9} />
    </mesh>
  </group>
);

/** celular: `brillo` 1 = pantalla encendida, 0 = apagado; `tachado` muestra la barra roja. */
export const CelularApagable: React.FC<{ brillo: number; tachado: number }> = ({ brillo, tachado }) => (
  <group>
    <mesh>
      <boxGeometry args={[0.8, 1.5, 0.1]} />
      <meshStandardMaterial color="#2a3248" roughness={0.4} metalness={0.4} />
    </mesh>
    <mesh position={[0, 0, 0.056]}>
      <planeGeometry args={[0.68, 1.34]} />
      <meshBasicMaterial color={new THREE.Color("#05070d").lerp(new THREE.Color("#e8f2ff"), brillo)} />
    </mesh>
    <mesh position={[0, 0, 0.2]} scale={[1, 1.5, 0.4]}>
      <sphereGeometry args={[0.75, 20, 20]} />
      <meshBasicMaterial color="#9cc8ff" transparent opacity={0.2 * brillo} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
    {tachado > 0.01 && (
      <mesh position={[0, 0, 0.35]} rotation={[0, 0, -0.75]} scale={[tachado, 1, 1]}>
        <boxGeometry args={[1.8, 0.14, 0.05]} />
        <meshBasicMaterial color="#FF4D4D" />
      </mesh>
    )}
  </group>
);

export const CieloRadiante: React.FC<{ estado: EstadoRadiante }> = ({ estado }) => {
  const frame = useCurrentFrame();
  return (
    <group>
      <Estelas altura={estado.altura} intensidad={estado.meteoros} frame={frame} />
      <Marca altura={estado.altura} v={estado.marca} frame={frame} />
      <Nubes v={estado.nubes} />
      <Loma />
    </group>
  );
};
