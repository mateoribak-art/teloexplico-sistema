import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-074-poinsettia/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Poinsettia } from "../../kit3d/objetos/Poinsettia";

// Everyday science #9: poinsettia en maceta (3D). La cámara se acerca a las brácteas rojas y la savia;
// un medidor mild / serious / deadly con el marcador en "mild". Fondo oscuro, un acento.
// Fuentes: Poison Control (poison.org), ASPCA, MedlinePlus (ver guion.json).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  mito: r.f(1),
  nomortal: r.f(2),
  savia: r.f(3),
  aspca: r.f(4),
  ojo: r.f(5),
  numeros: r.f(6),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 1.6, 8.5], mira: [0, 0.9, 0], fov: 34 },
  { f: E.mito + 6, pos: [0.6, 1.4, 7.4], mira: [0, 0.9, 0], fov: 34 },
  { f: E.nomortal + 6, pos: [0, 1.9, 8.8], mira: [0, 1.3, 0], fov: 34 },
  { f: E.savia + 6, pos: [0.9, 0.9, 5.2], mira: [0.4, 0.6, 0], fov: 34 },
  { f: E.aspca + 6, pos: [0.5, 1.2, 6.2], mira: [0.2, 0.7, 0], fov: 34 },
  { f: E.ojo + 6, pos: [0, 1.6, 8.6], mira: [0, 1, 0], fov: 34 },
  { f: E.pregunta + 6, pos: [0, 1.4, 7.8], mira: [0, 0.9, 0], fov: 34 },
  { f: DURACION, pos: [0, 1.6, 8.5], mira: [0, 0.9, 0], fov: 34 },
];

const DESTACAR = ["poinsettia", "myth", "deadly", "sap", "ASPCA", "Poison", "Control", "vet", "Send", "Yes"];
const CIFRAS: [string, string][] = [
  ["one eight hundred two two two one two two two", "1-800-222-1222"],
  ["eight eight eight four two six four four three five", "888-426-4435"],
];

const efectos: Efecto[] = [
  [E.mito, "pop", 0.45],
  [E.nomortal, "ding", 0.45],
  [E.savia, "whoosh", 0.4],
  [E.aspca, "pop", 0.4],
  [E.ojo, "pop", 0.4],
  [E.numeros, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const sav = k(frame, [[E.savia, 0], [E.savia + 10, 1], [E.ojo, 1], [E.ojo + 10, 0]]);
  const medidor = k(frame, [[E.nomortal, 0], [E.nomortal + 12, 1], [E.savia - 4, 1], [E.savia, 0]]);
  const marca = k(frame, [[E.nomortal + 12, 1], [E.nomortal + 30, 0]]);
  const brillo = k(frame, [[0, 1], [E.mito, 1], [E.mito + 14, 0]]);
  return <Poinsettia e={{ frame, sav, medidor, marca, brillo }} />;
};

export const PoinsettiaEn074: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34}>
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Chip desde={0} hasta={E.mito} x={540} y={300}>
        Poinsettia = <span style={{ color: ACENTO }}>deadly</span>?
      </Chip>
      <Chip desde={E.mito} hasta={E.nomortal} x={540} y={300}>
        It's a <span style={{ color: ACENTO }}>myth</span>
      </Chip>
      <Chip desde={E.nomortal} hasta={E.savia} x={540} y={300}>
        Not <span style={{ color: ACENTO }}>deadly</span> · Poison Control
      </Chip>
      <Chip desde={E.savia} hasta={E.aspca} x={540} y={300}>
        Sap: <span style={{ color: ACENTO }}>mild</span> mouth + stomach upset
      </Chip>
      <Chip desde={E.aspca} hasta={E.ojo} x={540} y={300}>
        ASPCA: <span style={{ color: ACENTO }}>over-rated</span> toxicity
      </Chip>
      <Chip desde={E.ojo} hasta={E.numeros} x={540} y={300}>
        Worried? <span style={{ color: ACENTO }}>Don't wait</span>
      </Chip>
      <Chip desde={E.numeros} hasta={E.pregunta} x={540} y={300}>
        People <span style={{ color: ACENTO }}>1-800-222-1222</span>
      </Chip>
      <Chip desde={E.numeros + 60} hasta={E.pregunta} x={540} y={400}>
        Pets <span style={{ color: ACENTO }}>888-426-4435</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={300}>
        Poinsettia at home? <span style={{ color: ACENTO }}>Yes or no?</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who threw theirs out" />
      <Audio src={staticFile("en-074-poinsettia/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.5, 7.2], mira: [0, 0.9, 0], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.nomortal + 20} />;
export const PortadaEn074: React.FC = () => (
  <Portada arriba="christmas myth" grande="Poinsettias won't kill your pet" sello="MYTH" colorSello={C.azul} numero={74}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
