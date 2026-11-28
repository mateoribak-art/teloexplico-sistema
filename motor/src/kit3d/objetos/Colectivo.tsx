import React from "react";

// Colectivo: línea de tiempo con dos autos. Izquierda (x=-1.8): el jitney de Los Ángeles, 1914.
// Derecha (x=1.8): el primer colectivo porteño, 1928. Un cartel con tiza marca el recorrido.
// `linea` 0→1 se dibuja la línea, `bus` 0→1 entra el colectivo de 1928, `pasajeros` 0→1 se suben las cabezas,
// `ruta` 0→1 se dibuja el recorrido fijo (Primera Junta → Plaza Flores → Lacarra), `jitney` 0→1 entra el auto de 1914,
// `fecha` 0→1 resalta la marca de 1928 (pulso). `frame` mueve los autos.

export type EstadoColectivo = {
  frame: number;
  linea: number;
  bus: number;
  pasajeros: number;
  ruta: number;
  jitney: number;
  fecha: number;
};

const cl = (v: number) => Math.min(1, Math.max(0, v));

const Auto: React.FC<{ color: string; largo: number; cabezas: number; ventanas: number }> = ({ color, largo, cabezas, ventanas }) => (
  <group>
    <mesh position={[0, 0.3, 0]} castShadow>
      <boxGeometry args={[largo, 0.4, 0.7]} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.62, 0]} castShadow>
      <boxGeometry args={[largo * 0.7, 0.3, 0.64]} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
    </mesh>
    {Array.from({ length: ventanas }).map((_, i) => {
      const x = (i - (ventanas - 1) / 2) * ((largo * 0.62) / Math.max(1, ventanas));
      return (
        <mesh key={i} position={[x, 0.64, 0.33]}>
          <boxGeometry args={[(largo * 0.55) / ventanas, 0.16, 0.02]} />
          <meshStandardMaterial color="#bfe6ff" emissive="#4aa8e8" emissiveIntensity={0.5} />
        </mesh>
      );
    })}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * largo * 0.32, 0.12, 0.36]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 16]} />
        <meshStandardMaterial color="#1b2030" />
      </mesh>
    ))}
    {Array.from({ length: Math.round(cabezas) }).map((_, i) => (
      <mesh key={i} position={[(i - 1.5) * 0.28, 0.9, 0]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color="#ffd27a" emissive="#ffb347" emissiveIntensity={0.4} />
      </mesh>
    ))}
  </group>
);

export const Colectivo: React.FC<{ e: EstadoColectivo }> = ({ e }) => {
  const linea = cl(e.linea);
  const bus = cl(e.bus);
  const pasajeros = cl(e.pasajeros);
  const ruta = cl(e.ruta);
  const jitney = cl(e.jitney);
  const fecha = cl(e.fecha);
  const pulso = 1 + fecha * Math.sin(e.frame / 5) * 0.15;
  const bob = Math.sin(e.frame / 18) * 0.03;
  return (
    <group scale={0.55} position={[0, 0.2, 0]}>
      {/* línea de tiempo */}
      <mesh position={[-2.6 + 2.6 * linea, 0.06, 1.5]} receiveShadow visible={linea > 0.01}>
        <boxGeometry args={[5.2 * linea, 0.1, 0.5]} />
        <meshStandardMaterial color="#35405c" roughness={0.8} />
      </mesh>
      {/* marcas de 1914 y 1928 */}
      <mesh position={[-1.8, 0.2, 1.5]} visible={linea > 0.6} scale={[1, 1, 1]}>
        <boxGeometry args={[0.08, 0.35, 0.55]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[1.8, 0.2, 1.5]} visible={linea > 0.9} scale={[pulso, pulso, pulso]}>
        <boxGeometry args={[0.08, 0.35, 0.55]} />
        <meshStandardMaterial color="#5fd2ff" emissive="#2aa8e0" emissiveIntensity={0.6 + fecha * 0.7} />
      </mesh>

      {/* jitney 1914 */}
      <group position={[-1.8 - (1 - jitney) * 3, 0.15 + bob, 0.6]} visible={jitney > 0.01}>
        <Auto color="#c9b27a" largo={1.3} cabezas={jitney > 0.8 ? 2 : 0} ventanas={2} />
      </group>

      {/* colectivo 1928 */}
      <group position={[1.8 + (1 - bus) * 3.5, 0.15 + bob, 0.6]} visible={bus > 0.01}>
        <Auto color="#5fd2ff" largo={1.7} cabezas={pasajeros * 4} ventanas={4} />
      </group>

      {/* recorrido fijo: tres paradas */}
      {ruta > 0.01 && (
        <group position={[0, 0.02, -0.4]}>
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <boxGeometry args={[3.6 * ruta, 0.06, 0.18]} />
            <meshStandardMaterial color="#4be08a" emissive="#2fbf6a" emissiveIntensity={0.7} />
          </mesh>
          {[-1.8, 0, 1.8].map((x, i) => (
            <mesh key={i} position={[x, 0.18, 0]} visible={ruta > 0.2 + i * 0.35}>
              <sphereGeometry args={[0.16, 16, 16]} />
              <meshStandardMaterial color="#ffffff" emissive="#4be08a" emissiveIntensity={0.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const estadoPortadaColectivo = (): EstadoColectivo => ({ frame: 0, linea: 1, bus: 1, pasajeros: 1, ruta: 0, jitney: 1, fecha: 0 });
