import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/136-vitel-tone/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { VitelTone, estadoPortadaVitel, type EstadoVitel } from "../../kit3d/objetos/VitelTone";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (Nochebuena): el vitel toné no es francés, es el vitello tonnato del Piamonte.
// Mundo: una fuente sobre la mesa; alrededor aparece y se va cada cosa que nombra la voz.
// Fuentes: Wikipedia y El Cronista, solo escritas en pantalla.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  paris: r.f(1),
  italiano: r.f(2),
  piamonte: r.f(3),
  inmigrantes: r.f(4),
  navidad: r.f(5),
  frio: r.w(5, "frío"),
  ojo: r.f(6),
  mayonesa: r.w(6, "mayonesa"),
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
  { f: 0, pos: [0, 7, 16.5], mira: [0, 0.8, 0], fov: 34 },
  { f: E.paris - 4, pos: [0, 6.8, 17], mira: [0, 1, 0], fov: 34 },
  { f: E.paris + 10, pos: [-2, 5, 18], mira: [0, 1.8, 0], fov: 34 },
  { f: E.italiano + 10, pos: [1, 9, 15], mira: [0.2, 0.9, 0], fov: 34 },
  { f: E.piamonte + 10, pos: [0, 4.5, 18], mira: [0, 1.8, 0], fov: 34 },
  { f: E.inmigrantes + 10, pos: [0.8, 4.5, 19], mira: [0, 1.5, 0], fov: 34 },
  { f: E.navidad + 10, pos: [0, 6, 19.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.frio + 8, pos: [-0.8, 8, 15], mira: [0, 1, 0], fov: 34 },
  { f: E.ojo + 10, pos: [0.4, 5, 16], mira: [0.1, 1.4, 0], fov: 34 },
  { f: E.pregunta + 8, pos: [0, 10, 15], mira: [0, 0.6, 0], fov: 34 },
  { f: DURACION, pos: [0, 8.5, 17.5], mira: [0, 0.9, 0], fov: 34 },
];

const estado = (frame: number): EstadoVitel => ({
  frame,
  salsa: k(frame, [
    [E.italiano - 4, 1],
    [E.italiano + 6, 0],
    [E.italiano + 34, 0],
    [E.italiano + 52, 1],
  ]),
  abre: k(frame, [
    [E.italiano + 4, 0],
    [E.italiano + 18, 1],
    [E.piamonte - 8, 1],
    [E.piamonte + 4, 0],
  ]),
  paris: k(frame, [
    [E.gancho + 30, 0],
    [E.gancho + 44, 0.55],
    [E.paris, 0.55],
    [E.paris + 10, 1],
    [E.italiano - 2, 1],
    [E.italiano + 10, 0],
  ]),
  italia: k(frame, [
    [E.piamonte, 0],
    [E.piamonte + 12, 1],
    [E.inmigrantes - 4, 1],
    [E.inmigrantes + 6, 0],
  ]),
  barco: k(frame, [
    [E.inmigrantes + 2, 0],
    [E.inmigrantes + 12, 1],
    [E.navidad - 4, 1],
    [E.navidad + 6, 0],
  ]),
  viaje: k(frame, [
    [E.inmigrantes + 6, 0],
    [E.navidad, 1],
  ]),
  calor: k(frame, [
    [E.navidad + 4, 0],
    [E.navidad + 18, 1],
    [E.ojo - 6, 1],
    [E.ojo + 4, 0],
    [E.pregunta, 0],
    [E.pregunta + 14, 1],
  ]),
  frio: k(frame, [
    [E.frio - 2, 0],
    [E.frio + 10, 1],
    [E.ojo - 6, 1],
    [E.ojo + 4, 0],
  ]),
  mayo: k(frame, [
    [E.ojo + 4, 0],
    [E.ojo + 16, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 6, 0],
  ]),
  tacha: k(frame, [
    [E.mayonesa - 2, 0],
    [E.mayonesa + 12, 1],
  ]),
});

const DESTACAR = ["francés", "París", "tonnato", "atunada", "Piamonte", "inmigrantes", "Navidad", "frío", "calor", "Ojo:", "mayonesa", "sí", "Mandáselo"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 34, "boing", 0.4],
  [E.paris, "whoosh", 0.35],
  [E.italiano, "scratch", 0.4],
  [E.italiano + 34, "burbuja", 0.45],
  [E.piamonte, "ding", 0.4],
  [E.inmigrantes, "whoosh", 0.35],
  [E.inmigrantes + 36, "tic", 0.35],
  [E.navidad, "pop", 0.45],
  [E.frio, "ding", 0.4],
  [E.ojo, "whoosh", 0.35],
  [E.mayonesa, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const VitelTone3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <VitelTone e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Creés que el", "vitel toné es", "*FRANCÉS*"]} hasta={E.paris} />
      <Chip desde={E.paris + 4} hasta={E.italiano} x={540} y={300}>
        ¿Suena a <span style={{ color: ACENTO }}>París</span>?
      </Chip>
      <Chip desde={E.italiano + 4} hasta={E.piamonte} x={540} y={300}>
        Vitello tonnato: <span style={{ color: ACENTO }}>ternera atunada</span>
      </Chip>
      <Chip desde={E.piamonte + 4} hasta={E.inmigrantes} x={540} y={300}>
        <span style={{ color: ACENTO }}>Piamonte</span>, norte de Italia
      </Chip>
      <Chip desde={E.inmigrantes + 4} hasta={E.navidad} x={540} y={300}>
        Italia <span style={{ color: ACENTO }}>→</span> Argentina
      </Chip>
      <Chip desde={E.navidad + 4} hasta={E.ojo} x={540} y={300}>
        Plato frío, <span style={{ color: ACENTO }}>Navidad con calor</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={300}>
        Recetas viejas: <span style={{ color: ACENTO }}>¿sin mayonesa?</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Vitel toné: <span style={{ color: ACENTO }}>¿SÍ o NO?</span>
      </Chip>
      <Fuente3D desde={E.italiano} hasta={E.pregunta} texto="Wikipedia · El Cronista" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que se sirve tres veces"
        guardar="Guardalo: vitello tonnato, del Piamonte"
        comentar="¿Vitel toné: sí o no?"
      />
      <Audio src={staticFile("136-vitel-tone/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 7, 21], mira: [0, 1.6, 0], fov: 34 }];
export const Portada136: React.FC = () => (
  <Portada arriba="creés que el vitel toné es" grande="¿FRANCÉS?" sello="NOCHEBUENA" colorSello={C.azul} numero={136}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <VitelTone e={estadoPortadaVitel()} />
    </Estudio>
  </Portada>
);
