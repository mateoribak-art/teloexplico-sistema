import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-072-dryer-lint/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Secadora, SecadoraVacio, type EstadoSecadora } from "../../kit3d/objetos/Secadora";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: secadora de frente. El filtro de pelusa sale por arriba y se llena; la pelusa frena el aire y la secadora se calienta;
// la solución: filtro limpio en cada carga y caño de ventilación limpio una vez al año.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  mecanismo: r.f(2),
  usfa: r.f(3),
  ojo: r.f(4),
  arreglo: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const TOMAS: Toma[] = [
  { f: 0, pos: [3.0, 3.0, 10.5], mira: [0, 2.2, 0], fov: 40 },
  { f: E.golpe, pos: [2.5, 3.3, 9.5], mira: [0, 2.6, 0], fov: 38 },
  { f: E.mecanismo, pos: [2.0, 3.4, 9.0], mira: [0, 2.6, 0], fov: 38 },
  { f: E.usfa, pos: [0, 3.0, 11.0], mira: [0, 2.3, 0], fov: 42 },
  { f: E.ojo, pos: [0, 3.0, 11.5], mira: [0, 2.3, 0], fov: 42 },
  { f: E.arreglo, pos: [3.0, 2.8, 11.5], mira: [0.8, 2.0, 0], fov: 42 },
  { f: E.guardar, pos: [0, 3.0, 13.0], mira: [0, 2.3, 0], fov: 42 },
  { f: DURACION, pos: [0, 3.0, 13.0], mira: [0, 2.3, 0], fov: 42 },
];

const estado = (f: number): EstadoSecadora => ({
  ...SecadoraVacio,
  frame: f,
  filtro: k(f, E.gancho + 4, E.gancho + 18) * (1 - k(f, E.arreglo + 70, E.arreglo + 85)),
  pelusa: k(f, E.gancho + 10, E.golpe + 10) * (1 - k(f, E.arreglo + 4, E.arreglo + 30)) + k(f, E.arreglo + 60, E.arreglo + 62) * 0,
  calor: k(f, E.mecanismo + 6, E.mecanismo + 40) * (1 - k(f, E.arreglo, E.arreglo + 30)),
  limpio: k(f, E.arreglo + 4, E.arreglo + 30),
  tubo: k(f, E.arreglo + 40, E.arreglo + 60) * (1 - k(f, E.guardar - 2, E.guardar)),
  tilde: k(f, E.guardar, E.guardar + 12),
});

const DESTACAR = ["gross", "fire", "risk", "lint", "hotter", "clean", "Save", "Send", "year", "load"];
const CIFRAS: [string, string][] = [["Thirty-four", "34"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.mecanismo + 10, "pop", 0.4],
  [E.usfa, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.arreglo, "whoosh", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const DryerLintEn072: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Secadora e={estado(frame)} />
        <PisoSombra y={-0.05} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        dryer <span style={{ color: ACENTO }}>lint filter</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.mecanismo} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>that's a fire risk</span>
      </Chip>
      <Chip desde={E.mecanismo + 4} hasta={E.usfa} x={540} y={330} color="#ff5a4a">
        lint blocks air → <span style={{ color: "#ff8a7a" }}>hotter</span>
      </Chip>
      <Chip desde={E.usfa + 4} hasta={E.ojo} x={540} y={330}>
        <span style={{ color: ACENTO }}>USFA:</span> failure to clean = <span style={{ color: ACENTO }}>34%</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.arreglo} x={540} y={330} color="#ffb23d">
        leading factor, <span style={{ color: "#ffb23d" }}>not the only one</span>
      </Chip>
      <Chip desde={E.arreglo + 4} hasta={E.guardar} x={540} y={330} color="#37d67a">
        filter: <span style={{ color: "#37d67a" }}>every load</span> · vent: <span style={{ color: "#37d67a" }}>once a year</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> for laundry day
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        every load, sometimes, <span style={{ color: ACENTO }}>or never?</span>
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>filter every load</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend whose lint filter looks like a gray fur coat" />
      <Audio src={staticFile("en-072-dryer-lint/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [3.5, 3.4, 12.0], mira: [0, 2.4, 0], fov: 42 }];
export const PortadaEn072: React.FC = () => (
  <Portada arriba="Dryer lint filter?" grande="FIRE RISK" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Secadora e={{ ...SecadoraVacio, frame: 60, filtro: 1, pelusa: 1, calor: 0.8 }} />
      <PisoSombra y={-0.05} opacidad={0.25} />
    </Estudio>
  </Portada>
);
