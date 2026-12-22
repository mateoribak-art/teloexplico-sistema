import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-111-stuck-in-snow/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { AutoVarado, type EstadoAutoVarado } from "../../kit3d/objetos/AutoVarado";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: auto varado de noche en la nieve. Salir a caminar hacia las luces vs quedarse.
// Datos: NWS "Winter Safety During a Storm" y Ready.gov.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  luces: r.f(1),
  ventisca: r.f(2),
  quedate: r.f(3),
  motor: r.f(4),
  luz: r.f(5),
  kit: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const estado = (f: number): EstadoAutoVarado => ({
  frame: f,
  ventisca: 0.45 + 0.55 * k(f, E.ventisca, E.ventisca + 15) - 0.5 * k(f, E.quedate, E.quedate + 15),
  casa: k(f, E.luces, E.luces + 12) * (1 - 0.92 * k(f, E.ventisca + 10, E.ventisca + 45)) * (1 - k(f, E.quedate, E.quedate + 8)),
  camina: f < E.quedate ? k(f, E.luces + 20, E.quedate - 4) : 0,
  adentro: k(f, E.quedate, E.quedate + 10) + (1 - k(f, E.luces + 16, E.luces + 20)),
  motor: k(f, E.motor, E.motor + 10) * (1 - k(f, E.kit, E.kit + 10)),
  aire: k(f, r.w(4, "window"), r.w(4, "window") + 8) * (1 - k(f, E.luz, E.luz + 8)),
  luz: k(f, r.w(5, "light"), r.w(5, "light") + 6) * (1 - k(f, E.kit, E.kit + 8)),
  kit: k(f, r.w(6, "blanket") - 4, r.w(6, "snacks") + 6) * (1 - k(f, E.pregunta, E.pregunta + 8)),
});

const VISTA: Toma = { f: 0, pos: [0, 2.8, 13], mira: [0, 1.0, 0], fov: 40 };
const CERCA: Toma = { f: 0, pos: [-1.2, 2.4, 10], mira: [-0.4, 1.2, 0], fov: 40 };
const LEJOS: Toma = { f: 0, pos: [1.6, 4.6, 19.5], mira: [1.5, 0.9, 0], fov: 40 };
const CANO: Toma = { f: 0, pos: [-4.5, 2.0, 10.5], mira: [-1.2, 1.0, 0], fov: 40 };
const KIT: Toma = { f: 0, pos: [0, 4, 12.5], mira: [0, 0.6, 1.2], fov: 40 };

// cada cambio de plano viaja en 14 cuadros y después se queda quieto
const PLANOS: [Toma, number][] = [
  [LEJOS, E.luces],
  [CERCA, E.quedate],
  [CANO, E.motor],
  [CERCA, E.luz],
  [KIT, E.kit],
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

const DESTACAR = ["stuck", "lost", "walk", "direction", "stay", "engine", "window", "tailpipe", "light", "blanket", "flashlight", "Would", "Send"];
const CIFRAS: [string, string][] = [["ten", "10"]];

const efectos: Efecto[] = [
  [2, "whoosh", 0.45],
  [E.luces, "pop", 0.4],
  [E.ventisca, "whoosh", 0.5],
  [E.quedate, "sello", 0.55],
  [E.motor, "tic", 0.45],
  [r.w(4, "window"), "pop", 0.4],
  [r.w(4, "tailpipe"), "tic", 0.45],
  [r.w(5, "light"), "ding", 0.45],
  [r.w(6, "blanket"), "pop", 0.4],
  [r.w(6, "flashlight"), "pop", 0.4],
  [r.w(6, "water"), "pop", 0.4],
  [r.w(6, "snacks"), "pop", 0.4],
  [E.pregunta, "ding", 0.45],
  [E.cta, "pop", 0.4],
];

export const StuckInSnowEn111: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio tono="noche">
        <Camara tomas={TOMAS} />
        <AutoVarado e={estado(frame)} />
        <PisoSombra y={0.01} />
      </Estudio>
      <Gancho3D lineas={["STUCK IN SNOW?", "you could get", "*LOST*"]} hasta={E.luces - 8} />
      <Chip desde={E.luces + 2} hasta={E.ventisca} x={540} y={330}>
        “I'll just <span style={{ color: ACENTO }}>walk</span>”
      </Chip>
      <Chip desde={E.ventisca} hasta={E.quedate} x={540} y={330} color="#ff4d4d">
        blowing snow = <span style={{ color: ACENTO }}>no direction</span>
      </Chip>
      <Chip desde={E.quedate} hasta={E.motor} x={540} y={330} color="#37d67a">
        STAY <span style={{ color: ACENTO }}>with the car</span>
      </Chip>
      <Chip desde={E.motor} hasta={r.w(4, "window")} x={540} y={330} color="#ffb23d">
        engine: <span style={{ color: ACENTO }}>10 min each hour</span>
      </Chip>
      <Chip desde={r.w(4, "window")} hasta={r.w(4, "keep")} x={540} y={330} color="#5fe0ff">
        window <span style={{ color: ACENTO }}>open a little</span>
      </Chip>
      <Chip desde={r.w(4, "keep")} hasta={E.luz} x={540} y={330} color="#37d67a">
        tailpipe <span style={{ color: ACENTO }}>clear of snow</span>
      </Chip>
      <Chip desde={E.luz} hasta={E.kit} x={540} y={330} color="#ffd96b">
        engine on at night: <span style={{ color: ACENTO }}>dome light</span>
      </Chip>
      <Chip desde={E.kit} hasta={E.pregunta} x={540} y={330} color="#37d67a">
        pack it <span style={{ color: ACENTO }}>before you drive</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330}>
        stay or walk? <span style={{ color: ACENTO }}>one word</span>
      </Chip>
      <Fuente3D desde={E.ventisca} hasta={E.kit} texto="National Weather Service" />
      <Fuente3D desde={E.kit} hasta={E.pregunta} texto="Ready.gov" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="send it to the “just a little snow” friend"
        guardar="Save: stay with the car, engine 10 min an hour"
        comentar="Stay or walk?"
      />
      <Audio src={staticFile("en-111-stuck-in-snow/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [-1, 2.2, 10.5], mira: [0, 1.0, 0], fov: 42 }];
export const PortadaEn111: React.FC = () => (
  <Portada arriba="Stuck in the snow?" grande="STAY OR WALK?" sello="NWS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <AutoVarado e={{ frame: 40, ventisca: 1, casa: 0, camina: 0, adentro: 1, motor: 0, aire: 0, luz: 1, kit: 0 }} />
      <PisoSombra y={0.01} opacidad={0.25} />
    </Estudio>
  </Portada>
);
