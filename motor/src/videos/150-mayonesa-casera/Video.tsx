import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/150-mayonesa-casera/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { Mayonesa, estadoPortadaMayo, type EstadoMayo } from "../../kit3d/objetos/Mayonesa";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Fuente3D, Gancho3D, Marco3D, ROJO, Subtitulo3D } from "../../kit3d/textos";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mayonesa casera en la mesa de verano. Mundo: la mesa con el bowl, la ensalada rusa y el sol.
// Mecanismo: lupa sobre la mayonesa; las bacterias se multiplican con calor y con frío siguen vivas.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  ni: r.w(0, "ni"),
  crudo: r.f(1),
  salmonella: r.w(1, "salmonella"),
  olor: r.w(1, "olor"),
  cocina: r.f(2),
  mesa: r.w(2, "mesa"),
  multiplica: r.w(2, "multiplica"),
  regla: r.f(3),
  hora: r.w(3, "hora"),
  heladera: r.w(3, "heladera"),
  sobra: r.f(4),
  horas: r.w(4, "veinticuatro"),
  tira: r.w(4, "tira"),
  mejor: r.f(5),
  pasteurizado: r.w(5, "pasteurizado"),
  ojo: r.f(6),
  mata: r.w(6, "mata"),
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

const MIRA: [number, number, number] = [0, 2, 0];
const TOMAS: Toma[] = [
  { f: 0, pos: [0, 3.6, 14], mira: MIRA, fov: 34 },
  { f: E.ni, pos: [0.3, 3.4, 12.6], mira: MIRA, fov: 34 },
  { f: E.crudo + 12, pos: [-0.4, 4.2, 12.4], mira: MIRA, fov: 34 },
  { f: E.salmonella + 10, pos: [0, 2.6, 13.6], mira: MIRA, fov: 34 },
  { f: E.cocina + 14, pos: [0.5, 2.8, 12.8], mira: MIRA, fov: 34 },
  { f: E.multiplica + 10, pos: [-0.2, 2.5, 11.8], mira: [0, 2.2, 0], fov: 34 },
  { f: E.regla + 12, pos: [0, 3.4, 14], mira: MIRA, fov: 34 },
  { f: E.heladera + 14, pos: [0.5, 3.2, 13.4], mira: MIRA, fov: 34 },
  { f: E.sobra + 14, pos: [-0.3, 4, 13.6], mira: MIRA, fov: 34 },
  { f: E.tira + 10, pos: [0.4, 4.4, 13], mira: MIRA, fov: 34 },
  { f: E.mejor + 14, pos: [0, 3, 13.4], mira: MIRA, fov: 34 },
  { f: E.ojo + 12, pos: [0, 2.6, 13.6], mira: MIRA, fov: 34 },
  { f: E.mata + 8, pos: [0.3, 2.6, 12], mira: [0, 2.2, 0], fov: 34 },
  { f: E.pregunta + 14, pos: [-0.3, 3.2, 13.4], mira: MIRA, fov: 34 },
  { f: DURACION, pos: [0, 3.8, 14.2], mira: MIRA, fov: 34 },
];

const estado = (frame: number): EstadoMayo => ({
  frame,
  bowl: k(frame, [
    [E.mejor - 6, 1],
    [E.mejor + 2, 0],
    [E.pregunta - 4, 0],
    [E.pregunta + 4, 1],
    [E.cta - 4, 1],
    [E.cta + 4, 0],
  ]),
  bowlX: k(frame, [
    [E.hora - 4, 0],
    [E.heladera - 2, 0],
    [E.heladera + 10, 1],
    [E.sobra - 2, 1],
    [E.sobra + 10, -0.5],
    [E.mejor, -0.5],
    [E.pregunta, -1],
  ]),
  huevo: k(frame, [
    [E.crudo, 0],
    [E.crudo + 22, 1],
    [E.regla - 2, 1],
  ]),
  sol: k(frame, [
    [0, 1],
    [E.regla - 6, 1],
    [E.regla + 4, 0],
    [E.cta - 4, 0],
    [E.cta + 8, 1],
  ]),
  ensalada: k(frame, [
    [E.regla - 6, 1],
    [E.regla + 2, 0],
    [E.cta - 4, 0],
    [E.cta + 8, 1],
  ]),
  lupa: k(frame, [
    [E.salmonella - 4, 0],
    [E.salmonella + 6, 1],
    [E.regla - 6, 1],
    [E.regla + 2, 0],
    [E.ojo - 2, 0],
    [E.ojo + 8, 1],
    [E.pregunta - 6, 1],
    [E.pregunta, 0],
  ]),
  bacterias:
    frame >= E.ojo - 2
      ? 14
      : k(frame, [
          [E.salmonella, 3],
          [E.mesa, 5],
          [E.multiplica - 6, 10],
          [E.multiplica + 10, 22],
          [E.regla - 6, 40],
        ]),
  frio: frame >= E.ojo - 2 ? 1 : 0,
  heladera: k(frame, [
    [E.hora - 2, 0],
    [E.heladera + 6, 1],
    [E.sobra - 4, 1],
    [E.sobra + 6, 0],
  ]),
  reloj: k(frame, [
    [E.regla, 0],
    [E.regla + 8, 1],
    [E.horas - 10, 1],
    [E.horas - 2, 1],
    [E.mejor - 6, 1],
    [E.mejor + 2, 0],
  ]),
  hora: k(frame, [
    [E.regla + 8, 0],
    [E.heladera, 1],
    [E.sobra + 8, 1],
    [E.horas + 20, 3],
  ]) % 1.0001,
  tacho: k(frame, [
    [E.horas, 0],
    [E.horas + 10, 1],
    [E.mejor - 6, 1],
    [E.mejor + 2, 0],
  ]),
  tirar: k(frame, [
    [E.tira - 8, 0],
    [E.tira + 8, 1],
    [E.mejor - 4, 1],
    [E.mejor + 4, 0],
  ]),
  frasco: k(frame, [
    [E.mejor, 0],
    [E.mejor + 10, 1],
    [E.ojo - 6, 1],
    [E.ojo + 2, 0],
    [E.pregunta - 2, 0],
    [E.pregunta + 8, 1],
    [E.cta - 4, 1],
    [E.cta + 4, 0],
  ]),
});

const DESTACAR = ["mayonesa", "vacaciones", "crudo", "salmonella", "olor", "viva", "multiplica", "hora", "heladera", "tira", "pasteurizado", "Ojo", "mata", "frasco", "Mandáselo"];
const CIFRAS: [string, string][] = [["veinticuatro", "24"]];

const efectos: Efecto[] = [
  [E.gancho + 2, "sello", 0.45],
  [E.ni, "scratch", 0.35],
  [E.crudo, "whoosh", 0.35],
  [E.crudo + 20, "burbuja", 0.5],
  [E.salmonella, "whoosh", 0.4],
  [E.olor, "pop", 0.45],
  [E.cocina, "tic", 0.45],
  [E.mesa, "pop", 0.45],
  [E.multiplica, "latigo", 0.45],
  [E.regla, "whoosh", 0.35],
  [E.hora, "tic", 0.5],
  [E.heladera, "ding", 0.45],
  [E.sobra, "whoosh", 0.35],
  [E.horas, "tic", 0.45],
  [E.tira, "latigo", 0.4],
  [E.mejor, "whoosh", 0.35],
  [E.pasteurizado, "ding", 0.45],
  [E.ojo, "scratch", 0.4],
  [E.mata, "pop", 0.45],
  [E.pregunta, "pop", 0.45],
  [E.cta, "whoosh", 0.35],
];

export const Mayo3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio fov={34} tono="cocina">
        <Camara tomas={TOMAS} />
        <Mayonesa e={estado(frame)} />
      </Estudio>
      <Gancho3D lineas={["Tu mayonesa casera", "*ARRUINA*", "tus vacaciones"]} hasta={E.crudo - 6} y={200} />
      <Chip desde={E.crudo + 2} hasta={E.salmonella} x={540} y={330}>
        Lleva <span style={{ color: ACENTO }}>huevo crudo</span>
      </Chip>
      <Chip desde={E.salmonella + 4} hasta={E.olor} x={540} y={330} color={ROJO}>
        Puede tener <span style={{ color: ROJO }}>salmonella</span>
      </Chip>
      <Chip desde={E.olor} hasta={E.cocina} x={540} y={330}>
        Casi nunca se <span style={{ color: ACENTO }}>huele</span>
      </Chip>
      <Chip desde={E.cocina + 4} hasta={E.mesa} x={540} y={330}>
        Sin cocción: <span style={{ color: ACENTO }}>puede seguir viva</span>
      </Chip>
      <Chip desde={E.mesa + 2} hasta={E.regla} x={540} y={330} color={ROJO}>
        Mesa + calor = <span style={{ color: ROJO, fontSize: 72 }}>más bacterias</span>
      </Chip>
      <Chip desde={E.hora - 6} hasta={E.sobra} x={540} y={330}>
        Afuera: máximo <span style={{ color: ACENTO, fontSize: 82 }}>1 hora</span>
      </Chip>
      <Chip desde={E.sobra + 4} hasta={E.horas} x={540} y={330}>
        Sobras: <span style={{ color: ACENTO }}>al frío ya</span>
      </Chip>
      <Chip desde={E.horas} hasta={E.mejor} x={540} y={330} color={ROJO}>
        A las <span style={{ color: ROJO, fontSize: 82 }}>24 h</span>: se tira
      </Chip>
      <Chip desde={E.mejor + 4} hasta={E.ojo} x={540} y={330} color="#4ee07a">
        <span style={{ color: "#4ee07a" }}>✓</span> Pasteurizado o comprada
      </Chip>
      <Chip desde={E.ojo + 4} hasta={E.pregunta} x={540} y={330}>
        Frío: <span style={{ color: ACENTO }}>frena</span>, no mata
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        ¿<span style={{ color: ACENTO }}>Casera</span> o de <span style={{ color: ACENTO }}>frasco</span>?
      </Chip>
      <Fuente3D desde={E.salmonella} hasta={E.regla} texto="CDC; Gobierno de la Ciudad de Buenos Aires" />
      <Fuente3D desde={E.regla} hasta={E.sobra} texto="Senasa, 2023" />
      <Fuente3D desde={E.sobra} hasta={E.mejor} texto="Ministerio de Salud, 2023" />
      <Fuente3D desde={E.mejor} hasta={E.pregunta} texto="GCBA; Argentina.gob.ar" />
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D
        desde={E.fin + 4}
        mandar="mandáselo al que deja la ensalada rusa al sol"
        guardar="Guardalo: 1 hora afuera, sobras 24 h"
        comentar="¿Casera o de frasco?"
      />
      <Audio src={staticFile("150-mayonesa-casera/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 3.6, 17], mira: [0, 2, 0], fov: 34 }];
export const Portada150: React.FC = () => (
  <Portada arriba="tu mayonesa casera" grande="ARRUINA" sello="TUS VACACIONES" colorSello={C.azul} numero={150}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <Mayonesa e={estadoPortadaMayo()} />
    </Estudio>
  </Portada>
);
