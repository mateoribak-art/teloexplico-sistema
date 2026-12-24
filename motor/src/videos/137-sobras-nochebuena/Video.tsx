import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/137-sobras-nochebuena/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Sobras, estadoPortadaSobras, type EstadoSobras } from "../../kit3d/objetos/Sobras";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C, display, mono } from "../../kit/marca";

// Cocina (Navidad): las sobras de Nochebuena no llegan a Año Nuevo.
// Mundo: una fuente con las sobras; le aparecen bacterias, la heladera, el termómetro, el hielo y el sol.
// Capa de datos: almanaque del jueves 24 al jueves 31. Fuentes solo escritas en pantalla.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  olor: r.f(1),
  frio: r.f(2),
  mata: r.w(2, "mata"),
  regla: r.f(3),
  jueves: r.f(4),
  domingo: r.w(4, "domingo"),
  recalentar: r.f(5),
  grados: r.w(5, "grados"),
  tibio: r.w(5, "tibio"),
  freezer: r.f(6),
  meses: r.w(6, "meses"),
  ojo: r.f(7),
  calor: r.w(7, "calor"),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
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
  { f: 0, pos: [0, 6.5, 13.5], mira: [0, 0.7, 0], fov: 34 },
  { f: E.olor - 4, pos: [0, 6.2, 13], mira: [0, 0.7, 0], fov: 34 },
  // primer plano de las bacterias
  { f: E.olor + 12, pos: [-1.5, 4.6, 9.8], mira: [-0.1, 0.8, 0], fov: 34 },
  { f: E.frio - 2, pos: [-1.2, 4.6, 10.2], mira: [0, 0.8, 0], fov: 34 },
  // la heladera entera
  { f: E.frio + 12, pos: [4.5, 5, 16], mira: [0, 1.2, 0], fov: 34 },
  { f: E.regla + 10, pos: [0, 4.5, 17], mira: [0, 1.2, 0], fov: 34 },
  { f: E.recalentar - 4, pos: [-2, 5.5, 16], mira: [0, 1.2, 0], fov: 34 },
  // termómetro de frente
  { f: E.recalentar + 12, pos: [0.8, 4, 13.5], mira: [0, 1.6, 0], fov: 34 },
  { f: E.freezer - 4, pos: [0.4, 4, 13], mira: [0, 1.6, 0], fov: 34 },
  // cenital para el anillo de hielo
  { f: E.freezer + 14, pos: [0, 12, 10], mira: [0, 0.4, 0], fov: 34 },
  { f: E.ojo - 4, pos: [0, 11.5, 10.5], mira: [0, 0.4, 0], fov: 34 },
  { f: E.ojo + 12, pos: [-1, 4.5, 17], mira: [0, 1.6, 0], fov: 34 },
  { f: E.pregunta + 10, pos: [0, 8, 12.5], mira: [0, 0.6, 0], fov: 34 },
  { f: DURACION, pos: [0, 6.5, 13.5], mira: [0, 0.7, 0], fov: 34 },
];

const estado = (frame: number): EstadoSobras => ({
  frame,
  bacterias: k(frame, [
    [E.gancho + 36, 0],
    [E.olor, 0.15],
    [E.olor + 40, 0.6],
    [E.regla, 0.6],
    [E.domingo, 0.6],
    [E.domingo + 20, 1],
    [E.grados - 6, 1],
    [E.grados + 14, 0],
    [E.freezer, 0],
    [E.freezer + 8, 0.35],
    [E.ojo, 0.35],
    [E.ojo + 45, 1],
  ]),
  quietas: k(frame, [
    [E.frio + 6, 0],
    [E.frio + 18, 1],
    [E.domingo, 1],
    [E.domingo + 10, 0],
    [E.freezer + 8, 0],
    [E.freezer + 20, 1],
    [E.ojo, 1],
    [E.ojo + 8, 0],
  ]),
  heladera: k(frame, [
    [E.frio, 0],
    [E.frio + 10, 1],
    [E.recalentar - 4, 1],
    [E.recalentar + 6, 0],
  ]),
  alerta: k(frame, [
    [E.domingo + 8, 0],
    [E.domingo + 16, 1],
    [E.recalentar - 4, 1],
    [E.recalentar + 4, 0],
  ]),
  vapor: k(frame, [
    [E.recalentar + 6, 0],
    [E.recalentar + 20, 1],
    [E.freezer - 6, 1],
    [E.freezer + 2, 0],
  ]),
  termo: k(frame, [
    [E.recalentar + 2, 0],
    [E.recalentar + 14, 1],
    [E.freezer - 4, 1],
    [E.freezer + 4, 0],
  ]),
  grados: k(frame, [
    [E.recalentar + 10, 0.15],
    [E.grados + 14, 1],
    [E.tibio, 1],
    [E.tibio + 8, 0.45],
    [E.tibio + 24, 1],
  ]),
  hielo: k(frame, [
    [E.freezer, 0],
    [E.freezer + 14, 1],
    [E.ojo - 4, 1],
    [E.ojo + 6, 0],
  ]),
  sol: k(frame, [
    [E.ojo + 4, 0],
    [E.ojo + 14, 0.8],
    [E.calor, 0.8],
    [E.calor + 8, 1.2],
    [E.pregunta - 4, 1],
    [E.pregunta + 6, 0],
  ]),
});

const DIAS = [
  ["JUE", 24],
  ["VIE", 25],
  ["SÁB", 26],
  ["DOM", 27],
  ["LUN", 28],
  ["MAR", 29],
  ["MIÉ", 30],
  ["JUE", 31],
] as const;

/** Almanaque del 24 al 31: en `marcar` los días 24 a 27 quedan en verde y el resto se tacha, de a uno. */
const Almanaque: React.FC<{ desde: number; hasta: number; marcar: number; y?: number }> = ({ desde, hasta, marcar, y = 470 }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [desde, desde + 8, hasta - 8, hasta], [desde === 0 ? 1 : 0, 1, 1, 0], clamp);
  if (v <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, display: "flex", justifyContent: "space-between", opacity: v }}>
      {DIAS.map(([dia, num], i) => {
        const hecho = frame >= marcar + i * 3;
        const bueno = i < 4;
        const color = hecho ? (bueno ? "#4ee08a" : ROJO) : "rgba(255,255,255,0.45)";
        return (
          <div key={num} style={{ width: 108, height: 150, borderRadius: 16, border: `4px solid ${color}`, background: "rgba(10,8,8,0.8)", textAlign: "center", color: "#fff", position: "relative" }}>
            <div style={{ fontFamily: mono, fontSize: 24, marginTop: 12, color }}>{dia}</div>
            <div style={{ fontFamily: display, fontWeight: 900, fontSize: 58 }}>{num}</div>
            {hecho && (
              <div style={{ fontFamily: display, fontWeight: 900, fontSize: 32, lineHeight: 1, color }}>{bueno ? "✓" : "✕"}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const DESTACAR = ["Nochebuena", "bacterias", "mata", "tres", "domingo", "74 °C", "tibio", "freezer", "Ojo:", "una", "día", "Mandáselo"];
const CIFRAS: [string, string][] = [["setenta y cuatro grados", "74 °C"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gancho + 40, "tic", 0.35],
  [E.olor, "whoosh", 0.35],
  [E.olor + 30, "burbuja", 0.45],
  [E.frio, "whoosh", 0.35],
  [E.mata, "scratch", 0.35],
  [E.regla, "sello", 0.5],
  [E.jueves + 6, "tic", 0.4],
  [E.domingo, "ding", 0.4],
  [E.domingo + 16, "boing", 0.35],
  [E.recalentar, "whoosh", 0.35],
  [E.grados + 14, "ding", 0.45],
  [E.tibio, "boing", 0.35],
  [E.freezer, "whoosh", 0.4],
  [E.meses, "pop", 0.4],
  [E.ojo, "whoosh", 0.35],
  [E.calor, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const Sobras3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <Sobras e={estado(frame)} />
        <PisoSombra />
      </Estudio>
      <Gancho3D lineas={["Tus sobras NO", "llegan a", "*AÑO NUEVO*"]} hasta={E.olor} />
      <Almanaque desde={0} hasta={E.olor} marcar={E.gancho + 40} y={650} />
      <Chip desde={E.olor + 4} hasta={E.frio} x={540} y={340}>
        Huele bien <span style={{ color: ROJO }}>≠ está bien</span>
      </Chip>
      <Chip desde={E.frio + 4} hasta={E.regla} x={540} y={340} color="#7fd4ff">
        El frío <span style={{ color: "#7fd4ff" }}>frena</span>, no mata
      </Chip>
      <Chip desde={E.regla + 2} hasta={E.recalentar} x={540} y={340}>
        Heladera: <span style={{ color: ACENTO, fontSize: 96 }}>3 DÍAS</span>
      </Chip>
      <Almanaque desde={E.regla} hasta={E.recalentar} marcar={E.jueves + 4} />
      <Chip desde={E.recalentar + 4} hasta={E.freezer} x={540} y={340}>
        Adentro: <span style={{ color: "#4ee08a", fontSize: 96 }}>74 °C</span>
      </Chip>
      <Chip desde={E.tibio} hasta={E.freezer} x={540} y={480} color={ROJO}>
        Tibio <span style={{ color: ROJO }}>✕</span>
      </Chip>
      <Chip desde={E.freezer + 4} hasta={E.ojo} x={540} y={340} color="#7fd4ff">
        Freezer: <span style={{ color: "#7fd4ff" }}>3 a 4 meses</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={340}>
        Afuera: <span style={{ color: ACENTO }}>máximo 2 horas</span>
      </Chip>
      <Chip desde={E.calor} hasta={E.pregunta} x={540} y={470} color={ROJO}>
        Más de 32 °C: <span style={{ color: ROJO }}>1 hora</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿Hasta qué <span style={{ color: ACENTO }}>día</span>?
      </Chip>
      <Almanaque desde={E.pregunta} hasta={E.cta + 30} marcar={E.pregunta + 6} />
      <Fuente3D desde={E.olor} hasta={E.pregunta} texto="Min. de Salud · CDC · USDA" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al del vitel toné en Año Nuevo"
        guardar="Guardalo: 3 días y recalentar a 74 °C"
        comentar="¿Hasta qué día comés sobras?"
      />
      <Audio src={staticFile("137-sobras-nochebuena/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 7.5, 16], mira: [0, 1.6, 0], fov: 34 }];
export const Portada137: React.FC = () => (
  <Portada arriba="tus sobras de Nochebuena NO llegan a" grande="AÑO NUEVO" sello="OJO" colorSello={C.azul} numero={137}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Sobras e={estadoPortadaSobras()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
