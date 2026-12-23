import React from "react";
import * as THREE from "three";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-113-moon-illusion/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Estrellas, Suelo, Tierra } from "../../kit3d/cielo";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (superluna 23/12/2026) + ilusión de la Luna. Un solo mundo: cielo de noche con techos de un
// barrio. La Luna se ve enorme sobre los techos, dos fotos demuestran que mide lo mismo, el cerebro la
// "infla", los astronautas también la ven y la prueba de la uña. Fuentes: NASA (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  superluna: r.f(1),
  fotos: r.f(2),
  igual: r.f(3),
  cerebro: r.f(4),
  astro: r.f(5),
  prueba: r.f(6),
  alta: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (frame: number, pares: [number, number][]) => {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [x, y] of pares) {
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 0, 16], mira: [0, 0, 0], fov: 34 },
  { f: E.superluna - 2, pos: [0, 0, 14.6], mira: [0, 0, 0], fov: 34 },
  { f: E.superluna + 6, pos: [0, 0, 16], mira: [0, 0, 0], fov: 34 },
  { f: E.cerebro + 6, pos: [0, 0, 16], mira: [0, 0, 0], fov: 34 },
  { f: E.astro - 2, pos: [0, 0, 14.8], mira: [0, 0, 0], fov: 34 },
  { f: E.astro + 8, pos: [0, 0, 16], mira: [0, 0, 0], fov: 34 },
  { f: E.prueba + 8, pos: [0, 0, 15], mira: [0, 0, 0], fov: 34 },
  { f: DURACION, pos: [0, 0, 16], mira: [0, 0, 0], fov: 34 },
];

const DESTACAR = ["moon", "eyes", "supermoon", "subtle", "low", "high", "Same", "brain", "Astronauts", "Save", "fingernail", "bigger", "Send"];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.superluna, "whoosh", 0.4],
  [E.fotos, "pop", 0.45],
  [E.igual, "ding", 0.5],
  [E.cerebro, "scratch", 0.35],
  [E.astro, "whoosh", 0.4],
  [E.prueba, "sello", 0.4],
  [E.alta, "whoosh", 0.35],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

type V3 = [number, number, number];

const CRATERES: [number, number, number][] = [
  [-0.35, 0.3, 0.22],
  [0.28, 0.42, 0.13],
  [0.4, -0.12, 0.19],
  [-0.12, -0.4, 0.15],
  [-0.52, -0.1, 0.09],
  [0.08, 0.05, 0.1],
];

/** Luna llena: disco claro con cráteres y halo. `radio` en unidades del mundo. */
const Luna: React.FC<{ pos: V3; radio: number }> = ({ pos, radio }) => (
  <group position={pos} scale={radio}>
    <mesh>
      <circleGeometry args={[1, 64]} />
      <meshBasicMaterial color="#fff0c4" />
    </mesh>
    {CRATERES.map(([x, y, t], i) => (
      <mesh key={i} position={[x, y, 0.01 + i * 0.001]}>
        <circleGeometry args={[t, 28]} />
        <meshBasicMaterial color="#dcc68f" />
      </mesh>
    ))}
    <mesh position={[0, 0, -0.02]}>
      <circleGeometry args={[1.22, 64]} />
      <meshBasicMaterial color="#ffdf8f" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  </group>
);

/** anillo punteado: el tamaño real de la Luna */
const Anillo: React.FC<{ pos: V3; radio: number }> = ({ pos, radio }) => (
  <group position={pos}>
    {Array.from({ length: 28 }).map((_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * radio, Math.sin(a) * radio, 0]} rotation={[0, 0, a]}>
          <boxGeometry args={[0.07, 0.13, 0.05]} />
          <meshBasicMaterial color="#ff5a4a" />
        </mesh>
      );
    })}
  </group>
);

const CASAS: [number, number, number][] = [
  // x, ancho, alto
  [-2.5, 1.3, 1.1],
  [-1.15, 1.2, 0.7],
  [0.15, 1.3, 0.95],
  [1.45, 1.1, 0.6],
  [2.6, 1.2, 1.2],
];

/** techos del barrio en silueta, con ventanas prendidas */
const Techos: React.FC<{ y?: number; escala?: number; x?: number; z?: number }> = ({ y = -2.6, escala = 1, x = 0, z = 0.4 }) => (
  <group position={[x, y, z]} scale={escala}>
    {CASAS.map(([cx, an, al], i) => (
      <group key={i} position={[cx, 0, 0]}>
        <mesh position={[0, al / 2, 0]}>
          <boxGeometry args={[an, al, 0.3]} />
          <meshBasicMaterial color="#1b2440" />
        </mesh>
        <mesh position={[0, al + an * 0.18, 0]} scale={[1, 1, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[an * 0.66, an * 0.66, 0.3, 3]} />
          <meshBasicMaterial color="#141b31" />
        </mesh>
        <mesh position={[0, al * 0.5, 0.17]}>
          <planeGeometry args={[0.26, 0.26]} />
          <meshBasicMaterial color="#ffcf7a" />
        </mesh>
      </group>
    ))}
    <mesh position={[0, -1.2, 0]}>
      <boxGeometry args={[8, 2.4, 0.3]} />
      <meshBasicMaterial color="#10172b" />
    </mesh>
  </group>
);

/** foto de celular: marco, cielo, Luna del mismo tamaño y barras que miden el ancho */
const Foto: React.FC<{ x: number; baja: boolean; medir: number }> = ({ x, baja, medir }) => {
  const ly = baja ? -0.35 : 0.85;
  return (
    <group position={[x, 0.2, 0]}>
      <mesh position={[0, 0, -0.12]}>
        <boxGeometry args={[2.42, 3.82, 0.1]} />
        <meshBasicMaterial color="#e8eefc" />
      </mesh>
      <mesh position={[0, 0, -0.06]}>
        <planeGeometry args={[2.22, 3.62]} />
        <meshBasicMaterial color="#0b1430" />
      </mesh>
      <Luna pos={[0, ly, 0.02]} radio={0.62} />
      {baja && <Techos y={-1.35} escala={0.34} z={0.2} />}
      {medir > 0.01 && (
        <group position={[0, ly, 0.3]}>
          <mesh scale={[medir, 1, 1]} position={[0, -0.82, 0]}>
            <boxGeometry args={[1.24, 0.08, 0.05]} />
            <meshBasicMaterial color="#ff5a4a" />
          </mesh>
          {[-0.62, 0.62].map((px) => (
            <mesh key={px} position={[px * medir, -0.45, 0]}>
              <boxGeometry args={[0.04, 0.95, 0.04]} />
              <meshBasicMaterial color="#ff5a4a" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/** estación espacial chiquita */
const Estacion: React.FC<{ pos: V3; giro: number }> = ({ pos, giro }) => (
  <group position={pos} rotation={[0.3, giro, 0.15]}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.22, 0.22, 1.1, 20]} />
      <meshStandardMaterial color="#e6e9f2" roughness={0.4} metalness={0.4} />
    </mesh>
    {[-1.15, 1.15].map((px) => (
      <mesh key={px} position={[px, 0, 0]}>
        <boxGeometry args={[0.95, 0.6, 0.05]} />
        <meshStandardMaterial color="#3d6fd1" roughness={0.3} metalness={0.5} />
      </mesh>
    ))}
    <mesh>
      <boxGeometry args={[2.4, 0.05, 0.05]} />
      <meshStandardMaterial color="#c9ced9" />
    </mesh>
  </group>
);

/** brazo estirado con el índice en alto; la punta de la uña queda en el origen del grupo */
const Dedo: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <mesh position={[0, -0.55, 0]}>
      <capsuleGeometry args={[0.27, 1.0, 8, 20]} />
      <meshStandardMaterial color="#d99a74" roughness={0.7} />
    </mesh>
    <mesh position={[0, -0.02, 0.25]} scale={[0.19, 0.27, 0.06]}>
      <sphereGeometry args={[1, 24, 24]} />
      <meshStandardMaterial color="#f7cfc4" roughness={0.25} />
    </mesh>
    <mesh position={[0.42, -1.75, 0]} scale={[0.85, 0.7, 0.45]}>
      <sphereGeometry args={[1, 28, 28]} />
      <meshStandardMaterial color="#d08f69" roughness={0.75} />
    </mesh>
    {[0.38, 0.8, 1.16].map((px, i) => (
      <mesh key={i} position={[px, -1.3 - i * 0.13, 0.15]}>
        <capsuleGeometry args={[0.21, 0.25, 8, 16]} />
        <meshStandardMaterial color="#d99a74" roughness={0.7} />
      </mesh>
    ))}
    <mesh position={[0.75, -3.6, -0.1]} rotation={[0, 0, 0.18]}>
      <capsuleGeometry args={[0.5, 2.6, 8, 20]} />
      <meshStandardMaterial color="#b9323a" roughness={0.9} />
    </mesh>
  </group>
);

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const grande = frame < E.superluna || frame >= E.pregunta;
  // gancho: la Luna crece desde que arranca; en la pregunta vuelve igual
  const radioGrande = frame < E.superluna ? k(frame, [[0, 1.7], [E.superluna, 2.15]]) : k(frame, [[E.pregunta, 1.5], [E.pregunta + 40, 2.15]]);
  const extra = k(frame, [[E.superluna + 10, 1], [E.superluna + 34, 1.08]]);
  const medir = k(frame, [[E.igual - 2, 0], [E.igual + 10, 1]]);
  const fotoX = k(frame, [[E.fotos, 4.2], [E.fotos + 12, 1.3]]);
  const inflada = k(frame, [[E.cerebro, 0.95], [E.cerebro + 14, 0.95], [E.cerebro + 45, 1.95]]);
  // prueba: abajo sobre los techos, después sube con el dedo
  const lunaY = k(frame, [[E.prueba, -0.45], [E.alta, -0.45], [E.alta + 26, 2.0]]);
  const entra = k(frame, [[E.prueba, -2.6], [E.prueba + 16, 0]]);
  return (
    <>
      <Estrellas />
      {grande && (
        <>
          <Luna pos={[0, -0.7, 0]} radio={radioGrande} />
          <Techos />
        </>
      )}
      {frame >= E.superluna && frame < E.fotos && (
        <>
          <Luna pos={[-1.35, 0.2, 0]} radio={1.08} />
          <Luna pos={[1.3, 0.2, 0]} radio={1.08 * extra} />
          <Anillo pos={[1.3, 0.2, 0.2]} radio={1.08} />
        </>
      )}
      {frame >= E.fotos && frame < E.cerebro && (
        <>
          <Foto x={-fotoX} baja medir={medir} />
          <Foto x={fotoX} baja={false} medir={medir} />
        </>
      )}
      {frame >= E.cerebro && frame < E.astro && (
        <>
          <Luna pos={[0, -0.1, 0]} radio={inflada} />
          <Anillo pos={[0, -0.1, 0.2]} radio={0.95} />
          <Techos />
        </>
      )}
      {frame >= E.astro && frame < E.prueba && (
        <>
          <Luna pos={[1.25, 1.5, 0]} radio={0.75} />
          <Tierra pos={[0, -6.2, -1]} escala={4.6} />
          <Estacion pos={[k(frame, [[E.astro, -2.2], [E.prueba, -0.2]]), -0.2, 1]} giro={(frame - E.astro) * 0.012} />
        </>
      )}
      {frame >= E.prueba && frame < E.pregunta && (
        <>
          <Luna pos={[-0.22, lunaY, 0]} radio={0.21} />
          <Dedo pos={[0.22, lunaY + entra, 0.8]} />
          <Techos z={-0.4} />
          <Suelo y={-6} />
        </>
      )}
    </>
  );
};

export const MoonIllusionEn113: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["That *HUGE* moon?", "Your eyes are", "fooling you"]} hasta={E.superluna} />
      <Chip desde={E.superluna + 4} hasta={E.fotos} x={540} y={300}>
        Supermoon · extra size is <span style={{ color: ACENTO }}>subtle</span>
      </Chip>
      <Chip desde={E.fotos + 8} hasta={E.cerebro} x={270} y={420}>
        LOW
      </Chip>
      <Chip desde={E.fotos + 8} hasta={E.cerebro} x={810} y={420}>
        HIGH
      </Chip>
      <Chip desde={E.igual} hasta={E.cerebro} x={540} y={300}>
        Same zoom = <span style={{ color: ACENTO }}>same width</span>
      </Chip>
      <Chip desde={E.cerebro + 4} hasta={E.astro} x={540} y={300}>
        Your brain <span style={{ color: ACENTO }}>inflates it</span> · why? still debated
      </Chip>
      <Chip desde={E.astro + 4} hasta={E.prueba} x={540} y={300}>
        Astronauts <span style={{ color: ACENTO }}>see it too</span>
      </Chip>
      <Chip desde={E.prueba + 4} hasta={E.alta} x={540} y={300}>
        Arm straight · <span style={{ color: ACENTO }}>index fingernail</span>
      </Chip>
      <Chip desde={E.alta + 4} hasta={E.pregunta} x={540} y={300}>
        Low or high: <span style={{ color: ACENTO }}>about the same fit</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Did it look bigger? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.superluna} hasta={E.pregunta} texto="NASA · What's Up Dec. 2026 · The Moon Illusion" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={[]} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the friend who posts blurry moon photos"
        guardar="Save this: arm straight, index fingernail by the Moon, check low and high"
        comentar="Did it look bigger to you? Yes or no."
      />
      <Audio src={staticFile("en-113-moon-illusion/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, -0.3, 14], mira: [0, -0.3, 0], fov: 34 }];
export const PortadaEn113: React.FC = () => (
  <Portada arriba="that huge moon?" grande="Your eyes are fooling you" sello="SUPERMOON" colorSello={C.azul} numero={113}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Escena frame={E.superluna - 1} />
    </Estudio>
  </Portada>
);
