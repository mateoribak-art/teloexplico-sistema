import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/130-quilombo-origen/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { RutaPalabras, estadoPortadaRutaPalabras, type EstadoRutaPalabras } from "../../kit3d/objetos/RutaPalabras";

// Mundo: mapa-ruta con Buenos Aires (obelisco) a la derecha. La ficha azul (kilombo, Angola) cruza el arco hasta
// Buenos Aires, donde se vuelve la ficha violeta "lío". Fuentes: Billiken, RAE (DLE).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  kimbundu: r.f(1),
  brasil: r.f(2),
  cruzo: r.f(3),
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

type V = [number, number, number];
const ENTERO = { pos: [0, 12, 22] as V, mira: [0, 0.6, 0.2] as V, fov: 40 };
const ORIGEN = { pos: [-3.4, 5, 12] as V, mira: [-2.6, 0.8, -0.6] as V, fov: 36 };
const BA = { pos: [1.6, 6, 13] as V, mira: [2.4, 1.0, 0.2] as V, fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ENTERO },
  { f: E.kimbundu - 2, ...ENTERO },
  { f: E.kimbundu + 14, ...ORIGEN },
  { f: E.cruzo - 2, ...ORIGEN },
  { f: E.cruzo + 20, ...ENTERO },
  { f: E.cruzo + 80, ...BA },
  { f: E.ojo + 10, ...ENTERO },
  { f: DURACION, pos: [0, 11, 20], mira: [0, 0.6, 0.2], fov: 40 },
];

const estado = (frame: number): EstadoRutaPalabras => ({
  frame,
  ba: 1,
  arcoItalia: k(frame, [[E.cruzo, 0], [E.cruzo + 25, 1]]),
  fichaLaburo: k(frame, [[E.kimbundu + 10, 0], [E.cruzo + 4, 0], [E.cruzo + 70, 1]]),
  arcoEspana: 0,
  fichaChamuyo: 0,
  fichaLunfardo: k(frame, [[E.cruzo + 70, 0], [E.cruzo + 100, 1]]),
  pregunta: k(frame, [[E.pregunta, 0], [E.pregunta + 12, 1]]),
});

const DESTACAR = ["quilombo", "africana", "kimbundu", "Angola", "kilombo", "refugio", "refugios", "Ojo:", "Guardalo:", "Mandáselo", "lío"];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.kimbundu, "whoosh", 0.35],
  [E.brasil, "pop", 0.4],
  [E.cruzo + 4, "whoosh", 0.4],
  [E.cruzo + 70, "ding", 0.45],
  [E.ojo + 4, "scratch", 0.45],
  [E.guardalo, "ding", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const Quilombo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio tono="argentina">
        <Camara tomas={TOMAS} />
        <RutaPalabras e={e} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Decís", "*«QUÉ QUILOMBO»*", "y es africana"]} hasta={E.kimbundu} />
      <Chip desde={E.kimbundu + 4} hasta={E.brasil} x={540} y={300}>
        Kimbundu · <span style={{ color: ACENTO }}>Angola</span> · kilombo
      </Chip>
      <Chip desde={E.brasil + 4} hasta={E.cruzo} x={540} y={300}>
        En Brasil: <span style={{ color: ACENTO }}>refugios</span>
      </Chip>
      <Chip desde={E.cruzo + 4} hasta={E.ojo} x={540} y={300}>
        Río de la Plata · <span style={{ color: "#c58bff" }}>lío</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.guardalo} x={540} y={300} color="#ff5a4a">
        Camino exacto <span style={{ color: "#ff8a7a" }}>sin documentar</span>
      </Chip>
      <Chip desde={E.guardalo + 4} hasta={E.pregunta} x={540} y={300}>
        Origen <span style={{ color: ACENTO }}>africano</span> · hoy lío
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿<span style={{ color: ACENTO }}>Quilombo</span> o lío?
      </Chip>
      <Fuente3D desde={E.kimbundu} hasta={E.ojo} texto="Billiken · RAE" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que vive diciendo «qué quilombo»"
        guardar="Guardalo: en su origen, quilombo no era un lío"
        comentar="¿Quilombo o lío?"
      />
      <Audio src={staticFile("130-quilombo-origen/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 11, 19], mira: [0, 0.6, 0.2], fov: 40 }];
export const Portada130: React.FC = () => (
  <Portada arriba="quilombo" grande="¡ES AFRICANA!" sello="DE DÓNDE VIENE" colorSello={C.azul} numero={130}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <RutaPalabras e={{ ...estadoPortadaRutaPalabras(), arcoEspana: 0, fichaChamuyo: 0 }} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
