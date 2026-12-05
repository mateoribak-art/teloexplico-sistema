import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Celular parado al sol con termómetro al costado (zona verde 0 a 35, zona roja arriba), vidrio de auto,
// ondas de calor, batería que se acorta y sombra fresca. Todo sale del frame. Piso en y = 0, celular en x = 0.

export type EstadoCelularSol = {
  frame: number;
  sol: number; // 0..1 aparece el sol (y los rayos)
  termo: number; // 0..1 aparece el termómetro con la zona verde
  nivel: number; // 0..1 temperatura (0 = 0 °C, 0.5 = 35 °C, 1 = muy caliente)
  auto: number; // 0..1 aparece la cabina de vidrio (auto estacionado)
  alerta: number; // 0..1 pantalla roja de aviso
  bateria: number; // 0..1 aparece la barra de batería
  vida: number; // 0..1 la barra se acorta (0 = llena, 1 = corta)
  sombra: number; // 0..1 se apaga el sol y el celular queda a la sombra
};

export const CS = { ancho: 1.1, alto: 2.2, grosor: 0.14, y: 1.25 };
const TERMO_X = -2.1;
const TERMO_ALTO = 3.4;

export const CelularSol: React.FC<{ e: EstadoCelularSol }> = ({ e }) => {
  const f = e.frame;
  const cuerpo = useMemo(() => new RoundedBoxGeometry(CS.ancho, CS.alto, CS.grosor, 4, 0.12), []);
  const pantalla = useMemo(() => new RoundedBoxGeometry(CS.ancho - 0.1, CS.alto - 0.1, 0.02, 3, 0.08), []);
  const rojo = new THREE.Color("#ff3b30");
  const azul = new THREE.Color("#14233f");
  const caliente = Math.max(0, Math.min(1, (e.nivel - 0.5) * 2));
  const colorPant = azul.clone().lerp(rojo, Math.max(e.alerta, caliente * 0.3) * (0.7 + 0.2 * Math.sin(f / 5)));
  const colorTermo = new THREE.Color("#4dd08a").lerp(new THREE.Color("#ff4a3a"), Math.max(0, Math.min(1, (e.nivel - 0.45) * 5)));
  const sol = e.sol * (1 - e.sombra);
  const bateriaAncho = 1.3 * (1 - 0.65 * e.vida);
  const nOndas = 6;
  return (
    <group>
      {/* sol */}
      {sol > 0.01 && (
        <group position={[1.7, 4.5, -0.5]} scale={[sol * 0.5, sol * 0.5, sol * 0.5]} rotation={[0, 0, f / 90]}>
          <mesh>
            <sphereGeometry args={[0.6, 24, 18]} />
            <meshBasicMaterial color="#ffc93c" />
          </mesh>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh key={i} rotation={[0, 0, (i / 10) * Math.PI * 2]} position={[Math.cos((i / 10) * Math.PI * 2) * 1.0, Math.sin((i / 10) * Math.PI * 2) * 1.0, 0]}>
              <boxGeometry args={[0.45 + 0.1 * Math.sin(f / 6 + i), 0.09, 0.05]} />
              <meshBasicMaterial color="#ffb02e" />
            </mesh>
          ))}
        </group>
      )}
      {/* celular */}
      <group position={[0.4, CS.y, 0]}>
        <mesh geometry={cuerpo} castShadow receiveShadow>
          <meshStandardMaterial color="#dfe3ea" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh geometry={pantalla} position={[0, 0, CS.grosor / 2 + 0.005]}>
          <meshStandardMaterial color={colorPant} emissive={colorPant} emissiveIntensity={0.55 + 0.35 * e.alerta} roughness={0.2} />
        </mesh>
        {/* ondas de calor sobre el celular */}
        {caliente > 0.05 &&
          Array.from({ length: nOndas }, (_, i) => {
            const t = (f * 0.02 + i / nOndas) % 1;
            return (
              <mesh key={i} position={[(i - 2.5) * 0.18, CS.alto / 2 + 0.1 + t * 1.2, 0.1]}>
                <boxGeometry args={[0.06, 0.4, 0.02]} />
                <meshBasicMaterial color="#ff8a5a" transparent opacity={0.6 * Math.sin(Math.PI * t) * caliente} depthWrite={false} />
              </mesh>
            );
          })}
      </group>
      {/* termómetro */}
      {e.termo > 0.01 && (
        <group position={[TERMO_X, 0, 0.3]} scale={[e.termo, e.termo, e.termo]}>
          <mesh position={[0, TERMO_ALTO / 2 + 0.2, 0]}>
            <boxGeometry args={[0.5, TERMO_ALTO, 0.12]} />
            <meshStandardMaterial color="#e8edf5" roughness={0.3} />
          </mesh>
          {/* zona verde 0..35 */}
          <mesh position={[0, 0.2 + (TERMO_ALTO * 0.5) / 2, 0.07]}>
            <boxGeometry args={[0.62, TERMO_ALTO * 0.5, 0.04]} />
            <meshBasicMaterial color="#2fbf71" transparent opacity={0.35} />
          </mesh>
          {/* línea de 35 */}
          <mesh position={[0, 0.2 + TERMO_ALTO * 0.5, 0.1]}>
            <boxGeometry args={[0.85, 0.07, 0.04]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* mercurio */}
          <mesh position={[0, 0.2 + (TERMO_ALTO * Math.max(0.02, e.nivel)) / 2, 0.1]}>
            <boxGeometry args={[0.22, TERMO_ALTO * Math.max(0.02, e.nivel), 0.06]} />
            <meshStandardMaterial color={colorTermo} emissive={colorTermo} emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 0.1, 0.1]}>
            <sphereGeometry args={[0.28, 18, 14]} />
            <meshStandardMaterial color={colorTermo} emissive={colorTermo} emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
      {/* cabina de vidrio del auto */}
      {e.auto > 0.01 && (
        <group position={[0.4, 1.6, 0]} scale={[e.auto, e.auto, e.auto]}>
          <mesh>
            <boxGeometry args={[2.3, 3.4, 1.6]} />
            <meshStandardMaterial color="#9fd0ff" transparent opacity={0.18} roughness={0.05} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -1.72, 0]}>
            <boxGeometry args={[2.4, 0.12, 1.7]} />
            <meshStandardMaterial color="#3a4a66" roughness={0.5} />
          </mesh>
        </group>
      )}
      {/* batería */}
      {e.bateria > 0.01 && (
        <group position={[-0.1, 4.0, 0.3]} scale={[e.bateria, e.bateria, e.bateria]}>
          <mesh>
            <boxGeometry args={[1.5, 0.55, 0.1]} />
            <meshStandardMaterial color="#e8edf5" roughness={0.3} />
          </mesh>
          <mesh position={[0.82, 0, 0]}>
            <boxGeometry args={[0.1, 0.22, 0.1]} />
            <meshStandardMaterial color="#e8edf5" />
          </mesh>
          <mesh position={[-0.65 + bateriaAncho / 2, 0, 0.07]}>
            <boxGeometry args={[bateriaAncho, 0.4, 0.06]} />
            <meshStandardMaterial color={e.vida > 0.3 ? "#ff8a3a" : "#4dd08a"} emissive={e.vida > 0.3 ? "#ff8a3a" : "#4dd08a"} emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const estadoPortadaCelularSol = (): EstadoCelularSol => ({
  frame: 30,
  sol: 1,
  termo: 1,
  nivel: 0.8,
  auto: 0,
  alerta: 1,
  bateria: 0,
  vida: 0,
  sombra: 0,
});
