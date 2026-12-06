import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-087-unit-price/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { PrecioUnidad, PrecioUnidadVacio, type EstadoPrecioUnidad } from "../../kit3d/objetos/PrecioUnidad";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: dos cajas-barra. Ancho = onzas (10 y 16), alto = centavos por onza (30 y 35). La caja grande cuesta 5¢ más por onza.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  cajas: r.f(2),
  cuenta: r.f(3),
  exceso: r.f(4),
  ojo: r.f(5),
  etiqueta: r.f(6),
  regla: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoPrecioUnidad => ({
  ...PrecioUnidadVacio,
  frame: f,
  chica: k(f, E.gancho + 2, E.gancho + 26),
  grande: k(f, E.gancho + 12, E.gancho + 40),
  linea: k(f, E.cuenta + 20, E.cuenta + 45),
  exceso: k(f, E.exceso + 4, E.exceso + 26),
});

const VISTA: Toma = { f: 0, pos: [-0.25, 2.0, 15.5], mira: [-0.25, 1.4, 0], fov: 40 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...VISTA, f: E.golpe },
  { f: E.cajas, pos: [-0.4, 2.0, 15.0], mira: [-0.4, 1.4, 0], fov: 40 },
  { f: E.cuenta, pos: [0.0, 2.0, 15.0], mira: [-0.1, 1.4, 0], fov: 40 },
  { ...VISTA, f: E.exceso },
  { ...VISTA, f: E.ojo },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["thirty", "thirty-five", "Divide", "bigger", "Save", "Send", "unit", "lowest", "check"];
const CIFRAS: [string, string][] = [["thirty-five", "35"], ["thirty", "30"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.cajas + 20, "ding", 0.45],
  [E.cuenta + 40, "ding", 0.45],
  [E.exceso, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.etiqueta, "pop", 0.4],
  [E.regla, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const PrecioUnidadEn087: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <PrecioUnidad e={estado(frame)} />
        <PisoSombra y={0.001} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.golpe} x={540} y={330}>
        bigger box = <span style={{ color: ACENTO }}>better deal?</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.cajas} x={540} y={330}>
        <span style={{ color: ACENTO }}>not always</span>
      </Chip>
      <Chip desde={E.cajas + 6} hasta={E.cuenta} x={540} y={330}>
        10 oz <span style={{ color: ACENTO }}>$3.00</span> · 16 oz <span style={{ color: ACENTO }}>$5.60</span>
      </Chip>
      <Chip desde={E.cuenta + 6} hasta={E.exceso} x={540} y={330}>
        $3.00 ÷ 10 = <span style={{ color: ACENTO }}>30¢</span> · $5.60 ÷ 16 = <span style={{ color: ACENTO }}>35¢</span>
      </Chip>
      <Chip desde={E.exceso + 6} hasta={E.ojo} x={540} y={330} color="#ff5a4d">
        big box: <span style={{ color: "#ff5a4d" }}>+5¢ per ounce</span>
      </Chip>
      <Chip desde={E.ojo + 6} hasta={E.etiqueta} x={540} y={330} color="#ffb23d">
        sometimes big wins · <span style={{ color: "#ffb23d" }}>so check</span>
      </Chip>
      <Chip desde={E.etiqueta + 6} hasta={E.regla} x={540} y={330}>
        shelf tag: <span style={{ color: ACENTO }}>unit price</span>
      </Chip>
      <Chip desde={E.regla} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this:</span> price ÷ ounces
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330} color="#5fd2ff">
        unit price or <span style={{ color: "#5fd2ff" }}>grab the big one?</span>
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>price ÷ ounces, lowest wins</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who always buys the family size" />
      <Audio src={staticFile("en-087-unit-price/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.25, 2.0, 15.5], mira: [-0.25, 1.4, 0], fov: 40 }];
export const PortadaEn087: React.FC = () => (
  <Portada arriba="The bigger box" grande="isn't always cheaper" sello="MATH" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PrecioUnidad e={{ frame: 40, chica: 1, grande: 1, exceso: 1, linea: 1 }} />
      <PisoSombra y={0.001} opacidad={0.25} />
    </Estudio>
  </Portada>
);
