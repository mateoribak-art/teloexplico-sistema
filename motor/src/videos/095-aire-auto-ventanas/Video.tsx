import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/095-aire-auto-ventanas/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { AutoVentanas, estadoPortadaAutoVentanas, type EstadoAutoVentanas } from "../../kit3d/objetos/AutoVentanas";

// Mundo: un auto de costado al sol con la cabina transparente. Rojo = aire caliente (horno); abrir las ventanas deja salir
// bocanadas calientes por arriba (RAC: uno o dos minutos); después cerrado sale aire frío azul desde el tablero. Contador de 60 s.
// Fuente: RAC (Royal Automobile Club). Ilustración.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  horno: r.f(1),
  porque: r.f(2),
  rac: r.f(3),
  cierra: r.f(4),
  ojo: r.f(5),
  cuenta: r.f(6),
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
    const xx = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 1 : x;
    xs.push(xx);
    ys.push(y);
  }
  return interpolate(frame, xs, ys, clamp);
};

const ANCHO_T = { pos: [0, 2.6, 15.5] as [number, number, number], mira: [0, 1.7, 0] as [number, number, number], fov: 36 };
const CABINA = { pos: [0.2, 2.2, 10.5] as [number, number, number], mira: [-0.1, 1.5, 0] as [number, number, number], fov: 36 };
const TOMAS: Toma[] = [
  { f: 0, ...ANCHO_T },
  { f: E.horno, ...ANCHO_T },
  { f: E.porque + 10, ...CABINA },
  { f: E.rac - 2, ...CABINA },
  { f: E.rac + 16, ...ANCHO_T },
  { f: E.cierra + 4, ...ANCHO_T },
  { f: E.cierra + 20, ...CABINA },
  { f: E.ojo - 2, ...CABINA },
  { f: E.ojo + 14, ...ANCHO_T },
  { f: DURACION, pos: [0.4, 2.8, 14.5], mira: [0, 1.7, 0], fov: 36 },
];

const FIN_CUENTA = E.cuenta + 80;

const estado = (frame: number): EstadoAutoVentanas => ({
  frame,
  sol: k(frame, [[0, 0], [10, 1], [E.cierra, 1], [E.cierra + 16, 0.35]]),
  calor: k(frame, [[0, 0.9], [E.horno, 1], [E.rac, 1], [E.rac + 60, 0.35], [E.cierra + 30, 0.0], [E.cuenta, 0], [E.cuenta + 4, 0.9], [FIN_CUENTA, 0.35]]),
  ventanas: k(frame, [[E.rac - 2, 0], [E.rac + 10, 1], [E.cierra - 2, 1], [E.cierra + 8, 0], [E.cuenta, 0], [E.cuenta + 8, 1], [E.pregunta - 4, 1], [E.pregunta, 0]]),
  salida: k(frame, [[E.rac, 0], [E.rac + 14, 1], [E.cierra - 4, 1], [E.cierra + 10, 0], [E.cuenta + 4, 0], [E.cuenta + 14, 1], [E.pregunta - 4, 0.6], [E.pregunta, 0]]),
  frio: k(frame, [[E.cierra + 6, 0], [E.cierra + 30, 1], [E.cuenta - 4, 1], [E.cuenta, 0]]),
});

const Segundos: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < E.cuenta + 4 || frame >= E.pregunta - 2) return null;
  const s = Math.round(k(frame, [[E.cuenta + 4, 0], [FIN_CUENTA, 60]]));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, fontSize: 190, color: s >= 60 ? ACENTO : "#ffb48a", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
      {s} s
    </div>
  );
};

const DESTACAR = ["horno", "RAC", "minuto", "dos", "ventanas", "recirculación", "frío", "Ojo:", "sesenta", "Guardalo", "mandáselo"];
const CIFRAS: [string, string][] = [["sesenta", "60"], ["dos", "2"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "pop", 0.4],
  [E.horno, "sello", 0.4],
  [E.porque, "whoosh", 0.3],
  [E.rac, "whoosh", 0.4],
  [E.rac + 8, "ding", 0.4],
  [E.cierra, "pop", 0.35],
  [E.cierra + 30, "ding", 0.45],
  [E.ojo, "sello", 0.4],
  [E.cuenta + 4, "tic", 0.35],
  [FIN_CUENTA, "ding", 0.5],
  [E.pregunta, "pop", 0.4],
  [E.cta, "ding", 0.5],
];

export const AireAuto3D: React.FC = () => {
  const frame = useCurrentFrame();
  const e = estado(frame);
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <AutoVentanas e={e} />
        <PisoSombra />
      </Estudio>
      <Chip desde={E.gancho + 6} hasta={E.horno - 2} x={540} y={300}>
        Auto al sol · aire <span style={{ color: ACENTO }}>cerrado</span>
      </Chip>
      <Chip desde={E.horno + 4} hasta={E.rac - 2} x={540} y={300} color="#ff5a4a">
        Adentro: <span style={{ color: "#ff8a7a" }}>un horno</span>
      </Chip>
      <Chip desde={E.rac + 4} hasta={E.cierra - 2} x={540} y={300}>
        RAC · ventanas <span style={{ color: ACENTO }}>1 a 2 minutos</span>
      </Chip>
      <Chip desde={E.cierra + 4} hasta={E.ojo - 2} x={540} y={300}>
        Aire frío → <span style={{ color: ACENTO }}>recirculación</span>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.cuenta - 2} x={540} y={300} color="#ff5a4a">
        Igual tarda <span style={{ color: "#ff8a7a" }}>unos minutos</span>
      </Chip>
      <Segundos />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="mandáselo al que sube al auto recalentado y pone el aire a full" />
      <Audio src={staticFile("095-aire-auto-ventanas/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.8, 13.5], mira: [0, 1.8, 0], fov: 36 }];
export const Portada095: React.FC = () => (
  <Portada arriba="aire del auto al sol" grande="primero ventanas" sello="1 A 2 MIN" colorSello={C.azul} numero={95}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <AutoVentanas e={estadoPortadaAutoVentanas()} />
      <PisoSombra opacidad={0.25} />
    </Estudio>
  </Portada>
);
