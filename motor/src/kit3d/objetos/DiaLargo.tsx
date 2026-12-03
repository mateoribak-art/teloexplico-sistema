import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Escena "día más largo": tres pistas de 24 horas (Ushuaia, Buenos Aires, Salta) y una barra de luz
// que crece de la salida a la puesta del sol del 21/12/2026 (timeanddate.com). Todo sale del estado.

export type EstadoDia = {
  frame: number;
  filas: [number, number, number]; // 0..1 aparece cada pista (Ushuaia, BA, Salta)
  luz: [number, number, number];   // 0..1 la barra de luz crece
  brillo: [number, number, number]; // 0..1 resalta la pista
  reloj: number;                    // 0..1 horas del eje
};

const AMBAR = "#ffc233";
const LARGO = 8; // 24 horas
const H = (h: number) => (h / 24 - 0.5) * LARGO;
const FILAS = [
  { nombre: "USHUAIA", sale: 4 + 51 / 60, pone: 22 + 11 / 60, y: 4.0 },
  { nombre: "BUENOS AIRES", sale: 5 + 37 / 60, pone: 20 + 6 / 60, y: 2.6 },
  { nombre: "SALTA", sale: 6 + 29 / 60, pone: 20 + 10 / 60, y: 1.2 },
];

const texto = (t: string, w: number, h: number, px: number, color: string, align: CanvasTextAlign = "center") => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = color;
  g.font = `bold ${px}px Arial`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(t, align === "left" ? 8 : w / 2, h / 2 + 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

const geoPista = new RoundedBoxGeometry(LARGO, 0.7, 0.2, 5, 0.1);

const Fila: React.FC<{ i: number; op: number; luz: number; brillo: number }> = ({ i, op, luz, brillo }) => {
  const f = FILAS[i];
  const nombre = useMemo(() => texto(f.nombre, 640, 110, 84, "#ffffff", "left"), [f.nombre]);
  if (op <= 0.001) return null;
  const x0 = H(f.sale);
  const x1 = H(f.pone);
  const ancho = Math.max(0.001, (x1 - x0) * luz);
  return (
    <group position={[0, f.y, 0]} scale={0.9 + 0.1 * op}>
      <mesh geometry={geoPista} castShadow>
        <meshStandardMaterial color="#10172c" roughness={0.6} metalness={0.1} transparent opacity={op} />
      </mesh>
      {luz > 0.001 ? (
        <mesh position={[x0 + ancho / 2, 0, 0.13]}>
          <boxGeometry args={[ancho, 0.5, 0.12]} />
          <meshStandardMaterial
            color={AMBAR}
            emissive={AMBAR}
            emissiveIntensity={0.4 + 0.6 * brillo}
            roughness={0.45}
            transparent
            opacity={op}
          />
        </mesh>
      ) : null}
      {luz > 0.001 ? (
        <mesh position={[x0 + ancho, 0, 0.2]}>
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshStandardMaterial color="#fff2b0" emissive="#ffd34d" emissiveIntensity={1.1} transparent opacity={op} />
        </mesh>
      ) : null}
      <mesh position={[-LARGO / 2 + 2.6, 0.72, 0.1]}>
        <planeGeometry args={[5.2, 0.9]} />
        <meshBasicMaterial map={nombre} transparent opacity={op} />
      </mesh>
    </group>
  );
};

const Eje: React.FC<{ op: number }> = ({ op }) => {
  const marcas = useMemo(() => [0, 6, 12, 18, 24].map((h) => ({ h, tex: texto(`${h}`, 128, 90, 64, "#9fb0e6") })), []);
  if (op <= 0.001) return null;
  return (
    <group>
      {marcas.map((m) => (
        <group key={m.h} position={[H(m.h), 0.35, 0]}>
          <mesh position={[0, 0.45, 0.1]}>
            <planeGeometry args={[0.9, 0.63]} />
            <meshBasicMaterial map={m.tex} transparent opacity={op} />
          </mesh>
          <mesh position={[0, 2.35, -0.05]}>
            <boxGeometry args={[0.03, 4.5, 0.02]} />
            <meshBasicMaterial color="#2a3560" transparent opacity={0.8 * op} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const DiaLargo: React.FC<{ e: EstadoDia }> = ({ e }) => (
  <group>
    <Eje op={e.reloj} />
    {[0, 1, 2].map((i) => (
      <Fila key={i} i={i} op={e.filas[i]} luz={e.luz[i]} brillo={e.brillo[i]} />
    ))}
  </group>
);

export const estadoPortadaDia = (): EstadoDia => ({
  frame: 20,
  filas: [1, 1, 1],
  luz: [1, 1, 1],
  brillo: [1, 0.3, 0.3],
  reloj: 1,
});
