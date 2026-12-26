import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/140-estrellita-mil-grados/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Estrellita, estadoPortadaEstrellita, type EstadoEstrellita } from "../../kit3d/objetos/Estrellita";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Casa (Año Nuevo): la estrellita que se le da a un nene.
// Mundo: el chico con la estrellita, columnas de temperatura contra el agua hirviendo, metal que se derrite,
// la varilla en primer plano que queda al rojo, balde con agua y canilla sobre la mano. Fuentes solo escritas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  agua: r.f(1),
  derretir: r.w(1, "derretir"),
  adentro: r.f(2),
  aunque: r.w(2, "aunque"),
  chicos: r.f(3),
  niuna: r.w(3, "Ni"),
  usadas: r.f(4),
  balde: r.w(4, "balde"),
  piso: r.w(4, "piso"),
  quema: r.f(5),
  manteca: r.w(5, "manteca"),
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
/** Presencia de un objeto entre dos momentos. */
const entre = (frame: number, a: number, b: number) =>
  k(frame, [
    [a - 3, 0],
    [a + 5, 1],
    [b - 3, 1],
    [b + 2, 0],
  ]);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.6, 13], mira: [0, 1.7, 0], fov: 34 },
  { f: E.agua - 4, pos: [-1, 2.8, 12], mira: [-0.1, 1.7, 0], fov: 34 },
  { f: E.agua + 12, pos: [0, 2.6, 14], mira: [0, 1.7, 0], fov: 34 },
  { f: E.derretir - 4, pos: [0.6, 2.4, 13.5], mira: [0, 1.7, 0], fov: 34 },
  { f: E.derretir + 12, pos: [-1.5, 3, 12], mira: [0, 1.4, 0], fov: 34 },
  { f: E.adentro - 4, pos: [-1, 2.8, 11.5], mira: [0, 1.4, 0], fov: 34 },
  // la varilla en primer plano
  { f: E.adentro + 12, pos: [1.4, 2.6, 11.5], mira: [0, 1.8, 0], fov: 34 },
  { f: E.chicos - 4, pos: [-1.4, 2.8, 10.5], mira: [0, 1.9, 0], fov: 34 },
  { f: E.chicos + 12, pos: [0, 3, 14.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.usadas - 4, pos: [1.4, 3, 14], mira: [0, 1.6, 0], fov: 34 },
  { f: E.usadas + 12, pos: [0, 5, 13], mira: [0, 1.5, 0], fov: 34 },
  { f: E.quema - 4, pos: [0, 6, 12], mira: [0, 1.2, 0], fov: 34 },
  { f: E.quema + 12, pos: [0, 3.2, 13.5], mira: [-0.1, 1.6, 0], fov: 34 },
  { f: E.guardar - 4, pos: [-1.4, 3.4, 12.5], mira: [0, 1.5, 0], fov: 34 },
  { f: E.guardar + 12, pos: [0, 4.5, 13], mira: [0, 1.5, 0], fov: 34 },
  { f: E.pregunta + 12, pos: [0, 2.8, 13.5], mira: [0, 1.7, 0], fov: 34 },
  { f: DURACION, pos: [0, 2.6, 13], mira: [0, 1.7, 0], fov: 34 },
];

const estado = (frame: number): EstadoEstrellita => ({
  frame,
  nene: k(frame, [
    [E.agua - 4, 1],
    [E.agua + 3, 0],
    [E.chicos - 3, 0],
    [E.chicos + 5, 1],
    [E.usadas - 3, 1],
    [E.usadas + 2, 0],
    [E.pregunta - 3, 0],
    [E.pregunta + 5, 1],
  ]),
  lejos: k(frame, [
    [E.chicos + 12, 0],
    [E.niuna - 2, 1],
    [E.usadas + 4, 1],
    [E.usadas + 5, 0],
  ]),
  tacha: k(frame, [
    [E.niuna, 0],
    [E.niuna + 6, 0],
    [E.usadas, 0],
  ]),
  bengala: entre(frame, E.adentro, E.chicos),
  consumo: k(frame, [
    [E.adentro, 0.1],
    [E.aunque, 0.75],
    [E.chicos, 0.75],
    [E.chicos + 1, 0.15],
  ]),
  chispas: k(frame, [
    [E.aunque - 4, 1],
    [E.aunque + 10, 0],
    [E.chicos - 4, 0],
    [E.chicos, 1],
  ]),
  alambre: k(frame, [
    [E.adentro + 10, 0],
    [E.adentro + 24, 1],
    [E.chicos - 2, 1],
    [E.chicos, 0],
  ]),
  columnas: entre(frame, E.agua, E.derretir),
  sube: k(frame, [
    [E.agua + 4, 0],
    [E.agua + 34, 1],
  ]),
  metal: entre(frame, E.derretir, E.adentro),
  derrite: k(frame, [
    [E.derretir + 4, 0],
    [E.adentro - 6, 1],
  ]),
  balde: Math.max(entre(frame, E.usadas, E.piso), entre(frame, E.guardar, E.pregunta)),
  cae: k(frame, [
    [E.usadas + 6, 0],
    [E.balde + 8, 1],
    [E.guardar - 4, 1],
    [E.guardar, 0],
    [E.guardar + 22, 1],
  ]),
  piso: entre(frame, E.piso, E.quema),
  canilla: entre(frame, E.quema, E.guardar),
  manteca: entre(frame, E.manteca, E.guardar),
});

const DESTACAR = ["nene", "mil", "cien", "metales", "alambre", "caliente", "chiquitos", "Ni", "balde", "piso", "veinte", "manteca", "Guardalo", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["mil grados", "1.000 °C"],
  ["veinte minutos", "20 minutos"],
  ["treinta y uno", "31"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 40, "pop", 0.35],
  [E.agua, "whoosh", 0.35],
  [E.agua + 20, "tic", 0.45],
  [E.derretir, "boing", 0.3],
  [E.adentro, "whoosh", 0.35],
  [E.aunque + 8, "scratch", 0.4],
  [E.chicos, "whoosh", 0.35],
  [E.niuna, "sello", 0.5],
  [E.usadas, "whoosh", 0.35],
  [E.balde + 6, "burbuja", 0.6],
  [E.piso, "error", 0.35],
  [E.quema, "whoosh", 0.35],
  [E.quema + 20, "ding", 0.35],
  [E.manteca, "error", 0.35],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const VERDE = "#4ee08a";

export const Estrellita3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <Estrellita e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["La estrellita del nene", "quema a", "*1.000 °C*"]} hasta={E.agua - 4} />
      <Chip desde={E.agua + 4} hasta={E.derretir} x={320} y={1270} color="#4fc4ff">
        Agua: <span style={{ color: "#4fc4ff" }}>100 °C</span>
      </Chip>
      <Chip desde={E.agua + 24} hasta={E.derretir} x={770} y={430} color={ROJO}>
        <span style={{ color: ROJO, fontSize: 72 }}>≈1.000 °C</span>
      </Chip>
      <Chip desde={E.derretir + 4} hasta={E.adentro} x={540} y={340} color={ROJO}>
        Derrite <span style={{ color: ACENTO }}>algunos metales</span>
      </Chip>
      <Chip desde={E.adentro + 6} hasta={E.aunque} x={540} y={340}>
        Adentro: un <span style={{ color: ACENTO }}>alambre</span>
      </Chip>
      <Chip desde={E.aunque + 6} hasta={E.chicos} x={540} y={340} color={ROJO}>
        Sin chispas, <span style={{ color: ROJO }}>SIGUE CALIENTE</span>
      </Chip>
      <Chip desde={E.chicos + 6} hasta={E.usadas} x={540} y={340} color={ROJO}>
        Chicos chiquitos: <span style={{ color: ROJO }}>NINGUNA ✕</span>
      </Chip>
      <Chip desde={E.balde} hasta={E.piso} x={540} y={340} color={VERDE}>
        Usada → <span style={{ color: VERDE }}>balde con agua ✓</span>
      </Chip>
      <Chip desde={E.piso + 2} hasta={E.quema} x={540} y={340} color={ROJO}>
        Al piso <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.quema + 8} hasta={E.guardar} x={540} y={340} color={VERDE}>
        <span style={{ color: VERDE, fontSize: 96 }}>20</span> min de agua fresca
      </Chip>
      <Chip desde={E.manteca + 2} hasta={E.guardar} x={540} y={480} color={ROJO}>
        Manteca <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.guardar + 2} hasta={E.pregunta} x={540} y={340}>
        📌 Para la noche del <span style={{ color: ACENTO, fontSize: 76 }}>31</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿Estrellitas: <span style={{ color: VERDE }}>SÍ</span> o <span style={{ color: ROJO }}>NO</span>?
      </Chip>
      <Fuente3D desde={E.agua} hasta={E.quema} texto="CPSC (EE. UU.) · NY DHSES" />
      <Fuente3D desde={E.quema} hasta={E.guardar} texto="NHS (Reino Unido)" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que reparte estrellitas"
        guardar="Guardalo: las usadas, al balde con agua"
        comentar="¿En tu casa: sí o no?"
      />
      <Audio src={staticFile("140-estrellita-mil-grados/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3, 13.5], mira: [0, 2.2, 0], fov: 34 }];
export const Portada140: React.FC = () => (
  <Portada arriba="la estrellita del nene quema a" grande="1.000 °C" sello="OJO" colorSello={C.azul} numero={140}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Estrellita e={estadoPortadaEstrellita()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
