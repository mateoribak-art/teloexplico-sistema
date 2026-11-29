import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Tu celular (izquierda) con globos de chat de un número desconocido; el estafador (derecha, oscuro).
// Arriba, una fila de celulitos que se prenden de a uno (el mismo mensaje a cientos de teléfonos).
// Una moneda viaja de tu celular al suyo; después un ícono de llamada verde (el número de siempre) y un tilde.
// Todo sale del frame. Piso en y = 0.

export type EstadoChatFalso = {
  frame: number;
  globo1: number; // 0..1 globo gris "soy yo, número nuevo"
  globo2: number; // 0..1 globo amarillo urgente
  masivo: number; // 0..1 fila de celulitos que se prenden
  moneda: number; // 0..1 la moneda viaja a la derecha
  llamada: number; // 0..1 ícono de llamada verde con ondas
  pregunta: number; // 0..1 globo con "?"
  tilde: number; // 0..1 tilde verde
};

const W = 1.2;
const H = 2.4;
const Y = 1.5;
const XA = -1.25;
const XB = 1.25;

const Celular: React.FC<{ x: number; pant: THREE.Color; brillo: number; oscuro?: boolean }> = ({ x, pant, brillo, oscuro }) => {
  const cuerpo = useMemo(() => new RoundedBoxGeometry(W, H, 0.14, 4, 0.12), []);
  const pantalla = useMemo(() => new RoundedBoxGeometry(W - 0.1, H - 0.12, 0.02, 3, 0.08), []);
  return (
    <group position={[x, Y, 0]}>
      <mesh geometry={cuerpo} castShadow receiveShadow>
        <meshStandardMaterial color={oscuro ? "#2a2f3a" : "#dfe3ea"} metalness={0.7} roughness={0.28} />
      </mesh>
      <mesh geometry={pantalla} position={[0, 0, 0.085]}>
        <meshStandardMaterial color={pant} emissive={pant} emissiveIntensity={brillo} roughness={0.2} />
      </mesh>
    </group>
  );
};

const Emisivo: React.FC<{ color: string; i?: number }> = ({ color, i = 0.6 }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={i} />
);

export const ChatFalso: React.FC<{ e: EstadoChatFalso }> = ({ e }) => {
  const f = e.frame;
  const t = e.moneda;
  const tx = XA + (XB - XA) * t;
  const ty = Y + 0.2 + Math.sin(t * Math.PI) * 1.1;
  const pulso = 1 + Math.sin(f / 5) * 0.08;
  return (
    <group>
      <Celular x={XA} pant={new THREE.Color("#1c3d5e")} brillo={0.4} />
      <Celular x={XB} pant={new THREE.Color("#222833")} brillo={0.3} oscuro />

      {/* globo gris: el mensaje del número desconocido */}
      {e.globo1 > 0.02 && (
        <group position={[XA - 0.05, Y + 0.7, 0.2]} scale={[e.globo1, e.globo1, e.globo1]}>
          <mesh>
            <boxGeometry args={[0.85, 0.5, 0.05]} />
            <Emisivo color="#e6edf5" i={0.35} />
          </mesh>
          {[0.1, -0.08].map((dy, i) => (
            <mesh key={i} position={[0, dy, 0.04]}>
              <planeGeometry args={[i === 0 ? 0.65 : 0.4, 0.07]} />
              <meshStandardMaterial color="#6b7f94" />
            </mesh>
          ))}
        </group>
      )}

      {/* globo amarillo: el pedido urgente con signo $ */}
      {e.globo2 > 0.02 && (
        <group position={[XA + 0.1, Y + 0.0, 0.2]} scale={[e.globo2, e.globo2, e.globo2]}>
          <mesh>
            <boxGeometry args={[0.85, 0.5, 0.05]} />
            <Emisivo color="#ffc53d" i={0.7} />
          </mesh>
          <mesh position={[-0.25, 0, 0.04]}>
            <circleGeometry args={[0.15, 20]} />
            <Emisivo color="#1a1a1a" i={0.2} />
          </mesh>
          <mesh position={[0.1, 0, 0.04]}>
            <planeGeometry args={[0.4, 0.08]} />
            <Emisivo color="#1a1a1a" i={0.2} />
          </mesh>
        </group>
      )}

      {/* fila de celulitos que se prenden: el mismo mensaje a muchos teléfonos */}
      {e.masivo > 0.02 &&
        Array.from({ length: 9 }, (_, i) => {
          const prendido = e.masivo * 9 > i + 0.5;
          const elegido = i === 4;
          return (
            <group key={i} position={[-2.4 + i * 0.6, 4.5, 0.2]} scale={[e.masivo, e.masivo, e.masivo]}>
              <mesh>
                <boxGeometry args={[0.36, 0.64, 0.05]} />
                <meshStandardMaterial
                  color={prendido ? (elegido ? "#ff3b30" : "#9fd0ff") : "#2a2f3a"}
                  emissive={prendido ? (elegido ? "#ff3b30" : "#4a90d9") : "#000000"}
                  emissiveIntensity={prendido ? 0.7 : 0}
                />
              </mesh>
            </group>
          );
        })}

      {/* moneda que viaja a la cuenta del estafador */}
      {t > 0.02 && (
        <group position={[tx, ty, 0.4]} rotation={[0, f / 8, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.06, 28]} />
            <meshStandardMaterial color="#ffc53d" emissive="#ffc53d" emissiveIntensity={0.5} metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* ícono de llamada verde con ondas: el número de siempre */}
      {e.llamada > 0.02 && (
        <group position={[XA, Y + H / 2 + 0.9, 0.3]} scale={[e.llamada, e.llamada, e.llamada]}>
          <mesh>
            <circleGeometry args={[0.5, 32]} />
            <Emisivo color="#25d366" i={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.03]} rotation={[0, 0, -0.6]}>
            <boxGeometry args={[0.2, 0.52, 0.04]} />
            <Emisivo color="#ffffff" i={0.8} />
          </mesh>
          <mesh position={[0, 0, -0.02]} scale={[pulso * 1.25, pulso * 1.25, 1]}>
            <ringGeometry args={[0.5, 0.56, 32]} />
            <Emisivo color="#25d366" i={0.6} />
          </mesh>
        </group>
      )}

      {/* globo con signo de pregunta */}
      {e.pregunta > 0.02 && (
        <group position={[XB, Y + H / 2 + 0.8, 0.3]} scale={[e.pregunta, e.pregunta, e.pregunta]}>
          <mesh>
            <circleGeometry args={[0.5, 32]} />
            <Emisivo color="#4a90d9" i={0.7} />
          </mesh>
          <mesh position={[0, 0.12, 0.03]}>
            <torusGeometry args={[0.16, 0.05, 8, 20, Math.PI * 1.5]} />
            <Emisivo color="#ffffff" i={0.8} />
          </mesh>
          <mesh position={[0, -0.22, 0.03]}>
            <circleGeometry args={[0.06, 12]} />
            <Emisivo color="#ffffff" i={0.8} />
          </mesh>
        </group>
      )}

      {/* tilde verde sobre tu celular */}
      {e.tilde > 0.02 && (
        <group position={[XA, Y - 0.3, 0.4]} scale={[e.tilde, e.tilde, e.tilde]}>
          <mesh>
            <circleGeometry args={[0.45, 32]} />
            <Emisivo color="#25d366" i={0.7} />
          </mesh>
          <mesh position={[-0.11, -0.07, 0.03]} rotation={[0, 0, -0.78]}>
            <boxGeometry args={[0.1, 0.27, 0.04]} />
            <Emisivo color="#ffffff" i={0.8} />
          </mesh>
          <mesh position={[0.09, 0.04, 0.03]} rotation={[0, 0, 0.78]}>
            <boxGeometry args={[0.1, 0.5, 0.04]} />
            <Emisivo color="#ffffff" i={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
};
