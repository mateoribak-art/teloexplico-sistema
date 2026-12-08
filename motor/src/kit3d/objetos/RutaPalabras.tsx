import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Mapa de ruta: dos marcas lejanas (origen a la izquierda en azul, Buenos Aires a la derecha en verde),
// un arco punteado entre ellas y fichas (cajitas redondeadas de color) que viajan por el arco.
// Todo sale del frame: sin useFrame.

export type EstadoRutaPalabras = {
  frame: number;
  /** 0..1: aparece Buenos Aires con su torre */
  ba: number;
  /** 0..1: se dibuja el arco de Italia */
  arcoItalia: number;
  /** 0..1: posición de la ficha azul (laburo) sobre el arco de Italia */
  fichaLaburo: number;
  /** 0..1: se dibuja el arco de España */
  arcoEspana: number;
  /** 0..1: posición de la ficha naranja (chamuyo) sobre el arco de España */
  fichaChamuyo: number;
  /** 0..1: ficha violeta (lunfardo/lombardo) aparece en Buenos Aires y crece */
  fichaLunfardo: number;
  /** 0..1: signo de pregunta de luz sobre Buenos Aires */
  pregunta: number;
};

export const RutaPalabrasVacia: EstadoRutaPalabras = {
  frame: 0,
  ba: 1,
  arcoItalia: 0,
  fichaLaburo: 0,
  arcoEspana: 0,
  fichaChamuyo: 0,
  fichaLunfardo: 0,
  pregunta: 0,
};

const IT: [number, number, number] = [-3.6, 0.15, -1.2];
const ES: [number, number, number] = [-3.6, 0.15, 1.6];
const BA: [number, number, number] = [3.4, 0.15, 0.2];

const arco = (a: [number, number, number], t: number): [number, number, number] => [
  a[0] + (BA[0] - a[0]) * t,
  a[1] + 1.2 * 4 * t * (1 - t),
  a[2] + (BA[2] - a[2]) * t,
];

const Arco: React.FC<{ a: [number, number, number]; prog: number; color: string }> = ({ a, prog, color }) => {
  const n = 20;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        if (t > prog) return null;
        return (
          <mesh key={i} position={arco(a, t)}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
};

const Ficha: React.FC<{ pos: [number, number, number]; color: string; s?: number }> = ({ pos, color, s = 1 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(0.9, 0.5, 0.18, 4, 0.08), []);
  return (
    <mesh geometry={geo} position={pos} scale={s} castShadow>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.5} />
    </mesh>
  );
};

export const RutaPalabras: React.FC<{ e: EstadoRutaPalabras }> = ({ e }) => {
  const f = e.frame;
  const base = useMemo(() => new RoundedBoxGeometry(9.2, 0.2, 4.6, 4, 0.08), []);
  return (
    <group>
      <mesh geometry={base} position={[0, 0, 0.2]} receiveShadow>
        <meshStandardMaterial color="#1c2a4a" roughness={0.85} />
      </mesh>

      {/* origen Italia (azul) y España (naranja) */}
      <mesh position={[IT[0], IT[1] + 0.2, IT[2]]}>
        <sphereGeometry args={[0.25, 16, 12]} />
        <meshBasicMaterial color="#4aa8ff" />
      </mesh>
      <mesh position={[ES[0], ES[1] + 0.2, ES[2]]}>
        <sphereGeometry args={[0.25, 16, 12]} />
        <meshBasicMaterial color="#ff9a3c" />
      </mesh>

      {/* Buenos Aires: obelisco chico */}
      <group position={[BA[0], 0.1, BA[2]]} scale={Math.max(0.001, e.ba)}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.28, 1.8, 4]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <coneGeometry args={[0.1, 0.25, 4]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.06, 24]} />
          <meshBasicMaterial color="#7be04e" />
        </mesh>
      </group>

      {e.arcoItalia > 0.02 && <Arco a={IT} prog={e.arcoItalia} color="#4aa8ff" />}
      {e.arcoEspana > 0.02 && <Arco a={ES} prog={e.arcoEspana} color="#ff9a3c" />}

      {e.fichaLaburo > 0.01 && e.fichaLaburo < 0.99 && <Ficha pos={arco(IT, e.fichaLaburo)} color="#4aa8ff" />}
      {e.fichaChamuyo > 0.01 && e.fichaChamuyo < 0.99 && <Ficha pos={arco(ES, e.fichaChamuyo)} color="#ff9a3c" />}
      {e.fichaLaburo >= 0.99 && <Ficha pos={[BA[0] - 0.9, 0.35, BA[2] - 0.7]} color="#4aa8ff" />}
      {e.fichaChamuyo >= 0.99 && <Ficha pos={[BA[0] - 0.9, 0.35, BA[2] + 0.7]} color="#ff9a3c" />}
      {e.fichaLunfardo > 0.02 && (
        <Ficha pos={[BA[0], 2.4 + Math.sin(f / 12) * 0.05, BA[2]]} color="#c58bff" s={0.4 + 0.6 * e.fichaLunfardo} />
      )}

      {e.pregunta > 0.02 && (
        <group position={[BA[0], 3.2 + Math.sin(f / 10) * 0.06, BA[2]]} scale={e.pregunta}>
          <mesh>
            <sphereGeometry args={[0.3, 16, 12]} />
            <meshStandardMaterial color="#ffd84a" emissive="#ffd84a" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaRutaPalabras = (): EstadoRutaPalabras => ({
  ...RutaPalabrasVacia,
  frame: 30,
  arcoItalia: 1,
  arcoEspana: 1,
  fichaLaburo: 1,
  fichaChamuyo: 1,
});
