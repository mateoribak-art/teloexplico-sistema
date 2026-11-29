import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/089-hola-cambie-de-numero/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { ChatFalso, type EstadoChatFalso } from "../../kit3d/objetos/ChatFalso";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: tu celular con el chat de un número desconocido; al lado, el celular oscuro del estafador.
// Fila de celulitos que se prenden (mensaje masivo), moneda que viaja, llamada verde al número de siempre (La Nación 2023).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  plata: r.f(1),
  masivo: r.f(2),
  sola: r.f(3),
  nacion: r.f(4),
  regla: r.f(5),
  ojo: r.f(6),
  guardar: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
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

const ANCHO = 34;
const TOMAS: Toma[] = [
  { f: 0, pos: [-1.0, 2.6, 13], mira: [-1.0, 1.6, 0], fov: 32 },
  { f: E.plata, pos: [-1.0, 2.4, 12], mira: [-1.0, 1.4, 0], fov: 32 },
  { f: E.masivo, pos: [0, 3.6, 15], mira: [0, 2.8, 0], fov: 34 },
  { f: E.sola, pos: [0, 2.6, 15], mira: [0, 1.4, 0], fov: ANCHO },
  { f: E.nacion, pos: [0, 2.6, 16], mira: [0, 1.2, 0], fov: ANCHO },
  { f: E.regla, pos: [-1.0, 3.0, 12], mira: [-1.0, 2.0, 0], fov: 32 },
  { f: E.ojo, pos: [0, 2.8, 14], mira: [0, 1.6, 0], fov: 33 },
  { f: E.guardar, pos: [-1.0, 2.6, 13], mira: [-1.0, 1.6, 0], fov: 32 },
  { f: E.pregunta, pos: [0, 2.6, 16], mira: [0, 1.2, 0], fov: ANCHO },
  { f: DURACION, pos: [0, 2.6, 16], mira: [0, 1.2, 0], fov: ANCHO },
];

const estado = (frame: number): EstadoChatFalso => ({
  frame,
  globo1: k(frame, [[10, 0], [24, 1], [E.masivo - 4, 1], [E.masivo + 6, 0.5]]),
  globo2: k(frame, [[E.plata + 6, 0], [E.plata + 20, 1], [E.masivo - 4, 1], [E.masivo + 6, 0.5]]),
  masivo: k(frame, [[E.masivo, 0], [E.masivo + 36, 1], [E.nacion - 6, 1], [E.nacion, 0]]),
  moneda: k(frame, [[E.sola, 0], [E.sola + 40, 1], [E.sola + 60, 1], [E.sola + 70, 0]]),
  llamada: k(frame, [[E.regla, 0], [E.regla + 16, 1], [E.pregunta - 6, 1], [E.pregunta, 0]]),
  pregunta: k(frame, [[E.ojo + 20, 0], [E.ojo + 36, 1], [E.guardar - 6, 1], [E.guardar, 0]]),
  tilde: k(frame, [[E.guardar + 4, 0], [E.guardar + 22, 1], [E.fin, 1]]),
});

const DESTACAR = ["número", "nuevo", "transferencia?", "estafa", "mucha", "hackear", "sola", "regla:", "siempre.", "Ojo:", "pregunta", "guardar:", "palabra", "clave", "Mandáselo"];
const CIFRAS: [string, string][] = [["dos mil veintitrés", "2023"]];

const efectos: Efecto[] = [
  [10, "pop", 0.4],
  [E.plata, "scratch", 0.4],
  [E.masivo, "whoosh", 0.35],
  [E.sola, "pop", 0.4],
  [E.nacion, "tic", 0.35],
  [E.regla, "ding", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const HolaCambieDeNumero3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio fov={36}>
        <Camara tomas={TOMAS} />
        <ChatFalso e={e} />
        <PisoSombra opacidad={0.3} />
      </Estudio>
      <Chip desde={0} hasta={E.plata} x={540} y={300}>
        “Soy yo, <span style={{ color: ACENTO }}>número nuevo</span>”
      </Chip>
      <Chip desde={E.plata} hasta={E.masivo} x={540} y={300}>
        Y enseguida: <span style={{ color: ACENTO }}>plata</span>
      </Chip>
      <Chip desde={E.masivo} hasta={E.sola} x={540} y={440}>
        El mismo mensaje a <span style={{ color: ACENTO }}>mucha gente</span>
      </Chip>
      <Chip desde={E.sola} hasta={E.nacion} x={540} y={440}>
        Sin hackeo: transferís <span style={{ color: ACENTO }}>vos</span>
      </Chip>
      <Chip desde={E.nacion} hasta={E.regla} x={540} y={300}>
        La Nación · <span style={{ color: ACENTO }}>2023</span>
      </Chip>
      <Chip desde={E.regla} hasta={E.ojo} x={540} y={300}>
        Llamá al número <span style={{ color: ACENTO }}>de siempre</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardar} x={540} y={300}>
        Una pregunta que solo <span style={{ color: ACENTO }}>esa persona</span> sepa
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={300}>
        Guardalo: número nuevo + plata = <span style={{ color: ACENTO }}>llamá</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        ¿Tienen una <span style={{ color: ACENTO }}>palabra clave</span>?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que le contesta a cualquier número" />
      <Audio src={staticFile("089-hola-cambie-de-numero/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.8, 14], mira: [0, 1.8, 0], fov: 36 }];
export const Portada089: React.FC = () => (
  <Portada arriba="estafa del número nuevo" grande="llamá al de siempre" sello="ES ESTAFA" colorSello={C.azul} numero={89}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <ChatFalso e={{ frame: 40, globo1: 1, globo2: 1, masivo: 0, moneda: 0, llamada: 0, pregunta: 0, tilde: 0 }} />
    </Estudio>
  </Portada>
);
