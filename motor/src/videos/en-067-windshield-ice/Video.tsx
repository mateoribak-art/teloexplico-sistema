import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import tiemposJson from "../../../public/en-067-windshield-ice/tiempos.json";
import { reloj, type Tiempos } from "../../kit/tiempos";
import { Musica, Sfx, type Efecto } from "../../kit/piezas";
import { Estudio, PisoSombra } from "../../kit3d/Estudio";
import { Camara, type Toma } from "../../kit3d/camara";
import { ACENTO, Chip, Cierre3D, DUR_CIERRE_3D, Marco3D, Subtitulo3D } from "../../kit3d/textos";
import { ParabrisasHielo, ParabrisasHieloVacio, type EstadoParabrisasHielo } from "../../kit3d/objetos/ParabrisasHielo";
import { Portada } from "../../kit/Portada";
import { C } from "../../kit/marca";

// Mundo: un parabrisas congelado visto de afuera. Una pava vuelca agua caliente, un punto se hincha (mancha naranja),
// aparecen grietas; al final defroster tibio y raspador despejan el vidrio.

const tiempos = tiemposJson as Tiempos;
export const FPS = 30;
const r = reloj(tiempos, FPS);

const E = {
  gancho: r.f(0),
  golpe: r.f(1),
  mecanismo: r.f(2),
  shock: r.f(3),
  rehielo: r.f(4),
  consejo: r.f(5),
  guardar: r.f(6),
  pregunta: r.f(7),
  cta: r.f(8),
  fin: r.fin(8),
};
export const DURACION = E.fin + 4 + DUR_CIERRE_3D;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const TOMAS: Toma[] = [
  { f: 0, pos: [0, 2.6, 13.5], mira: [0, 2.1, 0], fov: 40 },
  { f: E.golpe, pos: [-0.5, 2.8, 12.0], mira: [-0.5, 2.3, 0], fov: 38 },
  { f: E.mecanismo, pos: [-0.6, 2.6, 11.5], mira: [-0.6, 2.2, 0], fov: 38 },
  { f: E.shock, pos: [0, 2.6, 12.5], mira: [0, 2.1, 0], fov: 40 },
  { f: E.rehielo, pos: [0, 2.6, 13.5], mira: [0, 2.1, 0], fov: 42 },
  { f: E.consejo, pos: [0, 2.6, 14.0], mira: [0, 2.1, 0], fov: 42 },
  { f: E.guardar, pos: [0, 2.6, 15.5], mira: [0, 2.1, 0], fov: 42 },
  { f: DURACION, pos: [0, 2.6, 15.5], mira: [0, 2.1, 0], fov: 42 },
];

const estado = (f: number): EstadoParabrisasHielo => {
  const defrost = k(f, E.consejo, E.consejo + 60);
  return {
    ...ParabrisasHieloVacio,
    frame: f,
    hielo: 1,
    agua: k(f, E.gancho + 6, E.gancho + 20) * (1 - k(f, E.shock + 20, E.shock + 40)),
    calor: k(f, E.mecanismo, E.mecanismo + 30) * (1 - k(f, E.shock + 40, E.rehielo)),
    grieta: k(f, E.shock, E.shock + 50) * (1 - k(f, E.consejo, E.consejo + 10)),
    rehielo: k(f, E.rehielo, E.rehielo + 40) * (1 - k(f, E.consejo, E.consejo + 20)),
    defrost,
    raspa: k(f, E.consejo + 20, E.consejo + 80),
  };
};

const DESTACAR = ["crack", "thermal", "shock", "defroster", "scrape", "scraper", "Save", "Send", "refreeze"];
const CIFRAS: [string, string][] = [["six", "6"]];

const efectos: Efecto[] = [
  [E.gancho + 4, "tic", 0.4],
  [E.golpe, "scratch", 0.5],
  [E.mecanismo, "pop", 0.4],
  [E.shock, "sello", 0.5],
  [E.rehielo, "pop", 0.4],
  [E.consejo, "whoosh", 0.4],
  [E.guardar, "pop", 0.4],
  [E.pregunta, "pop", 0.4],
  [E.cta, "pop", 0.4],
];

export const WindshieldIceEn067: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Estudio>
        <Camara tomas={TOMAS} />
        <ParabrisasHielo e={estado(frame)} />
        <PisoSombra y={-0.25} />
      </Estudio>
      <Chip desde={0} hasta={E.golpe} x={540} y={330}>
        frozen windshield + <span style={{ color: ACENTO }}>hot water</span>
      </Chip>
      <Chip desde={E.golpe} hasta={E.mecanismo} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>that's how you crack it</span>
      </Chip>
      <Chip desde={E.mecanismo + 4} hasta={E.shock} x={540} y={330} color="#ffb23d">
        one spot <span style={{ color: ACENTO }}>swells</span>, the rest stays cold
      </Chip>
      <Chip desde={E.shock + 4} hasta={E.rehielo} x={540} y={330} color="#ff5a4a">
        <span style={{ color: "#ff8a7a" }}>thermal shock</span> = crack risk
      </Chip>
      <Chip desde={E.rehielo + 4} hasta={E.consejo} x={540} y={330} color="#5fd2ff">
        water can <span style={{ color: "#5fd2ff" }}>refreeze</span>
      </Chip>
      <Chip desde={E.consejo + 4} hasta={E.guardar} x={540} y={330} color="#37d67a">
        <span style={{ color: "#37d67a" }}>defroster + scraper</span>
      </Chip>
      <Chip desde={E.guardar} hasta={E.pregunta} x={540} y={330}>
        <span style={{ color: ACENTO }}>save this</span> for a frosty morning
      </Chip>
      <Chip desde={E.pregunta + 4} hasta={E.cta} x={540} y={330}>
        scrape, <span style={{ color: ACENTO }}>pour</span>, or wait?
      </Chip>
      <Chip desde={E.cta} hasta={E.fin + 4} x={540} y={330}>
        SAVE: <span style={{ color: ACENTO }}>defroster on · scrape · no hot water</span>
      </Chip>
      <Subtitulo3D tiempos={tiempos} destacar={DESTACAR} cifras={CIFRAS} />
      <Marco3D total={DURACION} />
      <Cierre3D desde={E.fin + 4} mandar="send it to the friend who grabs the kettle at 6 a.m." />
      <Audio src={staticFile("en-067-windshield-ice/voz.wav")} volume={1} />
      <Musica hasta={DURACION} volumen={0.12} />
      <Sfx efectos={efectos} />
    </AbsoluteFill>
  );
};

const TOMA_PORTADA: Toma[] = [{ f: 0, pos: [0, 2.6, 10.5], mira: [0, 2.1, 0], fov: 42 }];
export const PortadaEn067: React.FC = () => (
  <Portada arriba="Frozen windshield?" grande="NOT HOT WATER" sello="SAVE THIS" colorSello={C.azul}>
    <Estudio fondo={false}>
      <Camara tomas={TOMA_PORTADA} deriva={0} />
      <ParabrisasHielo e={{ ...ParabrisasHieloVacio, frame: 60, grieta: 1, calor: 0.6 }} />
      <PisoSombra y={-0.25} opacidad={0.25} />
    </Estudio>
  </Portada>
);
