/**
 * Mise en page automatique des plans techniques (conception 5.4) : à partir des couches d'un projet,
 * produit des boîtes et des liaisons en coordonnées SVG. Fonction pure, sans DOM : utilisable au build.
 */

export type PlanLayerInput = { id: string; title: string; components: string[] };

export type PlanBox = { x: number; y: number; w: number; h: number; lines: string[] };
export type PlanRow = { id: string; title: string; index: number; y: number; h: number; boxes: PlanBox[] };
export type PlanLink = { x: number; y1: number; y2: number };
export type Plan = { width: number; height: number; rows: PlanRow[]; links: PlanLink[]; label: string };

const CHAR_W = 6.4; // largeur moyenne d'un caractère mono à 11 px
const LINE_H = 13;

export function wrap(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars || !cur) cur = next;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  // Une ligne trop longue (mot unique) est tronquée proprement.
  return lines.map((l) => (l.length > maxChars ? `${l.slice(0, Math.max(1, maxChars - 1))}…` : l));
}

export function layoutPlan(
  layers: PlanLayerInput[],
  opts: { width?: number; compact?: boolean; label?: string } = {},
): Plan {
  const width = opts.width ?? 800;
  const compact = !!opts.compact;
  const labelW = compact ? 96 : 140;
  const pad = compact ? 14 : 20;
  const gap = compact ? 8 : 12;
  const rowGap = compact ? 20 : 30;
  const top = compact ? 16 : 28;
  const maxBoxW = compact ? 150 : 190;

  const rows: PlanRow[] = [];
  const links: PlanLink[] = [];
  let y = top;

  layers.forEach((layer, index) => {
    const n = Math.max(layer.components.length, 1);
    const avail = width - labelW - pad * 2;
    const boxW = Math.min(maxBoxW, (avail - gap * (n - 1)) / n);
    const maxChars = Math.max(6, Math.floor((boxW - 14) / CHAR_W));
    const wrapped = layer.components.map((c) => wrap(c, maxChars).slice(0, 2));
    const linesMax = Math.max(1, ...wrapped.map((l) => l.length));
    const boxH = 16 + linesMax * LINE_H;
    const used = n * boxW + gap * (n - 1);
    const x0 = labelW + pad + (avail - used) / 2;
    const boxes: PlanBox[] = wrapped.map((lines, i) => ({ x: x0 + i * (boxW + gap), y, w: boxW, h: boxH, lines }));
    rows.push({ id: layer.id, title: layer.title, index, y, h: boxH, boxes });
    if (index > 0) {
      const prev = rows[index - 1]!;
      links.push({ x: labelW + pad + avail / 2, y1: prev.y + prev.h, y2: y });
    }
    y += boxH + rowGap;
  });

  return { width, height: y - rowGap + top, rows, links, label: opts.label ?? '' };
}
