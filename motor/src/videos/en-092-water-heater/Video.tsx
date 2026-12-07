import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-092-water-heater/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { CalentadorAgua, type EstadoCalentador } from "../../kit3d/objetos/CalentadorAgua";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: un calentador de agua con su perilla (izquierda) y una canilla con un vaso y un termómetro (derecha).
// La perilla baja a 120 °F, el tanque pierde menos calor, el agua más caliente se pone roja (escalda), y el termómetro mide en la canilla.
// Fuentes: U.S. Department of Energy (Energy Saver), CPSC (Tap Water Scalds), PNNL/BASC.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  dosveces: r.f(1),
  doe: r.f(2),
  ahorro: r.f(3),
  escalda: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoCalentador => {
  const hot = k(f, E.escalda, E.escalda + 10) * (1 - k(f, E.ojo - 6, E.ojo));
  const temp = Math.max(0.5 * (1 - k(f, E.doe, E.doe + 24)), hot);
  return {
    frame: f,
    temp,
    perdida: 0.8 * (1 - k(f, E.doe + 10, E.ahorro + 20)) * k(f, E.dosveces, E.dosveces + 8) + 0.35 * k(f, E.ahorro + 20, E.ahorro + 40) * (1 - k(f, E.escalda, E.escalda + 6)),
    fantasma: k(f, E.dosveces, E.dosveces + 12),
    canilla: k(f, 0, 10),
    chorro: k(f, E.escalda - 6, E.escalda + 6) * (1 - k(f, E.ojo - 6, E.ojo)),
    termo: k(f, E.guardalo, E.guardalo + 24),
    escalda: hot,
  };
};

const TANQUE: Toma = { f: 0, pos: [-1.6, 2.8, 15.0], mira: [-1.6, 1.9, 0], fov: 44 };
const VISTA: Toma = { f: 0, pos: [0, 3.2, 19.5], mira: [0, 1.8, 0], fov: 44 };
const CANI: Toma = { f: 0, pos: [2.2, 2.8, 12.5], mira: [2.2, 1.7, 0.4], fov: 44 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...VISTA, f: E.dosveces },
  { ...TANQUE, f: E.doe },
  { ...VISTA, f: E.ahorro },
  { ...CANI, f: E.escalda },
  { ...VISTA, f: E.ojo },
  { ...CANI, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["twice", "twenty", "money", "scalds", "Heads", "Save", "number", "Send"];
const CIFRAS: [string, string][] = [["twenty", "120"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.dosveces, "scratch", 0.5],
  [E.doe, "ding", 0.45],
  [E.ahorro, "pop", 0.45],
  [E.escalda, "sello", 0.5],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const WaterHeaterEn092: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <CalentadorAgua e={estado(frame)} />
        <PisoSombra y={0} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.dosveces} x={540} y={330} color="#ffb23d">
        your heater is set to <span style={{ color: ACENTO }}>what?</span>
      </Chip>
      <Chip desde={E.dosveces} hasta={E.doe} x={540} y={330} color="#ff5a5a">
        it matters <span style={{ color: ACENTO }}>twice</span>
      </Chip>
      <Chip desde={E.doe} hasta={E.ahorro} x={540} y={330} color="#37d67a">
        enough for most homes: <span style={{ color: ACENTO }}>120°F</span>
      </Chip>
      <Chip desde={E.ahorro} hasta={E.escalda} x={540} y={330} color="#5fd2ff">
        less energy wasted <span style={{ color: ACENTO }}>= saves money</span>
      </Chip>
      <Chip desde={E.escalda} hasta={E.ojo} x={540} y={330} color="#ff5a5a">
        hotter water <span style={{ color: ACENTO }}>scalds faster</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        some dishwashers <span style={{ color: ACENTO }}>need hotter</span>
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        test at the tap: <span style={{ color: ACENTO }}>thermometer</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        what's yours set to? <span style={{ color: ACENTO }}>a number</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the one who has never touched the water heater" />
      <Audio src={staticFile("en-092-water-heater/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.8, 14.0], mira: [0, 1.8, 0], fov: 44 }];
export const PortadaEn092: React.FC = () => (
  <Portada arriba="Your water heater setting" grande="SET IT TO 120°F" sello="120°F" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <CalentadorAgua e={{ frame: 40, temp: 0, perdida: 0.3, fantasma: 1, canilla: 1, chorro: 0, termo: 1, escalda: 0 }} />
      <PisoSombra y={0} opacidad={0.25} />
    </Estudio>
  </Portada>
);
