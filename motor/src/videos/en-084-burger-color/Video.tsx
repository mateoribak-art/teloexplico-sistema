import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-084-burger-color/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { TermoCarne, type EstadoTermoCarne } from "../../kit3d/objetos/TermoCarne";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: hamburguesa cortada sobre una tabla, marrón por dentro; un termómetro se clava y una columna muestra la
// temperatura real del centro (marca en 160 °F). Dato: USDA FSIS (tabla de temperaturas mínimas; color de la carne molida).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  atras: r.f(1),
  usda: r.f(2),
  termo: r.f(3),
  molida: r.f(4),
  corte: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoTermoCarne => ({
  frame: f,
  interior: 1 - 0.25 * k(f, E.usda, E.usda + 20),
  temp: 0.42 + 0.06 * k(f, 0, E.atras) + 0.3 * k(f, E.termo + 10, E.molida) + 0.0 * k(f, E.molida, E.corte),
  seguro: k(f, E.molida, E.molida + 20),
  termo: k(f, E.termo, E.termo + 16),
  vapor: k(f, 0, 12) * (1 - k(f, E.ojo, E.ojo + 20)),
  marca: k(f, E.molida - 6, E.molida + 10),
});

const VISTA: Toma = { f: 0, pos: [-1.0, 2.6, 13.5], mira: [-1.0, 1.0, 0], fov: 44 };
const CORTE: Toma = { f: 0, pos: [-1.0, 1.8, 12.5], mira: [-1.0, 0.9, 0.3], fov: 44 };
const TERMO: Toma = { f: 0, pos: [-1.0, 2.4, 12.8], mira: [-1.0, 1.0, 0], fov: 44 };

const TOMAS: Toma[] = [
  { ...CORTE, f: 0 },
  { ...CORTE, f: E.atras },
  { ...VISTA, f: E.usda },
  { ...TERMO, f: E.termo },
  { ...TERMO, f: E.molida },
  { ...VISTA, f: E.corte },
  { ...VISTA, f: E.ojo },
  { ...TERMO, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["brown", "backwards", "color", "USDA", "thermometer", "Heads", "Save", "word", "Send"];
const CIFRAS: [string, string][] = [
  ["one hundred sixty-five", "165"],
  ["one hundred sixty", "160"],
  ["one hundred forty-five", "145"],
  ["one sixty-five", "165"],
  ["one sixty", "160"],
  ["one forty-five", "145"],
  ["three", "3"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.atras, "scratch", 0.5],
  [E.usda, "pop", 0.45],
  [E.termo, "ding", 0.45],
  [E.molida, "sello", 0.5],
  [E.corte, "ding", 0.45],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const BurgerColorEn084: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <TermoCarne e={estado(frame)} />
        <PisoSombra y={0} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.atras} x={540} y={330} color="#ffb23d">
        brown inside = <span style={{ color: ACENTO }}>done?</span>
      </Chip>
      <Chip desde={E.atras} hasta={E.usda} x={540} y={330} color="#ff5a5a">
        color <span style={{ color: ACENTO }}>can't tell you</span>
      </Chip>
      <Chip desde={E.usda} hasta={E.termo} x={540} y={330} color="#5fd2ff">
        USDA: brown early, <span style={{ color: ACENTO }}>or pink late</span>
      </Chip>
      <Chip desde={E.termo} hasta={E.molida} x={540} y={330} color="#37d67a">
        thermometer, <span style={{ color: ACENTO }}>thickest part</span>
      </Chip>
      <Chip desde={E.molida} hasta={E.corte} x={540} y={330} color="#37d67a">
        burgers <span style={{ color: ACENTO }}>160°F</span> · poultry <span style={{ color: ACENTO }}>165°F</span>
      </Chip>
      <Chip desde={E.corte} hasta={E.ojo} x={540} y={330} color="#ffb23d">
        steaks, chops <span style={{ color: ACENTO }}>145°F</span> + 3 min rest
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        whole cuts ≠ <span style={{ color: ACENTO }}>ground meat</span>
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        <span style={{ color: ACENTO }}>160</span> burgers · <span style={{ color: ACENTO }}>165</span> poultry · <span style={{ color: ACENTO }}>145</span> steaks
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        thermometer or color? <span style={{ color: ACENTO }}>one word</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who cuts open the burger to check" />
      <Audio src={staticFile("en-084-burger-color/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.5, 1.9, 9.6], mira: [-0.5, 1.0, 0], fov: 44 }];
export const PortadaEn084: React.FC = () => (
  <Portada arriba="Brown inside = done?" grande="USE A THERMOMETER" sello="USDA" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <TermoCarne e={{ frame: 40, interior: 0.8, temp: 0.8, seguro: 1, termo: 1, vapor: 0.6, marca: 1 }} />
      <PisoSombra y={0} opacidad={0.25} />
    </Estudio>
  </Portada>
);
