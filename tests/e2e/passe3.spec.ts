import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const visibleCards = (page: import('@playwright/test').Page) => page.locator('.project-grid > li[data-flip-id]:visible');

test.describe('accueil allégé (composants serveur)', () => {
  test('six cartes visibles, le reste dans l’index, sans JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/voir/ia');
    await expect(visibleCards(page)).toHaveCount(6);
    // La lecture « sous l'angle IA » est affichée par CSS à partir de data-facet, sans état React.
    await expect(page.locator('[data-flip-id="makora"] .card-reading:visible')).toContainText('Lu sous l’angle IA');
    await expect(page.locator('[data-flip-id="makora"] .card-reading:visible')).toHaveCount(1);
    await expect(page.locator('.band[data-f="ia"] .band-principle')).toBeVisible();
    await ctx.close();
  });

  test('changer de facette réordonne le DOM et change la lecture affichée', async ({ page }) => {
    await page.goto('/');
    await expect(visibleCards(page)).toHaveCount(6);
    await page.locator('.selector a[data-facet-link="devops"]').click();
    await expect(page).toHaveURL(/\/voir\/devops$/);
    const order = await page.locator('.project-grid > li[data-flip-id]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.flipId));
    expect(order.slice(0, 3)).toEqual(['agt-assist', 'assistant-support-rag', 'ce-site']);
    await expect(visibleCards(page)).toHaveCount(6);
    await expect(page.locator('[data-flip-id="agt-assist"] .card-reading:visible')).toContainText('IPv6');
    await expect(page.locator('[data-flip-id="agt-assist"] .card-reading:visible')).toHaveCount(1);
    // Le DOM de l'ordre sert aussi la navigation au clavier : l'ordre visuel et l'ordre de lecture sont identiques.
    const ranks = await page.locator('.project-grid > li[data-flip-id]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.rank));
    expect(ranks.slice(0, 4)).toEqual(['0', '1', '2', '3']);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.locator('.project-grid > li[data-flip-id]').first().getAttribute('data-flip-id')).toBe('makora');
  });

  test('« Comment je conçois » : six étapes, chacune reliée à un projet', async ({ page }) => {
    await page.goto('/');
    const steps = page.locator('#methode .method-step');
    await expect(steps).toHaveCount(6);
    await expect(steps.first()).toContainText('Comprendre le métier');
    await steps.nth(5).getByRole('link', { name: /AGT-Assist/ }).click();
    await expect(page).toHaveURL(/\/projets\/agt-assist$/);
  });

  test('données structurées Person sur l’accueil', async ({ page }) => {
    await page.goto('/');
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(ld!);
    expect(data['@type']).toBe('Person');
    expect(data.name).toBe('Stéphane Atabong');
    expect(data.hasCredential).toHaveLength(2);
  });
});

test.describe('fiches projet rédigées', () => {
  test('MAKORA : problème, travail, décisions, résultats, limites', async ({ page }) => {
    await page.goto('/projets/makora');
    for (const h of ['Le problème', 'Ce que j’ai fait', 'Décisions clés', 'Résultats', 'Limites']) await expect(page.getByRole('heading', { name: h, level: 2 })).toBeVisible();
    await expect(page.locator('.decision')).toHaveCount(5);
    await expect(page.locator('.proj-body')).toContainText('2,18 %');
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(ld['@type']).toBe('CreativeWork');
  });

  test('un projet sans date n’affiche pas de période vide', async ({ page }) => {
    await page.goto('/projets/imgproc');
    await expect(page.locator('.project-head .coord')).not.toContainText('undefined');
    await expect(page.locator('.project-head .coord')).toHaveText(/^B · 01 · Personnel$/);
  });

  test('les 18 fiches existent dans les deux langues avec leurs sections', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const urls = [...sitemap.matchAll(/<loc>[^<]*?(\/(?:en\/projects|projets)\/[a-z0-9-]+)<\/loc>/g)].map((m) => m[1]!);
    expect(urls.length).toBe(36);
    for (const u of urls) {
      const html = await (await request.get(u)).text();
      expect(html, u).toContain('proj-block');
    }
  });

  for (const path of ['/projets/unity', '/en/projects/odoo-migration-auditor', '/projets/imgproc', '/en/projects/classification-trafic-reseau', '/projets/agence-voyage']) {
    test(`accessibilité ${path}`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('tier', 'l'));
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }
});

test('l’index des projets se filtre par angle', async ({ page }) => {
  await page.goto('/projets');
  const cards = page.locator('.projects-index > li:visible');
  await expect(cards).toHaveCount(18);
  await page.getByRole('button', { name: 'Front-end' }).click();
  const n = await cards.count();
  expect(n).toBeGreaterThanOrEqual(5);
  expect(n).toBeLessThan(18);
  await page.getByRole('button', { name: 'Tous' }).click();
  await expect(cards).toHaveCount(18);
});

test('les images de partage sont des PNG 1200 × 630', async ({ request }) => {
  for (const u of ['/fr/opengraph-image', '/fr/voir/ia/opengraph-image', '/fr/projets/makora/opengraph-image']) {
    const r = await request.get(u);
    expect(r.status(), u).toBe(200);
    expect(r.headers()['content-type']).toContain('image/png');
    const buf = await r.body();
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
  }
});

test('la lecture rapide tient sur deux pages A4 à l’impression', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'page.pdf() n’existe que dans Chromium');
  await page.goto('/lecture');
  const pdf = await page.pdf({ format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' }, printBackground: false });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBeLessThanOrEqual(2);
});
