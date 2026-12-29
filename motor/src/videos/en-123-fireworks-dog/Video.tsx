import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-123-fireworks-dog/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { PerroCohetes, type EstadoPerroCohetes } from "../../kit3d/objetos/PerroCohetes";

// Mundo: noche de Año Nuevo. Patio con cerco y perro temblando bajo los cohetes; quiere escapar; se muda a un cuarto
// (cortina que se cierra, tele con sonido), collar con chapita. Fuentes: Humane World, AVMA, ASPCA, VCA.

// tiempos.json trae al final una frase de relleno que solo sirve para que el alineador no salte voz (bug del
// initial_prompt en voz.py): se descarta acá, el audio no la tiene.
const completo = tiemposJson as Tiempos;
const tiempos: Tiempos = { ...completo, frases: completo.frases.slice(0, 8) };
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  escapa: r.f(1),
  adentro: r.f(2),
  tele: r.f(3),
  chapa: r.f(4),
  ojo: r.f(5),
  pregunta: r.f(6),
  cta: r.f(7),
  fin: r.fin(7),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (frame: number, pares: [number, number][]) => {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [x, y] of pares) {
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

type V = Omit<Toma, "f">;
const PATIO: V = { pos: [-3.4, 3.2, 14], mira: [-3.4, 2.4, 0], fov: 36 };
const CERCA: V = { pos: [-4.6, 2.6, 13.5], mira: [-3.5, 1.8, 0], fov: 36 };
const CUARTO: V = { pos: [3.6, 3.4, 14], mira: [3.7, 2.1, 0], fov: 36 };
const VENTANA: V = { pos: [3.0, 2.6, 10.5], mira: [3.5, 1.8, 0], fov: 36 };
const TELE: V = { pos: [4.6, 2.6, 13], mira: [4.3, 1.7, 0], fov: 36 };
const PERRO: V = { pos: [4.6, 2.2, 10], mira: [3.3, 1.35, 0], fov: 36 };
const DOS: V = { pos: [3.4, 3.0, 11.5], mira: [3.6, 1.7, 0], fov: 36 };

// cada plano viaja en 14 cuadros y después se queda
const PLANOS: [V, number][] = [
  [CERCA, E.escapa],
  [CUARTO, E.adentro],
  [VENTANA, r.w(2, "curtains") - 10],
  [TELE, E.tele],
  [PERRO, E.chapa],
  [CUARTO, E.ojo],
  [DOS, E.pregunta],
];
const TOMAS: Toma[] = [
  { f: 0, ...PATIO },
  ...PLANOS.flatMap(([toma, desde], i) => [
    { f: desde - 4, ...(i === 0 ? PATIO : PLANOS[i - 1][0]) },
    { f: desde + 10, ...toma },
  ]),
  { f: DURACION, ...DOS },
];

const estado = (frame: number): EstadoPerroCohetes => {
  const corre = r.w(1, "try");
  const entra = r.w(2, "bring");
  return {
    frame,
    fuego: k(frame, [[0, 0.5], [6, 1], [E.adentro, 1], [E.tele + 20, 0.55]]),
    perroX: k(frame, [[0, -3], [corre, -3], [corre + 24, -4.3], [entra - 6, -4.3], [entra + 18, 3.1]]),
    atado: 0,
    prohibido: 0,
    cerca: 1,
    izquierda: frame >= corre - 2 && frame < entra - 6,
    cuarto: k(frame, [[E.adentro - 6, 0], [E.adentro + 8, 1]]),
    cortina: k(frame, [[r.w(2, "curtains") - 4, 0], [r.w(2, "curtains") + 16, 1]]),
    tele: k(frame, [[r.w(3, "TV"), 0], [r.w(3, "TV") + 6, 1]]),
    sol: 0,
    paseo: k(frame, [[corre, 0], [corre + 4, 1], [corre + 22, 1], [corre + 26, 0], [entra - 6, 0], [entra - 2, 1], [entra + 14, 1], [entra + 18, 0]]),
    chapa: k(frame, [[r.w(4, "tag") - 8, 0], [r.w(4, "tag"), 1]]),
  };
};

const DESTACAR = ["backyard", "lose", "booms", "escape", "inside", "quiet", "curtains", "TV", "radio", "tag", "microchip", "Heads", "vet", "hide", "chill", "Send"];

const efectos: Efecto[] = [
  [2, "scratch", 0.4],
  [r.w(0, "lose"), "sello", 0.45],
  [r.w(1, "booms"), "pop", 0.5],
  [r.w(1, "try"), "whoosh", 0.5],
  [E.adentro, "whoosh", 0.45],
  [r.w(2, "curtains"), "whoosh", 0.35],
  [r.w(3, "TV"), "ding", 0.4],
  [E.chapa, "whoosh", 0.35],
  [r.w(4, "tag"), "pop", 0.45],
  [r.w(4, "microchip"), "tic", 0.45],
  [E.ojo, "sello", 0.45],
  [E.pregunta, "ding", 0.45],
  [E.cta, "pop", 0.4],
];

export const FireworksDogEn123: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio tono="mascotas">
        <Camara tomas={TOMAS} />
        <PerroCohetes e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["BACKYARD DOG?", "you could", "*LOSE THEM*"]} hasta={E.escapa - 4} />
      <Chip desde={E.escapa} hasta={E.adentro} x={540} y={330} color="#ff4d4d">
        scared dogs <span style={{ color: ACENTO }}>try to escape</span>
      </Chip>
      <Chip desde={E.adentro + 4} hasta={r.w(2, "curtains")} x={540} y={330}>
        1 · <span style={{ color: ACENTO }}>inside, quiet spot</span>
      </Chip>
      <Chip desde={r.w(2, "curtains")} hasta={E.tele} x={540} y={330}>
        2 · <span style={{ color: ACENTO }}>curtains closed</span>
      </Chip>
      <Chip desde={E.tele + 4} hasta={E.chapa} x={540} y={330}>
        3 · <span style={{ color: ACENTO }}>TV or radio on</span>
      </Chip>
      <Chip desde={E.chapa + 4} hasta={r.w(4, "microchip")} x={540} y={330}>
        4 · <span style={{ color: ACENTO }}>ID tag on</span>
      </Chip>
      <Chip desde={r.w(4, "microchip")} hasta={E.ojo} x={540} y={330}>
        5 · <span style={{ color: ACENTO }}>microchip: current number</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={330} color="#ffb23d">
        panic every time? <span style={{ color: ACENTO }}>ask your vet</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        your pet: <span style={{ color: ACENTO }}>hide or chill?</span>
      </Chip>
      <Fuente3D desde={E.escapa} hasta={E.chapa} texto="Humane World, VCA Animal Hospitals" />
      <Fuente3D desde={E.chapa} hasta={E.pregunta} texto="AVMA, ASPCA" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={[]} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the “dog will get used to it” friend"
        guardar="Save: inside, curtains, TV, ID tag, microchip"
        comentar="Hide or chill?"
      />
      <Audio src={staticFile("en-123-fireworks-dog/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-3.3, 2.8, 9.5], mira: [-3.2, 2.0, 0], fov: 38 }];
export const PortadaEn123: React.FC = () => (
  <Portada arriba="Fireworks night?" grande="DOG IN THE YARD?" sello="WAIT" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PerroCohetes e={{ frame: 20, fuego: 1, perroX: -3.2, atado: 0, prohibido: 0, cerca: 1, cuarto: 0, cortina: 0, tele: 0, sol: 0, paseo: 0 }} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
