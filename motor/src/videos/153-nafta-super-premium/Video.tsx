import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/153-nafta-super-premium/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";
import { BombaPremium } from "../../kit3d/objetos/BombaPremium";

// Súper o premium: surtidor de dos botones; el billete crece mientras está prendido el rojo; un cilindro por dentro
// explica el octanaje; dos barras iguales muestran la prueba; la tapa del tanque da la regla. Fondo oscuro, tono auto.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  creen: r.f(1),
  octano: r.f(2),
  sobra: r.f(3),
  pruebas: r.f(4),
  manual: r.f(5),
  ojo: r.f(6),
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
  { f: 0, pos: [-0.65, 1.9, 10], mira: [-0.65, 1.5, 0], fov: 34 },
  { f: E.creen + 8, pos: [-1.2, 1.8, 8.8], mira: [-0.7, 1.4, 0], fov: 34 },
  { f: E.octano + 8, pos: [0.4, 1.9, 12.8], mira: [0, 1.4, 0], fov: 34 },
  { f: E.sobra + 8, pos: [0, 3, 13], mira: [0, 1.3, 0], fov: 34 },
  { f: E.pruebas + 8, pos: [0, 1.8, 13], mira: [0.05, 1.4, 0], fov: 34 },
  { f: E.manual + 8, pos: [0.8, 1.8, 12.8], mira: [0.1, 1.35, 0], fov: 34 },
  { f: E.ojo + 8, pos: [-0.6, 2.1, 13.2], mira: [0.15, 1.4, 0], fov: 34 },
  { f: E.pregunta + 8, pos: [-1.2, 2, 9.5], mira: [-1.1, 1.5, 0], fov: 34 },
  { f: DURACION, pos: [-0.65, 1.9, 10], mira: [-0.65, 1.5, 0], fov: 34 },
];

const DESTACAR = ["premium", "plata", "mejor", "octanaje", "explotar", "sobra", "potencia", "manual", "súper", "Ojo", "Mandáselo"];
const CIFRAS: [string, string][] = [
  ["noventa y cinco", "95"],
  ["noventa y ocho", "98"],
];

const efectos: Efecto[] = [
  [E.gancho + 2, "pop", 0.45],
  [E.gancho + 45, "tic", 0.35],
  [E.creen, "whoosh", 0.4],
  [E.octano, "whoosh", 0.4],
  [E.octano + 45, "scratch", 0.35],
  [E.octano + 90, "pop", 0.35],
  [E.sobra, "whoosh", 0.4],
  [E.pruebas, "pop", 0.45],
  [E.pruebas + 60, "ding", 0.45],
  [E.manual, "whoosh", 0.4],
  [E.manual + 70, "ding", 0.45],
  [E.ojo, "sello", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  // verde (1) solo cuando la regla dice súper; en la pregunta se van turnando
  const boton =
    frame >= E.pregunta ? (Math.floor((frame - E.pregunta) / 12) % 2 === 0 ? 1 : 3) : frame >= E.manual + 60 && frame < E.ojo ? 1 : 3;
  const motor = k(frame, [[E.octano, 0], [E.octano + 10, 1], [E.pruebas - 8, 1], [E.pruebas, 0]]);
  const enGolpe = frame >= E.octano + 40 && frame < E.sobra;
  const golpe = enGolpe ? Math.max(0, Math.sin(frame * 0.35 + Math.PI)) : 0;
  const chispa = enGolpe ? 0 : Math.max(0, Math.sin(frame * 0.35)) * motor;
  const dinero = k(frame, [[0, 0.25], [E.creen, 0.9], [E.octano - 6, 0.9], [E.octano + 4, 0], [E.sobra, 0], [E.sobra + 40, 0.8], [E.pruebas - 6, 0.8], [E.pruebas, 0]]);
  const barras = k(frame, [[E.pruebas + 4, 0], [E.pruebas + 45, 1], [E.manual - 8, 1], [E.manual, 0]]);
  const tapa = k(frame, [[E.manual, 0], [E.manual + 12, 1], [E.pregunta - 8, 1], [E.pregunta, 0]]);
  const check = frame >= E.manual + 60 && frame < E.ojo ? 1 : 0;
  return <BombaPremium e={{ frame, boton, motor, dinero, chispa, check, dos: true, golpe, barras, tapa }} />;
};

const Rojo: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#ff5a4d" }}>{children}</span>;
const Verde: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#4dc27b" }}>{children}</span>;

export const NaftaPremium3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="auto">
        <Camara tomas={TOMAS} />
        <Escena frame={frame} />
      </Estudio>
      <Gancho3D lineas={["Premium siempre:", "capaz tirás", "*PLATA*"]} hasta={E.creen} />
      <Chip desde={E.creen + 4} hasta={E.octano} x={540} y={300}>
        "Así anda <span style={{ color: ACENTO }}>mejor</span>"
      </Chip>
      <Chip desde={E.octano + 4} hasta={E.octano + 44} x={540} y={300}>
        Octanaje ≠ <span style={{ color: ACENTO }}>fuerza</span>
      </Chip>
      <Chip desde={E.octano + 44} hasta={E.sobra} x={540} y={300} color="#ff4d4d">
        Aguante a <Rojo>explotar antes</Rojo>
      </Chip>
      <Chip desde={E.sobra + 4} hasta={E.pruebas} x={540} y={300}>
        Si no lo necesita: <span style={{ color: ACENTO }}>sobra</span>
      </Chip>
      <Chip desde={E.pruebas + 4} hasta={E.pruebas + 60} x={540} y={300}>
        <Verde>SÚPER</Verde> vs <Rojo>PREMIUM</Rojo>
      </Chip>
      <Chip desde={E.pruebas + 60} hasta={E.manual} x={540} y={300}>
        Potencia y consumo: <span style={{ color: ACENTO }}>sin mejora</span>
      </Chip>
      <Chip desde={E.manual + 4} hasta={E.manual + 70} x={540} y={300}>
        Manual o <span style={{ color: ACENTO }}>tapa del tanque</span>
      </Chip>
      <Chip desde={E.manual + 70} hasta={E.ojo} x={540} y={300} color="#4dc27b">
        Pide 95 → <Verde>SÚPER</Verde>
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={300} color="#ff4d4d">
        Pide 98 → <Rojo>PREMIUM</Rojo>
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={300}>
        ¿<Verde>SÚPER</Verde> o <Rojo>PREMIUM</Rojo>?
      </Chip>
      <Fuente3D desde={E.pruebas} hasta={E.manual} texto="AAA, 2016 (pruebas en EE. UU.)" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que siempre aprieta premium"
        guardar="Guardalo: pide 95, súper · pide 98, premium"
        comentar="¿Súper o premium?"
      />
      <Audio src={staticFile("153-nafta-super-premium/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-0.65, 2.4, 12.5], mira: [-0.65, 2.1, 0], fov: 34 }];
export const Portada153: React.FC = () => (
  <Portada arriba="si siempre cargás premium, capaz" grande="TIRÁS PLATA" sello="OJO" colorSello={C.azul} numero={153}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <BombaPremium e={{ frame: 0, boton: 3, motor: 0, dinero: 1, chispa: 0, check: 0, dos: true }} />
    </Estudio>
  </Portada>
);
