import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/152-tierra-cerca-del-sol/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { OrbitaSol, estadoPortadaOrbita, type EstadoOrbita } from "../../kit3d/objetos/OrbitaSol";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Actualidad (perihelio, sábado 2/1/2027 23:33 de Argentina): en enero estamos más cerca del Sol,
// pero el verano lo hace la inclinación. Mundo: órbita exagerada → globo inclinado con rayos → órbita.
// Fuentes: NASA Space Place, US Naval Observatory.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  circulo: r.f(1),
  enero: r.w(1, "enero"),
  julio: r.w(1, "julio"),
  diferencia: r.f(2),
  porEso: r.f(3),
  no: r.w(3, "no"),
  europa: r.f(4),
  invierno: r.w(4, "invierno"),
  manda: r.f(5),
  inclinado: r.w(5, "inclinado"),
  rayos: r.f(6),
  dia: r.w(6, "día"),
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

const MIRA: [number, number, number] = [0, 1.4, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 1.6, 18], mira: MIRA, fov: 34 },
  { f: E.circulo, pos: [0, 1.6, 17.2], mira: MIRA, fov: 34 },
  { f: E.circulo + 16, pos: [-1.6, 2.2, 18], mira: MIRA, fov: 34 },
  { f: E.diferencia + 10, pos: [1.2, 1.8, 17.6], mira: MIRA, fov: 34 },
  { f: E.porEso + 10, pos: [0, 1.6, 17], mira: MIRA, fov: 34 },
  { f: E.europa + 10, pos: [0, 1.8, 17.6], mira: MIRA, fov: 34 },
  { f: E.manda + 10, pos: [0, 2.0, 18], mira: MIRA, fov: 34 },
  { f: E.rayos + 10, pos: [-1.2, 0.8, 16.6], mira: MIRA, fov: 34 },
  { f: E.pregunta - 2, pos: [-1.2, 0.8, 16.6], mira: MIRA, fov: 34 },
  { f: E.pregunta + 12, pos: [0, 1.6, 18], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 1.6, 17.4], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoOrbita => ({
  frame,
  orbita: k(frame, [
    [E.europa - 6, 1],
    [E.europa, 0],
    [E.pregunta - 4, 0],
    [E.pregunta + 6, 1],
  ]),
  // 0 = enero (abajo, cerca), π = julio (arriba, lejos)
  angulo: k(frame, [
    [0, -1.3],
    [E.circulo - 6, 0],
    [E.enero, 0],
    [E.julio + 6, Math.PI],
    [E.diferencia, Math.PI],
    [E.porEso - 4, Math.PI * 2],
    [E.pregunta, Math.PI * 2],
    [DURACION, Math.PI * 2 + 0.25],
  ]),
  lineaEnero: k(frame, [
    [E.enero - 4, 0],
    [E.enero + 8, 1],
    [E.porEso, 1],
    [E.porEso + 8, 0],
  ]),
  lineaJulio: k(frame, [
    [E.julio, 0],
    [E.julio + 12, 1],
    [E.porEso, 1],
    [E.porEso + 8, 0],
  ]),
  globo: k(frame, [
    [E.europa - 4, 0],
    [E.europa + 6, 1],
    [E.pregunta - 6, 1],
    [E.pregunta, 0],
  ]),
  inclina: k(frame, [
    [E.manda, 0],
    [E.inclinado + 10, 1],
  ]),
  eje: k(frame, [
    [E.manda, 0],
    [E.manda + 12, 1],
  ]),
  rayos: k(frame, [
    [E.inclinado, 0],
    [E.inclinado + 18, 1],
  ]),
  foco: k(frame, [
    [E.rayos, 0],
    [E.rayos + 10, 1],
  ]),
});

const DESTACAR = ["cerca", "círculo", "enero", "julio", "millones", "No", "Europa", "invierno", "inclinación", "frente", "dura", "Mandáselo"];
const CIFRAS: [string, string][] = [["cinco millones", "5 millones"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.5],
  [E.circulo, "whoosh", 0.35],
  [E.enero, "pop", 0.45],
  [E.julio + 6, "pop", 0.45],
  [E.diferencia, "tic", 0.5],
  [E.porEso, "whoosh", 0.35],
  [E.no, "error", 0.4],
  [E.europa, "whoosh", 0.35],
  [E.invierno, "pop", 0.4],
  [E.manda, "scratch", 0.35],
  [E.inclinado + 10, "ding", 0.45],
  [E.rayos, "whoosh", 0.35],
  [E.dia, "pop", 0.4],
  [E.pregunta, "whoosh", 0.35],
  [E.cta, "pop", 0.4],
];

const AZUL = "#5fd2ff";
const VERDE = "#4ee08a";

export const TierraCercaSol3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="noche">
        <Camara tomas={TOMAS} />
        <OrbitaSol e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Este sábado,", "*MÁS CERCA*", "del Sol"]} hasta={E.circulo - 4} />
      <Chip desde={E.circulo + 4} hasta={E.diferencia} x={540} y={240}>
        Órbita <span style={{ color: ACENTO }}>(dibujo exagerado)</span>
      </Chip>
      <Chip desde={E.enero} hasta={E.porEso} x={540} y={1140} color={ROJO}>
        Enero: <span style={{ color: ROJO }}>147,1 millones km</span>
      </Chip>
      <Chip desde={E.julio + 6} hasta={E.porEso} x={540} y={540} color={AZUL}>
        Julio: <span style={{ color: AZUL }}>152 millones km</span>
      </Chip>
      <Chip desde={E.diferencia + 4} hasta={E.porEso} x={540} y={240}>
        Diferencia: <span style={{ color: ACENTO }}>~5 millones km</span>
      </Chip>
      <Chip desde={E.porEso + 4} hasta={E.europa - 4} x={540} y={300}>
        ¿Por eso es <span style={{ color: ACENTO }}>verano</span>?
      </Chip>
      <Chip desde={E.no} hasta={E.europa - 4} x={540} y={430} color={ROJO}>
        <span style={{ color: ROJO, fontSize: 90 }}>NO ✕</span>
      </Chip>
      <Chip desde={E.europa + 6} hasta={E.manda} x={540} y={300} color={AZUL}>
        Europa: <span style={{ color: AZUL }}>invierno</span>
      </Chip>
      <Chip desde={E.europa + 12} hasta={E.manda} x={540} y={1290} color={ROJO}>
        Argentina: <span style={{ color: ROJO }}>verano</span>
      </Chip>
      <Chip desde={E.manda + 10} hasta={E.rayos} x={540} y={300}>
        Inclinación: <span style={{ color: ACENTO }}>unos 23,5°</span>
      </Chip>
      <Chip desde={E.inclinado + 6} hasta={E.pregunta - 4} x={540} y={1290}>
        El sur, <span style={{ color: ACENTO }}>hacia el Sol</span>
      </Chip>
      <Chip desde={E.rayos + 4} hasta={E.pregunta - 4} x={540} y={300}>
        Rayos más <span style={{ color: ACENTO }}>de frente</span>
      </Chip>
      <Chip desde={E.dia} hasta={E.pregunta - 4} x={540} y={420} color={VERDE}>
        Días más <span style={{ color: VERDE }}>largos</span>
      </Chip>
      <Chip desde={E.pregunta + 6} hasta={E.cta} x={540} y={240}>
        ¿Lo creías? <span style={{ color: VERDE }}>SÍ</span> o <span style={{ color: ROJO }}>NO</span>
      </Chip>
      <Fuente3D desde={E.circulo} hasta={E.europa} texto="US Naval Observatory · NASA" />
      <Fuente3D desde={E.europa} hasta={E.pregunta} texto="NASA Space Place" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que culpa a la distancia"
        guardar="Guardalo: verano = inclinación, no distancia"
        comentar="¿Lo creías? ¿Sí o no?"
      />
      <Audio src={staticFile("152-tierra-cerca-del-sol/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.4, 20], mira: [0, 2.6, 0], fov: 34 }];
export const Portada152: React.FC = () => (
  <Portada arriba="este sábado vas a estar" grande="MÁS CERCA" sello="DEL SOL" colorSello={C.azul} numero={152}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <OrbitaSol e={estadoPortadaOrbita()} />
    </Estudio>
  </Portada>
);
