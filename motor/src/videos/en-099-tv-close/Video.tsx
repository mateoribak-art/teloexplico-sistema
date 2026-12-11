import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-099-tv-close/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { TeleCerca } from "../../kit3d/objetos/TeleCerca";

// Your dad was wrong #2: tele de perfil y un chico pegado a la pantalla con un aro rojo en el ojo (el mito),
// el papá lo manda para atrás, el chico se vuelve a acercar, el aro pasa a verde (sin daño), se achina el ojo
// y aparecen anteojos (señal de miopía). Fondo oscuro, tono casa. Fuentes: AAO, NEI (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  enfoca: r.f(2),
  medicos: r.f(3),
  cansa: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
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

const TOMAS: Toma[] = [
  { f: 0, pos: [-1, 1.6, 14], mira: [-1, 1.2, 0], fov: 34 },
  { f: E.papa + 6, pos: [-0.2, 1.7, 17], mira: [-0.2, 1.2, 0], fov: 34 },
  { f: E.enfoca + 6, pos: [-1.2, 1.6, 12.5], mira: [-1.2, 1.2, 0], fov: 34 },
  { f: E.medicos + 6, pos: [-1.4, 1.6, 12.5], mira: [-1.4, 1.3, 0], fov: 34 },
  { f: E.ojo + 6, pos: [-1.6, 1.5, 10.5], mira: [-1.6, 1.4, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [-0.8, 1.6, 14], mira: [-0.8, 1.2, 0], fov: 34 },
  { f: DURACION, pos: [-0.8, 1.6, 14], mira: [-0.8, 1.2, 0], fov: 34 },
];

const DESTACAR = ["wrong", "ruin", "damage", "eyestrain", "nearsighted", "squints", "exam", "Send", "Save", "front"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.papa, "whoosh", 0.4],
  [E.enfoca, "pop", 0.45],
  [E.medicos, "ding", 0.45],
  [E.cansa, "scratch", 0.3],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const dist = k(frame, [
    [0, 0], [E.papa, 0], [E.papa + 20, 0.55], [E.enfoca, 0.55], [E.enfoca + 30, 0.1], [E.ojo + 10, 0.1], [E.ojo + 40, 0.1],
  ]);
  const dano = k(frame, [[0, 1], [E.enfoca + 30, 1], [E.medicos, 0.8], [E.medicos + 8, 0]]);
  const check = k(frame, [[E.medicos, 0], [E.medicos + 8, 1], [E.cansa + 30, 1], [E.ojo, 0]]);
  const entrecierra = k(frame, [[E.cansa, 0], [E.cansa + 10, 0.4], [E.ojo, 0.4], [E.ojo + 10, 1]]);
  const gafas = k(frame, [[E.ojo + 20, 0], [E.ojo + 30, 1]]);
  return <TeleCerca e={{ frame, dist, dano, check, gafas, entrecierra }} />;
};

export const TeleEn099: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Your dad was *WRONG*", "about the TV"]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.enfoca} x={540} y={300}>
        "Move back, you'll <span style={{ color: ACENTO }}>ruin your eyes</span>"
      </Chip>
      <Chip desde={E.enfoca} hasta={E.medicos} x={540} y={300}>
        Kids focus up close <span style={{ color: ACENTO }}>better</span> than adults
      </Chip>
      <Chip desde={E.medicos} hasta={E.cansa} x={540} y={300}>
        Eye damage? <span style={{ color: ACENTO }}>No</span>
      </Chip>
      <Chip desde={E.cansa} hasta={E.ojo} x={540} y={300}>
        At most: <span style={{ color: ACENTO }}>eyestrain</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Always close + squinting? <span style={{ color: ACENTO }}>Eye exam</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Close ≠ damage · squinting = <span style={{ color: ACENTO }}>get checked</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Front row or back of the couch? <span style={{ color: ACENTO }}>One word</span>
      </Chip>
      <Fuente3D desde={E.medicos} hasta={E.ojo} texto="American Academy of Ophthalmology · National Eye Institute" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who yelled move back"
        guardar="Save this: close ≠ damage. Squinting? Get an eye exam"
        comentar="Front row or back of the couch? One word."
      />
      <Audio src={staticFile("en-099-tv-close/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.6, 1.6, 11], mira: [-0.6, 1.3, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.gancho + 10} />;
export const PortadaEn099: React.FC = () => (
  <Portada arriba="at the TV" grande="Your dad was WRONG about sitting close" sello="MYTH?" colorSello={C.azul} numero={99}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
