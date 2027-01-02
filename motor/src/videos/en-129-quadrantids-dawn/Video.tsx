import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-129-quadrantids-dawn/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Estrellas, Meteoro } from "../../kit3d/cielo";
import { CelularApagable, CieloRadiante, Observador, type EstadoRadiante } from "../../kit3d/objetos/Radiante";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (Cuadrántidas, noche del 3 al 4/1/2027). Un solo mundo: cielo con una loma. El punto del que
// salen los meteoros está bajo a la hora de dormir (media lluvia queda detrás de la loma) y sube hasta lo
// alto antes del amanecer. Después aparece quien mira acostado, el celular se apaga, entran nubes y vuelve
// el cielo lleno. Fuentes: NASA "What's Up" enero 2027 y American Meteor Society (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  nombre: r.f(1),
  pico: r.f(2),
  punto: r.w(2, "spot"),
  antes: r.f(3),
  lugar: r.f(4),
  ojos: r.w(4, "eyes"),
  telefono: r.w(4, "phone"),
  ojo: r.f(5),
  nubes: r.w(5, "clouds"),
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
  { f: 0, pos: [0, 1, 16], mira: [0, 1, 0], fov: 34 },
  { f: E.nombre + 6, pos: [0, 1, 14.5], mira: [0, 1.1, 0], fov: 34 },
  { f: E.punto + 6, pos: [-0.7, 0.4, 12.5], mira: [-0.7, 0.3, 0], fov: 34 },
  { f: E.antes + 30, pos: [0, 1, 16], mira: [0, 1, 0], fov: 34 },
  { f: E.lugar + 8, pos: [0, 0, 13], mira: [0, 0.2, 0], fov: 34 },
  { f: E.ojo + 6, pos: [0, 1, 16], mira: [0, 1, 0], fov: 34 },
  { f: E.guardar + 6, pos: [0, 0.6, 14], mira: [0, 0.8, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [0, 1.2, 15.5], mira: [0, 1.4, 0], fov: 34 },
  { f: DURACION, pos: [0, 1.2, 15], mira: [0, 1.4, 0], fov: 34 },
];

const DESTACAR = ["bedtime", "Quadrantids", "low", "Monday", "dark", "phone", "Europe", "clouds", "Save", "star", "Send"];
const CIFRAS: [string, string][] = [["half an hour", "30 minutes"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.nombre, "whoosh", 0.4],
  [E.punto, "pop", 0.4],
  [E.antes, "whoosh", 0.45],
  [E.antes + 30, "ding", 0.45],
  [E.lugar, "whoosh", 0.35],
  [E.ojos, "tic", 0.4],
  [E.telefono, "scratch", 0.35],
  [E.ojo, "sello", 0.4],
  [E.nubes, "whoosh", 0.35],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const estado: EstadoRadiante = {
    altura: k(frame, [[0, 0.04], [E.antes, 0.08], [E.antes + 45, 1]]),
    meteoros: k(frame, [[0, 0.35], [E.antes, 0.4], [E.antes + 45, 1], [E.lugar, 0.6], [E.guardar, 0.9]]),
    marca: k(frame, [[0, 1], [E.lugar - 6, 1], [E.lugar + 6, 0]]),
    nubes: k(frame, [[E.nubes - 4, 0], [E.nubes + 16, 1], [E.guardar - 6, 1], [E.guardar + 8, 0]]),
  };
  // quien mira: en el gancho (hora de dormir), se va para explicar el cielo y vuelve con la regla
  const mira = k(frame, [[0, 1], [E.nombre - 6, 1], [E.nombre + 4, 0], [E.lugar - 2, 0], [E.lugar + 10, 1]]);
  const celBrillo = k(frame, [[E.telefono + 4, 1], [E.telefono + 14, 0]]);
  const celVisible = k(frame, [[E.telefono - 12, 0], [E.telefono - 2, 1], [E.ojo - 6, 1], [E.ojo + 2, 0]]);
  const celTachado = k(frame, [[E.telefono + 8, 0], [E.telefono + 16, 1]]);
  // estrella fugaz grande para la pregunta
  const p = k(frame, [[E.pregunta, 0], [E.pregunta + 34, 1]]);
  const fugaz: [number, number, number] = [3.4 - 6.4 * p, 5 - 3.6 * p, 1];
  return (
    <>
      <Estrellas />
      <CieloRadiante estado={estado} />
      {mira > 0.01 && (
        <group position={[0.1, -0.75, 1.4]} scale={mira}>
          <Observador escala={1.25} />
        </group>
      )}
      {celVisible > 0.01 && (
        <group position={[0.8, 1.1, 2.5]} rotation={[-0.15, -0.3, 0.12]} scale={1.5 * celVisible}>
          <CelularApagable brillo={celBrillo} tachado={celTachado} />
        </group>
      )}
      {frame >= E.pregunta && p < 1 && <Meteoro cabeza={fugaz} dir={[-0.87, -0.49, 0]} largo={3.4} grosor={0.09} brillo={Math.sin(Math.PI * p) * 1.2} />}
    </>
  );
};

export const QuadrantidsEn129: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Watch at", "*BEDTIME*?", "You'll miss out"]} hasta={E.nombre} />
      <Chip desde={E.nombre + 2} hasta={E.pico} x={540} y={300}>
        Quadrantids · <span style={{ color: ACENTO }}>Jan 3-4</span>
      </Chip>
      <Chip desde={E.pico} hasta={E.punto} x={540} y={300}>
        Peak: <span style={{ color: ACENTO }}>Sunday night</span>
      </Chip>
      <Chip desde={E.punto} hasta={E.antes} x={540} y={300}>
        Evening: meteor source is <span style={{ color: ACENTO }}>LOW</span>
      </Chip>
      <Chip desde={E.antes + 4} hasta={E.lugar} x={540} y={300}>
        Before dawn Monday: <span style={{ color: ACENTO }}>HIGH</span>
      </Chip>
      <Chip desde={E.lugar + 4} hasta={E.ojos} x={540} y={300}>
        Dark spot · <span style={{ color: ACENTO }}>wide view</span>
      </Chip>
      <Chip desde={E.ojos} hasta={E.telefono} x={540} y={300}>
        Eyes: <span style={{ color: ACENTO }}>30 min</span> to adjust
      </Chip>
      <Chip desde={E.telefono} hasta={E.ojo} x={540} y={300}>
        <span style={{ color: ACENTO }}>No phone</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.nubes} x={540} y={300}>
        Peak timing favors <span style={{ color: ACENTO }}>Europe</span>
      </Chip>
      <Chip desde={E.nubes} hasta={E.guardar} x={540} y={300}>
        Clouds can <span style={{ color: ACENTO }}>wipe it out</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Mon Jan 4 · before dawn · <span style={{ color: ACENTO }}>30 min</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Ever seen one? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.pico} hasta={E.guardar} texto="NASA · American Meteor Society" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send this to your friend who never sleeps"
        guardar="Save this: Monday before dawn, dark spot, 30 min, no phone"
        comentar="Ever seen a shooting star? Yes or no?"
      />
      <Audio src={staticFile("en-129-quadrantids-dawn/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 0.4, 13], mira: [0, 0.4, 0], fov: 34 }];
export const PortadaEn129: React.FC = () => (
  <Portada arriba="this weekend" grande="Watch at BEDTIME? You'll miss out" sello="JAN 3-4" colorSello={C.azul} numero={129}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Estrellas />
      <CieloRadiante estado={{ altura: 0.6, meteoros: 1, marca: 1, nubes: 0 }} />
    </Estudio>
  </Portada>
);
