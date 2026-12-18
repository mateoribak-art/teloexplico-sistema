import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/129-pan-heladera/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { PanHeladera, estadoPortadaPan, type EstadoPanHeladera } from "../../kit3d/objetos/PanHeladera";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Cocina (error cotidiano con regla para guardar): un pan cortado al medio; la miga son cubitos de almidón que con el frío
// de la heladera se alinean y se endurecen (beige -> gris azulado); en el freezer casi se frena. Fuente (solo escrita): Aguirre et al. 2011.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  almidon: r.f(1),
  cuatro: r.f(2),
  freezer: r.f(3),
  ojo: r.f(4),
  guardalo: r.f(5),
  pregunta: r.f(6),
  cta: r.f(7),
  fin: r.fin(7),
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

const TODO = { pos: [0, 3.0, 13], mira: [0, 1.9, 0], fov: 38 } as const;
const MIGA = { pos: [0.4, 2.4, 9.5], mira: [0, 1.9, 0.9], fov: 36 } as const;
const ESQ = { pos: [-2.0, 3.2, 11], mira: [-0.4, 1.9, 0.5], fov: 36 } as const;
const t = (f: number, v: { pos: readonly number[]; mira: readonly number[]; fov: number }): Toma => ({
  f,
  pos: [...v.pos] as [number, number, number],
  mira: [...v.mira] as [number, number, number],
  fov: v.fov,
});
const TOMAS: Toma[] = [
  t(0, TODO),
  t(E.almidon - 2, TODO),
  t(E.almidon + 14, MIGA),
  t(E.cuatro - 2, MIGA),
  t(E.cuatro + 14, ESQ),
  t(E.freezer - 2, ESQ),
  t(E.freezer + 14, TODO),
  t(E.guardalo, TODO),
  t(E.pregunta, TODO),
  { f: DURACION, pos: [0, 3.0, 12], mira: [0, 1.9, 0], fov: 38 },
];

const estado = (frame: number): EstadoPanHeladera => ({
  frame,
  pan: k(frame, [[0, 0], [10, 1]]),
  frio: k(frame, [[0, 0.15], [12, 0.3], [E.freezer - 2, 0.3], [E.freezer + 10, 0.1]]),
  orden: k(frame, [[E.almidon, 0], [E.almidon + 40, 0.7], [E.cuatro + 20, 1], [E.freezer - 2, 1], [E.freezer + 12, 0.15]]),
  congelado: k(frame, [[E.freezer, 0], [E.freezer + 14, 1], [E.guardalo + 30, 1]]),
  bolsa: 0,
  tilde: k(frame, [[E.guardalo, 0], [E.guardalo + 12, 1]]),
  cruz: k(frame, [[E.almidon, 0], [E.almidon + 14, 1], [E.freezer - 2, 1], [E.freezer + 6, 0]]),
});

const DESTACAR = ["duro", "firme", "cuatro", "heladera", "freezer", "Ojo:", "Guardalo", "Mandáselo"];
const CIFRAS: [string, string][] = [["cuatro grados", "4 °C"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.almidon + 2, "whoosh", 0.35],
  [E.almidon + 24, "tic", 0.35],
  [E.cuatro + 2, "scratch", 0.4],
  [E.freezer + 2, "whoosh", 0.35],
  [E.freezer + 14, "ding", 0.4],
  [E.ojo, "pop", 0.3],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const PanHeladera3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="cocina">
        <Camara tomas={TOMAS} />
        <PanHeladera e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Guardás el pan", "en la heladera:", "lo ponés *duro*"]} hasta={E.almidon} />
      <Chip desde={E.almidon + 4} hasta={E.cuatro - 2} x={540} y={300}>
        La miga se alinea y se pone <span style={{ color: ACENTO }}>firme</span>
      </Chip>
      <Chip desde={E.cuatro + 4} hasta={E.freezer - 2} x={540} y={300} color="#ff5a4a">
        A <span style={{ color: "#ff8a7a" }}>4 °C</span>: el más rápido
      </Chip>
      <Chip desde={E.freezer + 4} hasta={E.ojo - 2} x={540} y={300}>
        A -18 °C: <span style={{ color: ACENTO }}>sin cristales nuevos</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo - 2} x={540} y={300}>
        Estudio de <span style={{ color: ACENTO }}>laboratorio</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta - 2} x={540} y={300}>
        Pan que no comés pronto: <span style={{ color: ACENTO }}>freezer</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta - 2} x={540} y={300}>
        ¿Panera, heladera o <span style={{ color: ACENTO }}>freezer</span>?
      </Chip>
      <Fuente3D desde={E.cuatro} hasta={E.ojo} texto="Aguirre et al., Starch/Stärke, 2011" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que guarda el pan en la heladera"
        guardar="Guardalo: el pan que no comés pronto, al freezer"
        comentar="¿Panera, heladera o freezer?"
      />
      <Audio src={staticFile("129-pan-heladera/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.0, 12], mira: [0, 1.9, 0], fov: 38 }];
export const Portada129: React.FC = () => (
  <Portada arriba="tu pan en la heladera" grande="¿lo estás poniendo duro?" sello="AL REVÉS" colorSello={C.rojo} numero={129}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PanHeladera e={{ ...estadoPortadaPan(), frame: 30 }} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
