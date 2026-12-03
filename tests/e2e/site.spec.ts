import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const VIEWS = [
  { path: '/', lead: 'Lumière blanche' },
  { path: '/voir/ia', lead: 'IA' },
  { path: '/voir/architecture', lead: 'Architecture' },
  { path: '/voir/back-end', lead: 'Back-end' },
  { path: '/voir/front-end', lead: 'Front-end' },
  { path: '/voir/devops', lead: 'DevOps' },
  { path: '/voir/securite', lead: 'Sécurité' },
  { path: '/en/view/ai', lead: 'AI' },
];

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const v of VIEWS) {
    test(`la vue ${v.path} est lisible`, async ({ page }) => {
      await page.goto(v.path);
      await expect(page.locator('h1')).toContainText(/(conçois|design)/);
      await expect(page.locator('.hero-sub-lead')).toHaveText(v.lead);
      await expect(page.locator('.selector a[aria-current="page"]')).toContainText(v.lead);
      await expect(page.locator('[data-flip-id]').first()).toBeVisible();
    });
  }
});

test('changer de facette met à jour l’URL et l’ordre sans recharger', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 42));

  await page.locator('.selector a[data-facet-link="front-end"]').click();
  await expect(page).toHaveURL(/\/voir\/front-end$/);
  await expect(page).toHaveTitle(/Front-end/);
  await expect(page.locator('[data-flip-id]').first()).toHaveAttribute('data-flip-id', 'ce-site');

  await page.keyboard.press('1');
  await expect(page).toHaveURL(/\/voir\/ia$/);
  await page.keyboard.press('0');
  await expect(page).toHaveURL(/\/$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/voir\/ia$/);
  await expect(page.locator('.hero-sub-lead')).toHaveText('IA');

  expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(42);
  expect(errors).toEqual([]);
});

test('le niveau texte masque le prisme et garde le contenu', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tier', 't'));
  await page.goto('/voir/ia');
  await expect(page.locator('html')).toHaveAttribute('data-tier', 't');
  await expect(page.locator('.hero-stage')).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
});

test('le niveau léger affiche le prisme SVG sans WebGL', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tier', 'l'));
  await page.goto('/');
  await expect(page.locator('.prism-svg')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator('.hero-stage canvas')).toHaveCount(0);
});

test('le sélecteur de niveau change data-tier et le mémorise', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Texte' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-tier', 't');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tier', 't');
});

test('le lien de langue suit la facette', async ({ page }) => {
  await page.goto('/voir/securite');
  await expect(page.locator('.nav a[hreflang="en"]')).toHaveAttribute('href', '/en/view/security');
});

test('le CV et les en-têtes de sécurité', async ({ request }) => {
  const cv = await request.get('/cv', { maxRedirects: 0 });
  expect(cv.status()).toBe(307);
  expect(cv.headers()['location']).toContain('CV-Stephane-Atabong-FR.pdf');
  const home = await request.get('/');
  expect(home.headers()['x-content-type-options']).toBe('nosniff');
  expect(home.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect((await request.get('/favicon.ico')).status()).toBe(404);
});

for (const path of ['/', '/voir/securite', '/lecture', '/projets', '/en']) {
  test(`accessibilité ${path}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('tier', 'l'));
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}
