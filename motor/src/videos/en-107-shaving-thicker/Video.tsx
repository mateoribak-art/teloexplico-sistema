import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-107-shaving-thicker/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Pelo, type EstadoPelo } from "../../kit3d/objetos/Pelo";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Your dad was wrong #7 (adaptado de 074-afeitar-pelo-grueso): dos pelos sobre un trozo de piel. A la izquierda el pelo
// natural (punta fina); a la derecha pasa la navaja y queda con la punta roma. Fondo oscuro, tono casa.
// Fuentes: Cleveland Clinic; Mayo Clinic; Trotter 1928.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  papa: r.f(1),
  estudios: r.f(2),
  roma: r.f(3),
  base: r.f(4),
  ojo: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoPelo => {
  const navaja = k(f, E.roma + 6, E.roma + 50);
  return {
    frame: f,
    navaja: navaja >= 1 ? 0.999 : navaja,
    rebrote: k(f, E.base, E.base + 30),
    foco: k(f, E.base + 6, E.base + 24) * (1 - k(f, E.ojo, E.ojo + 10)),
    hormona: k(f, E.ojo + 6, E.ojo + 40) * (1 - k(f, E.guardar, E.guardar + 16)),
    piel: 1,
  };
};

const VISTA: Toma = { f: 0, pos: [0, 1.0, 8.2], mira: [0, 0.35, 0], fov: 40 };
const DER: Toma = { f: 0, pos: [1.0, 0.8, 5.2], mira: [1.3, 0.35, 0], fov: 36 };
const IZQ: Toma = { f: 0, pos: [-1.0, 0.8, 5.2], mira: [-1.3, 0.4, 0], fov: 36 };
const CEN: Toma = { f: 0, pos: [0, 0.8, 5.6], mira: [0, 0.4, 0], fov: 38 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...IZQ, f: E.papa },
  { ...VISTA, f: E.estudios },
  { ...CEN, f: E.roma },
  { ...DER, f: E.base },
  { ...CEN, f: E.ojo },
  { ...VISTA, f: E.guardar },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["shaving", "Shaving", "thicker", "blunt", "tip", "base", "coarse", "hormones", "Save", "Send", "dad", "Dad"];
const CIFRAS: [string, string][] = [["nineteen twenties", "1920s"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.papa, "scratch", 0.4],
  [E.estudios, "sello", 0.45],
  [E.roma + 6, "whoosh", 0.4],
  [E.roma + 50, "ding", 0.45],
  [E.base, "whoosh", 0.35],
  [E.ojo, "sello", 0.4],
  [E.guardar, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const ShavingThickerEn107: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio tono="salud">
        <Camara tomas={TOMAS} />
        <Pelo e={estado(frame)} />
        <PisoSombra y={-0.06} />
      </Estudio>
      <Gancho3D lineas={["Shaving won't make", "hair grow *thicker*"]} hasta={E.papa} />
      <Chip desde={E.papa + 4} hasta={E.estudios} x={540} y={300}>
        Dad: "It grows back <span style={{ color: ACENTO }}>thicker</span>"
      </Chip>
      <Chip desde={E.estudios + 4} hasta={E.roma} x={540} y={300}>
        Tested since the <span style={{ color: ACENTO }}>1920s</span>: no effect
      </Chip>
      <Chip desde={E.roma + 4} hasta={E.base} x={540} y={300}>
        Shaved hair: <span style={{ color: ACENTO }}>blunt tip</span>
      </Chip>
      <Chip desde={E.base + 4} hasta={E.ojo} x={540} y={300}>
        Thick base, <span style={{ color: ACENTO }}>no thin tip</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardar} x={540} y={300}>
        Teens: <span style={{ color: ACENTO }}>hormones</span> thicken hair
      </Chip>
      <Chip desde={E.guardar + 4} hasta={E.pregunta} x={540} y={300}>
        Changes the <span style={{ color: ACENTO }}>feel</span>, not the growth
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        Dad said it? <span style={{ color: ACENTO }}>Yes or no</span>
      </Chip>
      <Fuente3D desde={E.estudios} hasta={E.ojo} texto="Cleveland Clinic · Mayo Clinic · Trotter 1928" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the dad who still swears by it"
        guardar="Save this: shaving changes how hair feels, not how it grows"
        comentar="Did your dad tell you this one? Yes or no."
      />
      <Audio src={staticFile("en-107-shaving-thicker/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 1.3, 7.2], mira: [0, 0.9, 0], fov: 40 }];
export const PortadaEn107: React.FC = () => (
  <Portada arriba="shaving" grande="Shaving won't make hair THICKER" sello="MYTH?" colorSello={C.azul} numero={107}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Pelo e={{ frame: 40, navaja: 0.999, rebrote: 1, foco: 1, hormona: 0, piel: 1 }} />
      <PisoSombra y={-0.06} opacidad={0.25} />
    </Estudio>
  </Portada>
);
