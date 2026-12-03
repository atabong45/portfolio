import { describe, expect, it } from 'vitest';
import { layoutPlan, wrap } from '@/lib/blueprint';
import { projectViews } from '@/lib/view';

describe('plans générés', () => {
  it('coupe le texte en lignes sans dépasser la largeur', () => {
    expect(wrap('Contrat YAML + BaseModule', 12)).toEqual(['Contrat YAML', '+ BaseModule']);
    expect(wrap('Supercalifragilistique', 8)[0]!.length).toBeLessThanOrEqual(8);
  });

  it('place les boîtes dans le cadre, une rangée par couche, sans chevauchement', () => {
    for (const p of projectViews('fr')) {
      for (const compact of [true, false]) {
        const plan = layoutPlan(
          p.layers.map((l) => ({ id: l.id, title: l.title, components: l.components.map((c) => c.name) })),
          compact ? { width: 640, compact } : { width: 820 },
        );
        expect(plan.rows).toHaveLength(p.layers.length);
        expect(plan.links).toHaveLength(Math.max(0, p.layers.length - 1));
        for (const row of plan.rows) {
          row.boxes.forEach((b, i) => {
            expect(b.x).toBeGreaterThanOrEqual(0);
            expect(b.x + b.w).toBeLessThanOrEqual(plan.width + 0.01);
            expect(b.y + b.h).toBeLessThanOrEqual(plan.height);
            const next = row.boxes[i + 1];
            if (next) expect(next.x).toBeGreaterThanOrEqual(b.x + b.w);
          });
        }
      }
    }
  });
});
