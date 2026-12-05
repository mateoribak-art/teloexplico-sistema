import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-085-pre-rinse-dishes/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Enjuague, type EstadoEnjuague } from "../../kit3d/objetos/Enjuague";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: fregadero con el grifo abierto (columna de galones que sube hasta 20) y un lavavajillas abierto al lado.
// Un plato sucio se enjuaga (gasta agua) y después se raspa y se mete al lavavajillas. Dato: Virginia Tech Extension; ENERGY STAR / Energy.gov.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  atras: r.f(1),
  vt: r.f(2),
  star: r.f(3),
  raspar: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoEnjuague => {
  const viaje = k(f, E.raspar + 14, E.raspar + 44);
  return {
    frame: f,
    comida: 1 - k(f, E.raspar + 4, E.raspar + 14),
    agua: k(f, 0, 8) * (1 - k(f, E.raspar, E.raspar + 8)),
    galones: k(f, E.vt, E.star) * (1 - k(f, E.raspar + 14, E.raspar + 34)),
    viaje,
    puerta: k(f, E.star, E.star + 18),
    lava: k(f, E.raspar + 48, E.raspar + 60),
    limpio: k(f, E.ojo - 20, E.ojo),
  };
};

const SINK: Toma = { f: 0, pos: [-2.2, 2.4, 9.5], mira: [-2.2, 1.4, 0], fov: 44 };
const VISTA: Toma = { f: 0, pos: [0, 3.0, 15.5], mira: [0, 1.3, 0], fov: 44 };
const LAVAV: Toma = { f: 0, pos: [1.8, 2.4, 10.5], mira: [1.8, 1.0, 0.6], fov: 44 };

const TOMAS: Toma[] = [
  { ...SINK, f: 0 },
  { ...SINK, f: E.atras },
  { ...VISTA, f: E.vt },
  { ...VISTA, f: E.star },
  { ...VISTA, f: E.raspar },
  { ...LAVAV, f: E.raspar + 30 },
  { ...LAVAV, f: E.ojo },
  { ...VISTA, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["backwards", "twenty", "ENERGY", "scrape", "Heads", "Save", "word", "Send"];
const CIFRAS: [string, string][] = [["twenty", "20"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.atras, "scratch", 0.5],
  [E.vt, "pop", 0.45],
  [E.star, "ding", 0.45],
  [E.raspar, "sello", 0.5],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const PreRinseDishesEn085: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Enjuague e={estado(frame)} />
        <PisoSombra y={0} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.atras} x={540} y={330} color="#ffb23d">
        rinse every plate <span style={{ color: ACENTO }}>first?</span>
      </Chip>
      <Chip desde={E.atras} hasta={E.vt} x={540} y={330} color="#ff5a5a">
        doing the dishes <span style={{ color: ACENTO }}>twice</span>
      </Chip>
      <Chip desde={E.vt} hasta={E.star} x={540} y={330} color="#5fd2ff">
        pre-rinsing: up to <span style={{ color: ACENTO }}>20 gallons</span>
      </Chip>
      <Chip desde={E.star} hasta={E.raspar} x={540} y={330} color="#37d67a">
        ENERGY STAR: <span style={{ color: ACENTO }}>no pre-rinse needed</span>
      </Chip>
      <Chip desde={E.raspar} hasta={E.ojo} x={540} y={330} color="#37d67a">
        scrape the <span style={{ color: ACENTO }}>loose food</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        very old machine or <span style={{ color: ACENTO }}>burnt-on?</span> quick rinse
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        <span style={{ color: ACENTO }}>scrape</span>, don't rinse
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        rinse or scrape? <span style={{ color: ACENTO }}>one word</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the one who rinses everything first" />
      <Audio src={staticFile("en-085-pre-rinse-dishes/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.8, 14.5], mira: [0, 1.2, 0], fov: 44 }];
export const PortadaEn085: React.FC = () => (
  <Portada arriba="Rinse before the dishwasher?" grande="SCRAPE, DON'T RINSE" sello="20 GAL" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Enjuague e={{ frame: 40, comida: 1, agua: 1, galones: 0.9, viaje: 0, puerta: 1, lava: 0, limpio: 0 }} />
      <PisoSombra y={0} opacidad={0.25} />
    </Estudio>
  </Portada>
);
