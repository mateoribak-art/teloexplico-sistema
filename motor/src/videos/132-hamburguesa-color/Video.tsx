import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/132-hamburguesa-color/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { TermoCarne, type EstadoTermoCarne } from "../../kit3d/objetos/TermoCarne";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: hamburguesa cortada sobre una tabla (cocina terracota); por dentro se pone marrón pero el termómetro clavado
// y la columna muestran que el centro todavía no llegó a 71 °C. Fuente: USDA FSIS (color de la carne picada, tabla de
// temperaturas mínimas). La fuente va escrita, no dicha.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  color: r.f(1),
  bacterias: r.f(2),
  kansas: r.f(3),
  grados: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoTermoCarne => ({
  frame: f,
  interior: k(f, 6, E.color),
  temp: 0.4 + 0.06 * k(f, 0, E.kansas) + 0.34 * k(f, E.grados, E.grados + 24),
  seguro: k(f, E.grados + 10, E.grados + 30),
  termo: k(f, E.kansas, E.kansas + 16),
  vapor: k(f, 0, 12) * (1 - k(f, E.ojo, E.ojo + 20)),
  marca: k(f, E.kansas - 6, E.kansas + 10),
});

const VISTA: Toma = { f: 0, pos: [-1.2, 2.2, 12.2], mira: [-1.2, 1.3, 0], fov: 44 };
const CORTE: Toma = { f: 0, pos: [-1.2, 1.5, 11.8], mira: [-1.2, 1.3, 0.3], fov: 44 };
const TERMO: Toma = { f: 0, pos: [-1.2, 2.0, 11.6], mira: [-1.2, 1.2, 0], fov: 44 };

const TOMAS: Toma[] = [
  { ...CORTE, f: 0 },
  { ...CORTE, f: E.color },
  { ...VISTA, f: E.bacterias },
  { ...TERMO, f: E.kansas },
  { ...TERMO, f: E.grados },
  { ...VISTA, f: E.ojo },
  { ...TERMO, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["rosada", "intoxicación", "color", "bacterias", "marrones", "termómetro", "Ojo:", "Guardalo:", "Mandáselo", "setenta y un grados"];
const CIFRAS: [string, string][] = [
  ["setenta y un grados", "71 °C"],
  ["setenta y cuatro", "74 °C"],
];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.color, "scratch", 0.5],
  [E.bacterias, "pop", 0.45],
  [E.kansas, "ding", 0.45],
  [E.grados, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const HamburguesaColor132: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio tono="cocina">
        <Camara tomas={TOMAS} />
        <TermoCarne e={estado(frame)} />
        <PisoSombra y={0} />
      </Estudio>
      <Gancho3D lineas={["Si ya no está rosada,", "igual podés", "*INTOXICARTE*"]} hasta={E.color} />
      <Chip desde={E.color + 4} hasta={E.bacterias} x={540} y={330} color="#ff5a5a">
        el color <span style={{ color: ACENTO }}>te miente</span>
      </Chip>
      <Chip desde={E.bacterias + 4} hasta={E.kansas} x={540} y={330} color="#ffb23d">
        bacterias <span style={{ color: ACENTO }}>por dentro</span>
      </Chip>
      <Chip desde={E.kansas + 4} hasta={E.grados} x={540} y={330} color="#5fd2ff">
        marrón <span style={{ color: ACENTO }}>antes de 71 °C</span>
      </Chip>
      <Chip desde={E.grados + 4} hasta={E.ojo} x={540} y={330} color="#37d67a">
        centro: <span style={{ color: ACENTO }}>71 °C</span> (160 °F)
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        pollo picado: <span style={{ color: ACENTO }}>74 °C</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        picada de vaca · <span style={{ color: ACENTO }}>71 °C</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        ¿<span style={{ color: ACENTO }}>Termómetro o color</span>?
      </Chip>
      <Fuente3D desde={E.kansas} hasta={E.ojo} texto="USDA FSIS · Kansas State, 1995" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que corta la hamburguesa al medio para ver si está lista"
        guardar="Guardalo: carne picada de vaca, 71 °C"
        comentar="¿Termómetro o color?"
      />
      <Audio src={staticFile("132-hamburguesa-color/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.5, 1.9, 9.6], mira: [-0.5, 1.0, 0], fov: 44 }];
export const Portada132: React.FC = () => (
  <Portada arriba="Si ya no está rosada" grande="¿ESTÁ LISTA?" sello="USDA" colorSello={C.azul} numero={132}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <TermoCarne e={{ frame: 40, interior: 0.9, temp: 0.46, seguro: 0, termo: 1, vapor: 0.6, marca: 1 }} />
      <PisoSombra y={0} opacidad={0.25} />
    </Estudio>
  </Portada>
);
