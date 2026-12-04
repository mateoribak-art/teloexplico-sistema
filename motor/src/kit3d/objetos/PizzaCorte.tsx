import React from "react";
import * as THREE from "three";

// Teorema de la pizza: un punto que no es el centro, cuatro cortes rectos a 45° entre sí, ocho porciones.
// Las alternadas (naranja y crema) suman exactamente la mitad cada una. Ilustración, pizza de frente (plano XY).
// Todo sale del estado (frame), nada de useFrame.

export type EstadoPizzaCorte = {
  frame: number;
  base: number;     // 0..1 aparece la pizza entera
  punto: number;    // 0..1 aparecen el punto elegido y el centro
  cortes: number;   // 0..4 cuántos cortes ya se dibujaron (continuo)
  color: number;    // 0..1 las porciones se pintan alternadas
  sep: number;      // 0..1 las porciones se separan un poco
  mitades: number;  // 0..1 las dos mitades se van a los costados
  borde: number;    // 0..1 se marca el borde (la corteza)
  atenuar: number;  // 0..1 baja el brillo de las porciones
};

const R = 3.5;
const P = new THREE.Vector2(1.05, 0.75); // punto elegido (no es el centro)
const TETA0 = (14 * Math.PI) / 180;
const PASO = Math.PI / 4;
const DEPTH = 0.3;

const QUESO = new THREE.Color("#f2c14a");
const A = new THREE.Color("#ff7a1a");
const B = new THREE.Color("#e8e1cf");

const dir = (a: number) => new THREE.Vector2(Math.cos(a), Math.sin(a));
const hit = (a: number) => {
  const d = dir(a);
  const b = P.dot(d);
  const c = P.lengthSq() - R * R;
  const t = -b + Math.sqrt(b * b - c);
  return P.clone().add(d.multiplyScalar(t));
};
const chord = (a: number) => {
  const d = dir(a);
  const b = P.dot(d);
  const c = P.lengthSq() - R * R;
  const s = Math.sqrt(b * b - c);
  return { t1: -b + s, t2: -b - s };
};

type Trozo = { geo: THREE.ExtrudeGeometry; mid: number; par: number };

const TROZOS: Trozo[] = Array.from({ length: 8 }, (_, i) => {
  const h0 = hit(TETA0 + i * PASO);
  const h1 = hit(TETA0 + (i + 1) * PASO);
  const f0 = Math.atan2(h0.y, h0.x);
  let f1 = Math.atan2(h1.y, h1.x);
  while (f1 <= f0) f1 += Math.PI * 2;
  const s = new THREE.Shape();
  s.moveTo(P.x, P.y);
  s.lineTo(h0.x, h0.y);
  const pasos = 14;
  for (let k = 1; k <= pasos; k++) {
    const f = f0 + ((f1 - f0) * k) / pasos;
    s.lineTo(Math.cos(f) * R, Math.sin(f) * R);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: false });
  return { geo, mid: (f0 + f1) / 2, par: i % 2 };
});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Corte: React.FC<{ j: number; f: number }> = ({ j, f }) => {
  if (f <= 0.001) return null;
  const a = TETA0 + j * PASO;
  const { t1, t2 } = chord(a);
  const largo = (t1 - t2) * f;
  const centro = (t1 + t2) / 2;
  const d = dir(a);
  const mx = P.x + d.x * centro;
  const my = P.y + d.y * centro;
  return (
    <mesh position={[mx, my, DEPTH + 0.04]} rotation={[0, 0, a]}>
      <boxGeometry args={[largo, 0.09, 0.05]} />
      <meshStandardMaterial color="#10162b" roughness={0.6} />
    </mesh>
  );
};

export const PizzaCorte: React.FC<{ e: EstadoPizzaCorte }> = ({ e }) => {
  const s = Math.min(1, Math.max(0, e.base));
  if (s <= 0.001) return null;
  const aparece = 0.7 + 0.3 * s;
  const brillo = 0.12 * (1 - 0.7 * e.atenuar);
  const conjunto = (par: number) => {
    const signo = par === 0 ? -1 : 1;
    const esc = 1 - 0.45 * e.mitades;
    return (
      <group position={[signo * 1.9 * e.mitades, 0, 0]} scale={[esc, esc, esc]}>
        {TROZOS.filter((t) => t.par === par).map((t, idx) => {
          const col = QUESO.clone().lerp(par === 0 ? A : B, e.color);
          const sepX = Math.cos(t.mid) * 0.3 * e.sep;
          const sepY = Math.sin(t.mid) * 0.3 * e.sep;
          return (
            <mesh key={idx} geometry={t.geo} position={[sepX, sepY, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={brillo + 0.18 * e.color * (1 - 0.7 * e.atenuar)} roughness={0.55} />
            </mesh>
          );
        })}
        {par === 0 && <group />}
      </group>
    );
  };
  return (
    <group position={[0, 3.2, 0]} scale={[aparece, aparece, aparece]}>
      {/* base de masa */}
      <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[R + 0.12, R + 0.12, 0.12, 64]} />
        <meshStandardMaterial color="#b9772f" roughness={0.8} transparent opacity={s * (1 - e.mitades)} />
      </mesh>
      {conjunto(0)}
      {conjunto(1)}
      {/* cortes: solo mientras está entera */}
      <group scale={[1 - e.mitades, 1 - e.mitades, 1]} position={[0, 0, 0]}>
        {Array.from({ length: 4 }, (_, j) => (
          <Corte key={j} j={j} f={Math.min(1, Math.max(0, e.cortes - j)) * (1 - e.sep * 0)} />
        ))}
      </group>
      {/* borde (la corteza) */}
      {e.borde > 0.01 && (
        <mesh position={[0, 0, DEPTH + 0.06]}>
          <ringGeometry args={[R - 0.32, R + 0.04, 64]} />
          <meshStandardMaterial color="#8a4f17" roughness={0.7} transparent opacity={e.borde * (1 - e.mitades)} />
        </mesh>
      )}
      {/* el punto elegido y el centro */}
      {e.punto > 0.01 && (
        <group scale={[1 - e.mitades, 1 - e.mitades, 1]}>
          <mesh position={[0, 0, DEPTH + 0.1]}>
            <circleGeometry args={[0.09 * e.punto, 20]} />
            <meshBasicMaterial color="#8d97b5" />
          </mesh>
          <mesh position={[P.x, P.y, DEPTH + 0.12]} scale={[lerp(1.6, 1, e.punto), lerp(1.6, 1, e.punto), 1]}>
            <circleGeometry args={[0.2, 24]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaPizza = (): EstadoPizzaCorte => ({
  frame: 20, base: 1, punto: 1, cortes: 4, color: 1, sep: 0.5, mitades: 0, borde: 0, atenuar: 0,
});
