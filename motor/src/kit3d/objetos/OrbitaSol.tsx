import React from "react";
import * as THREE from "three";

// El Sol y la Tierra en dos vistas: (1) la órbita de frente, muy exagerada (enero abajo, cerca; julio arriba,
// lejos) y (2) la Tierra en grande con el eje inclinado y los rayos llegando desde la izquierda.
// `orbita` / `globo` 0→1: presencia de cada vista. `angulo`: posición en la órbita (0 = enero, π = julio).
// `lineas`: distancia en enero y julio. `eje`: dibuja el eje. `rayos`: flechas de sol. `foco`: brilla el sur.

export type EstadoOrbita = {
  frame: number;
  orbita: number;
  angulo: number;
  lineaEnero: number;
  lineaJulio: number;
  globo: number;
  inclina: number;
  eje: number;
  rayos: number;
  foco: number;
};

const CY = 2.2; // centro de la elipse
const AX = 2.25;
const BY = 2.55;
export const SOL_Y = 1.4;
const enOrbita = (a: number): [number, number, number] => [AX * Math.sin(a), CY - BY * Math.cos(a), 0];

const Barra: React.FC<{ a: [number, number, number]; b: [number, number, number]; radio: number; color: string; opacidad?: number }> = ({
  a,
  b,
  radio,
  color,
  opacidad = 1,
}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const largo = dir.length();
  if (largo < 0.01) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={va.clone().add(vb).multiplyScalar(0.5)} quaternion={q}>
      <cylinderGeometry args={[radio, radio, largo, 10]} />
      <meshBasicMaterial color={color} transparent opacity={opacidad} />
    </mesh>
  );
};

const Sol: React.FC<{ frame: number }> = ({ frame }) => {
  const late = 1 + 0.03 * Math.sin(frame / 8);
  return (
    <group position={[0, SOL_Y, 0]}>
      <mesh>
        <sphereGeometry args={[0.72, 48, 48]} />
        <meshBasicMaterial color="#ffc53d" />
      </mesh>
      {[1.18, 1.4, 1.65].map((s, i) => (
        <mesh key={s} scale={s * late}>
          <sphereGeometry args={[0.72, 32, 32]} />
          <meshBasicMaterial color="#ffa022" transparent opacity={0.16 - i * 0.045} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** punto sobre una esfera de radio r: latitud y longitud (0 = de frente, positiva hacia el Sol) */
const geo = (lat: number, lon: number, r: number) => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
};

const Mancha: React.FC<{ lat: number; lon: number; r: number; ancho: number; alto: number; color: string; brillo?: number }> = ({
  lat,
  lon,
  r,
  ancho,
  alto,
  color,
  brillo = 0,
}) => {
  const p = geo(lat, lon, r * 0.985);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize());
  return (
    <mesh position={p} quaternion={q} scale={[ancho * r, alto * r, 0.07 * r]}>
      <sphereGeometry args={[1, 24, 24]} />
      <meshStandardMaterial color={color} roughness={0.9} emissive={color} emissiveIntensity={0.15 + brillo} />
    </mesh>
  );
};

const Planeta: React.FC<{ r: number; foco?: number }> = ({ r, foco = 0 }) => (
  <group>
    <mesh>
      <sphereGeometry args={[r, 64, 64]} />
      <meshStandardMaterial color="#2a6fd0" roughness={0.65} emissive="#0b2a66" emissiveIntensity={0.35} />
    </mesh>
    {/* Sudamérica */}
    <Mancha lat={-8} lon={28} r={r} ancho={0.3} alto={0.24} color="#6fae5a" brillo={foco * 0.5} />
    <Mancha lat={-26} lon={26} r={r} ancho={0.2} alto={0.24} color="#6fae5a" brillo={foco * 0.6} />
    <Mancha lat={-43} lon={28} r={r} ancho={0.08} alto={0.2} color="#6fae5a" brillo={foco * 0.6} />
    {/* Europa y África */}
    <Mancha lat={50} lon={-18} r={r} ancho={0.24} alto={0.14} color="#9aa86a" />
    <Mancha lat={12} lon={-28} r={r} ancho={0.24} alto={0.3} color="#b59a5c" />
    {/* polos */}
    <Mancha lat={88} lon={0} r={r} ancho={0.26} alto={0.26} color="#eef4ff" />
  </group>
);

const R = 1.85;
const CENTRO_Y = 1.7;

const Flecha: React.FC<{ y: number; hasta: number; avance: number; frame: number }> = ({ y, hasta, avance, frame }) => {
  const desde = -3.15;
  const fin = desde + (hasta - desde) * avance;
  const pulso = (frame / 18) % 1;
  return (
    <group>
      <Barra a={[desde, y, 0.6]} b={[fin - 0.18, y, 0.6]} radio={0.045} color="#ffc53d" />
      <mesh position={[fin - 0.12, y, 0.6]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.14, 0.26, 16]} />
        <meshBasicMaterial color="#ffc53d" />
      </mesh>
      <mesh position={[desde + (fin - desde) * pulso, y, 0.6]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshBasicMaterial color="#fff3c4" />
      </mesh>
    </group>
  );
};

export const OrbitaSol: React.FC<{ e: EstadoOrbita }> = ({ e }) => {
  const elipse = React.useMemo(() => {
    const pts = Array.from({ length: 96 }, (_, i) => new THREE.Vector3(...enOrbita((i / 96) * Math.PI * 2)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 200, 0.028, 8, true);
  }, []);
  const tierra = enOrbita(e.angulo);
  const sol: [number, number, number] = [0, SOL_Y, 0];
  return (
    <group>
      {e.orbita > 0.01 && (
        <group scale={0.85 + 0.15 * e.orbita} position={[0, SOL_Y * 0.15 * (1 - e.orbita), 0]}>
          <Sol frame={e.frame} />
          <mesh geometry={elipse}>
            <meshBasicMaterial color="#a9c4ff" transparent opacity={0.55 * e.orbita} />
          </mesh>
          {e.lineaEnero > 0.01 && <Barra a={sol} b={[0, SOL_Y + (enOrbita(0)[1] - SOL_Y) * e.lineaEnero, 0]} radio={0.04} color="#ff6a5a" />}
          {e.lineaJulio > 0.01 && <Barra a={sol} b={[0, SOL_Y + (enOrbita(Math.PI)[1] - SOL_Y) * e.lineaJulio, 0]} radio={0.04} color="#5fd2ff" />}
          <group position={tierra} rotation={[0, 0, -0.41]}>
            <group rotation={[0, e.frame / 60, 0]}>
              <Planeta r={0.4} />
            </group>
            <Barra a={[0, -0.64, 0]} b={[0, 0.64, 0]} radio={0.022} color="#ffffff" />
          </group>
        </group>
      )}
      {e.globo > 0.01 && (
        <group position={[0.15, CENTRO_Y, 0]} scale={e.globo}>
          <group rotation={[0, 0, -0.41 * e.inclina]}>
            <group rotation={[0, Math.sin(e.frame / 45) * 0.06, 0]}>
              <Planeta r={R} foco={e.foco} />
              {/* ecuador */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[R * 1.005, 0.015, 8, 96]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
              </mesh>
            </group>
            {e.eje > 0.01 && <Barra a={[0, -(R + 0.6) * e.eje, 0]} b={[0, (R + 0.6) * e.eje, 0]} radio={0.04} color="#ffffff" />}
          </group>
          {/* lado de noche: media cáscara oscura del lado contrario al Sol */}
          <mesh scale={1.068}>
            <sphereGeometry args={[R, 48, 48, Math.PI * 0.5, Math.PI]} />
            <meshBasicMaterial color="#02040a" transparent opacity={0.42 * e.rayos} depthWrite={false} />
          </mesh>
          {e.rayos > 0.01 && (
            <group position={[-0.15, 0, 0]}>
              <Flecha y={-1.15} hasta={-1.4} avance={e.rayos} frame={e.frame} />
              <Flecha y={-0.35} hasta={-1.78} avance={e.rayos} frame={e.frame + 6} />
              <Flecha y={0.45} hasta={-1.72} avance={e.rayos} frame={e.frame + 12} />
              <Flecha y={1.25} hasta={-1.25} avance={e.rayos} frame={e.frame + 3} />
            </group>
          )}
        </group>
      )}
    </group>
  );
};

export const estadoPortadaOrbita = (): EstadoOrbita => ({
  frame: 20,
  orbita: 1,
  angulo: 0,
  lineaEnero: 1,
  lineaJulio: 0,
  globo: 0,
  inclina: 1,
  eje: 0,
  rayos: 0,
  foco: 0,
});
