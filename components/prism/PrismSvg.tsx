'use client';

import { useEffect, useRef, useState } from 'react';
import type { FacetId } from '@/content/schema';
import type { PrismFacet } from './PrismScene';

type Props = {
  facets: PrismFacet[];
  active: FacetId | null;
  onSelect: (id: FacetId) => void;
  hidden?: boolean;
};

const CX = 250;
const TOP = 95;
const H = 230;
const R = 100;
const SQUASH = 0.2;
const BEAM_Y = TOP + H / 2;

/**
 * Prisme du niveau « léger » : SVG statique, sans WebGL (conception 5.2).
 * Trois faces visibles (gauche, avant, droite), faisceaux en dégradés, rotation suggérée par une animation CSS.
 */
export function PrismSvg({ facets, active, onSelect, hidden }: Props) {
  const [turning, setTurning] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setTurning(true);
    const id = window.setTimeout(() => setTurning(false), 520);
    return () => window.clearTimeout(id);
  }, [active]);

  const byFace = (face: number) => facets.find((f) => f.face === ((face % 6) + 6) % 6)!;
  const frontFace = facets.find((f) => f.id === active)?.face ?? 0;
  const front = active ? byFace(frontFace) : null;
  const left = byFace(frontFace - 1);
  const right = byFace(frontFace + 1);

  // Sommets du dessus (perspective simple : profondeur écrasée).
  const top = (x: number, z: number) => `${CX + x},${TOP - z * SQUASH}`;
  const cap = [top(-R, 0), top(-R / 2, 86.6), top(R / 2, 86.6), top(R, 0), top(R / 2, -86.6), top(-R / 2, -86.6)].join(' ');
  const yFront = (x: number) => (Math.abs(x) === R ? 0 : 86.6) * SQUASH;

  const spectrum = [...facets].sort((a, b) => a.spectrum - b.spectrum);

  return (
    <svg
      className={`prism-svg${turning ? ' turning' : ''}`}
      viewBox="0 0 600 420"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      style={{ opacity: hidden ? 0 : 1, transition: 'opacity 0.8s ease', pointerEvents: hidden ? 'none' : undefined }}
    >
      <defs>
        <linearGradient id="beam-in" x1="0" x2="1">
          <stop offset="0" stopColor="#ece8e1" stopOpacity="0" />
          <stop offset="1" stopColor="#ece8e1" stopOpacity="0.85" />
        </linearGradient>
        {spectrum.map((f) => (
          <linearGradient key={f.id} id={`beam-${f.id}`} x1="0" x2="1">
            <stop offset="0" style={{ stopColor: f.color }} stopOpacity="0.95" />
            <stop offset="1" style={{ stopColor: f.color }} stopOpacity="0" />
          </linearGradient>
        ))}
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="#ece8e1" stopOpacity="0.02" />
          <stop offset="0.5" stopColor="#ece8e1" stopOpacity="0.09" />
          <stop offset="1" stopColor="#ece8e1" stopOpacity="0.03" />
        </linearGradient>
      </defs>

      {/* Faisceau entrant */}
      <polygon points={`0,${BEAM_Y - 3} ${CX - 75},${BEAM_Y - 2} ${CX - 75},${BEAM_Y + 2} 0,${BEAM_Y + 3}`} fill="url(#beam-in)" />

      {/* Faisceaux sortants */}
      {spectrum.map((f) => {
        const isActive = f.id === active;
        const spreadY = (f.spectrum - 2.5) * 30;
        const len = active ? (isActive ? 600 : 470) : 520;
        const opacity = active ? (isActive ? 1 : 0.18) : 0.5;
        return (
          <polygon
            key={f.id}
            className="beam"
            opacity={opacity}
            points={`${CX + 70},${BEAM_Y - 1.5} ${len},${BEAM_Y + spreadY - 9} ${len},${BEAM_Y + spreadY + 9} ${CX + 70},${BEAM_Y + 1.5}`}
            fill={`url(#beam-${f.id})`}
          />
        );
      })}

      <g className="faces" stroke="#ece8e1" strokeOpacity="0.75" strokeWidth="1">
        {/* Face gauche */}
        <g className="face-btn" onClick={() => onSelect(left.id)}>
          <polygon
            points={`${CX - R},${TOP + yFront(R)} ${CX - R / 2},${TOP + yFront(R / 2)} ${CX - R / 2},${TOP + H + yFront(R / 2)} ${CX - R},${TOP + H}`}
            fill="url(#glass)"
          />
          <text x={CX - 75} y={TOP + H - 16} fill="#ece8e1" fillOpacity="0.45" stroke="none" fontSize="6.5" textAnchor="middle" className="mono">
            {left.label}
          </text>
        </g>
        {/* Face avant */}
        <polygon
          points={`${CX - R / 2},${TOP + yFront(R / 2)} ${CX + R / 2},${TOP + yFront(R / 2)} ${CX + R / 2},${TOP + H + yFront(R / 2)} ${CX - R / 2},${TOP + H + yFront(R / 2)}`}
          fill="url(#glass)"
          strokeOpacity="0.95"
        />
        {front && (
          <text x={CX} y={TOP + H - 2} fill="#ece8e1" stroke="none" fontSize="12" textAnchor="middle" className="mono">
            {front.label}
          </text>
        )}
        {/* Face droite */}
        <g className="face-btn" onClick={() => onSelect(right.id)}>
          <polygon
            points={`${CX + R / 2},${TOP + yFront(R / 2)} ${CX + R},${TOP + yFront(R)} ${CX + R},${TOP + H} ${CX + R / 2},${TOP + H + yFront(R / 2)}`}
            fill="url(#glass)"
          />
          <text x={CX + 75} y={TOP + H - 16} fill="#ece8e1" fillOpacity="0.45" stroke="none" fontSize="6.5" textAnchor="middle" className="mono">
            {right.label}
          </text>
        </g>
        {/* Dessus */}
        <polygon points={cap} fill="#ece8e1" fillOpacity="0.04" />
      </g>
    </svg>
  );
}
