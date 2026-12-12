import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/123-hornero-ave-nacional/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { VotosAve, estadoPortadaVotosAve } from "../../kit3d/objetos/VotosAve";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Argentina en datos (debate de identidad): tres barras de votos de la encuesta de 1928 (tero, cóndor, hornero).
// Cupones cayendo -> sube el tero -> sube el cóndor -> sube y brilla el hornero.
// Fuentes: La Nación (2017), Argentina.gob.ar, Billiken (solo escritas en pantalla).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  chicos: r.f(1),
  cupon: r.f(2),
  cuarenta: r.f(3),
  perdedores: r.f(4),
  gana: r.f(5),
  pajaro: r.f(6),
  ojo: r.f(7),
  guardalo: r.f(8),
  pregunta: r.f(9),
  cta: r.f(10),
  fin: r.fin(10),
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

const MIRA: [number, number, number] = [0, 1.9, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.4, 19], mira: MIRA, fov: 34 },
  { f: E.cupon, pos: [0.5, 3, 18], mira: MIRA, fov: 34 },
  { f: E.perdedores, pos: [0, 2.6, 20], mira: MIRA, fov: 34 },
  { f: E.gana, pos: [0.4, 2.8, 19.5], mira: [0.4, 2, 0], fov: 34 },
  { f: E.ojo, pos: [0, 2.6, 19], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0.4, 2.6, 19.5], mira: MIRA, fov: 34 },
];

const DESTACAR = ["hornero", "cóndor", "tero", "Ojo:", "Guardalo", "Mandáselo", "chicos", "cupón"];
const CIFRAS: [string, string][] = [
  ["mil novecientos veintiocho", "1928"],
  ["cuarenta mil", "40.000"],
  ["cuatro mil", "4.000"],
  ["cinco mil ochocientos", "5.800"],
  ["diez mil setecientos", "10.700"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.4],
  [E.chicos, "whoosh", 0.35],
  [E.cupon, "pop", 0.4],
  [E.cuarenta, "ding", 0.4],
  [E.perdedores, "tic", 0.35],
  [E.perdedores + 70, "tic", 0.35],
  [E.gana, "scratch", 0.4],
  [E.pajaro, "pop", 0.4],
  [E.ojo, "sello", 0.4],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "whoosh", 0.35],
];

export const HorneroAveNacional3D: React.FC = () => {
  const frame = useCurrentFrame();
  const estado = {
    frame,
    cupones: k(frame, [[E.cupon - 6, 0], [E.cupon, 1], [E.perdedores - 6, 1], [E.perdedores, 0]]),
    tero: k(frame, [[E.perdedores, 0], [E.perdedores + 22, 1]]),
    condor: k(frame, [[E.perdedores + 68, 0], [E.perdedores + 90, 1]]),
    hornero: k(frame, [[E.gana, 0], [E.gana + 30, 1]]),
    resalta: k(frame, [[E.gana + 25, 0], [E.gana + 40, 1], [E.ojo, 1], [E.ojo + 20, 0.4]]),
  };
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="argentina">
        <Camara tomas={TOMAS} />
        <VotosAve e={estado} />
      </Estudio>
      <Gancho3D lineas={["El ave nacional", "NO es", "el *CÓNDOR*"]} hasta={E.chicos} />
      <Chip desde={E.chicos + 4} hasta={E.cupon} x={540} y={300}>
        La eligieron <span style={{ color: ACENTO }}>los chicos</span>
      </Chip>
      <Chip desde={E.cupon + 4} hasta={E.cuarenta} x={540} y={300}>
        <span style={{ color: ACENTO }}>1928</span> · Diario La Razón
      </Chip>
      <Chip desde={E.cuarenta + 4} hasta={E.perdedores} x={540} y={300}>
        Unos <span style={{ color: ACENTO }}>40.000</span> cupones
      </Chip>
      <Chip desde={E.perdedores + 4} hasta={E.gana} x={540} y={300}>
        Tero <span style={{ color: ACENTO }}>4.002</span> · Cóndor <span style={{ color: ACENTO }}>5.803</span>
      </Chip>
      <Chip desde={E.gana + 4} hasta={E.pajaro} x={540} y={300}>
        Hornero <span style={{ color: ACENTO }}>10.725</span>
      </Chip>
      <Chip desde={E.pajaro + 4} hasta={E.ojo} x={540} y={300}>
        Ave nacional: <span style={{ color: ACENTO }}>hornero</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={300}>
        Una <span style={{ color: ACENTO }}>encuesta</span> de diario
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={300}>
        ave nacional = <span style={{ color: ACENTO }}>hornero</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿<span style={{ color: ACENTO }}>Hornero</span>, cóndor o tero?
      </Chip>
      <Fuente3D desde={E.cupon} hasta={E.ojo} texto="La Nación 2017 · Argentina.gob.ar · Billiken" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que jura que es el cóndor"
        guardar="Guardalo: ave nacional = hornero"
        comentar="¿Hornero, cóndor o tero?"
      />
      <Audio src={staticFile("123-hornero-ave-nacional/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.4, 19], mira: MIRA, fov: 34 }];
export const Portada123: React.FC = () => (
  <Portada arriba="el ave nacional" grande="NO ES EL CÓNDOR" sello="VOTARON CHICOS" colorSello={C.azul} numero={123}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <VotosAve e={estadoPortadaVotosAve()} />
    </Estudio>
  </Portada>
);
