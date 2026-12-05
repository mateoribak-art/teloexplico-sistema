import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Pan dulce (panettone) alto y cilíndrico sobre una tabla, con frutas abrillantadas, una porción cortada
// y una ruta que une dos marcas (Milán a la izquierda, Buenos Aires a la derecha) con un puntito que viaja.
// Todo sale del frame: sin useFrame.

export type EstadoPanDulce = {
  frame: number;
  /** 0..1: el pan dulce aparece / sube */
  pan: number;
  /** 0..1: porción cortada (se abre una cuña) */
  corte: number;
  /** 0..1: las frutas saltan afuera de la porción */
  frutas: number;
  /** 0..1: se dibuja la ruta entre las dos marcas */
  ruta: number;
  /** 0..1: posición del puntito sobre la ruta */
  viaje: number;
  /** 0..1: panes chicos alrededor (la gente lo empieza a hacer acá) */
  panaderia: number;
  /** 0..1: un signo de pregunta de luz sobre el pan (para la pregunta final) */
  pregunta: number;
};

export const PanDulceVacio: EstadoPanDulce = { frame: 0, pan: 1, corte: 0, frutas: 0, ruta: 0, viaje: 0, panaderia: 0, pregunta: 0 };

const caja = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, r);
const COLORES_FRUTA = ["#ff5a5a", "#ffb02e", "#4fd27a", "#ff7ad9", "#ffd84a"];

const Pan: React.FC<{ s: number; pos: [number, number, number]; corte: number }> = ({ s, pos, corte }) => {
  // perfil de abajo hacia arriba (normales hacia afuera)
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.78, 0.0),
      new THREE.Vector2(0.85, 0.25),
      new THREE.Vector2(0.84, 0.9),
      new THREE.Vector2(0.78, 1.25),
      new THREE.Vector2(0.55, 1.5),
      new THREE.Vector2(0.0, 1.58),
    ];
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const motas = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        a: random(`pa${i}`) * Math.PI * 2,
        y: 0.25 + random(`py${i}`) * 1.1,
        c: COLORES_FRUTA[i % COLORES_FRUTA.length],
      })),
    []
  );
  return (
    <group position={pos} scale={s}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#d49a4c" roughness={0.75} />
      </mesh>
      {/* frutas en la corteza */}
      {motas.map((m, i) => {
        const rad = 0.83 - Math.max(0, m.y - 1.0) * 0.45;
        return (
          <mesh key={i} position={[Math.cos(m.a) * rad, m.y, Math.sin(m.a) * rad]}>
            <sphereGeometry args={[0.055, 8, 6]} />
            <meshStandardMaterial color={m.c} roughness={0.4} emissive={m.c} emissiveIntensity={0.25} />
          </mesh>
        );
      })}
      {/* cuña cortada: se abre mostrando la miga clara */}
      {corte > 0.02 && (
        <group rotation={[0, 0.6 * corte, 0]}>
          <mesh position={[0.45, 0.8, 0.0]} scale={[1, 1, 1]}>
            <boxGeometry args={[0.9 * corte, 1.4, 0.04]} />
            <meshStandardMaterial color="#f3d9a0" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const PanDulce: React.FC<{ e: EstadoPanDulce }> = ({ e }) => {
  const f = e.frame;
  const tabla = useMemo(() => caja(3.4, 0.2, 2.4, 0.08), []);
  const saltos = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        ang: -0.9 + random(`sa${i}`) * 1.8,
        alcance: 0.9 + random(`sr${i}`) * 1.0,
        alto: 0.8 + random(`sh${i}`) * 0.8,
        fase: random(`sf${i}`),
        c: COLORES_FRUTA[i % COLORES_FRUTA.length],
      })),
    []
  );
  const escala = 0.15 + 0.85 * e.pan;
  const nFrutas = Math.round(e.frutas * saltos.length);
  // ruta: arco desde Milán (-3.4, 0.2, -2.2) hasta Buenos Aires (3.4, 0.2, -2.2)
  const A: [number, number, number] = [-3.2, 0.1, -2.3];
  const B: [number, number, number] = [3.2, 0.1, -2.3];
  const punto = (t: number): [number, number, number] => [A[0] + (B[0] - A[0]) * t, A[1] + 1.0 * 4 * t * (1 - t), A[2]];
  const nSeg = 18;
  return (
    <group>
      <mesh geometry={tabla} position={[0, 0.0, 0]} receiveShadow>
        <meshStandardMaterial color="#8a6a46" roughness={0.8} />
      </mesh>
      <Pan s={escala} pos={[0, 0.1, 0]} corte={e.corte} />

      {/* frutas que saltan de la porción */}
      {saltos.slice(0, nFrutas).map((s, i) => {
        const t = (f * 0.02 + s.fase) % 1;
        const x = Math.sin(s.ang) * s.alcance * t + 0.9;
        const z = Math.cos(s.ang) * s.alcance * t * 0.6 + 0.4;
        const y = 0.9 + s.alto * 4 * t * (1 - t);
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={s.c} roughness={0.4} emissive={s.c} emissiveIntensity={0.3} />
          </mesh>
        );
      })}

      {/* ruta Milán → Buenos Aires */}
      {e.ruta > 0.02 && (
        <group>
          {Array.from({ length: nSeg }, (_, i) => {
            const t = i / (nSeg - 1);
            if (t > e.ruta) return null;
            const p = punto(t);
            return (
              <mesh key={i} position={p}>
                <sphereGeometry args={[0.05, 8, 6]} />
                <meshBasicMaterial color="#ffd84a" />
              </mesh>
            );
          })}
          <mesh position={[A[0], A[1] + 0.15, A[2]]}>
            <sphereGeometry args={[0.2, 16, 12]} />
            <meshBasicMaterial color="#4aa8ff" />
          </mesh>
          <mesh position={[B[0], B[1] + 0.15, B[2]]} scale={Math.min(1, e.ruta * 1.2)}>
            <sphereGeometry args={[0.2, 16, 12]} />
            <meshBasicMaterial color="#7be04e" />
          </mesh>
          {e.viaje > 0.01 && e.viaje < 0.99 && (
            <mesh position={punto(e.viaje)}>
              <boxGeometry args={[0.32, 0.22, 0.22]} />
              <meshStandardMaterial color="#d49a4c" emissive="#ffb02e" emissiveIntensity={0.4} />
            </mesh>
          )}
        </group>
      )}

      {/* panes chicos: panaderías haciéndolo acá */}
      {e.panaderia > 0.02 &&
        [-2.3, -1.6, 1.6, 2.3].map((x, i) => (
          <group key={i} position={[x, 0.1, 0.9 - (i % 2) * 0.3]} scale={0.35 * Math.min(1, e.panaderia * 1.5 - i * 0.12 > 0 ? e.panaderia * 1.5 - i * 0.12 : 0.001)}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.55, 0.62, 1.3, 20]} />
              <meshStandardMaterial color="#d49a4c" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.3, 0]} castShadow>
              <sphereGeometry args={[0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#d49a4c" roughness={0.75} />
            </mesh>
          </group>
        ))}

      {/* pregunta: dos aros de color (frutas vs chocolate) que giran sobre el pan */}
      {e.pregunta > 0.02 && (
        <group position={[0, 2.5 + Math.sin(f / 10) * 0.05, 0]} scale={e.pregunta}>
          <mesh position={[-0.6, 0, 0]}>
            <sphereGeometry args={[0.28, 16, 12]} />
            <meshStandardMaterial color="#ffb02e" emissive="#ffb02e" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.6, 0, 0]}>
            <sphereGeometry args={[0.28, 16, 12]} />
            <meshStandardMaterial color="#5a3320" emissive="#8a4a2a" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaPanDulce = (): EstadoPanDulce => ({ ...PanDulceVacio, frame: 40, frutas: 1, ruta: 0 });
