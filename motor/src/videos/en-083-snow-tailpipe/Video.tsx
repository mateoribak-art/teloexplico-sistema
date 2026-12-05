import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-083-snow-tailpipe/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { NieveEscape, type EstadoNieveEscape } from "../../kit3d/objetos/NieveEscape";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: auto de costado, nieve acumulada atrás tapando el caño de escape; el gas violeta (monóxido de carbono)
// se mete en la cabina. Dato: CDC "Clear Snow from Tailpipes".

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  tapado: r.f(1),
  co: r.f(2),
  cdc: r.f(3),
  consejo: r.f(4),
  ojo: r.f(5),
  guardalo: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoNieveEscape => ({
  frame: f,
  nieve: k(f, 0, 20),
  tapon: k(f, E.tapado, E.tapado + 14),
  humo: k(f, 2, 12) * (1 - k(f, E.tapado, E.tapado + 10)) + k(f, E.consejo + 20, E.consejo + 34) * (1 - k(f, E.pregunta, E.pregunta + 10)),
  co: k(f, E.co, E.co + 16) * (1 - k(f, E.consejo + 14, E.consejo + 24)),
  limpio: k(f, E.consejo + 10, E.consejo + 24),
});

const VISTA: Toma = { f: 0, pos: [0, 2.6, 12.5], mira: [0, 1.0, 0], fov: 40 };
const CANO: Toma = { f: 0, pos: [-3.5, 1.6, 8.2], mira: [-1.6, 0.9, 0.3], fov: 40 };
const CABINA: Toma = { f: 0, pos: [-1.5, 2.6, 10.2], mira: [-0.8, 1.1, 0], fov: 40 };

const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  { ...CANO, f: E.tapado },
  { ...CABINA, f: E.co },
  { ...CABINA, f: E.cdc },
  { ...CANO, f: E.consejo },
  { ...VISTA, f: E.ojo },
  { ...CANO, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["snowed", "tailpipe", "snow", "carbon", "monoxide", "CDC", "clear", "Save", "name", "Send"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.tapado, "scratch", 0.5],
  [E.co, "pop", 0.45],
  [E.cdc, "ding", 0.45],
  [E.consejo + 14, "sello", 0.5],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const SnowTailpipeEn083: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <NieveEscape e={estado(frame)} />
        <PisoSombra y={0} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.tapado} x={540} y={330} color="#5fd2ff">
        it snowed <span style={{ color: ACENTO }}>overnight</span>
      </Chip>
      <Chip desde={E.tapado} hasta={E.co} x={540} y={330} color="#ffb23d">
        snow in the pipe = <span style={{ color: ACENTO }}>no exit</span>
      </Chip>
      <Chip desde={E.co} hasta={E.cdc} x={540} y={330} color="#c15bff">
        carbon monoxide: <span style={{ color: ACENTO }}>no smell</span>
      </Chip>
      <Chip desde={E.cdc} hasta={E.consejo} x={540} y={330} color="#c15bff">
        CDC: builds up <span style={{ color: ACENTO }}>quickly inside</span>
      </Chip>
      <Chip desde={E.consejo} hasta={E.ojo} x={540} y={330} color="#37d67a">
        tailpipe <span style={{ color: ACENTO }}>clear of snow</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        check <span style={{ color: ACENTO }}>before you get in</span>
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        after it snows: <span style={{ color: ACENTO }}>check the tailpipe</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        who clears it? <span style={{ color: ACENTO }}>one name</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who warms up a car buried in snow" />
      <Audio src={staticFile("en-083-snow-tailpipe/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-1.5, 1.8, 10], mira: [-0.5, 1.0, 0], fov: 42 }];
export const PortadaEn083: React.FC = () => (
  <Portada arriba="Snow after the storm?" grande="CHECK THE TAILPIPE" sello="CDC" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <NieveEscape e={{ frame: 40, nieve: 1, tapon: 1, humo: 0, co: 1, limpio: 0 }} />
      <PisoSombra y={0} opacidad={0.25} />
    </Estudio>
  </Portada>
);
