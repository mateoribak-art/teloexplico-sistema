import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-112-eggnog-booze/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Eggnog, type EstadoEggnog } from "../../kit3d/objetos/Eggnog";

// Your dad was wrong #9: un vaso grande de eggnog; la botella sirve, el vaso se vuelve transparente y se ven
// las bacterias; después el maple pasteurizado, la olla con termómetro y el envase comprado.
// Fondo oscuro, tono cocina. Fuente: FDA.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  crudos: r.f(2),
  alcohol: r.f(3),
  maple: r.f(4),
  olla: r.f(5),
  ojo: r.f(6),
  guardar: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], clamp);
/** entra en a y sale en b */
const entre = (frame: number, a: number, b: number) => k(frame, a, a + 8) * (1 - k(frame, b - 6, b));

const estado = (frame: number): EstadoEggnog => ({
  frame,
  vaso: (1 - k(frame, E.maple - 6, E.maple)) + k(frame, E.guardar, E.guardar + 8),
  botella: (1 - k(frame, E.crudos - 6, E.crudos)) + entre(frame, E.alcohol, E.maple) + k(frame, E.pregunta, E.pregunta + 8),
  vierte: entre(frame, 4, E.crudos) + entre(frame, E.alcohol + 6, E.maple) + k(frame, E.pregunta + 6, E.pregunta + 14) * (1 - k(frame, E.cta, E.cta + 8)),
  huevos: (1 - k(frame, E.maple - 6, E.maple)),
  bichos: entre(frame, E.crudos + 6, E.maple),
  maple: entre(frame, E.maple, E.olla),
  olla: entre(frame, E.olla, E.ojo),
  temp: k(frame, E.olla + 10, r.w(5, "sixty") + 6),
  envase: entre(frame, E.ojo, E.guardar),
});

const ANCHO_PLANO = 38;
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 3.2, 13.0], mira: [0, 1.8, 0], fov: ANCHO_PLANO },
  { f: E.papa, pos: [-1.0, 3.6, 12.0], mira: [-0.3, 2.2, 0], fov: ANCHO_PLANO },
  { f: E.crudos + 8, pos: [0.2, 2.2, 10.0], mira: [0, 1.3, 0], fov: 37 },
  { f: E.alcohol + 8, pos: [-0.3, 3.3, 12.0], mira: [-0.1, 1.9, 0], fov: ANCHO_PLANO },
  { f: E.maple + 8, pos: [0.8, 3.4, 12.0], mira: [0, 1.4, 0], fov: ANCHO_PLANO },
  { f: E.olla + 8, pos: [-0.4, 3.6, 13.0], mira: [-0.2, 1.8, 0], fov: ANCHO_PLANO },
  { f: E.ojo + 8, pos: [0, 2.8, 11.5], mira: [0, 1.5, 0], fov: ANCHO_PLANO },
  { f: E.guardar + 8, pos: [0, 3.2, 13.0], mira: [0, 1.8, 0], fov: ANCHO_PLANO },
  { f: DURACION, pos: [0, 3.2, 12.4], mira: [0, 1.8, 0], fov: ANCHO_PLANO },
];

const DESTACAR = ["bourbon", "gamble", "booze", "salmonella", "alcohol", "pasteurized", "160", "thermometer", "label", "Save", "spiked", "plain", "Send"];
const CIFRAS: [string, string][] = [["one hundred sixty degrees", "160°F"]];

const Grados: React.FC = () => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [E.olla + 10, r.w(5, "sixty") + 6], [70, 160], clamp));
  return (
    <Chip desde={E.olla + 4} hasta={E.ojo} x={540} y={330}>
      Egg mixture: <span style={{ color: v >= 160 ? "#58d68d" : ACENTO }}>{v}°F</span>
    </Chip>
  );
};

const efectos: Efecto[] = [
  [4, "pop", 0.6],
  [E.papa, "scratch", 0.4],
  [E.crudos, "whoosh", 0.35],
  [E.crudos + 10, "pop", 0.5],
  [E.alcohol, "whoosh", 0.35],
  [r.w(3, "alcohol"), "pop", 0.45],
  [E.maple, "ding", 0.45],
  [E.olla, "whoosh", 0.35],
  [E.olla + 10, "pop", 0.4],
  [r.w(5, "sixty") + 6, "ding", 0.45],
  [E.ojo, "sello", 0.45],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const EggnogBoozeEn112: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="cocina">
        <Camara tomas={TOMAS} />
        <Eggnog e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Your eggnog can", "make you *sick*"]} hasta={E.papa} y={190} />
      <Chip desde={E.papa + 4} hasta={E.crudos} x={540} y={330} color="#ff8a7a">
        Dad: "Booze kills everything"
      </Chip>
      <Chip desde={E.crudos + 4} hasta={E.alcohol} x={540} y={330} color="#63d04a">
        Raw eggs can carry <span style={{ color: "#7fe060" }}>salmonella</span>
      </Chip>
      <Chip desde={E.alcohol + 4} hasta={E.maple} x={540} y={330} color="#ff5a4a">
        Alcohol: <span style={{ color: "#ff8a7a" }}>can't count on it</span>
      </Chip>
      <Chip desde={E.maple + 4} hasta={E.olla} x={540} y={330} color="#58d68d">
        <span style={{ color: "#58d68d" }}>Pasteurized</span> eggs
      </Chip>
      <Grados />
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={330}>
        Store-bought? <span style={{ color: ACENTO }}>Check the label</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={330} color="#58d68d">
        Pasteurized <span style={{ color: "#58d68d" }}>or 160°F</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        Spiked <span style={{ color: ACENTO }}>or plain?</span>
      </Chip>
      <Fuente3D desde={E.crudos} hasta={E.guardar} texto="U.S. Food and Drug Administration" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the uncle who makes the eggnog"
        guardar="Save this: pasteurized eggs, or 160°F"
        comentar="Your eggnog: spiked or plain?"
      />
      <Audio src={staticFile("en-112-eggnog-booze/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.2, 12.0], mira: [0, 1.8, 0], fov: 36 }];
export const PortadaEn112: React.FC = () => (
  <Portada arriba="your eggnog" grande="Can make you sick" sello="BOOZE?" colorSello={C.azul} numero={112}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Eggnog e={{ ...estado(0), vaso: 1, botella: 1, vierte: 1, huevos: 1, bichos: 0.8 }} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
