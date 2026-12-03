/**
 * Arbre d'isolation minimal pour l'ouverture (conception 5.1) : on isole un point par des découpes successives,
 * alternativement verticales et horizontales, à des valeurs tirées au hasard entre les bornes des points restants.
 * Une anomalie s'isole en peu de découpes : c'est le principe de l'Isolation Forest.
 */

export type Point = { x: number; y: number };
export type Rect = { x0: number; y0: number; x1: number; y1: number };
export type Cut = { axis: 'x' | 'y'; value: number; region: Rect };

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(r: () => number): number {
  const u = Math.max(r(), 1e-9);
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Nuage de données : trois amas gaussiens dans [0,1]², plus une anomalie à l'écart. */
export function makeCloud(seed: number, n = 600): { points: Point[]; anomaly: Point } {
  const r = rng(seed);
  const centers = [
    { x: 0.32, y: 0.42, s: 0.085 },
    { x: 0.62, y: 0.58, s: 0.075 },
    { x: 0.45, y: 0.72, s: 0.06 },
  ];
  const points: Point[] = [];
  while (points.length < n) {
    const c = centers[points.length % centers.length]!;
    const p = { x: c.x + gaussian(r) * c.s, y: c.y + gaussian(r) * c.s };
    if (p.x > 0.04 && p.x < 0.96 && p.y > 0.06 && p.y < 0.94) points.push(p);
  }
  const anomaly = { x: 0.8 + r() * 0.08, y: 0.2 + r() * 0.1 };
  return { points, anomaly };
}

/** Chemin d'isolation de l'anomalie : liste des découpes jusqu'à ce qu'elle soit seule dans sa région. */
export function isolate(points: Point[], anomaly: Point, seed: number, maxDepth = 12): Cut[] {
  const r = rng(seed);
  let region: Rect = { x0: 0, y0: 0, x1: 1, y1: 1 };
  let rest = points.slice();
  const cuts: Cut[] = [];
  let axis: 'x' | 'y' = 'x';
  while (rest.length > 0 && cuts.length < maxDepth) {
    const all = [...rest, anomaly];
    const vals = all.map((p) => p[axis]);
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    if (hi - lo < 1e-9) break;
    const value = lo + r() * (hi - lo);
    cuts.push({ axis, value, region: { ...region } });
    const anomalyLow = anomaly[axis] < value;
    rest = rest.filter((p) => p[axis] < value === anomalyLow);
    region =
      axis === 'x'
        ? anomalyLow
          ? { ...region, x1: value }
          : { ...region, x0: value }
        : anomalyLow
          ? { ...region, y1: value }
          : { ...region, y0: value };
    axis = axis === 'x' ? 'y' : 'x';
  }
  return cuts;
}

/**
 * Cherche une graine qui donne une isolation courte (lisible en ~1,2 s) et réussie.
 * Déterministe : la même scène à chaque visite.
 */
export function openingScene(): { points: Point[]; anomaly: Point; cuts: Cut[]; seed: number } {
  for (let seed = 7; seed < 500; seed++) {
    const { points, anomaly } = makeCloud(seed);
    const cuts = isolate(points, anomaly, seed * 31 + 1);
    const last = cuts.at(-1);
    if (!last) continue;
    const alone = points.every((p) => !inRect(p, finalRegion(cuts, anomaly)));
    if (alone && cuts.length >= 3 && cuts.length <= 5) return { points, anomaly, cuts, seed };
  }
  const { points, anomaly } = makeCloud(7);
  return { points, anomaly, cuts: isolate(points, anomaly, 218), seed: 7 };
}

export function inRect(p: Point, r: Rect): boolean {
  return p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
}

/** Région finale qui ne contient plus que l'anomalie. */
export function finalRegion(cuts: Cut[], anomaly: Point): Rect {
  const last = cuts.at(-1);
  if (!last) return { x0: 0, y0: 0, x1: 1, y1: 1 };
  const { region, axis, value } = last;
  if (axis === 'x') return anomaly.x < value ? { ...region, x1: value } : { ...region, x0: value };
  return anomaly.y < value ? { ...region, y1: value } : { ...region, y0: value };
}
