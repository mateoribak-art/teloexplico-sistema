import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Corte lateral de un lago congelado. x entre -2.8 y 2.8. Agua abajo, capa de hielo arriba con grosor distinto
// a la izquierda (fino) y a la derecha (grueso). Una persona camina sobre el hielo.
// `grosor` 0..1 muestra la regla de 4 pulgadas, `blanco` convierte el hielo en hielo blanco (nieve), `persona` 0..1
// posición, `grieta` 0..1 grietas en la parte fina, `regla` 0..1 regla de medición.

export type EstadoHieloLago = {
  frame: number;
  irregular: number; // 0..1 el hielo pasa a tener grosor distinto en cada lado
  blanco: number; // 0..1 capa de hielo blanco
  persona: number; // 0..1 avance de la persona
  grieta: number; // 0..1 grietas
  regla: number; // 0..1 regla de medir
};
export const HieloLagoVacio: EstadoHieloLago = { frame: 0, irregular: 0, blanco: 0, persona: 0, grieta: 0, regla: 0 };

const cl = (v: number) => Math.min(1, Math.max(0, v));
const caja = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, r);

export const HieloLago: React.FC<{ e: EstadoHieloLago }> = ({ e }) => {
  const f = e.frame;
  const irr = cl(e.irregular);
  const blanco = cl(e.blanco);
  const grieta = cl(e.grieta);
  const regla = cl(e.regla);
  const px = -2.0 + 3.6 * cl(e.persona);
  const gAgua = useMemo(() => caja(5.6, 1.7, 1.6, 0.05), []);
  // grosor del hielo en cada mitad (alto en unidades 3D): parejo 0.5; irregular: fino 0.18 a la izquierda, grueso 0.8 a la derecha
  const hIzq = 0.5 + (0.18 - 0.5) * irr;
  const hDer = 0.5 + (0.8 - 0.5) * irr;
  const yTop = 1.7;
  const onda = Math.sin(f * 0.12) * 0.01;
  return (
    <group>
      {/* agua */}
      <mesh geometry={gAgua} position={[0, 0.85 + onda, 0]} receiveShadow>
        <meshStandardMaterial color="#1c4f7a" roughness={0.3} transparent opacity={0.92} />
      </mesh>
      {/* hielo mitad izquierda */}
      <mesh geometry={useMemo(() => caja(2.8, 1, 1.6, 0.04), [])} position={[-1.4, yTop - hIzq / 2 + 0.0, 0.0]} scale={[1, hIzq, 1]} castShadow receiveShadow>
        <meshStandardMaterial color="#bfe8ff" roughness={0.15} transparent opacity={0.85} />
      </mesh>
      {/* hielo mitad derecha */}
      <mesh geometry={useMemo(() => caja(2.8, 1, 1.6, 0.04), [])} position={[1.4, yTop - hDer / 2, 0.0]} scale={[1, hDer, 1]} castShadow receiveShadow>
        <meshStandardMaterial color="#bfe8ff" roughness={0.15} transparent opacity={0.85} />
      </mesh>
      {/* hielo blanco por arriba */}
      {blanco > 0.01 && (
        <mesh position={[0, yTop + 0.05 * blanco, 0]}>
          <boxGeometry args={[5.6, 0.1 * blanco, 1.6]} />
          <meshStandardMaterial color="#f4f8fb" roughness={0.9} />
        </mesh>
      )}
      {/* grietas en la parte fina */}
      {grieta > 0.01 &&
        [-2.2, -1.7, -1.2].map((x, i) => (
          <mesh key={i} position={[x, yTop + 0.012, 0.82]} rotation={[0, 0, (i - 1) * 0.5]}>
            <planeGeometry args={[0.05, 0.4 * grieta]} />
            <meshBasicMaterial color="#10304a" transparent opacity={0.85 * grieta} depthWrite={false} />
          </mesh>
        ))}
      {/* regla de medir (barra con marcas) en el centro derecho */}
      {regla > 0.01 && (
        <group position={[1.9, yTop - hDer / 2, 0.85]} scale={[1, regla, 1]}>
          <mesh>
            <boxGeometry args={[0.1, hDer, 0.04]} />
            <meshBasicMaterial color="#ffb23d" />
          </mesh>
          {[0.2, 0.4, 0.6].map((t, i) => (
            <mesh key={i} position={[0.1, -hDer / 2 + t * hDer, 0]}>
              <boxGeometry args={[0.14, 0.03, 0.04]} />
              <meshBasicMaterial color="#ffb23d" />
            </mesh>
          ))}
        </group>
      )}
      {/* persona */}
      <group position={[px, yTop + 0.42, 0.2]} rotation={[0, 0, Math.sin(f * 0.25) * 0.04]}>
        <mesh position={[0, 0, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.5, 6, 12]} />
          <meshStandardMaterial color="#e24b4b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#f2c9a0" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <sphereGeometry args={[0.16, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2c3140" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};
