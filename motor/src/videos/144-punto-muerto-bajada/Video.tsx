import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/144-punto-muerto-bajada/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { PuntoMuerto, estadoPortadaPuntoMuerto, type EstadoPuntoMuerto } from "../../kit3d/objetos/PuntoMuerto";
import { Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C, display } from "../../kit/marca";

// Auto (error con costo): bajar en punto muerto para ahorrar nafta.
// Mundo: un auto bajando una sierra, con el caño de nafta y la unión rueda → motor a la vista.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  gastando: r.w(0, "gastando"),
  muerto: r.f(1),
  ruedas: r.w(1, "ruedas"),
  apagarse: r.f(2),
  nafta: r.w(2, "nafta"),
  cambio: r.f(3),
  girar: r.w(3, "ruedas"),
  inyeccion: r.f(4),
  cortan: r.w(4, "cortan"),
  ojo: r.f(5),
  embala: r.w(5, "embala"),
  frenos: r.w(5, "frenos"),
  regla: r.f(6),
  acelerador: r.w(6, "acelerador"),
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
  { f: 0, pos: [3.5, 3, 16], mira: [0, 1.2, 0], fov: 34 },
  { f: E.gastando, pos: [1.5, 2.4, 14.5], mira: [0.2, 1.1, 0], fov: 34 },
  // rayos X: la rueda y el motor
  { f: E.muerto + 12, pos: [1.6, 1.3, 9], mira: [1.0, 0.8, 0], fov: 34 },
  { f: E.apagarse - 4, pos: [1.9, 1.3, 8.6], mira: [1.1, 0.8, 0], fov: 34 },
  // todo el caño de nafta
  { f: E.apagarse + 14, pos: [0, 1.9, 15], mira: [0, 1.0, 0], fov: 34 },
  { f: E.cambio - 4, pos: [0.4, 1.9, 14], mira: [0, 1.0, 0], fov: 34 },
  { f: E.cambio + 14, pos: [2.4, 1.6, 9.6], mira: [0.9, 0.8, 0], fov: 34 },
  { f: E.inyeccion - 4, pos: [1.6, 1.4, 9.2], mira: [1.0, 0.8, 0], fov: 34 },
  { f: E.inyeccion + 16, pos: [-1.5, 2.6, 15], mira: [0, 1.0, 0], fov: 34 },
  { f: E.ojo - 4, pos: [-1, 2.4, 14.5], mira: [0, 1.0, 0], fov: 34 },
  // la bajada desde atrás y los frenos
  { f: E.ojo + 16, pos: [-3.5, 3.4, 16], mira: [0.2, 0.8, 0], fov: 34 },
  { f: E.frenos, pos: [1, 1.2, 13], mira: [0, 0.6, 0], fov: 34 },
  { f: E.regla - 4, pos: [1, 1.2, 13], mira: [0, 0.6, 0], fov: 34 },
  { f: E.regla + 16, pos: [0, 2.2, 15], mira: [0, 1.0, 0], fov: 34 },
  { f: E.pregunta - 4, pos: [0.5, 2.2, 14.5], mira: [0, 1.0, 0], fov: 34 },
  { f: E.pregunta + 14, pos: [4, 3.2, 15], mira: [0, 1.0, 0], fov: 34 },
  { f: DURACION, pos: [3.5, 3, 16], mira: [0, 1.2, 0], fov: 34 },
];

// 1 = cambio puesto, 0 = punto muerto
const union = (frame: number) =>
  k(frame, [
    [0, 0],
    [E.cambio, 0],
    [E.cambio + 10, 1],
    [E.ojo - 4, 1],
    [E.ojo + 8, 0],
    [E.regla - 4, 0],
    [E.regla + 8, 1],
    [E.pregunta - 4, 1],
    [E.pregunta + 8, 0],
  ]);

const estado = (frame: number): EstadoPuntoMuerto => ({
  frame,
  anda: 1,
  union: union(frame),
  // en punto muerto va nafta; con cambio y sin acelerar se corta recién cuando la voz lo dice
  nafta: k(frame, [
    [0, 1],
    [E.cortan - 4, 1],
    [E.cortan + 6, 0],
    [E.ojo - 4, 0],
    [E.ojo + 8, 1],
    [E.regla - 4, 1],
    [E.regla + 8, 0],
    [E.pregunta - 4, 0],
    [E.pregunta + 8, 1],
  ]),
  capo: 0.55,
  freno: k(frame, [[E.frenos - 6, 0], [E.frenos + 4, 1], [E.regla - 4, 1], [E.regla + 6, 0]]),
  mecanismo: 1,
});

const VERDE = "#4ee08a";
const ROJO = "#ff4d4d";
const NAFTA = "#ffb02e";

/** Medidor: cuánta nafta está entrando al motor (sin cifras: solo entra o se corta). */
const Medidor: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [desde, desde + 8, hasta - 8, hasta], [0, 1, 1, 0], clamp);
  if (v <= 0) return null;
  const e = estado(frame);
  const cortada = e.nafta < 0.5;
  const enCambio = e.union > 0.5;
  const color = cortada ? VERDE : NAFTA;
  return (
    <div style={{ position: "absolute", left: 190, width: 700, top: 270, opacity: v, fontFamily: display, color: "#fff", textAlign: "center" }}>
      <div style={{ display: "inline-block", padding: "10px 26px", borderRadius: 16, border: `3px solid ${enCambio ? VERDE : ROJO}`, background: "rgba(10,16,32,0.8)", fontWeight: 800, fontSize: 46 }}>
        {enCambio ? "CAMBIO PUESTO" : "PUNTO MUERTO"}
      </div>
      <div style={{ marginTop: 28, fontWeight: 700, fontSize: 36, opacity: 0.85 }}>NAFTA AL MOTOR</div>
      <div style={{ marginTop: 10, height: 54, borderRadius: 14, border: "3px solid rgba(255,255,255,0.6)", background: "rgba(0,0,0,0.45)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${e.nafta * (34 + 3 * Math.sin(frame / 5))}%`, background: color }} />
      </div>
      <div style={{ marginTop: 10, fontWeight: 900, fontSize: 64, color }}>{cortada ? "CORTADA ✓" : "SIGUE ENTRANDO"}</div>
    </div>
  );
};

const DESTACAR = ["nafta", "muerto", "motor", "acelerador", "inyección", "cortan", "Ojo", "frenos", "regla", "Mandáselo"];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.gastando, "error", 0.4],
  [E.muerto, "whoosh", 0.35],
  [E.ruedas, "scratch", 0.3],
  [E.apagarse, "whoosh", 0.35],
  [E.nafta, "pop", 0.45],
  [E.cambio, "whoosh", 0.35],
  [E.girar, "tic", 0.45],
  [E.cortan, "ding", 0.5],
  [E.ojo, "whoosh", 0.35],
  [E.embala, "pop", 0.45],
  [E.frenos, "error", 0.35],
  [E.regla, "whoosh", 0.35],
  [E.acelerador, "ding", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const PuntoMuerto3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="auto">
        <Camara tomas={TOMAS} />
        <PuntoMuerto e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Bajás en punto", "muerto: podés", "*GASTAR MÁS*"]} hasta={E.muerto - 4} />
      <Medidor desde={E.muerto + 4} hasta={E.ojo} />
      <Chip desde={E.ojo + 4} hasta={E.embala} x={540} y={340} color={ROJO}>
        <span style={{ color: ROJO }}>Sin freno motor</span>
      </Chip>
      <Chip desde={E.embala} hasta={E.frenos} x={540} y={340} color={NAFTA}>
        El auto <span style={{ color: NAFTA }}>se embala ↓</span>
      </Chip>
      <Chip desde={E.frenos} hasta={E.regla} x={540} y={340} color={ROJO}>
        Frenos <span style={{ color: ROJO }}>trabajando de más</span>
      </Chip>
      <Chip desde={E.regla + 4} hasta={E.pregunta} x={540} y={320} color={VERDE}>
        En bajada: <span style={{ color: VERDE }}>cambio puesto ✓</span>
      </Chip>
      <Chip desde={E.acelerador - 30} hasta={E.pregunta} x={540} y={440} color={VERDE}>
        Pie <span style={{ color: VERDE }}>fuera del acelerador ✓</span>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={340}>
        ¿<span style={{ color: VERDE }}>SÍ</span> o <span style={{ color: ROJO }}>NO</span>?
      </Chip>
      <Fuente3D desde={E.apagarse} hasta={E.ojo} texto="RAC (Reino Unido)" />
      <Fuente3D desde={E.ojo} hasta={E.pregunta} texto="Highway Code, regla 122" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que baja las sierras así"
        guardar="Guardalo: bajada = cambio puesto, sin acelerar"
        comentar="¿En tu familia bajan así: sí o no?"
      />
      <Audio src={staticFile("144-punto-muerto-bajada/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [2, 3, 17], mira: [0, 2.2, 0], fov: 34 }];
export const Portada144: React.FC = () => (
  <Portada arriba="En punto muerto podés estar" grande="GASTANDO" sello="DE MÁS" colorSello={C.azul} numero={144}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <PuntoMuerto e={estadoPortadaPuntoMuerto()} />
    </Estudio>
  </Portada>
);
