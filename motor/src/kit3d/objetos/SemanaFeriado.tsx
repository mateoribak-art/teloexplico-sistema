import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Escena "feriados trasladables": una semana de siete fichas (L M X J V S D) y una ficha FERIADO
// que se apoya en un día y se desliza al lunes. Todo sale del estado (frame), nada de useFrame.

export type EstadoSemana = {
  frame: number;
  semana: number;   // 0..1 aparece la semana
  ficha: number;    // 0..1 opacidad de la ficha FERIADO
  fichaX: number;   // índice de día (0 = lunes ... 6 = domingo), puede ser decimal
  fichaY: number;   // altura extra (salto al moverse)
  fija: number;     // 0..1 la ficha se pone azul y con candado (no se mueve)
  lunes: number;    // 0..1 brillo del lunes
  dias: number[];   // 0..1 brillo por día (largo 7)
  ambar: number;    // 0..1 brillo ámbar de la ficha
};

const NOM = ["L", "M", "X", "J", "V", "S", "D"];
const AMBAR = "#ffc233";
const AZUL = "#4a8bff";
const SEP = 1.05;

const texHalo = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "#ffc233cc");
  grad.addColorStop(0.5, "#ffc23355");
  grad.addColorStop(1, "#ffc23300");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

const texDia = (letra: string, finde: boolean) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const g = c.getContext("2d")!;
  g.fillStyle = finde ? "#1a2038" : "#10172c";
  rr(g, 0, 0, 256, 320, 36);
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = finde ? "#3b4770" : "#2a3560";
  rr(g, 6, 6, 244, 308, 30);
  g.stroke();
  g.fillStyle = finde ? "#7f8bb3" : "#ffffff";
  g.font = "bold 170px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(letra, 128, 170);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const texFicha = (aviso: string) => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0b0f1c";
  g.font = "bold 74px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(aviso, 256, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const geoDia = new RoundedBoxGeometry(0.95, 1.25, 0.2, 5, 0.1);
const geoFicha = new RoundedBoxGeometry(1.3, 0.62, 0.22, 5, 0.12);

const Dia: React.FC<{ i: number; op: number; glow: number }> = ({ i, op, glow }) => {
  const tex = useMemo(() => texDia(NOM[i], i >= 5), [i]);
  const halo = useMemo(() => texHalo(), []);
  if (op <= 0.001) return null;
  const x = (i - 3) * SEP;
  return (
    <group position={[x, 1.5, 0]} scale={0.85 + 0.15 * op}>
      <mesh geometry={geoDia} castShadow>
        <meshStandardMaterial color="#0e1324" roughness={0.6} metalness={0.1} transparent opacity={op} />
      </mesh>
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[0.91, 1.21]} />
        <meshBasicMaterial map={tex} transparent opacity={op} />
      </mesh>
      {glow > 0.01 ? (
        <mesh position={[0, 0, -0.14]}>
          <planeGeometry args={[2.4, 2.8]} />
          <meshBasicMaterial map={halo} transparent opacity={0.38 * glow * op} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

const Ficha: React.FC<{ e: EstadoSemana }> = ({ e }) => {
  const tex = useMemo(() => texFicha("FERIADO"), []);
  if (e.ficha <= 0.001) return null;
  const x = (e.fichaX - 3) * SEP;
  const color = new THREE.Color(AMBAR).lerp(new THREE.Color(AZUL), e.fija);
  return (
    <group position={[x, 2.95 + e.fichaY, 0.25]} scale={0.8 + 0.2 * e.ficha}>
      <mesh geometry={geoFicha} castShadow>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35 + 0.6 * e.ambar} roughness={0.45} metalness={0.15} transparent opacity={e.ficha} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <planeGeometry args={[1.0, 0.5]} />
        <meshBasicMaterial map={tex} transparent opacity={e.ficha} />
      </mesh>
      {e.fija > 0.05 ? (
        <group position={[0.0, -0.5, 0.12]}>
          <mesh>
            <boxGeometry args={[0.32, 0.24, 0.1]} />
            <meshStandardMaterial color="#8ea2d6" roughness={0.6} metalness={0.2} transparent opacity={e.fija * e.ficha} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <torusGeometry args={[0.11, 0.035, 12, 28, Math.PI]} />
            <meshStandardMaterial color="#8ea2d6" roughness={0.6} metalness={0.2} transparent opacity={e.fija * e.ficha} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

export const SemanaFeriado: React.FC<{ e: EstadoSemana }> = ({ e }) => (
  <group>
    {NOM.map((_, i) => (
      <Dia key={i} i={i} op={e.semana} glow={Math.max(e.dias[i] ?? 0, i === 0 ? e.lunes : 0)} />
    ))}
    <Ficha e={e} />
  </group>
);

export const estadoPortadaSemana = (): EstadoSemana => ({
  frame: 20,
  semana: 1,
  ficha: 1,
  fichaX: 0,
  fichaY: 0,
  fija: 0,
  lunes: 1,
  dias: [0, 0, 0, 0, 0, 0, 0],
  ambar: 1,
});
