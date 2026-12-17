import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-106-dim-light-reading/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { LecturaLuz, type EstadoLectura } from "../../kit3d/objetos/LecturaLuz";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Your dad was wrong #6: libro abierto en una mesa, lámpara y un ojo grande. Poca luz: el ojo se entrecierra y se cansa
// (esfuerzo); tilde verde (cansa, no daña); se prende la lámpara apuntando a la página y el ojo descansa.
// Fondo oscuro, tono casa. Fuentes: Harvard Health Publishing; AAO.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  esfuerzo: r.f(2),
  cansa: r.f(3),
  lampara: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoLectura => {
  const luzOn = k(f, E.lampara, E.lampara + 18);
  return {
    frame: f,
    aparece: k(f, 0, 16),
    luz: 0.12 + 0.88 * luzOn,
    cansancio: k(f, E.esfuerzo, E.esfuerzo + 30) * (1 - luzOn),
    ok: k(f, E.cansa + 12, E.cansa + 26) * (1 - k(f, E.lampara, E.lampara + 8)),
  };
};

const VISTA: Toma = { f: 0, pos: [0, 3.0, 11], mira: [0, 1.5, 0], fov: 44 };
const OJO: Toma = { f: 0, pos: [0, 3.0, 8.6], mira: [0, 2.0, 0], fov: 40 };
const MESA: Toma = { f: 0, pos: [1.0, 3.0, 9.8], mira: [0.8, 1.5, 0], fov: 42 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...VISTA, f: E.papa },
  { ...OJO, f: E.esfuerzo },
  { ...VISTA, f: E.cansa },
  { ...MESA, f: E.lampara },
  { ...VISTA, f: E.ojo },
  { ...VISTA, f: E.guardar },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["wrong", "dim", "light", "eyes", "tired", "Damaged", "lamp", "doctor", "Save", "Send", "dad", "Dad"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.papa, "scratch", 0.4],
  [E.esfuerzo, "whoosh", 0.35],
  [E.cansa, "ding", 0.45],
  [E.lampara, "whoosh", 0.45],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const DimLightEn106: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio tono="casa">
        <Camara tomas={TOMAS} />
        <LecturaLuz e={estado(frame)} />
        <PisoSombra y={0} />
      </Estudio>
      <Gancho3D lineas={["Dim light won't", "ruin your *eyes*"]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.esfuerzo} x={540} y={300}>
        Dad: "You'll <span style={{ color: ACENTO }}>wreck</span> your eyes"
      </Chip>
      <Chip desde={E.esfuerzo + 4} hasta={E.cansa} x={540} y={300}>
        Dim light: eyes tire <span style={{ color: ACENTO }}>faster</span>
      </Chip>
      <Chip desde={E.cansa + 4} hasta={E.lampara} x={540} y={300}>
        Tired, <span style={{ color: ACENTO }}>not damaged</span>
      </Chip>
      <Chip desde={E.lampara + 4} hasta={E.ojo} x={540} y={300}>
        Aim the lamp at the <span style={{ color: ACENTO }}>page</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Pain that stays? <span style={{ color: ACENTO }}>Eye doctor</span>
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Tires them, <span style={{ color: ACENTO }}>doesn't damage</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Dad turned it off? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.esfuerzo} hasta={E.ojo} texto="Harvard Health Publishing · AAO" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who flips the light on the second you open a book"
        guardar="Save this: dim light tires your eyes, it doesn't damage them"
        comentar="Did your dad turn your light off? Yes or no."
      />
      <Audio src={staticFile("en-106-dim-light-reading/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.2, 9.6], mira: [0, 2.0, 0], fov: 44 }];
export const PortadaEn106: React.FC = () => (
  <Portada arriba="reading in dim light" grande="Dim light won't ruin your EYES" sello="MYTH?" colorSello={C.azul} numero={106}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <LecturaLuz e={{ frame: 30, aparece: 1, luz: 0.2, cansancio: 0.8, ok: 1 }} />
      <PisoSombra y={0} opacidad={0.25} />
    </Estudio>
  </Portada>
);
