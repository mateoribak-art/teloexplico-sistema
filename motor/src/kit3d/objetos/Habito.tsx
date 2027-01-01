import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Escena "cuánto tarda un hábito". Piezas:
//  - Muro: 66 fichas de días (6 x 11) que se van llenando; una marca en el 21, una perdida, la 66 dorada.
//  - Bucle: taza (la señal) → recorrido que se engrosa con cada repetición → cerebro.
//  - Gente: 96 personitas del estudio.
//  - Rango: barra de 0 a 254 días con marcas en 18, 66 y 254.
// Todo sale de props (nada de useFrame).

export type EstadoHabito = {
  frame: number;
  muro: number; // 0..1 aparece
  muroY: number; // altura del centro del muro
  dias: number; // fichas llenas (0..66)
  marca21: number; // 0..1 ficha 21 en rojo
  perdido: number; // 0..1 la ficha 30 queda sin hacer
  meta: number; // 0..1 la ficha 66 en dorado
  bucle: number; // 0..1 taza + cerebro
  repes: number; // 0..1 el camino se engrosa
  gente: number; // 0..1 las 96 personas
  rango: number; // 0..1 la barra
  marcas: number; // 0..3 cuántas marcas de la barra
};

const VERDE = "#12915a";
const ROJO = "#ff4a3d";
const ORO = "#ffc53d";
const APAGADA = "#33405f";

const textura = (texto: string, color: string, fondo?: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  if (fondo) {
    g.fillStyle = fondo;
    g.fillRect(0, 0, 256, 256);
  }
  g.fillStyle = color;
  g.font = `bold ${texto.length > 2 ? 120 : 150}px Arial`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(texto, 128, 138);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const Rotulo: React.FC<{ texto: string; color?: string; pos: [number, number, number]; tam: number }> = ({ texto, color = "#ffffff", pos, tam }) => {
  const t = useMemo(() => textura(texto, color), [texto, color]);
  return (
    <mesh position={pos}>
      <planeGeometry args={[tam, tam]} />
      <meshBasicMaterial map={t} transparent depthWrite={false} />
    </mesh>
  );
};

const fichaGeo = new RoundedBoxGeometry(0.46, 0.43, 0.2, 4, 0.07);

const posFicha = (i: number): [number, number, number] => [
  -1.4 + (i % 6) * 0.56,
  3.55 - Math.floor(i / 6) * 0.52,
  0,
];

const Muro: React.FC<{ e: EstadoHabito }> = ({ e }) => {
  const numeros = useMemo(() => Array.from({ length: 66 }, (_, i) => textura(String(i + 1), "#ffffff")), []);
  if (e.muro <= 0.001) return null;
  return (
    // el centro local del muro está en y = 0.95
    <group position={[0, e.muroY - 0.95 * 0.92 * (0.6 + 0.4 * e.muro), 0]} scale={0.92 * (0.6 + 0.4 * e.muro)}>
      {numeros.map((t, i) => {
        const lleno = Math.max(0, Math.min(1, e.dias - i));
        const es21 = i === 20 ? e.marca21 : 0;
        const esPerdida = i === 29 ? e.perdido : 0;
        const esMeta = i === 65 ? e.meta : 0;
        let color = lleno > 0.5 ? VERDE : APAGADA;
        if (es21 > 0.5) color = ROJO;
        if (esPerdida > 0.5) color = "#6b7280";
        if (esMeta > 0.5) color = ORO;
        const salto = 1 + 0.25 * Math.sin(lleno * Math.PI) + 0.5 * es21 + 0.55 * esMeta + 0.3 * esPerdida;
        const destacada = es21 > 0.5 || esMeta > 0.5 || esPerdida > 0.5;
        return (
          <group key={i} position={[posFicha(i)[0], posFicha(i)[1], destacada ? 0.35 : 0]} scale={salto}>
            <mesh geometry={fichaGeo} castShadow>
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={destacada ? 0.25 : 0.04} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.105]}>
              <planeGeometry args={[0.38, 0.38]} />
              <meshBasicMaterial map={t} transparent opacity={lleno > 0.5 || destacada ? 1 : 0.55} depthWrite={false} />
            </mesh>
            {esPerdida > 0.5
              ? [0.7, -0.7].map((a) => (
                  <mesh key={a} position={[0, 0, 0.14]} rotation={[0, 0, a]}>
                    <boxGeometry args={[0.52, 0.07, 0.05]} />
                    <meshBasicMaterial color={ROJO} />
                  </mesh>
                ))
              : null}
          </group>
        );
      })}
    </group>
  );
};

const CURVA = new THREE.CubicBezierCurve3(
  new THREE.Vector3(-1.3, -0.6, 0),
  new THREE.Vector3(-2.6, 1.4, 0),
  new THREE.Vector3(1.6, 0.4, 0),
  new THREE.Vector3(0.3, 2.3, 0),
);

const LOBULOS: [number, number, number, number][] = [
  [-0.6, 0, 0, 0.62],
  [0, 0.28, 0.1, 0.72],
  [0.65, 0.05, 0, 0.62],
  [-0.25, -0.22, 0.35, 0.55],
  [0.35, -0.25, 0.35, 0.52],
  [0.05, 0.05, -0.35, 0.65],
];

const Bucle: React.FC<{ e: EstadoHabito }> = ({ e }) => {
  const grosor = 0.04 + 0.2 * e.repes;
  const camino = useMemo(() => new THREE.TubeGeometry(CURVA, 64, grosor, 16, false), [grosor]);
  if (e.bucle <= 0.001) return null;
  const vuelta = (e.frame % 24) / 24;
  const pulso = CURVA.getPoint(vuelta);
  const latido = 1 + 0.05 * Math.sin(e.frame / 4) * e.repes;
  return (
    <group scale={0.6 + 0.4 * e.bucle}>
      {/* cerebro */}
      <group position={[0.3, 2.65, 0]} scale={latido}>
        {LOBULOS.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <sphereGeometry args={[r, 32, 32]} />
            <meshStandardMaterial color="#f08fae" emissive="#c2426d" emissiveIntensity={0.15 + 0.5 * e.repes} roughness={0.55} />
          </mesh>
        ))}
      </group>
      {/* camino que se engrosa */}
      <mesh geometry={camino}>
        <meshStandardMaterial color={VERDE} emissive={VERDE} emissiveIntensity={0.25 + 0.6 * e.repes} roughness={0.4} />
      </mesh>
      <mesh position={pulso}>
        <sphereGeometry args={[grosor + 0.14, 24, 24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* taza de café: la señal */}
      <group position={[-1.3, -1.05, 0.2]} rotation={[0.25, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.6, 0.5, 1, 40]} />
          <meshStandardMaterial color="#f4f1ea" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.505, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.52, 40]} />
          <meshStandardMaterial color="#5a3418" roughness={0.3} />
        </mesh>
        <mesh position={[0.62, 0, 0]} castShadow>
          <torusGeometry args={[0.28, 0.09, 16, 32]} />
          <meshStandardMaterial color="#f4f1ea" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

const Gente: React.FC<{ op: number }> = ({ op }) => {
  if (op <= 0.001) return null;
  return (
    <group>
      {Array.from({ length: 96 }, (_, i) => {
        const llega = Math.max(0, Math.min(1, op * 2.4 - (i / 96) * 1.4));
        const x = -2.1 + (i % 8) * 0.6;
        const y = 3.5 - Math.floor(i / 8) * 0.46;
        const color = i % 5 === 0 ? ORO : i % 3 === 0 ? "#5aa9ff" : "#cdd6e6";
        return (
          <group key={i} position={[x, y, 0]} scale={llega}>
            <mesh position={[0, 0.12, 0]} castShadow>
              <sphereGeometry args={[0.1, 20, 20]} />
              <meshStandardMaterial color={color} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.11, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.17, 0.24, 20]} />
              <meshStandardMaterial color={color} roughness={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// x de un día sobre la barra (0..254)
const xDia = (d: number) => -2.4 + (d / 254) * 4.8;
const MARCAS: { d: number; texto: string; color: string; y: number }[] = [
  { d: 18, texto: "18", color: VERDE, y: 2.4 },
  { d: 254, texto: "254", color: ROJO, y: 2.4 },
  { d: 66, texto: "66", color: ORO, y: 0 },
];

const Rango: React.FC<{ e: EstadoHabito }> = ({ e }) => {
  if (e.rango <= 0.001) return null;
  return (
    <group position={[0, 0.1, 0]}>
      <mesh position={[-2.4 + 2.4 * e.rango, 1.1, 0]} scale={[e.rango, 1, 1]} castShadow>
        <boxGeometry args={[4.8, 0.34, 0.34]} />
        <meshStandardMaterial color="#5aa9ff" emissive="#2a6fd0" emissiveIntensity={0.4} roughness={0.4} />
      </mesh>
      {MARCAS.map((m, i) => {
        const s = Math.max(0, Math.min(1, e.marcas - i));
        if (s <= 0.001) return null;
        const arriba = m.y > 1.1;
        return (
          <group key={m.d}>
            <mesh position={[xDia(m.d), 1.1 + (arriba ? 0.45 : -0.45), 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.9 * s, 12]} />
              <meshBasicMaterial color={m.color} />
            </mesh>
            <mesh position={[xDia(m.d), 1.1, 0.1]} scale={s} castShadow>
              <sphereGeometry args={[0.3, 32, 32]} />
              <meshStandardMaterial color={m.color} emissive={m.color} emissiveIntensity={0.5} />
            </mesh>
            <Rotulo texto={m.texto} color={m.color} pos={[xDia(m.d) * 0.92, m.y, 0.2]} tam={1.3 * s} />
          </group>
        );
      })}
    </group>
  );
};

export const Habito: React.FC<{ e: EstadoHabito }> = ({ e }) => (
  <group>
    <Muro e={e} />
    <Bucle e={e} />
    <Gente op={e.gente} />
    <Rango e={e} />
  </group>
);

export const estadoPortadaHabito = (): EstadoHabito => ({
  frame: 20,
  muro: 1,
  muroY: 0.9,
  dias: 21,
  marca21: 1,
  perdido: 0,
  meta: 0,
  bucle: 0,
  repes: 0,
  gente: 0,
  rango: 0,
  marcas: 0,
});
