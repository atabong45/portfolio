import type { Plan } from '@/lib/blueprint';

/**
 * Plan technique en SVG (traits bleus sur fond bleu « plan »). Composant pur, sans état :
 * rendu côté serveur ou client à partir d'un Plan calculé par lib/blueprint.ts. Décoratif (aria-hidden) :
 * la même information existe en texte dans la fiche projet.
 */
export function Blueprint({ plan, title, className }: { plan: Plan; title?: string; className?: string }) {
  const { width, height, rows, links } = plan;
  const labelX = 14;
  return (
    <svg
      className={`blueprint ${className ?? ''}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="bp-grid-s" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" stroke="var(--color-bp-line)" strokeOpacity="0.1" strokeWidth="0.5" />
        </pattern>
        <pattern id="bp-grid" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="url(#bp-grid-s)" />
          <path d="M50 0H0V50" fill="none" stroke="var(--color-bp-line)" strokeOpacity="0.22" strokeWidth="0.6" />
        </pattern>
        <marker id="bp-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L8 4L0 8z" fill="var(--color-bp-line)" />
        </marker>
      </defs>
      <rect width={width} height={height} fill="var(--color-bp-bg)" />
      <rect width={width} height={height} fill="url(#bp-grid)" />

      {links.map((l, i) => (
        <line
          key={i}
          x1={l.x}
          x2={l.x}
          y1={l.y1 + 2}
          y2={l.y2 - 3}
          stroke="var(--color-bp-line)"
          strokeWidth="1"
          strokeDasharray="3 3"
          markerEnd="url(#bp-arrow)"
        />
      ))}

      {rows.map((row) => (
        <g key={row.id}>
          <text x={labelX} y={row.y + 12} className="bp-index">
            {String(row.index + 1).padStart(2, '0')}
          </text>
          <text x={labelX} y={row.y + 27} className="bp-label">
            {row.title.toUpperCase()}
          </text>
          <line
            x1={labelX}
            x2={(row.boxes[0]?.x ?? labelX + 80) - 8}
            y1={row.y + row.h / 2 + 10}
            y2={row.y + row.h / 2 + 10}
            stroke="var(--color-bp-line)"
            strokeOpacity="0.35"
            strokeWidth="0.75"
          />
          {row.boxes.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="var(--color-bp-bg)" stroke="var(--color-bp-line)" strokeWidth="1" />
              <path
                d={`M${b.x} ${b.y + 6}V${b.y}H${b.x + 6}M${b.x + b.w - 6} ${b.y + b.h}H${b.x + b.w}V${b.y + b.h - 6}`}
                stroke="var(--color-bp-text)"
                strokeWidth="1.5"
                fill="none"
              />
              {b.lines.map((line, k) => (
                <text key={k} x={b.x + 8} y={b.y + 18 + k * 13} className="bp-text">
                  {line}
                </text>
              ))}
            </g>
          ))}
        </g>
      ))}

      {title && (
        <g>
          <rect x={width - 210} y={height - 26} width={200} height={18} fill="none" stroke="var(--color-bp-line)" strokeOpacity="0.6" strokeWidth="0.75" />
          <text x={width - 202} y={height - 13} className="bp-index">
            {title.toUpperCase()}
          </text>
        </g>
      )}
    </svg>
  );
}
