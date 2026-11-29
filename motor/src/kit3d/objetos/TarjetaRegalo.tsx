import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Tarjeta de regalo (izquierda) y celular del estafador (derecha, oscuro).
// Los números de la tarjeta viajan al celular del estafador; un signo de prohibido lo marca.
// Disfraces (placas) y reloj urgente arriba del estafador; después una moneda vuelve a la tarjeta y un tilde verde.
// Todo sale del frame. Piso en y = 0.

export type EstadoTarjetaRegalo = {
  frame: number;
  tarjeta: number; // 0..1 aparece la tarjeta
  codigo: number; // 0..1 aparecen los números bajo la tarjeta
  vuela: number; // 0..1 los números viajan al estafador
  prohibido: number; // 0..1 signo rojo de prohibido sobre el estafador
  disfraz: number; // 0..1 placas de "oficial" sobre el estafador
  urgente: number; // 0..1 reloj rojo pulsante
  reembolso: number; // 0..1 la moneda vuelve a la tarjeta
  tilde: number; // 0..1 tilde verde
};

const XA = -1.35;
const XB = 1.35;
const Y = 1.7;

const Emisivo: React.FC<{ color: string; i?: number }> = ({ color, i = 0.6 }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={i} />
);

export const TarjetaRegalo: React.FC<{ e: EstadoTarjetaRegalo }> = ({ e }) => {
  const f = e.frame;
  const tarjeta = useMemo(() => new RoundedBoxGeometry(2.0, 1.25, 0.08, 4, 0.1), []);
  const cel = useMemo(() => new RoundedBoxGeometry(1.1, 2.2, 0.14, 4, 0.12), []);
  const pant = useMemo(() => new RoundedBoxGeometry(1.0, 2.08, 0.02, 3, 0.08), []);
  const pulso = 1 + Math.sin(f / 4) * 0.1;
  const flota = Math.sin(f / 14) * 0.05;

  const numeros = Array.from({ length: 5 }, (_, i) => {
    const t = Math.min(1, Math.max(0, e.vuela * 1.5 - i * 0.1));
    const x0 = XA - 0.8 + i * 0.4;
    const y0 = Y - 1.1;
    const x = x0 + (XB - x0) * t;
    const y = y0 + (Y + 0.1 - y0) * t + Math.sin(t * Math.PI) * 0.7;
    return { x, y, t };
  });

  const tx = XB + (XA - XB) * e.reembolso;
  const ty = Y + 0.4 + Math.sin(e.reembolso * Math.PI) * 1.0;

  return (
    <group>
      {/* tarjeta de regalo */}
      <group position={[XA, Y + flota, 0]} rotation={[0, 0.25, 0.05]} scale={[e.tarjeta, e.tarjeta, e.tarjeta]}>
        <mesh geometry={tarjeta} castShadow receiveShadow>
          <meshStandardMaterial color="#e8365d" metalness={0.3} roughness={0.35} />
        </mesh>
        {/* cinta del moño */}
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.28, 1.25, 0.02]} />
          <Emisivo color="#ffd23d" i={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[2.0, 0.28, 0.02]} />
          <Emisivo color="#ffd23d" i={0.4} />
        </mesh>
        <mesh position={[-0.14, 0.02, 0.1]} rotation={[0, 0, 0.5]}>
          <torusGeometry args={[0.15, 0.05, 8, 16]} />
          <Emisivo color="#ffd23d" i={0.5} />
        </mesh>
        <mesh position={[0.14, 0.02, 0.1]} rotation={[0, 0, -0.5]}>
          <torusGeometry args={[0.15, 0.05, 8, 16]} />
          <Emisivo color="#ffd23d" i={0.5} />
        </mesh>
      </group>

      {/* celular del estafador */}
      <group position={[XB, Y, 0]}>
        <mesh geometry={cel} castShadow receiveShadow>
          <meshStandardMaterial color="#2a2f3a" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh geometry={pant} position={[0, 0, 0.085]}>
          <meshStandardMaterial color="#222833" emissive="#222833" emissiveIntensity={0.4} roughness={0.2} />
        </mesh>
      </group>

      {/* números de la tarjeta */}
      {e.codigo > 0.02 &&
        numeros.map((n, i) => (
          <group key={i} position={[n.x, n.y, 0.3]} scale={[e.codigo, e.codigo, e.codigo]}>
            <mesh>
              <boxGeometry args={[0.32, 0.4, 0.06]} />
              <Emisivo color={n.t > 0.9 ? "#ff6a4a" : "#9fd0ff"} i={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[0.14, 0.18]} />
              <meshStandardMaterial color="#10203a" />
            </mesh>
          </group>
        ))}

      {/* placas de "oficial" (disfraz) */}
      {e.disfraz > 0.02 &&
        [0, 1].map((i) => (
          <group
            key={i}
            position={[XB + (i === 0 ? -0.55 : 0.55), Y + 1.7 + flota, 0.3]}
            scale={[e.disfraz, e.disfraz, e.disfraz]}
          >
            <mesh>
              <boxGeometry args={[0.8, 0.5, 0.05]} />
              <Emisivo color={i === 0 ? "#4a90d9" : "#ffc53d"} i={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[0.5, 0.08]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, -0.12, 0.04]}>
              <planeGeometry args={[0.35, 0.06]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

      {/* reloj urgente */}
      {e.urgente > 0.02 && (
        <group position={[XB, Y + 2.65, 0.3]} scale={[e.urgente * pulso, e.urgente * pulso, e.urgente]}>
          <mesh>
            <circleGeometry args={[0.42, 32]} />
            <Emisivo color="#ff3b30" i={0.7} />
          </mesh>
          <mesh position={[0, 0.1, 0.03]}>
            <boxGeometry args={[0.07, 0.3, 0.03]} />
            <Emisivo color="#ffffff" i={0.8} />
          </mesh>
          <mesh position={[0.08, 0, 0.03]} rotation={[0, 0, -1.2]}>
            <boxGeometry args={[0.07, 0.22, 0.03]} />
            <Emisivo color="#ffffff" i={0.8} />
          </mesh>
        </group>
      )}

      {/* signo de prohibido sobre el estafador */}
      {e.prohibido > 0.02 && (
        <group position={[XB, Y, 0.5]} scale={[e.prohibido, e.prohibido, e.prohibido]}>
          <mesh>
            <ringGeometry args={[0.78, 0.95, 40]} />
            <Emisivo color="#ff3b30" i={0.8} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[1.7, 0.17]} />
            <Emisivo color="#ff3b30" i={0.8} />
          </mesh>
        </group>
      )}

      {/* moneda que vuelve a tu tarjeta */}
      {e.reembolso > 0.02 && e.reembolso < 0.98 && (
        <group position={[tx, ty, 0.4]} rotation={[0, f / 8, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.06, 28]} />
            <meshStandardMaterial color="#ffc53d" emissive="#ffc53d" emissiveIntensity={0.5} metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* tilde verde sobre la tarjeta */}
      {e.tilde > 0.02 && (
        <group position={[XA, Y + 1.9, 0.4]} scale={[e.tilde, e.tilde, e.tilde]}>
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

export const portadaTarjetaRegalo = (): EstadoTarjetaRegalo => ({
  frame: 0,
  tarjeta: 1,
  codigo: 1,
  vuela: 0.5,
  prohibido: 1,
  disfraz: 0,
  urgente: 0,
  reembolso: 0,
  tilde: 0,
});
