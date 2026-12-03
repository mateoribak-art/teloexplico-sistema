import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Escena "ola de calor": tres días (fichas) con dos barras cada uno, la máxima y la mínima,
// y una línea de umbral por barra. La barra se pone naranja si pasa el umbral y azul si no.
// Todo sale del estado (frame), nada de useFrame.

export type EstadoOla = {
  frame: number;
  vis: [number, number, number];      // 0..1 aparece cada día
  maxT: [number, number, number];     // temperatura máxima por día (°C)
  minT: [number, number, number];     // temperatura mínima por día (°C)
  umbral: number;                     // 0..1 aparece la línea de umbral
  umbralMax: number;                  // °C del umbral de la máxima
  umbralMin: number;                  // °C del umbral de la mínima
  atenuar: number;                    // 0..1 todo se apaga
};

const NARANJA = "#ff7a1a";
const AZUL = "#4a8bff";
const ESC = 0.1;     // unidades por grado
const BASE = 10;     // °C en el piso de las barras
const SEP = 2.1;

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

const texEtiqueta = (a: string, b: string) => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = "#10172c";
  rr(g, 0, 0, 512, 160, 30);
  g.fill();
  g.fillStyle = "#ffffff";
  g.font = "bold 78px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(a, 256, 56);
  g.fillStyle = "#8ea2d6";
  g.font = "bold 46px Arial";
  g.fillText(b, 256, 120);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const geoPanel = new RoundedBoxGeometry(1.9, 4.4, 0.2, 5, 0.12);
const geoBarra = new RoundedBoxGeometry(0.5, 1, 0.4, 4, 0.08);

const Barra: React.FC<{ x: number; t: number; umbral: number; umbralOp: number; op: number }> = ({ x, t, umbral, umbralOp, op }) => {
  const h = Math.max(0.05, (t - BASE) * ESC);
  const hot = Math.min(1, Math.max(0, (t - umbral) * 4 + 0.5)); // pasa el umbral → naranja
  const color = new THREE.Color(AZUL).lerp(new THREE.Color(NARANJA), hot);
  const yU = 0.4 + (umbral - BASE) * ESC;
  return (
    <group position={[x, 0, 0.3]}>
      <mesh geometry={geoBarra} position={[0, 0.4 + h / 2, 0]} scale={[1, h, 1]} castShadow>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25 + 0.5 * hot} roughness={0.4} metalness={0.1} transparent opacity={op} />
      </mesh>
      {umbralOp > 0.01 ? (
        <mesh position={[0, yU, 0.25]}>
          <boxGeometry args={[0.78, 0.045, 0.06]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={umbralOp * op} />
        </mesh>
      ) : null}
    </group>
  );
};

const Dia: React.FC<{ i: number; op: number; maxT: number; minT: number; e: EstadoOla }> = ({ i, op, maxT, minT, e }) => {
  const tex = useMemo(() => texEtiqueta(`DÍA ${i + 1}`, "MÁX · MÍN"), [i]);
  if (op <= 0.001) return null;
  const o = op * (1 - 0.7 * e.atenuar);
  return (
    <group position={[(i - 1) * SEP, 0.4, 0]} scale={0.85 + 0.15 * op}>
      <mesh geometry={geoPanel} position={[0, 2.2, 0]} castShadow>
        <meshStandardMaterial color="#0e1324" roughness={0.6} metalness={0.1} transparent opacity={o} />
      </mesh>
      <mesh position={[0, -0.25, 0.15]}>
        <planeGeometry args={[1.7, 0.53]} />
        <meshBasicMaterial map={tex} transparent opacity={o} />
      </mesh>
      <Barra x={-0.45} t={maxT} umbral={e.umbralMax} umbralOp={e.umbral} op={o} />
      <Barra x={0.45} t={minT} umbral={e.umbralMin} umbralOp={e.umbral} op={o} />
    </group>
  );
};

export const OlaCalor: React.FC<{ e: EstadoOla }> = ({ e }) => (
  <group>
    {[0, 1, 2].map((i) => (
      <Dia key={i} i={i} op={e.vis[i]} maxT={e.maxT[i]} minT={e.minT[i]} e={e} />
    ))}
  </group>
);

export const estadoPortadaOla = (): EstadoOla => ({
  frame: 20,
  vis: [1, 1, 1],
  maxT: [35, 36, 34],
  minT: [24, 25, 23],
  umbral: 1,
  umbralMax: 32.3,
  umbralMin: 22,
  atenuar: 0,
});
