import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-090-grease-fire/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { FuegoGrasa, type EstadoFuegoGrasa } from "../../kit3d/objetos/FuegoGrasa";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: una sartén con aceite en llamas sobre la hornalla. Primero cae agua (salpica fuego); después la tapa baja,
// la hornalla se apaga y el fuego se ahoga. Dato: NFPA (vía Cambridge Fire Department 2023).

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  atras: r.f(1),
  agua: r.f(2),
  nfpa: r.f(3),
  tapa: r.f(4),
  apagar: r.f(5),
  ojo: r.f(6),
  guardalo: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoFuegoGrasa => ({
  frame: f,
  llama: k(f, 0, 10),
  salpica: k(f, E.agua, E.agua + 26) * (1 - k(f, E.nfpa - 10, E.nfpa)),
  tapa: k(f, E.tapa + 6, E.tapa + 34),
  hornalla: 1 - k(f, E.apagar, E.apagar + 2),
  humo: k(f, E.tapa + 20, E.tapa + 40) * (1 - k(f, E.ojo, E.ojo + 40)),
});

const CERCA: Toma = { f: 0, pos: [0, 3.2, 8.5], mira: [0, 0.9, 0], fov: 44 };
const VISTA: Toma = { f: 0, pos: [0, 3.4, 12.5], mira: [0, 1.0, 0], fov: 44 };

const TOMAS: Toma[] = [
  { ...CERCA, f: 0 },
  { ...CERCA, f: E.atras },
  { ...VISTA, f: E.agua },
  { ...VISTA, f: E.nfpa },
  { ...CERCA, f: E.tapa },
  { ...CERCA, f: E.apagar },
  { ...VISTA, f: E.ojo },
  { ...VISTA, f: E.guardalo },
  { ...VISTA, f: E.pregunta },
  { ...VISTA, f: DURACION },
];

const DESTACAR = ["water", "worst", "lid", "smother", "Heads", "Save", "never", "Send", "word"];
const CIFRAS: [string, string][] = [["nine one one", "911"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.atras, "scratch", 0.5],
  [E.agua, "pop", 0.45],
  [E.nfpa, "ding", 0.45],
  [E.tapa + 10, "sello", 0.5],
  [E.ojo, "pop", 0.4],
  [E.guardalo, "ding", 0.45],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const GreaseFireEn090: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <FuegoGrasa e={estado(frame)} />
        <PisoSombra y={-0.25} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.atras} x={540} y={330} color="#ff5a5a">
        oil on fire: <span style={{ color: ACENTO }}>water?</span>
      </Chip>
      <Chip desde={E.atras} hasta={E.nfpa} x={540} y={330} color="#ff5a5a">
        water + hot oil = <span style={{ color: ACENTO }}>splash</span>
      </Chip>
      <Chip desde={E.nfpa} hasta={E.tapa} x={540} y={330} color="#5fd2ff">
        NFPA: keep a <span style={{ color: ACENTO }}>lid</span> nearby
      </Chip>
      <Chip desde={E.tapa} hasta={E.ojo} x={540} y={330} color="#37d67a">
        lid on · burner off · <span style={{ color: ACENTO }}>don't move it</span>
      </Chip>
      <Chip desde={E.ojo} hasta={E.guardalo} x={540} y={330} color="#ffb23d">
        spreading? <span style={{ color: ACENTO }}>get out · call 911</span>
      </Chip>
      <Chip desde={E.guardalo} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        lid on · burner off · <span style={{ color: ACENTO }}>never water</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        a lid by the stove? <span style={{ color: ACENTO }}>yes or no</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the one who fries on high heat" />
      <Audio src={staticFile("en-090-grease-fire/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.2, 9.5], mira: [0, 1.0, 0], fov: 44 }];
export const PortadaEn090: React.FC = () => (
  <Portada arriba="Grease fire in the pan?" grande="LID ON, NEVER WATER" sello="911" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <FuegoGrasa e={{ frame: 40, llama: 1, salpica: 0, tapa: 0, hornalla: 1, humo: 0 }} />
      <PisoSombra y={-0.25} opacidad={0.25} />
    </Estudio>
  </Portada>
);
