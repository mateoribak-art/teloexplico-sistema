import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Vuelo cancelado: avión, tablero de salidas cuyas filas pasan a rojo, voucher (boleto), pila de monedas (tu reembolso),
// reloj de horas y, en la pista, botella de agua, snack y escalera. Todo sale del frame. Piso en y = 0.
// Sin texto en 3D: los rótulos van en Chips.

export type EstadoVuelo = {
  frame: number;
  avion: number; // 0..1 aparece el avión
  tablero: number; // 0..1 aparece el tablero de salidas
  rojas: number; // 0..1 filas del tablero que pasan a cancelado
  tormenta: number; // 0..1 nubes oscuras y nieve
  voucher: number; // 0..1 aparece el boleto/voucher
  acepta: number; // 0..1 tilde sobre el voucher (aceptado)
  rechaza: number; // 0..1 cruz roja sobre el voucher
  monedas: number; // 0..1 cuántas monedas quedan en tu pila
  pila: number; // 0..1 aparece la pila
  reloj: number; // 0..1 aparece el reloj
  horas: number; // horas marcadas en el reloj (0..12)
  agua: number; // 0..1 botella y snack
  escalera: number; // 0..1 escalera para bajar
};

const Mat: React.FC<{ color: string; i?: number; metal?: number; rug?: number }> = ({ color, i = 0.2, metal = 0.2, rug = 0.4 }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={i * 0.3} metalness={metal} roughness={rug} />
);

const caja = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);

const Avion: React.FC = () => {
  const ala = useMemo(() => caja(1.0, 0.09, 4.0, 0.04), []);
  const cola = useMemo(() => caja(0.55, 0.07, 1.5, 0.03), []);
  const deriva = useMemo(() => caja(0.6, 1.0, 0.08, 0.04), []);
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.45, 2.9, 10, 28]} />
        <Mat color="#e9eef7" metal={0.35} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-1.1 + i * 0.3, 0.1, 0.44]}>
          <circleGeometry args={[0.07, 16]} />
          <Mat color="#3f7fd6" i={0.6} />
        </mesh>
      ))}
      <mesh geometry={ala} position={[0.1, -0.15, 0]} rotation={[0, -0.28, 0]} castShadow>
        <Mat color="#b9c6da" metal={0.45} />
      </mesh>
      <mesh geometry={cola} position={[-1.65, 0.1, 0]} castShadow>
        <Mat color="#b9c6da" metal={0.45} />
      </mesh>
      <mesh geometry={deriva} position={[-1.65, 0.75, 0]} rotation={[0, 0, 0.35]} castShadow>
        <Mat color="#e8365d" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.25, -0.45, s * 1.0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.2, 0.17, 0.6, 20]} />
          <Mat color="#4a5570" metal={0.6} />
        </mesh>
      ))}
    </group>
  );
};

export const VueloCancelado: React.FC<{ e: EstadoVuelo }> = ({ e }) => {
  const f = e.frame;
  const panel = useMemo(() => caja(4.6, 1.9, 0.18, 0.08), []);
  const fila = useMemo(() => caja(4.2, 0.32, 0.06, 0.03), []);
  const boleto = useMemo(() => caja(2.4, 1.3, 0.1, 0.1), []);
  const flota = Math.sin(f / 16) * 0.06;
  const esc = (v: number): [number, number, number] => [v, v, v];

  return (
    <group>
      {/* tablero de salidas */}
      {e.tablero > 0.02 && (
        <group position={[0, 3.55, -0.6]} scale={esc(e.tablero)}>
          <mesh geometry={panel} castShadow>
            <Mat color="#141c30" metal={0.5} />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const roja = e.rojas * 4 > i + 0.5;
            const y = 0.6 - i * 0.4;
            return (
              <group key={i} position={[0, y, 0.11]}>
                <mesh geometry={fila}>
                  <Mat color={roja ? "#ff3b30" : "#27406a"} i={roja ? 0.7 : 0.3} />
                </mesh>
                {[-1.6, -0.55, 0.3].map((x, j) => (
                  <mesh key={j} position={[x, 0, 0.04]}>
                    <planeGeometry args={[j === 0 ? 0.7 : 0.55, 0.09]} />
                    <Mat color="#ffffff" i={0.6} />
                  </mesh>
                ))}
                <mesh position={[1.65, 0, 0.04]}>
                  <circleGeometry args={[0.09, 16]} />
                  <Mat color={roja ? "#ffffff" : "#25d366"} i={0.8} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* avión en la pista */}
      {e.avion > 0.02 && (
        <group position={[0.15, 1.25 + flota * 0.4, 0]} rotation={[0.12, -0.3, 0]} scale={esc(e.avion * 0.95)}>
          <Avion />
        </group>
      )}

      {/* nubes y nieve */}
      {e.tormenta > 0.02 && (
        <group>
          {[[-1.9, 4.9], [0.2, 5.25], [2.0, 4.85]].map(([x, y], i) => (
            <group key={i} position={[x + Math.sin(f / 30 + i) * 0.15, y, -1.2]} scale={esc(e.tormenta)}>
              {[[0, 0, 0.6], [0.55, -0.1, 0.45], [-0.55, -0.12, 0.42]].map(([dx, dy, r], j) => (
                <mesh key={j} position={[dx, dy, 0]}>
                  <sphereGeometry args={[r, 24, 18]} />
                  <Mat color="#59657f" i={0.15} metal={0} rug={0.9} />
                </mesh>
              ))}
            </group>
          ))}
          {Array.from({ length: 36 }, (_, i) => {
            const x = -2.8 + ((i * 1.37) % 5.6);
            const y = 4.6 - ((i * 0.61 + f * 0.05) % 4.6);
            return (
              <mesh key={i} position={[x + Math.sin(f / 12 + i) * 0.1, y, 0.9]} scale={esc(e.tormenta)}>
                <sphereGeometry args={[0.035, 8, 8]} />
                <Mat color="#ffffff" i={0.9} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* voucher */}
      {e.voucher > 0.02 && (
        <group position={[0, 2.85 + flota, 0.8]} rotation={[0, 0.18, -0.06]} scale={esc(e.voucher)}>
          <mesh geometry={boleto} castShadow>
            <Mat color="#2f8fe0" />
          </mesh>
          {[0.3, 0.05, -0.2].map((y, i) => (
            <mesh key={i} position={[-0.3, y, 0.07]}>
              <planeGeometry args={[i === 0 ? 1.3 : 1.0, 0.11]} />
              <Mat color="#ffffff" i={0.6} />
            </mesh>
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[0.65, 0.52 - i * 0.13, 0.07]}>
              <planeGeometry args={[0.07, 0.06]} />
              <Mat color="#ffffff" i={0.6} />
            </mesh>
          ))}
          {e.acepta > 0.02 && (
            <group position={[0.75, -0.5, 0.2]} scale={esc(e.acepta)}>
              <mesh>
                <circleGeometry args={[0.45, 32]} />
                <Mat color="#25d366" i={0.7} />
              </mesh>
              <mesh position={[-0.11, -0.07, 0.03]} rotation={[0, 0, -0.78]}>
                <boxGeometry args={[0.1, 0.27, 0.04]} />
                <Mat color="#ffffff" i={0.8} />
              </mesh>
              <mesh position={[0.09, 0.04, 0.03]} rotation={[0, 0, 0.78]}>
                <boxGeometry args={[0.1, 0.5, 0.04]} />
                <Mat color="#ffffff" i={0.8} />
              </mesh>
            </group>
          )}
          {e.rechaza > 0.02 && (
            <group position={[0, 0, 0.22]} scale={esc(e.rechaza)}>
              {[1, -1].map((s) => (
                <mesh key={s} rotation={[0, 0, s * 0.55]}>
                  <boxGeometry args={[2.5, 0.2, 0.06]} />
                  <Mat color="#ff3b30" i={0.8} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}

      {/* pila de monedas: tu reembolso */}
      {e.pila > 0.02 &&
        [-0.75, 0, 0.75].map((x, c) =>
          Array.from({ length: 7 }, (_, i) => {
            const n = c * 7 + i;
            const t = Math.min(1, Math.max(0, e.monedas * 26 - (i * 3 + c)));
            if (t <= 0.02) return null;
            return (
              <mesh key={n} position={[x, 0.08 + i * 0.13 + (1 - t) * 2.2, 1.1]} scale={esc(e.pila * t)} castShadow>
                <cylinderGeometry args={[0.32, 0.32, 0.1, 28]} />
                <Mat color="#ffc53d" i={0.35} metal={0.65} rug={0.3} />
              </mesh>
            );
          }),
        )}

      {/* reloj de horas */}
      {e.reloj > 0.02 && (
        <group position={[0, 3.3, 0.6]} scale={esc(e.reloj)}>
          <mesh>
            <circleGeometry args={[1.0, 48]} />
            <Mat color="#f3f6fc" i={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <ringGeometry args={[0.98, 1.1, 48]} />
            <Mat color="#ffc53d" i={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <circleGeometry args={[0.82, 48, Math.PI / 2 - (e.horas / 12) * Math.PI * 2, (e.horas / 12) * Math.PI * 2 + 0.001]} />
            <Mat color="#ff6a4a" i={0.5} />
          </mesh>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.sin(a) * 0.88, Math.cos(a) * 0.88, 0.05]} rotation={[0, 0, -a]}>
                <planeGeometry args={[0.05, 0.14]} />
                <Mat color="#10203a" />
              </mesh>
            );
          })}
          <group position={[0, 0, 0.08]} rotation={[0, 0, -(e.horas / 12) * Math.PI * 2]}>
            <mesh position={[0, 0.36, 0]}>
              <boxGeometry args={[0.09, 0.72, 0.04]} />
              <Mat color="#10203a" />
            </mesh>
          </group>
        </group>
      )}

      {/* agua y snack */}
      {e.agua > 0.02 && (
        <group position={[-1.7, 0, 1.3]} scale={esc(e.agua)}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 1.1, 24]} />
            <Mat color="#5fd2ff" i={0.4} />
          </mesh>
          <mesh position={[0, 1.22, 0]}>
            <cylinderGeometry args={[0.13, 0.16, 0.24, 20]} />
            <Mat color="#ffffff" />
          </mesh>
          <mesh position={[0.65, 0.35, 0.1]} rotation={[0, 0, -0.15]} castShadow>
            <boxGeometry args={[0.55, 0.7, 0.2]} />
            <Mat color="#ff9f2e" i={0.35} />
          </mesh>
        </group>
      )}

      {/* escalera para bajar */}
      {e.escalera > 0.02 && (
        <group position={[1.0, 0, 1.2]} scale={esc(e.escalera)}>
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[i * 0.3, (5 - i) * 0.11, 0]} castShadow>
              <boxGeometry args={[0.3, (5 - i) * 0.22, 0.8]} />
              <Mat color="#25d366" i={0.3} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const portadaVuelo = (): EstadoVuelo => ({
  frame: 0,
  avion: 1,
  tablero: 0,
  rojas: 1,
  tormenta: 0,
  voucher: 1,
  acepta: 0,
  rechaza: 0,
  monedas: 1,
  pila: 0,
  reloj: 0,
  horas: 0,
  agua: 0,
  escalera: 0,
});
