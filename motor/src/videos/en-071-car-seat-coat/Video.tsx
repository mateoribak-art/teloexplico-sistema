import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-071-car-seat-coat/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { SillaAuto, SillaAutoVacio, type EstadoSillaAuto } from "../../kit3d/objetos/SillaAuto";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: silla de auto vista de frente-lado. Nene con campera gorda; el choque la aplasta y el arnés queda flojo;
// la prueba: sin campera el arnés queda flojo; manta por encima del arnés abrochado sí está bien.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  mecanismo: r.f(2),
  aap: r.f(3),
  ojo: r.f(4),
  prueba: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const TOMAS: Toma[] = [
  { f: 0, pos: [3.5, 2.4, 13.0], mira: [0, 1.9, 0], fov: 40 },
  { f: E.golpe, pos: [3.0, 2.3, 11.5], mira: [0, 1.8, 0], fov: 38 },
  { f: E.mecanismo, pos: [4.5, 2.0, 11.5], mira: [0, 1.7, 0], fov: 38 },
  { f: E.aap, pos: [2.5, 2.3, 13.0], mira: [0, 1.9, 0], fov: 40 },
  { f: E.ojo, pos: [0, 2.3, 13.5], mira: [0, 1.9, 0], fov: 42 },
  { f: E.prueba, pos: [4.0, 2.1, 12.5], mira: [0, 1.7, 0], fov: 40 },
  { f: E.guardar, pos: [0, 2.3, 15.0], mira: [0, 1.9, 0], fov: 42 },
  { f: DURACION, pos: [0, 2.3, 15.0], mira: [0, 1.9, 0], fov: 42 },
];

const estado = (f: number): EstadoSillaAuto => {
  const abrigoPrueba = 1 - k(f, E.prueba + 70, E.prueba + 95); // campera se va en la prueba
  const abrigoIni = k(f, E.gancho + 2, E.gancho + 14);
  const abrigo = f < E.ojo ? abrigoIni : f < E.prueba ? 0 : f < E.prueba + 40 ? 1 : abrigoPrueba;
  return {
    ...SillaAutoVacio,
    frame: f,
    abrigo: f < E.ojo ? abrigo : f < E.prueba ? 0 : abrigo,
    aplasta: k(f, E.mecanismo + 10, E.mecanismo + 45) * (1 - k(f, E.aap + 30, E.aap + 40)),
    flojo:
      k(f, E.mecanismo + 25, E.mecanismo + 50) * (1 - k(f, E.aap + 30, E.aap + 40)) +
      k(f, E.prueba + 85, E.prueba + 105) * (1 - k(f, E.guardar - 2, E.guardar)),
    manta: k(f, E.ojo + 4, E.ojo + 24) * (1 - k(f, E.prueba, E.prueba + 8)),
    tilde: k(f, E.ojo + 20, E.ojo + 35) * (1 - k(f, E.prueba, E.prueba + 4)),
  };
};

const DESTACAR = ["mistake", "puffy", "coat", "crash", "slack", "bulky", "pinch", "Save", "Send", "blanket"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.mecanismo + 10, "pop", 0.4],
  [E.aap, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.prueba, "whoosh", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const CarSeatCoatEn071: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <SillaAuto e={estado(frame)} />
        <PisoSombra y={-0.1} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        puffy coat + <span style={{ color: ACENTO }}>car seat</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.mecanismo} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>that's a mistake</span>
      </Chip>
      <Chip desde={E.mecanismo + 4} hasta={E.aap} x={540} y={330} color="#ff5a4a">
        coat squashes → <span style={{ color: "#ff8a7a" }}>slack</span>
      </Chip>
      <Chip desde={E.aap + 4} hasta={E.ojo} x={540} y={330}>
        <span style={{ color: ACENTO }}>AAP:</span> no bulky coats under the harness
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.prueba} x={540} y={330} color="#37d67a">
        coat or blanket <span style={{ color: "#37d67a" }}>over</span> the harness: fine
      </Chip>
      <Chip desde={E.prueba + 4} hasta={E.guardar} x={540} y={330} color="#ffb23d">
        can you <span style={{ color: "#ffb23d" }}>pinch</span> the strap? tighten it
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> for a cold morning
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        puffy coat in the seat? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>no coat under the straps</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the parent who bundles their kid up like a marshmallow" />
      <Audio src={staticFile("en-071-car-seat-coat/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [3.5, 2.4, 11.0], mira: [0, 1.9, 0], fov: 42 }];
export const PortadaEn071: React.FC = () => (
  <Portada arriba="Puffy coat in the car seat?" grande="LOOSE STRAPS" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <SillaAuto e={{ ...SillaAutoVacio, frame: 60, abrigo: 1, aplasta: 0.8, flojo: 1 }} />
      <PisoSombra y={-0.1} opacidad={0.25} />
    </Estudio>
  </Portada>
);
