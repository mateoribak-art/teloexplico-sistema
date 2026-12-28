import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-122-blizzard-snow/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Ventisca, type EstadoVentisca } from "../../kit3d/objetos/Ventisca";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: ruta nevada de noche. El viento levanta nieve vieja del suelo y el camino desaparece sin un copo nuevo.
// Datos: NWS (glosario "Blizzard") y ABC7 San Francisco (aviso de la Sierra, 28/12).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  suelo: r.f(1),
  camino: r.f(2),
  viento: r.f(3),
  vis: r.f(4),
  ojo: r.f(5),
  pregunta: r.f(6),
  cta: r.f(7),
  fin: r.fin(7),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoVentisca => {
  const tres = r.w(4, "three");
  const pulgadas = r.w(4, "Inches");
  return {
    frame: f,
    viento: k(f, r.w(1, "wind") - 6, r.w(1, "wind") + 6),
    levanta: 0.12 * k(f, E.suelo, E.suelo + 10) + 0.88 * k(f, r.w(1, "lift"), r.w(1, "windshield") + 8),
    niebla: k(f, E.camino, E.camino + 30),
    copos: k(f, E.ojo + 20, E.ojo + 35) * (1 - k(f, E.pregunta, E.pregunta + 10)),
    regla: Math.max(1 - k(f, E.suelo - 6, E.suelo + 4), k(f, pulgadas - 6, pulgadas + 4) * (1 - k(f, E.ojo, E.ojo + 8))),
    tachada: k(f, r.w(4, "list") - 8, r.w(4, "list")),
    reloj: k(f, tres - 6, tres + 4) * (1 - k(f, pulgadas - 6, pulgadas + 4)),
    horas: 3 * k(f, tres, tres + 24),
  };
};

const VISTA: Toma = { f: 0, pos: [0, 2.8, 13], mira: [0, 1.1, 0], fov: 40 };
const SUELO: Toma = { f: 0, pos: [-2.5, 1.3, 9], mira: [0, 0.9, 0], fov: 40 };
const PARABRISAS: Toma = { f: 0, pos: [7.5, 2.8, 8], mira: [0.8, 1.3, -0.5], fov: 40 };
const ALTA: Toma = { f: 0, pos: [-1, 4.6, 14], mira: [0.5, 1.0, -1], fov: 40 };
const RELOJ: Toma = { f: 0, pos: [0.5, 2.8, 12], mira: [0.4, 1.6, 0], fov: 40 };

// cada cambio de plano viaja en 14 cuadros y después se queda quieto
const PLANOS: [Toma, number][] = [
  [SUELO, E.suelo],
  [PARABRISAS, E.camino],
  [ALTA, E.viento],
  [RELOJ, E.vis],
  [PARABRISAS, E.ojo],
  [VISTA, E.pregunta],
];
const TOMAS: Toma[] = [
  { ...VISTA, f: 0 },
  ...PLANOS.flatMap(([toma, desde], i) => [
    { ...(i === 0 ? VISTA : PLANOS[i - 1][0]), f: desde - 4 },
    { ...toma, f: desde + 10 },
  ]),
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["dad", "strand", "ground", "wind", "windshield", "disappears", "flake", "gusts", "visibility", "mile", "Inches", "Sierra", "off", "whiteout", "Send"];
const CIFRAS: [string, string][] = [["thirty-five", "35"], ["three", "3"]];

const efectos: Efecto[] = [
  [2, "whoosh", 0.45],
  [r.w(0, "strand"), "sello", 0.45],
  [E.suelo, "pop", 0.4],
  [r.w(1, "lift"), "whoosh", 0.55],
  [E.camino, "whoosh", 0.5],
  [r.w(2, "flake"), "pop", 0.4],
  [E.viento, "tic", 0.45],
  [r.w(3, "thirty-five"), "ding", 0.45],
  [E.vis, "pop", 0.4],
  [r.w(4, "three"), "tic", 0.45],
  [r.w(4, "Inches"), "pop", 0.4],
  [r.w(4, "list") - 6, "sello", 0.55],
  [E.ojo, "whoosh", 0.45],
  [r.w(5, "Stay"), "sello", 0.5],
  [E.pregunta, "ding", 0.45],
  [E.cta, "pop", 0.4],
];

export const BlizzardSnowEn122: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio tono="noche">
        <Camara tomas={TOMAS} />
        <Ventisca e={estado(frame)} />
        <PisoSombra y={0.01} />
      </Estudio>
      <Gancho3D lineas={["NO DEEP SNOW?", "you can still get", "*STRANDED*"]} hasta={E.suelo - 4} />
      <Chip desde={E.suelo} hasta={E.camino} x={540} y={330} color="#5fe0ff">
        old snow <span style={{ color: ACENTO }}>on the ground</span>
      </Chip>
      <Chip desde={E.camino} hasta={E.viento} x={540} y={330} color="#ff4d4d">
        new snow needed: <span style={{ color: ACENTO }}>none</span>
      </Chip>
      <Chip desde={E.viento} hasta={E.vis} x={540} y={330} color="#5fe0ff">
        wind or gusts: <span style={{ color: ACENTO }}>35 mph+</span>
      </Chip>
      <Chip desde={E.vis} hasta={r.w(4, "three")} x={540} y={330} color="#ffb23d">
        visibility often <span style={{ color: ACENTO }}>under 1/4 mile</span>
      </Chip>
      <Chip desde={r.w(4, "three")} hasta={r.w(4, "Inches")} x={540} y={330} color="#ffb23d">
        for <span style={{ color: ACENTO }}>3 hours or more</span>
      </Chip>
      <Chip desde={r.w(4, "Inches")} hasta={E.ojo} x={540} y={330} color="#ff4d4d">
        inches: <span style={{ color: ACENTO }}>not on the list</span>
      </Chip>
      <Chip desde={E.ojo} hasta={r.w(5, "Stay")} x={540} y={330} color="#ffd96b">
        Sierra: <span style={{ color: ACENTO }}>feet of snow too</span>
      </Chip>
      <Chip desde={r.w(5, "Stay")} hasta={E.pregunta} x={540} y={330} color="#ff4d4d">
        stay <span style={{ color: ACENTO }}>off those roads</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        whiteout? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Fuente3D desde={E.viento} hasta={E.ojo} texto="National Weather Service" />
      <Fuente3D desde={E.ojo} hasta={E.pregunta} texto="ABC7 San Francisco, Dec 28" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the “only a few inches” friend"
        guardar="Save: 35 mph + 1/4 mile + 3 hours"
        comentar="Whiteout: yes or no?"
      />
      <Audio src={staticFile("en-122-blizzard-snow/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [3.5, 2.4, 11], mira: [0, 1.1, 0], fov: 42 }];
export const PortadaEn122: React.FC = () => (
  <Portada arriba="No deep snow?" grande="STILL A BLIZZARD?" sello="NWS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Ventisca e={{ frame: 40, viento: 1, levanta: 0.9, niebla: 0.6, copos: 0, regla: 1, tachada: 0, reloj: 0, horas: 0 }} />
      <PisoSombra y={0.01} opacidad={0.25} />
    </Estudio>
  </Portada>
);
