import { describe, expect, it } from 'vitest';
import { finalRegion, inRect, isolate, makeCloud, openingScene, rng } from '@/lib/isolation';

describe('arbre d’isolation de l’ouverture', () => {
  it('est déterministe', () => {
    const a = rng(42);
    const b = rng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(openingScene().cuts).toEqual(openingScene().cuts);
  });

  it('isole vraiment l’anomalie, en peu de découpes alternées', () => {
    const { points, anomaly, cuts } = openingScene();
    expect(cuts.length).toBeGreaterThanOrEqual(3);
    expect(cuts.length).toBeLessThanOrEqual(5);
    const region = finalRegion(cuts, anomaly);
    expect(inRect(anomaly, region)).toBe(true);
    expect(points.filter((p) => inRect(p, region))).toHaveLength(0);
    cuts.forEach((c, i) => expect(c.axis).toBe(i % 2 === 0 ? 'x' : 'y'));
  });

  it('un point au cœur du nuage demande plus de découpes que l’anomalie (principe de l’Isolation Forest)', () => {
    const { points, anomaly } = makeCloud(11);
    const inlier = points[0]!;
    const rest = points.slice(1);
    let inlierDepth = 0;
    let anomalyDepth = 0;
    for (let s = 1; s <= 40; s++) {
      inlierDepth += isolate(rest, inlier, s, 40).length;
      anomalyDepth += isolate(points, anomaly, s, 40).length;
    }
    expect(anomalyDepth).toBeLessThan(inlierDepth);
  });
});
