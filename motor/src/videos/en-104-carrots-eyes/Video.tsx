import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-104-carrots-eyes/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { Zanahorias } from "../../kit3d/objetos/Zanahorias";

// Your dad was wrong #5: una tabla con zanahorias frente a un ojo grande. Las zanahorias viajan al ojo (aro rojo con cruz:
// el mito de que afilan la vista), después aro verde (ojos sanos, vitamina A), gota de aceite (absorción con grasa),
// anteojos que siguen puestos y cruz ámbar (ir al médico de ojos). Fondo oscuro, tono casa. Fuente: AAO.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  vit: r.f(2),
  sano: r.f(3),
  grasa: r.f(4),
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
    xs.push(xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const TOMAS: Toma[] = [
  { f: 0, pos: [-0.4, 2.2, 15], mira: [-0.4, 2.2, 0], fov: 34 },
  { f: E.papa + 6, pos: [-0.6, 1.8, 14], mira: [-0.6, 1.8, 0], fov: 34 },
  { f: E.vit + 6, pos: [-0.3, 1.8, 15], mira: [-0.3, 1.8, 0], fov: 34 },
  { f: E.sano + 6, pos: [0.3, 1.9, 12], mira: [0.3, 1.9, 0.4], fov: 34 },
  { f: E.grasa + 6, pos: [-0.5, 1.7, 14], mira: [-0.5, 1.7, 0.3], fov: 34 },
  { f: E.ojo + 6, pos: [0.4, 1.9, 14], mira: [0.4, 1.9, 0.4], fov: 34 },
  { f: E.guardar, pos: [-0.3, 1.8, 15], mira: [-0.3, 1.8, 0], fov: 34 },
  { f: DURACION, pos: [-0.3, 1.8, 15], mira: [-0.3, 1.8, 0], fov: 34 },
];

const DESTACAR = ["wrong", "carrots", "vitamin", "eyes", "fat", "doctor", "Save", "Send", "dad"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.papa, "whoosh", 0.4],
  [E.vit, "ding", 0.45],
  [E.sano, "scratch", 0.4],
  [E.grasa, "whoosh", 0.35],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  const zan = k(frame, [[0, 1]]);
  const mueve = k(frame, [[E.papa, 0], [E.papa + 25, 1], [E.vit, 1], [E.grasa, 1], [E.grasa + 12, 0.0]]);
  const mito = k(frame, [[E.papa + 20, 0], [E.papa + 30, 1], [E.vit - 2, 1], [E.vit + 8, 0]]);
  const salud = k(frame, [[E.vit + 14, 0], [E.vit + 24, 1], [E.sano, 1], [E.grasa, 0.6]]);
  const gafas = k(frame, [[E.sano + 30, 0], [E.sano + 42, 1]]);
  const gota = k(frame, [[E.grasa + 4, 0], [E.grasa + 22, 1], [E.ojo - 6, 1], [E.ojo, 0]]);
  const alerta = k(frame, [[E.ojo + 6, 0], [E.ojo + 18, 1], [E.guardar, 1], [E.guardar + 10, 0]]);
  return <Zanahorias e={{ frame, zan, mueve, mito, salud, gafas, grasa: gota, alerta }} />;
};

export const CarrotsEyesEn104: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="casa">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Carrots won't", "fix your *eyesight*", "Sorry, Dad."]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.vit} x={540} y={300}>
        Dad: "Carrots = <span style={{ color: ACENTO }}>night vision</span>"
      </Chip>
      <Chip desde={E.vit + 4} hasta={E.sano} x={540} y={300}>
        Eyes need <span style={{ color: ACENTO }}>vitamin A</span>
      </Chip>
      <Chip desde={E.sano + 4} hasta={E.grasa} x={540} y={300}>
        Healthy eyes, <span style={{ color: ACENTO }}>not</span> sharper vision
      </Chip>
      <Chip desde={E.grasa + 4} hasta={E.ojo} x={540} y={300}>
        Add a little <span style={{ color: ACENTO }}>fat</span>: absorb more
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Blurry? See an <span style={{ color: ACENTO }}>eye doctor</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Carrots <span style={{ color: ACENTO }}>help</span>, they don't fix
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Dad pushed carrots? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.vit} hasta={E.ojo} texto="American Academy of Ophthalmology" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who swears carrots give you night vision"
        guardar="Save this: carrots help your eyes, they don't fix them"
        comentar="Did your dad push carrots? Yes or no."
      />
      <Audio src={staticFile("en-104-carrots-eyes/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.8, 14], mira: [0.2, 1.4, 0.4], fov: 34 }];
const EscenaPortada: React.FC = () => <Escena frame={E.papa + 40} />;
export const PortadaEn104: React.FC = () => (
  <Portada arriba="carrots & eyesight" grande="Carrots won't fix your EYESIGHT" sello="MYTH?" colorSello={C.azul} numero={104}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <EscenaPortada />
    </Estudio>
  </Portada>
);
