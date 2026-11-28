import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-062-winter-watch-warning/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { AlertaInvierno, type EstadoAlertaInvierno } from "../../kit3d/objetos/AlertaInvierno";

// Mundo: una casita nevada y un poste con tres tableros de alerta: amarillo (advisory), naranja (watch), rojo (warning).
// Cada frase enciende el tablero que nombra; con el warning la nieve se vuelve fuerte y cubre el techo.
// Fuente: National Weather Service, Winter Weather Safety (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  watch: r.f(2),
  warning: r.f(3),
  advisory: r.f(4),
  ojo: r.f(5),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TOMAS: Toma[] = [
  { f: 0, pos: [0.4, 2.8, 13.5], mira: [0.2, 1.3, 0], fov: 38 },
  { f: E.golpe, pos: [0.8, 2.6, 11.5], mira: [0.6, 1.4, 0], fov: 38 },
  { f: E.watch, pos: [1.2, 2.4, 10.5], mira: [1.0, 1.6, 0], fov: 38 },
  { f: E.warning, pos: [0.4, 2.8, 13.0], mira: [0.2, 1.3, 0], fov: 38 },
  { f: E.advisory, pos: [1.2, 2.2, 10.5], mira: [1.0, 1.2, 0], fov: 38 },
  { f: E.ojo, pos: [0.4, 2.8, 13.5], mira: [0.2, 1.3, 0], fov: 38 },
  { f: E.guardar, pos: [0.4, 2.8, 13.5], mira: [0.2, 1.3, 0], fov: 38 },
  { f: DURACION, pos: [0.4, 2.8, 13.5], mira: [0.2, 1.3, 0], fov: 38 },
];

const estado = (frame: number): EstadoAlertaInvierno => ({
  frame,
  vigilancia: k(frame, [
    [0, 0.2],
    [E.golpe, 1],
    [E.watch, 1],
    [E.warning, 0.3],
    [E.guardar, 0.8],
  ]),
  alerta: k(frame, [
    [0, 0.2],
    [E.golpe, 1],
    [E.warning - 6, 0.2],
    [E.warning + 10, 1],
    [E.advisory, 0.3],
    [E.guardar, 0.8],
  ]),
  aviso: k(frame, [
    [0, 0.2],
    [E.advisory - 4, 0.2],
    [E.advisory + 10, 1],
    [E.ojo, 0.4],
    [E.guardar, 0.8],
  ]),
  nieve: k(frame, [
    [0, 0.2],
    [E.watch, 0.3],
    [E.warning, 0.3],
    [E.warning + 40, 1],
    [E.advisory, 0.5],
    [E.guardar, 0.5],
  ]),
  techo: k(frame, [
    [0, 0],
    [E.warning, 0],
    [E.warning + 60, 1],
    [E.advisory + 30, 0.4],
  ]),
});

const DESTACAR = ["watch", "warning", "prepared", "action", "advisory", "aware", "Heads", "Save", "Send"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.golpe, "error", 0.45],
  [E.watch + 20, "pop", 0.4],
  [E.warning + 10, "sello", 0.5],
  [E.advisory + 10, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.guardar, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
];

export const WinterWatchEn062: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <AlertaInvierno e={estado(frame)} />
        <PisoSombra opacidad={0.3} />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.golpe} x={540} y={330} color="#5fd2ff">
        winter storm <span style={{ color: "#9ad8ff" }}>watch</span>?
      </Chip>
      <Chip desde={E.golpe} hasta={E.watch} x={540} y={330} color="#ff8a2a">
        watch <span style={{ color: ACENTO }}>≠</span> warning
      </Chip>
      <Chip desde={E.watch} hasta={E.warning} x={540} y={330} color="#ff8a2a">
        watch: <span style={{ color: ACENTO }}>be prepared</span>
      </Chip>
      <Chip desde={E.warning} hasta={E.advisory} x={540} y={330} color="#ff3b30">
        warning: <span style={{ color: "#ff8a7a" }}>take action</span>
      </Chip>
      <Chip desde={E.advisory} hasta={E.ojo} x={540} y={330} color="#ffd23f">
        advisory: <span style={{ color: ACENTO }}>be aware</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardar} x={540} y={330}>
        set by your <span style={{ color: ACENTO }}>local office</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        watch: <span style={{ color: ACENTO }}>get ready</span> · warning: <span style={{ color: "#ff8a7a" }}>act now</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330} color="#5fd2ff">
        watch <span style={{ color: "#5fd2ff" }}>or</span> warning?
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who drives anyway during a winter storm warning" />
      <Audio src={staticFile("en-062-winter-watch-warning/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0.6, 2.8, 11.5], mira: [0.4, 1.3, 0], fov: 34 }];
export const PortadaEn062: React.FC = () => (
  <Portada arriba="winter storm alert?" grande="WATCH ≠ WARNING" sello="KNOW THE DIFFERENCE" colorSello={C.rojo} numero={62}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <AlertaInvierno e={{ frame: 20, aviso: 0.5, vigilancia: 1, alerta: 1, nieve: 0.7, techo: 0.8 }} />
      <PisoSombra opacidad={0.22} />
    </Estudio>
  </Portada>
);
