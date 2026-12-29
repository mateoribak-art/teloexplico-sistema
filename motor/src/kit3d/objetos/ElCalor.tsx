import React, { useMemo } from "react";
import * as THREE from "three";

// El calor / la calor: dos dados de letras (EL azul, LA naranja), un termómetro que sube,
// un libro antiguo abierto, un sol y una hoja de examen. El piso está en y = 0; todo entra en x ±2,3.
// Los carteles son texturas de canvas (no hacen falta fuentes ni imágenes).

export type EstadoElCalor = {
  frame: number;
  temp: number; // 0..1 sube el termómetro
  sol: number; // 0..1
  el: number; // 0..1 presencia del dado EL
  la: number; // 0..1 presencia del dado LA
  focoEl: number; // 0..1 EL adelante y brillando
  focoLa: number; // 0..1 LA adelante y brillando
  tacha: number; // 0..1 cruz roja sobre LA (la corrección)
  libro: number; // 0..1 libro antiguo
  zonas: number; // 0..1 carteles Andalucía / América
  examen: number; // 0..1 hoja de examen
  giro: number; // radianes del dado LA
};

export const estadoElCalorBase: EstadoElCalor = {
  frame: 0, temp: 0.5, sol: 1, el: 0, la: 0, focoEl: 0, focoLa: 0, tacha: 0, libro: 0, zonas: 0, examen: 0, giro: 0,
};

const useCartel = (texto: string, fondo: string, color: string, w = 512, h = 512, tam = 250) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    g.fillStyle = fondo;
    g.fillRect(0, 0, w, h);
    g.fillStyle = color;
    g.font = `900 ${tam}px Arial, Helvetica, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(texto, w / 2, h / 2 + tam * 0.04);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [texto, fondo, color, w, h, tam]);

const Dado: React.FC<{ texto: string; color: string; x: number; presencia: number; foco: number; giro?: number; alza?: number }> = ({ texto, color, x, presencia, foco, giro = 0, alza = 0 }) => {
  const cartel = useCartel(texto, color, "#ffffff");
  if (presencia <= 0.01) return null;
  const s = presencia * (1 + 0.22 * foco - 0.2 * alza);
  return (
    // `alza`: el dado sube y se centra (sale del libro)
    <group position={[x * (1 - 0.75 * foco) * (1 - alza), 0.8 * s + 0.25 * foco + 1.7 * alza, 0.6 + 0.7 * foco]} rotation={[0, giro, 0]} scale={s}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.6, 1.6, 1.6]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} emissive={color} emissiveIntensity={0.1 + 0.35 * foco} />
      </mesh>
      {/* la palabra en las cuatro caras: al girar siempre se lee */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
          <mesh position={[0, 0, 0.806]}>
            <planeGeometry args={[1.45, 1.45]} />
            <meshBasicMaterial map={cartel} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Termometro: React.FC<{ temp: number }> = ({ temp }) => {
  const h = 0.2 + 2.6 * temp;
  return (
    <group position={[0, 0, -1.4]}>
      <mesh position={[0, 2.2, 0]}>
        <capsuleGeometry args={[0.3, 3, 8, 24]} />
        <meshStandardMaterial color="#cfe4ff" roughness={0.1} metalness={0.1} transparent opacity={0.3} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <sphereGeometry args={[0.52, 32, 24]} />
        <meshStandardMaterial color="#ff4d4d" roughness={0.3} emissive="#ff4d4d" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 0.8 + h / 2, 0]}>
        <cylinderGeometry args={[0.15, 0.15, h, 24]} />
        <meshStandardMaterial color="#ff4d4d" roughness={0.3} emissive="#ff4d4d" emissiveIntensity={0.55} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[0.45, 1.4 + i * 0.42, 0]}>
          <boxGeometry args={[i % 2 ? 0.18 : 0.3, 0.05, 0.05]} />
          <meshStandardMaterial color="#e8eefc" />
        </mesh>
      ))}
    </group>
  );
};

const Sol: React.FC<{ t: number; frame: number }> = ({ t, frame }) =>
  t <= 0.01 ? null : (
    <group position={[1.7, 4.1, -2.2]} scale={t} rotation={[0, 0, frame / 90]}>
      <mesh>
        <sphereGeometry args={[0.55, 32, 24]} />
        <meshStandardMaterial color="#ffc53d" emissive="#ffb020" emissiveIntensity={0.9} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 0.95 + 0.07 * Math.sin(frame / 8 + i);
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a - Math.PI / 2]}>
            <coneGeometry args={[0.09, 0.34, 10]} />
            <meshStandardMaterial color="#ffc53d" emissive="#ffb020" emissiveIntensity={0.7} />
          </mesh>
        );
      })}
    </group>
  );

const Cruz: React.FC<{ t: number }> = ({ t }) =>
  t <= 0.01 ? null : (
    <group position={[0.3, 1.25, 2.55]} scale={1.3 - 0.3 * t}>
      {[Math.PI / 4, -Math.PI / 4].map((a) => (
        <mesh key={a} rotation={[0, 0, a]}>
          <boxGeometry args={[1.8 * t, 0.17, 0.08]} />
          <meshStandardMaterial color="#ff4d4d" emissive="#ff4d4d" emissiveIntensity={0.7} />
        </mesh>
      ))}
    </group>
  );

const Libro: React.FC<{ t: number }> = ({ t }) => {
  const hoja = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const g = c.getContext("2d")!;
    g.fillStyle = "#e9d8ae";
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = "#6b4a2b";
    // renglones de letra antigua: trazos, sin texto (no se inventa ninguna cita)
    for (let y = 60; y < 600; y += 44) for (let x = 50; x < 450; x += 62) g.fillRect(x, y, 34 + ((x * y) % 22), 9);
    g.fillStyle = "#a8322a";
    g.fillRect(46, 46, 62, 62);
    const t2 = new THREE.CanvasTexture(c);
    t2.colorSpace = THREE.SRGBColorSpace;
    return t2;
  }, []);
  if (t <= 0.01) return null;
  return (
    <group position={[0, 0.75, 1.2]} scale={0.9 * t} rotation={[0.55, 0, 0]}>
      {[-1, 1].map((l) => (
        <group key={l} rotation={[0, 0, l * 0.14]}>
          <mesh position={[l * 0.72, -0.07, 0]} castShadow>
            <boxGeometry args={[1.45, 0.14, 1.55]} />
            <meshStandardMaterial color="#6b2f22" roughness={0.6} />
          </mesh>
          <mesh position={[l * 0.68, 0.05, 0]}>
            <boxGeometry args={[1.3, 0.1, 1.4]} />
            <meshStandardMaterial color="#e9d8ae" roughness={0.8} />
          </mesh>
          <mesh position={[l * 0.68, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.22, 1.32]} />
            <meshStandardMaterial map={hoja} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Placa: React.FC<{ texto: string; x: number; t: number }> = ({ texto, x, t }) => {
  const cartel = useCartel(texto, "#f4f1e8", "#14213d", 640, 180, 88);
  if (t <= 0.01) return null;
  return (
    <group position={[x, 0.3, 1.9]} scale={t}>
      <mesh castShadow>
        <boxGeometry args={[1.8, 0.56, 0.18]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.095]}>
        <planeGeometry args={[1.72, 0.48]} />
        <meshBasicMaterial map={cartel} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Examen: React.FC<{ t: number }> = ({ t }) => {
  const hoja = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 600;
    c.height = 760;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fbfaf4";
    g.fillRect(0, 0, 600, 760);
    g.fillStyle = "#9db4d6";
    for (let y = 130; y < 730; y += 70) g.fillRect(40, y, 520, 3);
    g.textAlign = "center";
    g.fillStyle = "#14213d";
    g.font = "900 64px Arial, Helvetica, sans-serif";
    g.fillText("EXAMEN", 300, 90);
    g.font = "900 104px Arial, Helvetica, sans-serif";
    g.fillText("EL CALOR", 300, 325);
    g.strokeStyle = "#1f9d55";
    g.lineWidth = 34;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(185, 510);
    g.lineTo(270, 600);
    g.lineTo(430, 420);
    g.stroke();
    const t2 = new THREE.CanvasTexture(c);
    t2.colorSpace = THREE.SRGBColorSpace;
    return t2;
  }, []);
  if (t <= 0.01) return null;
  return (
    <group position={[0, 1.85, 1.6]} scale={t} rotation={[0, (1 - t) * 1.2, -0.04]}>
      <mesh castShadow>
        <boxGeometry args={[2.7, 3.42, 0.08]} />
        <meshStandardMaterial color="#e6e2d6" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[2.66, 3.37]} />
        <meshBasicMaterial map={hoja} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const ElCalor: React.FC<{ e: EstadoElCalor }> = ({ e }) => (
  <group>
    <Sol t={e.sol} frame={e.frame} />
    <Termometro temp={e.temp} />
    <Dado texto="EL" color="#2f7de0" x={-1.15} presencia={e.el} foco={e.focoEl} />
    <Dado texto="LA" color="#f07a1a" x={1.15} presencia={e.la} foco={e.focoLa} giro={e.giro} alza={e.libro} />
    <Cruz t={e.tacha} />
    <Libro t={e.libro} />
    <Placa texto="ANDALUCÍA" x={-1.05} t={e.zonas} />
    <Placa texto="AMÉRICA" x={1.05} t={e.zonas} />
    <Examen t={e.examen} />
  </group>
);

export const estadoPortadaElCalor = (): EstadoElCalor => ({ ...estadoElCalorBase, temp: 0.85, el: 1, la: 1 });
