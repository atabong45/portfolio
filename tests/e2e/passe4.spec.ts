import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page) => {
  await page.getByRole('button', { name: /(assistant du portfolio|portfolio assistant)/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
};

const reply = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });

test.describe('API de l’assistant', () => {
  test('le mode dépend du pays ; le pays inconnu vaut « préécrit »', async ({ request }) => {
    expect(await (await request.get('/api/assistant/mode')).json()).toEqual({ mode: 'preset' });
    expect(await (await request.get('/api/assistant/mode', { headers: { 'x-vercel-ip-country': 'FR' } })).json()).toEqual({ mode: 'preset' });
    expect(await (await request.get('/api/assistant/mode', { headers: { 'x-vercel-ip-country': 'CM' } })).json()).toEqual({ mode: 'live' });
    const res = await request.get('/api/assistant/mode');
    expect(res.headers()['cache-control']).toMatch(/no-store/);
  });

  test('le POST applique la même règle côté serveur', async ({ request }) => {
    const data = { locale: 'fr', message: 'Bonjour', history: [] };
    expect(await (await request.post('/api/assistant', { data })).json()).toEqual({ kind: 'preset' });
    expect(await (await request.post('/api/assistant', { data, headers: { 'x-vercel-ip-country': 'DE' } })).json()).toEqual({ kind: 'preset' });
  });

  test('clé absente : repli lisible, jamais d’erreur serveur', async ({ request }) => {
    const res = await request.post('/api/assistant', {
      data: { locale: 'en', message: 'Hello', history: [] },
      headers: { 'x-vercel-ip-country': 'CM', 'x-forwarded-for': '203.0.113.7' },
    });
    expect(res.status()).toBe(200);
    const j = await res.json();
    expect(j).toMatchObject({ kind: 'fallback', reason: 'error' });
    expect(j.text).toContain('stephaneatabong45@gmail.com');
  });

  test('entrées invalides ou trop grosses : 400 et 413', async ({ request }) => {
    expect((await request.post('/api/assistant', { data: { locale: 'fr', message: '' } })).status()).toBe(400);
    expect((await request.post('/api/assistant', { data: 'pas du json', headers: { 'content-type': 'application/json' } })).status()).toBe(400);
    expect((await request.post('/api/assistant', { data: { locale: 'fr', message: 'x', history: [], pad: 'y'.repeat(9000) } })).status()).toBe(413);
  });
});

test.describe('interface de l’assistant', () => {
  test('mode préécrit : questions suggérées, réponse et actions, aucun champ libre', async ({ page }) => {
    await page.goto('/');
    await open(page);
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.getByText('Pour une autre question, écrivez à Stéphane')).toBeVisible();
    await page.getByRole('button', { name: 'Quel est son projet le plus abouti ?' }).click();
    const log = page.locator('.assistant-log');
    await expect(log).toContainText('MAKORA');
    await expect(log.getByRole('link', { name: 'Ouvrir MAKORA' })).toHaveAttribute('href', '/projets/makora');
    await expect(log.getByRole('button', { name: 'Activer la radiographie' })).toBeVisible();
    // La question posée disparaît des suggestions.
    await expect(page.locator('.assistant-suggest').getByRole('button', { name: 'Quel est son projet le plus abouti ?' })).toHaveCount(0);
    await log.getByRole('button', { name: 'Activer la radiographie' }).click();
    await expect(page.locator('html')).toHaveClass(/xray-on/);
  });

  test('l’action « Voir sous l’angle » change la facette sans recharger', async ({ page }) => {
    await page.goto('/');
    await open(page);
    await page.getByRole('button', { name: 'Que sait-il faire en IA ?' }).click();
    await page.locator('.assistant-log').getByRole('link', { name: /Voir sous l’angle IA/ }).click();
    await expect(page).toHaveURL(/\/voir\/ia$/);
  });

  test('version anglaise', async ({ page }) => {
    await page.goto('/en');
    await open(page);
    await page.getByRole('button', { name: 'How can I contact him?' }).click();
    await expect(page.locator('.assistant-log')).toContainText('stephaneatabong45@gmail.com');
  });

  test('Échap ferme, le focus revient au lanceur', async ({ page }) => {
    await page.goto('/');
    await open(page);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /(assistant du portfolio|portfolio assistant)/i })).toBeFocused();
  });

  test('mode direct (réponses simulées) : saisie, réponse, action, question de suite', async ({ page }) => {
    await page.route('**/api/assistant/mode', (r) => r.fulfill(reply({ mode: 'live' })));
    let calls = 0;
    await page.route('**/api/assistant', async (r) => {
      calls++;
      const sent = r.request().postDataJSON();
      expect(sent).toMatchObject({ locale: 'fr', message: 'Quelle est sa stack ?' });
      await r.fulfill(
        reply({ kind: 'live', text: 'Python, TypeScript, Java et SQL.', known: true, actions: [{ type: 'setFacet', target: 'back-end' }, { type: 'openProject', target: 'inexistant' }], followUps: ['Et côté DevOps ?'] }),
      );
    });
    await page.goto('/');
    await open(page);
    const box = page.getByRole('textbox');
    await expect(box).toBeVisible();
    await box.fill('Quelle est sa stack ?');
    await page.getByRole('button', { name: 'Envoyer' }).click();
    const log = page.locator('.assistant-log');
    await expect(log).toContainText('Python, TypeScript, Java et SQL.');
    await expect(log.getByRole('link', { name: /Voir sous l’angle Back-end/ })).toBeVisible();
    // Une cible inconnue est ignorée : un seul bouton d'action.
    await expect(log.locator('.assistant-action')).toHaveCount(1);
    await expect(log.getByRole('button', { name: 'Et côté DevOps ?' })).toBeVisible();
    expect(calls).toBe(1);
  });

  test('mode direct : repli affiché, saisie limitée à 500 caractères', async ({ page }) => {
    await page.route('**/api/assistant/mode', (r) => r.fulfill(reply({ mode: 'live' })));
    await page.route('**/api/assistant', (r) => r.fulfill(reply({ kind: 'fallback', reason: 'error', text: 'Je ne peux pas répondre pour l’instant. Écrivez à Stéphane.' })));
    await page.goto('/');
    await open(page);
    const box = page.getByRole('textbox');
    await box.fill('a'.repeat(600));
    await expect(box).toHaveValue('a'.repeat(500));
    await box.fill('Bonjour');
    await page.getByRole('button', { name: 'Envoyer' }).click();
    await expect(page.locator('.assistant-log')).toContainText('Je ne peux pas répondre pour l’instant');
  });

  test('accessibilité du panneau ouvert (axe)', async ({ page }) => {
    await page.goto('/');
    await open(page);
    await page.getByRole('button', { name: 'Comment le contacter ?' }).click();
    const res = await new AxeBuilder({ page }).include('.assistant').analyze();
    expect(res.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });

  test('le site reste utilisable sans JavaScript (l’assistant est un plus)', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/lecture');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await ctx.close();
  });

  test('la page des mentions nomme le fournisseur du modèle, le chat n’en parle pas', async ({ page }) => {
    await page.goto('/mentions');
    await expect(page.locator('.prose')).toContainText('Gemini');
    await page.goto('/');
    await open(page);
    await expect(page.locator('.assistant-panel')).not.toContainText(/google|gemini/i);
  });
});

test.describe('décalage de mise en page', () => {
  test('/lecture reste sous 0,05 de CLS quand les polices arrivent tard', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'layout-shift : Chromium seulement');
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.route(/\.woff2/, async (r) => {
      await new Promise((x) => setTimeout(x, 700));
      await r.continue();
    });
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    for (const path of ['/lecture', '/en/quick-read']) {
      await page.goto(path);
      await page.waitForTimeout(1800);
      expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.05);
    }
    await ctx.close();
  });
});
