import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/145-manejar-dia-despues/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { CafeSobrio, estadoPortadaCafe, type EstadoCafe } from "../../kit3d/objetos/CafeSobrio";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Fin de año: brindaste anoche y hoy manejás. Adaptación del mundo de en-119 (persona vista por dentro).
// Mecanismo: la bebida pasa de la panza a la sangre; el reloj avanza; el café despierta pero el alcohol no baja.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  sangre: r.f(1),
  lata: r.f(2),
  horas: r.w(2, "dos"),
  dormir: r.f(3),
  noacelera: r.w(3, "pero"),
  cafe: r.f(4),
  ducha: r.w(4, "ducha"),
  sigue: r.w(4, "pero"),
  ruta: r.f(5),
  cero: r.w(5, "cero"),
  regla: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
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

const MIRA: [number, number, number] = [0, 0.7, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 1.3, 18], mira: [0, 1.1, 0], fov: 34 },
  { f: E.sangre - 6, pos: [0, 1.2, 16.5], mira: [0, 1, 0], fov: 34 },
  { f: E.sangre + 14, pos: [0.8, 0.6, 13], mira: [0, 0.4, 0], fov: 34 },
  { f: E.lata - 4, pos: [0.5, 0.7, 13], mira: [0, 0.5, 0], fov: 34 },
  { f: E.lata + 12, pos: [-0.4, 1, 18], mira: MIRA, fov: 34 },
  { f: E.dormir + 12, pos: [0.4, 1.8, 18], mira: [0, 1.2, 0], fov: 34 },
  { f: E.cafe - 4, pos: [0.4, 1.8, 18], mira: [0, 1.2, 0], fov: 34 },
  { f: E.cafe + 12, pos: [0, 0.9, 19], mira: [0, 1, 0], fov: 34 },
  { f: E.ruta + 12, pos: [-0.8, 0.8, 17], mira: MIRA, fov: 34 },
  { f: E.regla + 12, pos: [0.6, 0.6, 18], mira: MIRA, fov: 34 },
  { f: E.pregunta + 10, pos: [0.3, 1.2, 17], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 0.9, 19], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoCafe => ({
  frame,
  taza: k(frame, [
    [E.cafe, 0],
    [E.cafe + 16, 1],
    [E.ducha, 1],
    [E.ducha + 12, 0],
    [E.cta, 0],
    [E.cta + 16, 0.7],
  ]),
  ojos: k(frame, [
    [E.gancho, 0.55],
    [E.dormir, 0.55],
    [E.dormir + 10, 0.05],
    [E.cafe, 0.15],
    [E.cafe + 20, 1],
  ]),
  medidores: k(frame, [
    [E.cafe - 4, 0],
    [E.cafe + 6, 1],
    [E.ruta - 4, 1],
    [E.ruta + 6, 0],
  ]),
  despierto: k(frame, [
    [E.cafe, 0.25],
    [E.cafe + 36, 0.92],
  ]),
  juicio: k(frame, [
    [E.cafe, 0.68],
    [E.ruta, 0.64],
  ]),
  estomago: k(frame, [
    [E.sangre - 2, 0],
    [E.sangre + 12, 1],
    [E.lata - 4, 1],
    [E.lata + 6, 0],
  ]),
  ducha: k(frame, [
    [E.ducha - 2, 0],
    [E.ducha + 10, 1],
    [E.ruta - 4, 1],
    [E.ruta + 4, 0],
  ]),
  reloj: k(frame, [
    [E.lata - 2, 0],
    [E.lata + 8, 1],
    [E.cafe - 4, 1],
    [E.cafe + 4, 0],
  ]),
  hora: k(frame, [
    [E.lata, 0],
    [E.dormir, 2.2],
    [E.cafe, 6],
  ]),
  llaves: k(frame, [
    [E.ruta, 0],
    [E.ruta + 10, 1],
    [E.regla - 4, 1],
    [E.regla + 4, 0],
  ]),
  tachado: k(frame, [
    [E.cero, 0],
    [E.cero + 10, 1],
  ]),
  taxi: k(frame, [
    [E.regla - 4, 0],
    [E.regla + 18, 1],
    [E.cta - 4, 1],
    [E.cta + 6, 0],
  ]),
});

/** Lata grande de cerveza, al lado del reloj. */
const Lata: React.FC<{ op: number; frame: number }> = ({ op, frame }) => (
  <group position={[-1.8, 0.75, 0.9]} scale={op} rotation={[0, frame * 0.02, 0.08]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.45, 0.45, 1.6, 36]} />
      <meshStandardMaterial color="#d9a520" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh>
      <cylinderGeometry args={[0.455, 0.455, 0.55, 36]} />
      <meshStandardMaterial color="#f4efe6" roughness={0.5} />
    </mesh>
    {[-0.83, 0.83].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 0.08, 36]} />
        <meshStandardMaterial color="#c7d2de" metalness={0.9} roughness={0.25} />
      </mesh>
    ))}
  </group>
);

const DESTACAR = ["brindaste", "alcohol", "sangre", "cerveza", "promedio", "horas", "Dormiste", "acelera", "café", "ducha", "cero", "regla", "maneja", "sortea", "Mandáselo"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.sangre, "whoosh", 0.35],
  [E.sangre + 20, "burbuja", 0.45],
  [E.lata, "pop", 0.45],
  [E.horas, "ding", 0.45],
  [E.dormir, "whoosh", 0.35],
  [E.noacelera, "tic", 0.45],
  [E.cafe, "burbuja", 0.4],
  [E.ducha, "whoosh", 0.35],
  [E.sigue, "scratch", 0.4],
  [E.ruta, "whoosh", 0.35],
  [E.cero + 4, "sello", 0.45],
  [E.regla, "latigo", 0.4],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const Rotulo: React.FC<{ x: number; texto: string; color: string }> = ({ x, texto, color }) => (
  <div style={{ position: "absolute", left: x - 140, width: 280, top: 650, textAlign: "center", color, fontSize: 40, fontWeight: 800, fontFamily: "sans-serif", textShadow: "0 3px 10px #000" }}>{texto}</div>
);

export const Manejar3D: React.FC = () => {
  const frame = useCurrentFrame();
  const lata = k(frame, [
    [E.lata - 3, 0],
    [E.lata + 6, 1],
    [E.dormir - 4, 1],
    [E.dormir + 3, 0],
  ]);
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="salud">
        <Camara tomas={TOMAS} />
        <CafeSobrio e={estado(frame)} />
        {lata > 0.01 && <Lata op={lata} frame={frame} />}
      </Estudio>
      {frame >= E.cafe + 6 && frame < E.ruta && (
        <>
          <Rotulo x={160} texto="DESPIERTO" color="#4ee07a" />
          <Rotulo x={920} texto="ALCOHOL" color="#ff7a5c" />
        </>
      )}
      <Gancho3D lineas={["Dormiste, pero", "podés seguir", "*TOMADO*"]} hasta={E.sangre - 4} />
      <Chip desde={E.sangre + 4} hasta={E.lata} x={540} y={300}>
        De la panza <span style={{ color: ACENTO }}>a la sangre</span>
      </Chip>
      <Chip desde={E.lata + 4} hasta={E.horas} x={540} y={300}>
        1 lata de <span style={{ color: ACENTO }}>473 ml</span>
      </Chip>
      <Chip desde={E.horas} hasta={E.dormir} x={540} y={300}>
        <span style={{ color: ACENTO, fontSize: 76 }}>+2 horas</span> en promedio
      </Chip>
      <Chip desde={E.dormir + 4} hasta={E.noacelera} x={540} y={300}>
        ¿Dormiste? <span style={{ color: ACENTO }}>Pasó tiempo</span>
      </Chip>
      <Chip desde={E.noacelera} hasta={E.cafe} x={540} y={300} color={ROJO}>
        Dormir <span style={{ color: ROJO }}>no acelera</span>
      </Chip>
      <Chip desde={E.cafe + 4} hasta={E.sigue} x={540} y={300}>
        Café y ducha: <span style={{ color: ACENTO }}>despiertan</span>
      </Chip>
      <Chip desde={E.sigue} hasta={E.ruta} x={540} y={300} color={ROJO}>
        El alcohol <span style={{ color: ROJO }}>sigue ahí</span>
      </Chip>
      <Chip desde={E.ruta + 4} hasta={E.regla} x={540} y={300} color={ROJO}>
        Ruta nacional: <span style={{ color: ROJO, fontSize: 76 }}>0,0</span>
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.pregunta} x={540} y={300}>
        ¿Quién maneja <span style={{ color: ACENTO }}>hoy y mañana</span>?
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿<span style={{ color: ACENTO }}>Sorteo</span> o siempre el mismo?
      </Chip>
      <Fuente3D desde={E.sangre} hasta={E.cafe} texto="Drinkaware · promedio, varía según la persona" />
      <Fuente3D desde={E.cafe} hasta={E.ruta} texto="NIAAA · Drinkaware" />
      <Fuente3D desde={E.ruta} hasta={E.regla} texto="Ley 27.714" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al del café y arranco"
        guardar="Guardalo: antes de brindar, definan quién maneja"
        comentar="¿Sorteo o siempre el mismo?"
      />
      <Audio src={staticFile("145-manejar-dia-despues/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1, 21], mira: [0, 1, 0], fov: 34 }];
export const Portada145: React.FC = () => (
  <Portada arriba="dormiste, pero podés seguir" grande="TOMADO" sello="¿MANEJÁS?" colorSello={C.azul} numero={145}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <CafeSobrio e={estadoPortadaCafe()} />
    </Estudio>
  </Portada>
);
