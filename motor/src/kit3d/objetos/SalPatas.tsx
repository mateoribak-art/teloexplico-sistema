import React from "react";

// Una losa de vereda con nieve y granos de sal; en el centro una pata de perro grande (almohadilla + 4 dedos) apoyada.
// Los granos de sal suben y se pegan a la pata; la lengua rosa se acerca a lamer; al final una toalla pasa por encima.
// Todo sale del frame. Piso en y = 0.

export type EstadoSalPatas = {
  frame: number;
  pata: number; // 0..1 la pata baja y se apoya
  sal: number; // 0..1 los granos se pegan a la pata
  rojo: number; // 0..1 la almohadilla se irrita (rojiza)
  lengua: number; // 0..1 la lengua se acerca a la pata
  toalla: number; // 0..1 la toalla pasa y limpia
};

const mezcla = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

const Elipse: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; rough?: number }> = ({ p, s, c, r, rough = 0.8 }) => (
  <mesh position={p} scale={s} rotation={r} castShadow>
    <sphereGeometry args={[1, 28, 20]} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);

const GRANOS = Array.from({ length: 26 }).map((_, i) => ({
  x: -2.6 + ((i * 53) % 100) / 100 * 5.2,
  z: -1.4 + ((i * 37) % 100) / 100 * 2.8,
  s: 0.07 + (i % 3) * 0.03,
  u: (i % 5) / 5,
}));

export const SalPatas: React.FC<{ e: EstadoSalPatas }> = ({ e }) => {
  const f = e.frame;
  const pataY = 0.32 + 2.2 * (1 - e.pata);
  const piel = mezcla([232, 190, 140], [236, 120, 110], e.rojo);
  const almoh = mezcla([70, 55, 58], [200, 70, 70], e.rojo);
  const sp = (t: number) => Math.max(0.0001, t);
  const lenguaX = 3.6 - 2.3 * e.lengua;
  return (
    <group>
      {/* losa de vereda con nieve */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[8, 0.3, 4.4]} />
        <meshStandardMaterial color="#5b5f6b" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.02, -1.6]} receiveShadow>
        <boxGeometry args={[8, 0.12, 1.2]} />
        <meshStandardMaterial color="#e9f1f8" roughness={0.9} />
      </mesh>

      {/* granos de sal en la vereda; los que están cerca de la pata se pegan */}
      {GRANOS.map((g, i) => {
        const cerca = Math.hypot(g.x, g.z) < 2.2;
        const pegado = cerca ? e.sal : 0;
        const x = g.x * (1 - pegado * 0.7);
        const z = g.z * (1 - pegado * 0.7);
        const y = 0.06 + pegado * (0.15 + g.u * 0.35) * e.pata * (1 - e.toalla);
        const vis = Math.max(0, 1 - e.toalla * (cerca ? 1 : 0.6));
        return (
          <mesh key={i} position={[x, y + g.s, z]} scale={sp(vis)} castShadow>
            <boxGeometry args={[g.s * 1.6, g.s * 1.6, g.s * 1.6]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} emissive="#cfe6ff" emissiveIntensity={0.25} />
          </mesh>
        );
      })}

      {/* pata de perro, vista de abajo hacia la cámara: almohadilla + 4 dedos, apoyada sobre la sal */}
      <group position={[0, pataY + 1.3, 0.3]} rotation={[-1.25, 0, 0]}>
        <Elipse p={[0, 0.5, 0]} s={[1.5, 0.5, 1.3]} c={piel} />
        <Elipse p={[0, 0.2, 0.15]} s={[0.95, 0.22, 0.8]} c={almoh} rough={0.5} />
        {[-1.15, -0.4, 0.4, 1.15].map((x, i) => (
          <group key={i} position={[x, 0.45, -1.2 + (i === 1 || i === 2 ? -0.25 : 0.1)]}>
            <Elipse p={[0, 0, 0]} s={[0.4, 0.36, 0.45]} c={piel} />
            <Elipse p={[0, -0.22, 0.03]} s={[0.25, 0.12, 0.28]} c={almoh} rough={0.5} />
          </group>
        ))}
      </group>

      {/* lengua rosa que se acerca a lamer */}
      {e.lengua > 0.02 && (
        <group position={[lenguaX, 1.3 + Math.sin(f / 5) * 0.06 * e.lengua, 0.2]} rotation={[0, 0, 0.35]}>
          <Elipse p={[0, 0, 0]} s={[1.0, 0.18, 0.45]} c="#ef7b8c" rough={0.4} />
          <Elipse p={[0.7, -0.02, 0]} s={[0.35, 0.17, 0.4]} c="#ef7b8c" rough={0.4} />
        </group>
      )}

      {/* toalla que pasa y limpia */}
      {e.toalla > 0.02 && (
        <group position={[-4.5 + 5.6 * Math.min(1, e.toalla * 1.1), pataY + 1.1, 0.4]} rotation={[0, 0, -0.25]}>
          <mesh castShadow>
            <boxGeometry args={[2.2, 0.22, 3.0]} />
            <meshStandardMaterial color="#5fd2ff" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <boxGeometry args={[2.2, 0.04, 0.35]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaSalPatas = (): EstadoSalPatas => ({ frame: 40, pata: 1, sal: 1, rojo: 0.6, lengua: 0.7, toalla: 0 });
