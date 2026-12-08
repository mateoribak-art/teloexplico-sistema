import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-094-dog-paws-salt/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { SalPatas, estadoPortadaSalPatas, type EstadoSalPatas } from "../../kit3d/objetos/SalPatas";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: una losa de vereda con sal y una pata de perro grande. La sal se pega a la pata (irritación),
// la lengua se acerca a lamerla (sodio), y al final una toalla limpia la pata.
// Fuente: ASPCA, "Is It Safe to Use De-Icers Around Your Dog?" (ene 2026).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  pata: r.f(1),
  aspca: r.f(2),
  lengua: r.f(3),
  sodio: r.f(4),
  ojo: r.f(5),
  arreglo: r.f(6),
  guardalo: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoSalPatas => ({
  frame: f,
  pata: k(f, E.gancho, E.gancho + 18),
  sal: k(f, E.pata, E.pata + 20),
  rojo: k(f, E.aspca + 10, E.aspca + 40),
  lengua: k(f, E.lengua, E.lengua + 20) * (1 - k(f, E.ojo - 6, E.ojo)),
  toalla: k(f, E.arreglo + 6, E.arreglo + 40),
});

const VISTA: Toma = { f: 0, pos: [0, 4.2, 12.0], mira: [0, 0.8, 0], fov: 44 };
const CERCA: Toma = { f: 0, pos: [0, 3.0, 8.5], mira: [0, 0.8, 0], fov: 44 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...CERCA, f: E.pata },
  { ...CERCA, f: E.aspca },
  { ...VISTA, f: E.lengua },
  { ...CERCA, f: E.sodio },
  { ...VISTA, f: E.ojo },
  { ...CERCA, f: E.arreglo },
  { ...VISTA, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["salt", "paws", "paw", "ASPCA", "irritation", "licks", "sodium", "Heads", "wipe", "rinse", "Save", "Yes", "Send"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.pata, "pop", 0.45],
  [E.aspca, "sello", 0.45],
  [E.lengua, "pop", 0.45],
  [E.sodio, "ding", 0.5],
  [E.ojo, "scratch", 0.4],
  [E.arreglo, "ding", 0.45],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const DogPawsSaltEn094: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <SalPatas e={estado(frame)} />
        <PisoSombra y={-0.3} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.pata} x={540} y={330} color="#ffb23d">
        sidewalk <span style={{ color: ACENTO }}>salt</span> on the paws
      </Chip>
      <Chip desde={E.pata} hasta={E.aspca} x={540} y={330} color="#ffb23d">
        salt sticks to <span style={{ color: ACENTO }}>their paws</span>
      </Chip>
      <Chip desde={E.aspca} hasta={E.lengua} x={540} y={330} color="#ff5a5a">
        ASPCA: rock salt <span style={{ color: ACENTO }}>irritates paws</span>
      </Chip>
      <Chip desde={E.lengua} hasta={E.sodio} x={540} y={330} color="#ff5a5a">
        then they <span style={{ color: ACENTO }}>lick it off</span>
      </Chip>
      <Chip desde={E.sodio} hasta={E.ojo} x={540} y={330} color="#ff5a5a">
        eaten: <span style={{ color: ACENTO }}>dangerously high sodium</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.arreglo} x={540} y={330} color="#ffb23d">
        no rules for <span style={{ color: ACENTO }}>"pet safe"</span> labels
      </Chip>
      <Chip desde={E.arreglo} hasta={E.guardalo} x={540} y={330} color="#37d67a">
        <span style={{ color: ACENTO }}>wipe or rinse</span> their paws
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        salty walk = <span style={{ color: ACENTO }}>wipe the paws</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        wipe their paws? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the neighbor who walks their dog on salty sidewalks" />
      <Audio src={staticFile("en-094-dog-paws-salt/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 4.0, 10.5], mira: [0, 0.8, 0], fov: 44 }];
export const PortadaEn094: React.FC = () => (
  <Portada arriba="Winter walks" grande="SALT ON PAWS" sello="WIPE" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <SalPatas e={estadoPortadaSalPatas()} />
      <PisoSombra y={-0.3} opacidad={0.25} />
    </Estudio>
  </Portada>
);
