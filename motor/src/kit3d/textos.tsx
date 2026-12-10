import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { display, mono } from "../kit/marca";
import { useCapitulo } from "../kit/series";
import { seguirPara, useCuenta } from "../kit/cuenta";
import type { Tiempos } from "../kit/tiempos";

// Textos del estilo 3D: subtítulo limpio de 1 a 3 palabras con UNA palabra en color,
// barra de progreso arriba y la firma chiquita de la cuenta.

export const ACENTO = "#FFC53D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ ]/g, "");

type Trozo = { palabras: string[]; inicio: number; fin: number };

/** Junta palabras dichas en una sola escrita ("mil novecientos cincuenta y cinco" → "1955"), con el tiempo del grupo. */
const enCifras = (t: Tiempos, cifras: [string, string][]): Tiempos => ({
  ...t,
  frases: t.frases.map((fr) => {
    const pals = [...fr.palabras];
    for (const [dicho, escrito] of cifras) {
      const n = dicho.split(" ").length;
      for (let i = 0; i + n <= pals.length; i++) {
        const tramo = pals.slice(i, i + n);
        if (norm(tramo.map((p) => p.texto).join(" ")) !== norm(dicho)) continue;
        const cola = tramo[n - 1].texto.match(/[.,:;?!…]+$/)?.[0] ?? "";
        pals.splice(i, n, { texto: escrito + cola, inicio: tramo[0].inicio, fin: tramo[n - 1].fin });
      }
    }
    return { ...fr, palabras: pals };
  }),
});

/** Corta la voz en trozos de hasta `max` palabras; corta también después de un signo de puntuación. */
export const trozar = (t: Tiempos, max = 3): Trozo[] => {
  const trozos: Trozo[] = [];
  for (const fr of t.frases) {
    let actual: Trozo | null = null;
    for (const p of fr.palabras) {
      if (!actual) actual = { palabras: [], inicio: p.inicio, fin: p.fin };
      actual.palabras.push(p.texto);
      actual.fin = p.fin;
      if (actual.palabras.length >= max || /[.,:;?!…]$/.test(p.texto)) {
        trozos.push(actual);
        actual = null;
      }
    }
    if (actual) trozos.push(actual);
  }
  // cada trozo queda en pantalla hasta que empieza el siguiente (o 0,4 s si hay una pausa larga)
  return trozos.map((tr, i) => ({ ...tr, fin: Math.min(trozos[i + 1]?.inicio ?? tr.fin + 0.4, tr.fin + 0.4) }));
};

/** `destacar`: palabras enteras que van en color (se pinta como máximo una por trozo).
 *  `cifras`: lo que la voz dice en palabras y en pantalla va en números, p. ej. ["cien grados", "100 °C"]. */
export const Subtitulo3D: React.FC<{ tiempos: Tiempos; destacar: string[]; cifras?: [string, string][]; y?: number }> = ({
  tiempos,
  destacar,
  cifras = [],
  y = 1400,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const trozos = React.useMemo(() => trozar(enCifras(tiempos, cifras)), [tiempos, cifras]);
  const tr = trozos.find((x) => t >= x.inicio - 0.05 && t < x.fin);
  if (!tr) return null;
  const entrada = interpolate(t, [tr.inicio - 0.05, tr.inicio + 0.12], [0, 1], clamp);
  const claves = destacar.map(norm);
  let pintada = false;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: y,
          left: 70,
          right: 70,
          textAlign: "center",
          fontFamily: display,
          fontWeight: 800,
          fontSize: 82,
          lineHeight: 1.1,
          letterSpacing: -1,
          color: "#ffffff",
          opacity: entrada,
          transform: `translateY(${(1 - entrada) * 16}px) scale(${0.94 + 0.06 * entrada})`,
          textShadow: "0 4px 18px rgba(0,0,0,0.65), 0 1px 3px rgba(0,0,0,0.8)",
        }}
      >
        {tr.palabras.map((p, i) => {
          const n = norm(p);
          // palabra entera: "cien" no tiene que pintar "novecientos"
          const es = !pintada && claves.some((c) => c && n === c);
          if (es) pintada = true;
          return (
            <span key={i} style={{ color: es ? ACENTO : undefined }}>
              {p}
              {i < tr.palabras.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Marco3D: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const cuenta = useCuenta();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* barra de progreso, como en las historias */}
      <div style={{ position: "absolute", top: 96, left: 80, right: 80, height: 7, borderRadius: 4, background: "rgba(255,255,255,0.18)" }}>
        <div style={{ width: `${Math.min(100, (frame / total) * 100)}%`, height: "100%", borderRadius: 4, background: "#ffffff" }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 132,
          left: 80,
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: mono,
          fontSize: 26,
          letterSpacing: 2,
          color: "rgba(255,255,255,0.72)",
        }}
      >
        <div style={{ width: 22, height: 22, borderRadius: "50%", background: ACENTO, boxShadow: `0 0 14px ${ACENTO}` }} />
        {cuenta.nombre.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

/** Rótulo flotante chico (un dato pegado a la escena), con entrada y salida. */
export const Chip: React.FC<{ desde: number; hasta: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({
  desde,
  hasta,
  x,
  y,
  children,
  color = ACENTO,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [desde, desde + 8, hasta - 8, hasta], [0, 1, 1, 0], clamp);
  if (v <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * v})`,
        opacity: v,
        padding: "16px 28px",
        borderRadius: 18,
        background: "rgba(10,16,32,0.72)",
        border: `2px solid ${color}`,
        color: "#fff",
        fontFamily: display,
        fontWeight: 800,
        fontSize: 46,
        whiteSpace: "nowrap",
        boxShadow: `0 0 30px ${color}44`,
      }}
    >
      {children}
    </div>
  );
};

/** Avioncito de "compartir" de Instagram. */
const Avion: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round">
    <path d="M22 3 9.2 10.1M22 3l-7 18-5.8-10.9L2 7.5z" />
  </svg>
);

/** Marcador de "guardar" de Instagram. */
const Marcador: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={ACENTO} strokeWidth={2.2} strokeLinejoin="round">
    <path d="M6 3h12v18l-6-5-6 5z" />
  </svg>
);

/** Globito de "comentar". */
const Globo: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={ACENTO} strokeWidth={2.2} strokeLinejoin="round">
    <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5A8.5 8.5 0 1 1 21 11.5z" />
  </svg>
);

/** Cierre: invita a seguir la serie (mismo texto que el cierre 2D del kit, 26/10), corto para no romper el loop.
 *  `mandar` (27/10, referentes): repite en pantalla el "Mandáselo al que…" del guion, con un toque al avioncito de compartir. */
export const DUR_CIERRE_3D = 42;
// 8/12: `guardar` y `comentar` (opcionales) suman las otras dos acciones debajo, con su ícono (proyecto_atom cierra con las tres).
export const Cierre3D: React.FC<{ desde: number; mandar?: string; guardar?: string; comentar?: string }> = ({ desde, mandar, guardar, comentar }) => {
  const frame = useCurrentFrame();
  const cap = useCapitulo();
  const cuenta = useCuenta();
  const v = interpolate(frame, [desde, desde + 8], [0, 1], clamp);
  if (v <= 0) return null;
  if (mandar) {
    // toque: el avioncito se hunde y suelta una onda
    const toque = frame - (desde + 14);
    const hundido = interpolate(toque, [0, 3, 8], [1, 0.82, 1], clamp);
    const onda = interpolate(toque, [0, 16], [0, 1], clamp);
    const [primera, ...resto] = mandar.split(" ");
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: `rgba(5,8,16,${0.82 * v})`, pointerEvents: "none" }}>
        <div style={{ opacity: v, transform: `scale(${0.9 + 0.1 * v})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <div style={{ position: "relative", width: 150, height: 150 }}>
            {toque >= 0 && onda < 1 && (
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `5px solid ${ACENTO}`, opacity: 1 - onda, transform: `scale(${1 + onda * 0.9})` }} />
            )}
            <div
              style={{
                position: "absolute", inset: 0, borderRadius: "50%", background: ACENTO, display: "flex", justifyContent: "center", alignItems: "center",
                transform: `scale(${hundido})`, boxShadow: `0 0 50px ${ACENTO}66`,
              }}
            >
              <Avion tam={78} />
            </div>
          </div>
          <div style={{ maxWidth: 900, textAlign: "center", fontFamily: display, fontWeight: 800, fontSize: 62, lineHeight: 1.12, letterSpacing: -1, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.65)" }}>
            <span style={{ color: ACENTO }}>{primera}</span> {resto.join(" ")}
          </div>
          {[guardar && { icono: <Marcador tam={40} />, texto: guardar }, comentar && { icono: <Globo tam={40} />, texto: comentar }]
            .filter(Boolean)
            .map((fila, i) => {
              const f = fila as { icono: React.ReactNode; texto: string };
              const e = interpolate(frame, [desde + 10 + i * 6, desde + 18 + i * 6], [0, 1], clamp);
              return (
                <div key={i} style={{ opacity: e, transform: `translateY(${(1 - e) * 14}px)`, display: "flex", alignItems: "center", gap: 18, maxWidth: 860, fontFamily: display, fontWeight: 700, fontSize: 40, color: "rgba(255,255,255,0.92)" }}>
                  {f.icono}
                  <span>{f.texto}</span>
                </div>
              );
            })}
          <div style={{ fontFamily: mono, fontSize: 30, letterSpacing: 1, color: "rgba(255,255,255,0.75)" }}>
            {cap ? seguirPara(cuenta, cap.n + 1) : `${cuenta.usuario} · ${cuenta.lema}`}
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: `rgba(5,8,16,${0.55 * v})`, pointerEvents: "none" }}>
      <div
        style={{
          opacity: v,
          transform: `scale(${0.9 + 0.1 * v})`,
          padding: "18px 40px",
          borderRadius: cap ? 40 : 999,
          textAlign: "center",
          background: "rgba(10,16,32,0.85)",
          border: `3px solid ${ACENTO}`,
          boxShadow: `0 0 40px ${ACENTO}55`,
          color: "#fff",
          fontFamily: display,
          fontWeight: 800,
          fontSize: 44,
          whiteSpace: "nowrap",
        }}
      >
        {cap ? (
          <>
            <span style={{ color: ACENTO }}>{cap.nombre.toLowerCase()} #{cap.n}</span>
            <br />
            {seguirPara(cuenta, "")}{cap.n + 1}
          </>
        ) : (
          <>
            {cuenta.segui} <span style={{ color: ACENTO }}>{cuenta.usuario}</span> · {cuenta.lema}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** 8/12 (auditoría de referentes: proyecto_atom 16 M, posta.explica 1,4 M). Titular GRANDE del gancho desde el cuadro 0:
 *  la afirmación con costo ("Calentar el auto 5 minutos lo DAÑA"), no la pregunta neutra ni la respuesta.
 *  `lineas`: 1 a 3 renglones cortos; la palabra entre *asteriscos* va enorme y en `color` (rojo por defecto).
 *  Entra de golpe (sin fundido, así el primer cuadro ya lo muestra) y sale con un corte hacia arriba en `hasta`. */
export const ROJO = "#FF4D4D";
export const Gancho3D: React.FC<{ lineas: string[]; hasta: number; color?: string; y?: number }> = ({ lineas, hasta, color = ROJO, y = 250 }) => {
  const frame = useCurrentFrame();
  if (frame >= hasta + 8) return null;
  const golpe = interpolate(frame, [0, 4, 8], [1.12, 0.97, 1], clamp);
  const salida = interpolate(frame, [hasta, hasta + 8], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: y,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: display,
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: -2,
          color: "#fff",
          opacity: 1 - salida,
          transform: `translateY(${-60 * salida}px) scale(${golpe})`,
          textShadow: "0 6px 24px rgba(0,0,0,0.7), 0 2px 4px rgba(0,0,0,0.8)",
        }}
      >
        {lineas.map((l, i) => {
          const partes = l.split(/(\*[^*]+\*)/);
          const grande = partes.some((p) => p.startsWith("*"));
          return (
            <div key={i} style={{ fontSize: grande ? 150 : 92 }}>
              {partes.map((p, j) =>
                p.startsWith("*") ? (
                  <span key={j} style={{ color, textShadow: `0 0 40px ${color}66, 0 6px 24px rgba(0,0,0,0.7)` }}>{p.slice(1, -1)}</span>
                ) : (
                  <span key={j}>{p}</span>
                ),
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** 8/12: la fuente va ESCRITA y chiquita abajo a la izquierda, nunca dicha (posta.explica: "DGT, 5/7/2022").
 *  En la voz, nombrar instituciones largas era justo el tramo (seg. 6 a 15) donde la gente se iba. */
export const Fuente3D: React.FC<{ desde: number; hasta: number; texto: string }> = ({ desde, hasta, texto }) => {
  const frame = useCurrentFrame();
  const cuenta = useCuenta();
  const v = interpolate(frame, [desde, desde + 6, hasta - 6, hasta], [0, 1, 1, 0], clamp);
  if (v <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 80, bottom: 150, opacity: 0.8 * v, fontFamily: mono, fontSize: 27, letterSpacing: 0.5, color: "rgba(255,255,255,0.85)" }}>
      {cuenta.fuente.charAt(0).toUpperCase() + cuenta.fuente.slice(1)}: {texto}
    </div>
  );
};
