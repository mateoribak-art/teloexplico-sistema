import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { feature } from "topojson-client";
import { geoEquirectangular, geoPath } from "d3-geo";
import mundo from "world-atlas/countries-50m.json";

// Globo terráqueo con geografía real (Natural Earth): la vista gira hasta cada ciudad, un meridiano dorado
// marca dónde es medianoche y en cada ciudad estallan fuegos artificiales. Malvinas pintadas con Argentina.

export type LonLat = [number, number];
export const RADIO_GLOBO = 2.2;

export type CiudadGlobo = {
  lonlat: LonLat;
  color: string;
  /** 0→1: aparece el pin */
  v: number;
  /** frame en que empiezan los fuegos (repiten cada 30 cuadros mientras `fuegos` sea true) */
  desde: number;
  fuegos: boolean;
};

export type EstadoGlobo = {
  frame: number;
  /** longitud y latitud que quedan mirando a la cámara */
  lon: number;
  lat: number;
  /** longitud del meridiano de medianoche y su opacidad */
  medianoche: number;
  lineaV: number;
  ciudades: CiudadGlobo[];
};

const PAISES = (feature(mundo as any, (mundo as any).objects.countries) as any).features as any[];
const ARG = ["Argentina", "Falkland Is.", "S. Geo. and the Is."];

const crearTextura = () => {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#123a6e";
  g.fillRect(0, 0, 2048, 1024);
  const proy = geoEquirectangular()
    .scale(2048 / (2 * Math.PI))
    .translate([1024, 512]);
  const camino = geoPath(proy, g);
  for (const p of PAISES) {
    g.beginPath();
    camino(p);
    g.fillStyle = ARG.includes(p.properties.name) ? "#6ec6ff" : "#6f9459";
    g.fill();
    g.lineWidth = 1.4;
    g.strokeStyle = "rgba(255,255,255,0.45)";
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const rad = Math.PI / 180;
const enGlobo = ([lon, lat]: LonLat, r = RADIO_GLOBO) =>
  new THREE.Vector3(r * Math.cos(lat * rad) * Math.cos(lon * rad), r * Math.sin(lat * rad), -r * Math.cos(lat * rad) * Math.sin(lon * rad));

const Fuegos: React.FC<{ frame: number; desde: number; color: string; semilla: string }> = ({ frame, desde, color, semilla }) => {
  const t = frame - desde;
  if (t < 0) return null;
  return (
    <>
      {[0, 1, 2].map((tanda) => {
        const u = ((t - tanda * 10) % 34) / 30;
        if (t - tanda * 10 < 0 || u > 1) return null;
        const cx = (random(`${semilla}x${tanda}`) - 0.5) * 0.5;
        const cy = (random(`${semilla}y${tanda}`) - 0.5) * 0.5;
        return (
          <group key={tanda} position={[cx, cy, 0.45 + tanda * 0.12]}>
            {Array.from({ length: 22 }, (_, i) => {
              const a = (i / 22) * Math.PI * 2 + tanda;
              const rr = (0.12 + 0.42 * (1 - Math.pow(1 - u, 3))) * (i % 2 ? 1 : 0.65);
              return (
                <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a) * rr - u * u * 0.12, 0]} scale={1 - u * 0.8}>
                  <sphereGeometry args={[0.04, 8, 8]} />
                  <meshBasicMaterial color={i % 3 === 0 ? "#ffffff" : color} toneMapped={false} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </>
  );
};

export const GloboHoras: React.FC<{ e: EstadoGlobo }> = ({ e }) => {
  const tex = useMemo(crearTextura, []);
  const linea = useMemo(() => {
    const pts = Array.from({ length: 41 }, (_, i) => enGlobo([0, -80 + i * 4], RADIO_GLOBO * 1.012));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.03, 8, false);
  }, []);
  return (
    <group rotation={[e.lat * rad, 0, 0]}>
      <group rotation={[0, -Math.PI / 2 - e.lon * rad, 0]}>
        <mesh>
          <sphereGeometry args={[RADIO_GLOBO, 96, 96]} />
          <meshStandardMaterial map={tex} roughness={0.75} metalness={0} envMapIntensity={0.45} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.14} />
        </mesh>
        <mesh scale={1.04}>
          <sphereGeometry args={[RADIO_GLOBO, 48, 48]} />
          <meshBasicMaterial color="#7fb6ff" transparent opacity={0.16} depthWrite={false} side={THREE.BackSide} />
        </mesh>
        {e.lineaV > 0.01 && (
          <group rotation={[0, e.medianoche * rad, 0]}>
            <mesh geometry={linea}>
              <meshBasicMaterial color="#ffc53d" transparent opacity={e.lineaV} toneMapped={false} />
            </mesh>
          </group>
        )}
        {e.ciudades.map((c, i) => {
          if (c.v <= 0) return null;
          const p = enGlobo(c.lonlat);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize());
          return (
            <group key={i} position={p} quaternion={q}>
              <group scale={c.v}>
                <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.025, 0.01, 0.36, 10]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0, 0, 0.4]}>
                  <sphereGeometry args={[0.11, 24, 24]} />
                  <meshStandardMaterial color={c.color} emissive={c.color} emissiveIntensity={0.55} />
                </mesh>
              </group>
              {c.fuegos && <Fuegos frame={e.frame} desde={c.desde} color={c.color} semilla={`f${i}`} />}
            </group>
          );
        })}
      </group>
    </group>
  );
};
