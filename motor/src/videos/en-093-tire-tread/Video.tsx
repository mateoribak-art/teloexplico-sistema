import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-093-tire-tread/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { MonedaBanda, type EstadoMoneda } from "../../kit3d/objetos/MonedaBanda";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: corte frontal de la banda de rodamiento de un neumático; una moneda parada con la cabeza hacia abajo en la ranura.
// El caucho baja (el neumático se gasta): cuando asoma la coronilla, ya estás en 2/32 (penny) o 4/32 (quarter).
// Fuentes: NHTSA (61 FR 2991, 1996), AAA, Discount Tire.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  penny: r.f(1),
  cabeza: r.f(2),
  nhtsa: r.f(3),
  quarter: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoMoneda => {
  // alto del caucho: nuevo (10/32 = 1.2) → gastado (1/32 = 0.12) → con el quarter (3/32 = 0.36)
  const gasto = 1.2 - 1.08 * k(f, E.cabeza, E.cabeza + 36);
  const quarter = k(f, E.quarter, E.quarter + 10);
  const linea = gasto + (0.36 - 0.12) * k(f, E.quarter + 10, E.quarter + 30);
  const tiembla = k(f, E.ojo, E.ojo + 8) * (1 - k(f, E.guardalo - 4, E.guardalo)) * 0.06 * Math.sin(f / 2.5);
  return {
    frame: f,
    linea: linea + tiembla,
    moneda: quarter,
    baja: k(f, E.penny, E.penny + 14),
    cabeza: k(f, E.cabeza + 30, E.cabeza + 40),
  };
};

const VISTA: Toma = { f: 0, pos: [0, 2.0, 17.0], mira: [0, 1.0, 0], fov: 44 };
const CERCA: Toma = { f: 0, pos: [0, 1.4, 11.0], mira: [0, 0.8, 0.4], fov: 44 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...VISTA, f: E.penny },
  { ...CERCA, f: E.cabeza },
  { ...CERCA, f: E.nhtsa },
  { ...VISTA, f: E.quarter },
  { ...CERCA, f: E.ojo },
  { ...VISTA, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["bald", "penny", "head", "NHTSA", "quarter", "AAA", "Heads", "Save", "Yes", "Send"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.penny, "pop", 0.45],
  [E.cabeza + 30, "ding", 0.5],
  [E.nhtsa, "sello", 0.45],
  [E.quarter, "pop", 0.45],
  [E.ojo, "scratch", 0.4],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const TireTreadEn093: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <MonedaBanda e={estado(frame)} />
        <PisoSombra y={-0.6} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.penny} x={540} y={330} color="#ffb23d">
        how worn are <span style={{ color: ACENTO }}>your tires?</span>
      </Chip>
      <Chip desde={E.penny} hasta={E.cabeza} x={540} y={330} color="#ffb23d">
        penny, <span style={{ color: ACENTO }}>Lincoln's head down</span>
      </Chip>
      <Chip desde={E.cabeza} hasta={E.nhtsa} x={540} y={330} color="#ff5a5a">
        top of head showing: <span style={{ color: ACENTO }}>2/32" or less</span>
      </Chip>
      <Chip desde={E.nhtsa} hasta={E.quarter} x={540} y={330} color="#5fd2ff">
        NHTSA wear indicators: <span style={{ color: ACENTO }}>2/32"</span>
      </Chip>
      <Chip desde={E.quarter} hasta={E.ojo} x={540} y={330} color="#5fd2ff">
        quarter: top of head = <span style={{ color: ACENTO }}>4/32" or less</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        check <span style={{ color: ACENTO }}>a few grooves</span>
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        penny = <span style={{ color: ACENTO }}>replace</span> · quarter = <span style={{ color: ACENTO }}>soon</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        top of his head? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend still on the original tires" />
      <Audio src={staticFile("en-093-tire-tread/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.8, 12.5], mira: [0, 1.0, 0], fov: 44 }];
export const PortadaEn093: React.FC = () => (
  <Portada arriba="The penny test" grande="BALD TIRES?" sello="2/32″" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <MonedaBanda e={{ frame: 40, linea: 0.12, moneda: 0, baja: 1, cabeza: 1 }} />
      <PisoSombra y={-0.6} opacidad={0.25} />
    </Estudio>
  </Portada>
);
