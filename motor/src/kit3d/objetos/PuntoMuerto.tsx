import React from "react";
import { AutoMotor } from "./AutoMotor";

// Auto bajando una sierra (usa AutoMotor, con el capó transparente) y, delante, el mecanismo:
// el tanque y el caño por donde va la nafta al motor, la unión entre la rueda y el motor
// (conectada con un cambio puesto, cortada en punto muerto) y los frenos que se ponen al rojo.
// El frente del auto es +x y la calle baja hacia ese lado. Todo sale del frame: sin useFrame.

export type EstadoPuntoMuerto = {
  frame: number;
  anda: number; // 0..1 el auto anda (ruedas girando)
  nafta: number; // 0..1 nafta llegando al motor (gotas en el caño)
  union: number; // 0..1 la unión rueda → motor (1 = cambio puesto, 0 = punto muerto)
  capo: number; // 0..1 capó transparente
  freno: number; // 0..1 discos de freno al rojo
  mecanismo: number; // 0..1 aparece el mecanismo (tanque, caño y unión)
};

export const PENDIENTE = 0.14;
const Z = 1.02; // el mecanismo va por delante de la carrocería

const VERDE = "#4ee08a";
const ROJO = "#ff4d4d";
const NAFTA = "#ffb02e";

/** Engranaje plano mirando a la cámara. */
const Engranaje: React.FC<{ pos: [number, number, number]; r: number; giro: number; color: string }> = ({ pos, r, giro, color }) => (
  <group position={pos} rotation={[0, 0, giro]}>
    <mesh>
      <torusGeometry args={[r, r * 0.22, 12, 28]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
    </mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return (
        <mesh key={i} position={[Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28, 0]} rotation={[0, 0, a]}>
          <boxGeometry args={[r * 0.38, r * 0.28, r * 0.3]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
      );
    })}
  </group>
);

/** Tramo recto (barra) entre dos puntos del plano de adelante. */
const Barra: React.FC<{ a: [number, number]; b: [number, number]; grosor: number; color: string; brillo?: number }> = ({ a, b, grosor, color, brillo = 0.5 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Z]} rotation={[0, 0, Math.atan2(dy, dx)]}>
      <boxGeometry args={[Math.hypot(dx, dy), grosor, grosor]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} />
    </mesh>
  );
};

const Cruz: React.FC<{ pos: [number, number, number]; escala: number }> = ({ pos, escala }) => (
  <group position={pos} scale={escala}>
    {[1, -1].map((s) => (
      <mesh key={s} rotation={[0, 0, (s * Math.PI) / 4]}>
        <boxGeometry args={[0.55, 0.11, 0.11]} />
        <meshBasicMaterial color={ROJO} />
      </mesh>
    ))}
  </group>
);

export const PuntoMuerto: React.FC<{ e: EstadoPuntoMuerto }> = ({ e }) => {
  const f = e.frame;
  const conectado = e.union > 0.5;
  const colorUnion = conectado ? VERDE : ROJO;
  const rueda: [number, number] = [1.3, 0.42];
  const motor: [number, number] = [1.72, 1.08];
  // separación de la unión en punto muerto
  const hueco = 1 - e.union;
  const medio: [number, number] = [(rueda[0] + motor[0]) / 2, (rueda[1] + motor[1]) / 2];
  const dir: [number, number] = [(motor[0] - rueda[0]) * 0.5, (motor[1] - rueda[1]) * 0.5];
  const caño: [number, number][] = [
    [-1.75, 1.0],
    [-1.75, 1.3],
    [1.1, 1.3],
    [1.45, 1.1],
  ];
  const largos = caño.slice(1).map((p, i) => Math.hypot(p[0] - caño[i][0], p[1] - caño[i][1]));
  const total = largos.reduce((s, l) => s + l, 0);
  const enCaño = (t: number): [number, number] => {
    let d = t * total;
    for (let i = 0; i < largos.length; i++) {
      if (d <= largos[i]) {
        const u = d / largos[i];
        return [caño[i][0] + (caño[i + 1][0] - caño[i][0]) * u, caño[i][1] + (caño[i + 1][1] - caño[i][1]) * u];
      }
      d -= largos[i];
    }
    return caño[caño.length - 1];
  };

  return (
    <group>
      {/* las sierras, quietas al fondo */}
      {[
        [-5.5, 3.6, 4.6, "#22303f"],
        [-1.2, 4.6, 3.4, "#1a2634"],
        [3.8, 4.0, 2.4, "#22303f"],
        [7.5, 3.6, 3.2, "#1a2634"],
      ].map(([x, r, h, c], i) => (
        <mesh key={i} position={[x as number, -1.6 + (h as number) / 2, -9]}>
          <coneGeometry args={[r as number, h as number, 5]} />
          <meshStandardMaterial color={c as string} roughness={1} />
        </mesh>
      ))}

      <group rotation={[0, 0, -PENDIENTE]}>
        {/* calle en bajada */}
        <mesh position={[0, -0.13, 0]} receiveShadow>
          <boxGeometry args={[18, 0.24, 2.9]} />
          <meshStandardMaterial color="#2b2f3a" roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.02, 1.47]}>
          <boxGeometry args={[18, 0.07, 0.05]} />
          <meshBasicMaterial color="#e8c14a" />
        </mesh>

        <AutoMotor e={{ frame: f, vibra: 0.4, humo: 0, motor: 0.35, rueda: e.anda, frasco: 0, frascoOn: 0, capo: e.capo }} />

        {/* parantes de la cabina, para que el techo no flote */}
        {[
          [-1.5, 0.22],
          [-0.5, 0],
          [0.5, -0.32],
        ].map(([x, inclina], i) => (
          <mesh key={i} position={[x, 1.56, 0.83]} rotation={[0, 0, -inclina]}>
            <boxGeometry args={[0.11, 0.76, 0.08]} />
            <meshStandardMaterial color="#aab3c6" roughness={0.35} metalness={0.7} />
          </mesh>
        ))}

        {e.mecanismo > 0.01 && (
          <group scale={[1, 1, 1]}>
            {/* tanque y caño de nafta */}
            <group position={[-1.75, 0.98, Z]} scale={e.mecanismo}>
              <mesh>
                <boxGeometry args={[0.55, 0.42, 0.12]} />
                <meshStandardMaterial color={NAFTA} emissive={NAFTA} emissiveIntensity={0.45} />
              </mesh>
            </group>
            {e.mecanismo > 0.6 &&
              caño.slice(1).map((p, i) => <Barra key={i} a={caño[i]} b={p} grosor={0.08} color="#8d97ab" brillo={0.15} />)}
            {e.nafta > 0.02 &&
              Array.from({ length: 11 }, (_, i) => {
                const t = (f * 0.012 + i / 11) % 1;
                const [x, y] = enCaño(t);
                return (
                  <mesh key={i} position={[x, y, Z + 0.08]} scale={e.nafta}>
                    <sphereGeometry args={[0.085, 12, 10]} />
                    <meshBasicMaterial color={NAFTA} />
                  </mesh>
                );
              })}

            {/* unión rueda → motor */}
            <group>
              <Barra a={rueda} b={[medio[0] - dir[0] * hueco * 0.55, medio[1] - dir[1] * hueco * 0.55]} grosor={0.11} color={colorUnion} />
              <Barra a={[medio[0] + dir[0] * hueco * 0.55, medio[1] + dir[1] * hueco * 0.55]} b={motor} grosor={0.11} color={colorUnion} />
              <Engranaje pos={[rueda[0], rueda[1], Z]} r={0.2 * e.mecanismo} giro={-f * 0.16 * e.anda} color={colorUnion} />
              <Engranaje pos={[motor[0], motor[1], Z]} r={0.17 * e.mecanismo} giro={-f * (conectado ? 0.16 : 0.07)} color={colorUnion} />
              {hueco > 0.5 && <Cruz pos={[medio[0], medio[1], Z + 0.15]} escala={e.mecanismo * (0.9 + 0.12 * Math.sin(f / 4))} />}
            </group>
          </group>
        )}

        {/* frenos al rojo */}
        {e.freno > 0.01 &&
          [-1.3, 1.3].map((x) => (
            <mesh key={x} position={[x, 0.42, 0.9]}>
              <torusGeometry args={[0.31, 0.07, 14, 36]} />
              <meshBasicMaterial color="#ff5a1f" transparent opacity={e.freno * (0.75 + 0.25 * Math.sin(f / 3))} />
            </mesh>
          ))}
      </group>
    </group>
  );
};

export const estadoPortadaPuntoMuerto = (): EstadoPuntoMuerto => ({
  frame: 20,
  anda: 1,
  nafta: 1,
  union: 0,
  capo: 1,
  freno: 0,
  mecanismo: 1,
});
