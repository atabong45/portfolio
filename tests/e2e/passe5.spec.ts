import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Revue finale (passe 5) : référencement, accessibilité et mise en page sur toutes les pages du plan du site. */
async function sitemapPaths(request: import('@playwright/test').APIRequestContext): Promise<string[]> {
  const xml = await (await request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
}

test('le plan du site contient les 54 pages attendues, FR et EN', async ({ request }) => {
  const paths = await sitemapPaths(request);
  expect(paths).toHaveLength(54);
  expect(paths.filter((p) => p.startsWith('/en')).length).toBe(27);
});

test('référencement : titre, description, canonique, image de partage, un seul h1, hreflang, descriptions uniques', async ({ request }) => {
  const paths = await sitemapPaths(request);
  const descriptions = new Map<string, string>();
  const problems: string[] = [];
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (!title || title.length > 70) problems.push(`${path} : titre ${title?.length ?? 'absent'}`);
    if (!desc || desc.length < 60 || desc.length > 165) problems.push(`${path} : description ${desc?.length ?? 'absente'}`);
    if (!canonical || new URL(canonical).pathname.replace(/\/$/, '') !== (path === '/' ? '' : path.replace(/\/$/, ''))) problems.push(`${path} : canonique ${canonical}`);
    if (!/<meta property="og:image" content="[^"]+"/.test(html)) problems.push(`${path} : pas d’image de partage`);
    if ((html.match(/<h1[ >]/g) ?? []).length !== 1) problems.push(`${path} : h1`);
    if (!/hrefLang|hreflang/i.test(html)) problems.push(`${path} : hreflang`);
    if (/<img(?![^>]*\balt=)[^>]*>/.test(html)) problems.push(`${path} : image sans alt`);
    if (desc) {
      const key = `${path.startsWith('/en') ? 'en' : 'fr'}|${desc}`;
      if (descriptions.has(key)) problems.push(`${path} : description identique à ${descriptions.get(key)}`);
      descriptions.set(key, path);
    }
  }
  expect(problems).toEqual([]);
});

test('accessibilité : axe sur chaque page du plan du site (AA, contrastes compris)', async ({ page, request, browserName }) => {
  test.skip(browserName !== 'chromium', 'axe sur toutes les pages : Chromium seulement (WebKit couvre déjà les pages clés)');
  test.setTimeout(240_000);
  const problems: string[] = [];
  for (const path of await sitemapPaths(request)) {
    await page.goto(path);
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    for (const v of res.violations) problems.push(`${path} : ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
  }
  expect(problems).toEqual([]);
});

test('mise en page : aucun défilement horizontal à 360 px', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  const problems: string[] = [];
  for (const path of ['/', '/voir/securite', '/projets', '/projets/makora', '/lecture', '/mentions', '/en', '/en/projects/agt-assist']) {
    await page.goto(path);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 1) problems.push(`${path} : ${over}px de trop`);
  }
  expect(problems).toEqual([]);
  await ctx.close();
});

test('clavier : lien d’évitement en premier, lanceur de l’assistant atteignable, panneau fermé par Échap', async ({ page }) => {
  await page.goto('/projets');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  let reached = false;
  for (let i = 0; i < 120 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => document.activeElement?.classList.contains('assistant-launcher') ?? false);
  }
  expect(reached).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
