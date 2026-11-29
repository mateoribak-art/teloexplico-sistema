import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-065-pizza-size/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { Pizzas, type EstadoPizzas } from "../../kit3d/objetos/Pizzas";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: pizzas vistas desde arriba (8" y 16"; luego 10" y 14").
// Mecanismo: el área crece con el cuadrado del ancho; cuatro de 8" caben en una de 16".

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  porque: r.f(2),
  doble: r.f(3),
  cuatro: r.f(4),
  otra: r.f(5),
  ojo: r.f(6),
  guardar: r.f(7),
  pregunta: r.f(8),
  cta: r.f(9),
  fin: r.fin(9),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const estado = (f: number): EstadoPizzas => ({
  frame: f,
  chica: interpolate(f, [E.gancho, E.gancho + 18], [0, 1], clamp),
  grande: interpolate(f, [E.gancho + 40, E.gancho + 60], [0, 1], clamp),
  cuatro: interpolate(f, [E.cuatro, E.cuatro + 35], [0, 1], clamp),
  grupo1: interpolate(f, [E.otra - 12, E.otra + 6], [1, 0], clamp),
  diez: interpolate(f, [E.otra + 4, E.otra + 24], [0, 1], clamp),
  catorce: interpolate(f, [E.otra + 40, E.otra + 60], [0, 1], clamp),
});

const VISTA = { pos: [0, 19, 17] as [number, number, number], mira: [0, 0, 0] as [number, number, number], fov: 40 };

const TOMAS: Toma[] = [
  { f: 0, ...VISTA },
  { f: E.golpe, ...VISTA },
  { f: E.porque, ...VISTA },
  { f: E.cuatro, ...VISTA },
  { f: E.otra, ...VISTA },
  { f: E.ojo, ...VISTA },
  { f: DURACION, ...VISTA },
];

const DESTACAR = ["four", "area", "width", "double", "doubles", "almost"];
const CIFRAS: [string, string][] = [];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.gancho + 40, "pop", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.cuatro + 10, "ding", 0.45],
  [E.otra + 24, "pop", 0.4],
  [E.otra + 60, "ding", 0.45],
  [E.ojo, "pop", 0.4],
  [E.guardar, "sello", 0.5],
  [E.pregunta, "pop", 0.4],
];

export const PizzaSizeEn065: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <Pizzas e={estado(frame)} />
        <PisoSombra y={0.001} />
      </Estudio>
      <Chip desde={E.gancho + 10} hasta={E.golpe} x={540} y={330}>
        16" vs 8": <span style={{ color: ACENTO }}>twice as big?</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.porque} x={540} y={330}>
        it's <span style={{ color: ACENTO }}>4×</span> the pizza
      </Chip>
      <Chip desde={E.porque + 6} hasta={E.doble} x={540} y={330}>
        you eat the <span style={{ color: ACENTO }}>area</span>, not the width
      </Chip>
      <Chip desde={E.doble + 6} hasta={E.cuatro} x={540} y={330}>
        2 × 2 = <span style={{ color: ACENTO }}>4</span>
      </Chip>
      <Chip desde={E.cuatro + 36} hasta={E.otra} x={540} y={330}>
        201 sq in = <span style={{ color: ACENTO }}>4 × 50 sq in</span>
      </Chip>
      <Chip desde={E.otra + 62} hasta={E.ojo} x={540} y={330}>
        14" vs 10": <span style={{ color: ACENTO }}>154 vs 79 sq in</span>
      </Chip>
      <Chip desde={E.ojo + 6} hasta={E.guardar} x={540} y={330}>
        crust <span style={{ color: ACENTO }}>included</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        2× the width = <span style={{ color: ACENTO }}>4× the pizza</span>
      </Chip>
      <Chip desde={E.pregunta} hasta={E.cta} x={540} y={330} color="#5fd2ff">
        what size do you order? <span style={{ color: "#5fd2ff" }}>inches</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send this to the friend who says the large is just a little bigger" />
      <Audio src={staticFile("en-065-pizza-size/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, ...VISTA }];
export const PortadaEn065: React.FC = () => (
  <Portada arriba="Pizza size math" grande="double the width, 4× the pizza" sello="MATH" colorSello={C.rojo}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Pizzas e={{ frame: 40, chica: 1, grande: 1, cuatro: 1, grupo1: 1, diez: 0, catorce: 0 }} />
      <PisoSombra y={0.001} opacidad={0.25} />
    </Estudio>
  </Portada>
);
