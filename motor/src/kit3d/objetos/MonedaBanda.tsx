import React from "react";

// Prueba de la moneda en la banda de rodamiento (corte frontal).
// La moneda está parada con la cabeza hacia abajo, apoyada en el fondo de la ranura (y = 0).
// El caucho (la banda) tapa lo que queda por debajo de `linea` (alto del caucho; 1/32 de pulgada = 0.12).
// `moneda` 0 = penny (cobre), 1 = quarter (plata). `baja` 0→1: la moneda cae desde arriba.
// `cabeza` 0→1: brillo del tope de la cabeza cuando se ve.

export type EstadoMoneda = {
  frame: number;
  linea: number;
  moneda: number;
  baja: number;
  cabeza: number;
};

const cl = (v: number) => Math.min(1, Math.max(0, v));

export const MonedaBanda: React.FC<{ e: EstadoMoneda }> = ({ e }) => {
  const q = cl(e.moneda);
  const baja = cl(e.baja);
  const R = q > 0.5 ? 1.84 : 1.44;
  const corona = q > 0.5 ? 0.48 : 0.24; // distancia del borde de abajo al tope de la cabeza
  const cobre = q > 0.5 ? "#9aa2ae" : "#b0652c";
  const relieve = q > 0.5 ? "#c9cfd8" : "#d08a4e";
  const y0 = (1 - baja) * 12;
  const brillo = cl(e.cabeza) * (0.5 + 0.4 * Math.sin(e.frame / 3));
  const linea = Math.max(0.02, e.linea);
  const ancho = 9;
  return (
    <group>
      {/* moneda */}
      <group position={[0, R + y0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[R, R, 0.16, 56]} />
          <meshStandardMaterial color={cobre} roughness={0.35} metalness={0.85} />
        </mesh>
        {/* cabeza boca abajo: la coronilla apunta hacia abajo */}
        <group position={[0, corona - R + 0.62, 0.1]}>
          <mesh scale={[0.58, 0.68, 0.12]}>
            <sphereGeometry args={[1, 28, 20]} />
            <meshStandardMaterial color={relieve} roughness={0.45} metalness={0.6} emissive="#ffe3a8" emissiveIntensity={brillo} />
          </mesh>
          {/* cuello y hombros (arriba, porque la cabeza está boca abajo) */}
          <mesh position={[0, 1.05, 0]} scale={[0.95, 0.42, 0.1]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={relieve} roughness={0.45} metalness={0.6} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.09]}>
          <torusGeometry args={[R * 0.88, 0.05, 8, 56]} />
          <meshStandardMaterial color={relieve} roughness={0.4} metalness={0.7} />
        </mesh>
      </group>
      {/* caucho de la banda (tapa lo que está dentro de la ranura) */}
      <group position={[0, linea / 2 - 0.5, 0.75]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[ancho, linea + 1, 1.1]} />
          <meshStandardMaterial color="#23262d" roughness={0.9} />
        </mesh>
        {/* filo claro arriba para leer la altura */}
        <mesh position={[0, (linea + 1) / 2, 0.56]}>
          <boxGeometry args={[ancho, 0.06, 0.02]} />
          <meshStandardMaterial color="#5fd2ff" emissive="#5fd2ff" emissiveIntensity={0.8} />
        </mesh>
        {[-3.2, -1.6, 0, 1.6, 3.2].map((x, i) => (
          <mesh key={i} position={[x, 0, 0.56]}>
            <boxGeometry args={[0.05, linea + 0.8, 0.02]} />
            <meshStandardMaterial color="#3a3f49" />
          </mesh>
        ))}
      </group>
    </group>
  );
};
