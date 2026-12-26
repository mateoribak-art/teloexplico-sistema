import React, { useMemo } from "react";
import * as THREE from "three";

// Piezas para videos de tormentas sobre Mapa3D (plano XY visto desde +z):
// Ciclon (espiral que gira antihorario, como en el hemisferio norte), Flecha de viento y EtiquetaMapa.

/** Brazos en espiral. `giro` en radianes: positivo = antihorario visto desde arriba. */
export const Ciclon: React.FC<{ x: number; y: number; z?: number; radio?: number; giro: number; v?: number; color?: string }> = ({
  x,
  y,
  z = 0.45,
  radio = 0.55,
  giro,
  v = 1,
  color = "#e8f4ff",
}) => {
  const brazos = useMemo(
    () =>
      [0, 1, 2].map((i) => {
        // hacia afuera el ángulo decrece: los brazos quedan "arrastrados" por un giro antihorario
        const pts = Array.from({ length: 30 }, (_, j) => {
          const t = j / 29;
          const r = 0.12 + 0.88 * t;
          const a = (i * Math.PI * 2) / 3 - t * 3.6;
          return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
        });
        const curva = new THREE.CatmullRomCurve3(pts);
        return [0.11, 0.075, 0.035].map(
          (g, k) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva.getPoints(60).slice(0, 61 - k * 8)), 60, g, 8, false),
        );
      }),
    [],
  );
  if (v <= 0.01) return null;
  return (
    <group position={[x, y, z]} rotation={[0, 0, giro]} scale={[radio * v, radio * v, radio * 0.6 * v]}>
      {brazos.map((capas, i) =>
        capas.map((geo, k) => (
          <mesh key={`${i}-${k}`} geometry={geo}>
            <meshBasicMaterial color={color} transparent opacity={(0.28 + k * 0.2) * v} depthWrite={false} toneMapped={false} />
          </mesh>
        )),
      )}
      <mesh>
        <torusGeometry args={[0.14, 0.045, 10, 36]} />
        <meshBasicMaterial color={color} transparent opacity={v} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Flecha plana sobre el mapa: nace en (x, y) y apunta según `ang` (0 = este, PI/2 = norte). */
export const Flecha: React.FC<{ x: number; y: number; z?: number; ang: number; largo?: number; ancho?: number; color: string; v?: number; punta?: boolean }> = ({
  x,
  y,
  z = 0.55,
  ang,
  largo = 0.5,
  ancho = 0.07,
  color,
  v = 1,
  punta = true,
}) => {
  const geo = useMemo(() => {
    if (!punta) return new THREE.BoxGeometry(largo, ancho, 0.04).translate(largo / 2, 0, 0.02);
    const s = new THREE.Shape();
    const c = largo * 0.62;
    s.moveTo(0, -ancho / 2);
    s.lineTo(c, -ancho / 2);
    s.lineTo(c, -ancho * 1.4);
    s.lineTo(largo, 0);
    s.lineTo(c, ancho * 1.4);
    s.lineTo(c, ancho / 2);
    s.lineTo(0, ancho / 2);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  }, [largo, ancho, punta]);
  if (v <= 0.01) return null;
  return (
    <mesh geometry={geo} position={[x, y, z]} rotation={[0, 0, ang]} scale={[v, 1, 1]}>
      <meshBasicMaterial color={color} transparent opacity={v} toneMapped={false} />
    </mesh>
  );
};

/** Nombre chico apoyado sobre el mapa. */
export const EtiquetaMapa: React.FC<{ x: number; y: number; z?: number; texto: string; alto?: number; color?: string; v?: number }> = ({
  x,
  y,
  z = 0.62,
  texto,
  alto = 0.16,
  color = "#ffffff",
  v = 1,
}) => {
  const { tex, razon } = useMemo(() => {
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    const fuente = "800 90px Arial, Helvetica, sans-serif";
    g.font = fuente;
    c.width = Math.ceil(g.measureText(texto).width) + 40;
    c.height = 130;
    g.font = fuente;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 16;
    g.lineJoin = "round";
    g.strokeStyle = "rgba(5,10,22,0.92)";
    g.strokeText(texto, c.width / 2, 68);
    g.fillStyle = color;
    g.fillText(texto, c.width / 2, 68);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { tex, razon: c.width / c.height };
  }, [texto, color]);
  if (v <= 0.01) return null;
  return (
    <mesh position={[x, y, z]} renderOrder={10}>
      <planeGeometry args={[alto * razon, alto]} />
      <meshBasicMaterial map={tex} transparent opacity={v} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
