import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { Mapa3D, enMapa } from "../Mapa3D";

// Torta frita / sopaipilla / chipá cuerito sobre el mapa de Argentina: la torta frita (disco inflado con agujero
// y manchas tostadas), la olla con grasa, los ingredientes, la nube con lluvia y los carteles de cada nombre.
// El mapa está parado en el plano XY y mira a la cámara; todo lo demás va delante (z > 0).

export type EstadoTortaFrita = {
  frame: number;
  torta: number; // 0..1 torta grande en el centro
  olla: number; // 0..1 olla con grasa
  ingredientes: number; // 0..1
  cuyo: number; // 0..1 torta + cartel SOPAIPILLA sobre Cuyo
  chile: number; // 0..1 Chile encendido
  noreste: number; // 0..1 torta + cartel CHIPÁ CUERITO sobre el noreste
  centro: number; // 0..1 torta + cartel TORTA FRITA en el centro del país
  lluvia: number; // 0..1 nube y gotas
  pregunta: number; // 0..1 signo de pregunta
};

export const estadoTortaFritaBase: EstadoTortaFrita = {
  frame: 0, torta: 0, olla: 0, ingredientes: 0, cuyo: 0, chile: 0, noreste: 0, centro: 0, lluvia: 0, pregunta: 0,
};

const geoTorta = () => {
  // perfil de abajo hacia arriba: del borde del agujero, por abajo, al borde de afuera y de vuelta por arriba
  const p = [
    [0.1, -0.02], [0.3, -0.11], [0.65, -0.12], [0.93, -0.07], [1, 0], [0.93, 0.08], [0.65, 0.17], [0.3, 0.13], [0.1, 0.03], [0.1, -0.02],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(p, 64);
  const v = g.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i);
    const z = v.getZ(i);
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const k = 1 + (r > 0.5 ? 0.06 * Math.sin(5 * a) + 0.035 * Math.sin(11 * a + 1) : 0);
    v.setXYZ(i, x * k, v.getY(i) * (1 + 0.18 * Math.sin(3 * a + r * 7)), z * k);
  }
  g.computeVertexNormals();
  return g;
};

/** Torta frita de radio 1, acostada (cara hacia +y). */
export const Torta: React.FC = () => {
  const geo = useMemo(geoTorta, []);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#b86f1c" roughness={0.6} side={THREE.DoubleSide} envMapIntensity={0.35} />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const a = random(`ta${i}`) * Math.PI * 2;
        const r = 0.3 + random(`tr${i}`) * 0.55;
        const t = 0.05 + random(`tt${i}`) * 0.09;
        const alto = r < 0.65 ? 0.14 : 0.17 - (r - 0.55) * 0.33;
        return (
          <mesh key={i} position={[Math.cos(a) * r, alto, Math.sin(a) * r]} scale={[t, t * 0.28, t]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshStandardMaterial color={i % 3 ? "#7a3f0d" : "#d9983a"} roughness={0.55} envMapIntensity={0.35} />
          </mesh>
        );
      })}
    </group>
  );
};

const useCartel = (texto: string, fondo: string, color: string) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 220;
    const g = c.getContext("2d")!;
    g.fillStyle = fondo;
    g.fillRect(0, 0, 1024, 220);
    g.fillStyle = color;
    let tam = 130;
    do {
      g.font = `900 ${tam}px Arial, Helvetica, sans-serif`;
      tam -= 4;
    } while (g.measureText(texto).width > 960);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(texto, 512, 118);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [texto, fondo, color]);

const Cartel: React.FC<{ texto: string; fondo: string; color?: string; ancho: number }> = ({ texto, fondo, color = "#ffffff", ancho }) => {
  const t = useCartel(texto, fondo, color);
  return (
    <mesh>
      <planeGeometry args={[ancho, ancho * (220 / 1024)]} />
      <meshBasicMaterial map={t} toneMapped={false} />
    </mesh>
  );
};

/** Torta chica apoyada sobre un punto del mapa, con un aro y su nombre. */
const EnElMapa: React.FC<{ t: number; frame: number; lon: number; lat: number; nombre: string; color: string; dx?: number; dy?: number; ancho?: number }> = ({
  t, frame, lon, lat, nombre, color, dx = 0, dy = -0.62, ancho = 1.9,
}) => {
  if (t <= 0.01) return null;
  const [x, y] = enMapa([lon, lat]);
  return (
    <group position={[x, y, 0]}>
      <mesh position={[0, 0, 0.55]} scale={t * (1 + 0.06 * Math.sin(frame / 7))}>
        <ringGeometry args={[0.45, 0.54, 48]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.85 + (1 - t) * 2]} rotation={[Math.PI / 2 - 0.35, Math.sin(frame / 25) * 0.25, 0]} scale={0.4 * t}>
        <Torta />
      </group>
      <group position={[dx, dy, 1.2]} scale={t}>
        <Cartel texto={nombre} fondo={color} ancho={ancho} />
      </group>
    </group>
  );
};

const Olla: React.FC<{ t: number; frame: number }> = ({ t, frame }) =>
  t <= 0.01 ? null : (
    <group position={[0, -0.75, 2.3]} scale={t} rotation={[0.62, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[1.25, 1.05, 0.75, 48, 1, true]} />
        <meshStandardMaterial color="#8d97a8" metalness={0.85} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.06, 48]} />
        <meshStandardMaterial color="#6b7486" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.375, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.25, 0.06, 12, 64]} />
        <meshStandardMaterial color="#c6cfdd" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.19, 48]} />
        <meshStandardMaterial color="#d99a1e" roughness={0.15} metalness={0.3} emissive="#7a4e05" emissiveIntensity={0.4} />
      </mesh>
      <group position={[0, 0.22 + 0.04 * Math.sin(frame / 6), 0]} rotation={[0, frame / 60, 0]} scale={0.72}>
        <Torta />
      </group>
      {Array.from({ length: 34 }, (_, i) => {
        const a = random(`ba${i}`) * Math.PI * 2;
        const r = 0.7 + random(`br${i}`) * 0.45;
        const vida = (frame / 16 + random(`bv${i}`)) % 1;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.17, Math.sin(a) * r]} scale={0.02 + 0.07 * vida}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#ffe6a0" transparent opacity={0.85 * (1 - vida * 0.6)} emissive="#ffd060" emissiveIntensity={0.4} />
          </mesh>
        );
      })}
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 1.4, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.06, 10, 24]} />
          <meshStandardMaterial color="#3a404d" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );

const Ingredientes: React.FC<{ t: number }> = ({ t }) =>
  t <= 0.01 ? null : (
    <group position={[0, 1.15, 1.6]} scale={t}>
      {/* bolsa de harina */}
      <group position={[-0.95, 0, 0]} rotation={[0.1, 0.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 1, 0.45]} />
          <meshStandardMaterial color="#efe6d0" roughness={0.85} />
        </mesh>
        <group position={[0, 0, 0.231]}>
          <Cartel texto="HARINA" fondo="#b23a2e" ancho={0.74} />
        </group>
      </group>
      {/* vaso de agua */}
      <group position={[0.1, -0.1, 0]}>
        <mesh>
          <cylinderGeometry args={[0.3, 0.24, 0.75, 32, 1, true]} />
          <meshStandardMaterial color="#dcecff" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.265, 0.235, 0.52, 32]} />
          <meshStandardMaterial color="#4aa8ff" transparent opacity={0.8} roughness={0.1} />
        </mesh>
      </group>
      {/* salero */}
      <group position={[0.95, -0.18, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.2, 0.25, 0.6, 24]} />
          <meshStandardMaterial color="#f4f7ff" roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.21, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#c6cfdd" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );

const Lluvia: React.FC<{ t: number; frame: number }> = ({ t, frame }) =>
  t <= 0.01 ? null : (
    <group position={[0, 1.55, 2]}>
      <group scale={t}>
        {[[-0.75, 0, 0.45], [-0.25, 0.22, 0.6], [0.35, 0.14, 0.55], [0.8, -0.02, 0.4], [0.05, -0.08, 0.52]].map(([x, y, r], i) => (
          <mesh key={i} position={[x, y, 0]}>
            <sphereGeometry args={[r, 32, 24]} />
            <meshStandardMaterial color="#9fb0c8" roughness={0.95} />
          </mesh>
        ))}
      </group>
      {Array.from({ length: 36 }, (_, i) => {
        const x = (random(`lx${i}`) - 0.5) * 2.4;
        const fase = (frame / 20 + random(`lf${i}`)) % 1;
        return (
          <mesh key={i} position={[x, -0.45 - fase * 1.9, (random(`lz${i}`) - 0.5) * 0.6]} scale={[0.028 * t, 0.12 * t, 0.028 * t]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color="#7cc4ff" emissive="#3d8fe0" emissiveIntensity={0.7} />
          </mesh>
        );
      })}
    </group>
  );

const Pregunta: React.FC<{ t: number; frame: number }> = ({ t, frame }) =>
  t <= 0.01 ? null : (
    <group position={[0, 1.35 + 0.08 * Math.sin(frame / 10), 2.2]} scale={t}>
      <mesh position={[0, 0.35, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.38, 0.13, 16, 48, Math.PI * 1.45]} />
        <meshStandardMaterial color="#ffc53d" emissive="#ffb020" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, -0.14, 0]}>
        <capsuleGeometry args={[0.13, 0.14, 8, 16]} />
        <meshStandardMaterial color="#ffc53d" emissive="#ffb020" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <sphereGeometry args={[0.16, 24, 16]} />
        <meshStandardMaterial color="#ffc53d" emissive="#ffb020" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );

export const TortaFrita: React.FC<{ e: EstadoTortaFrita; mapa?: boolean }> = ({ e, mapa = true }) => (
  <group>
    {mapa && (
      <Mapa3D
        alcance={40}
        resaltar={{
          Argentina: { color: "#2f6fae", alto: 0.3 },
          Chile: { color: e.chile > 0.5 ? "#e0703a" : "#566a52", alto: 0.3 * e.chile, borde: e.chile > 0.5 },
        }}
      />
    )}
    {e.torta > 0.01 && (
      <group position={[0, -0.35, 2.4]} rotation={[Math.PI / 2 - 0.45, Math.sin(e.frame / 28) * 0.3, e.frame / 140]} scale={1.3 * e.torta}>
        <Torta />
      </group>
    )}
    <Olla t={e.olla} frame={e.frame} />
    <Ingredientes t={e.ingredientes} />
    <EnElMapa t={e.cuyo} frame={e.frame} lon={-68.6} lat={-33.2} nombre="SOPAIPILLA" color="#d9521f" dx={-0.1} />
    <EnElMapa t={e.noreste} frame={e.frame} lon={-58.6} lat={-27.6} nombre="CHIPÁ CUERITO" color="#1f8f55" dx={0.05} dy={0.68} ancho={2.1} />
    <EnElMapa t={e.centro} frame={e.frame} lon={-62.5} lat={-36} nombre="TORTA FRITA" color="#7a4fd0" dx={-0.25} ancho={1.8} />
    <Lluvia t={e.lluvia} frame={e.frame} />
    <Pregunta t={e.pregunta} frame={e.frame} />
  </group>
);
