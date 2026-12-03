import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('fiche projet sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('la vue éclatée et l’architecture en texte sont lisibles', async ({ page }) => {
    await page.goto('/projets/makora');
    await expect(page.locator('h1')).toHaveText('MAKORA');
    const plates = page.locator('.plate');
    await expect(plates).toHaveCount(6);
    await expect(plates.first()).toContainText('Interface');
    await expect(page.locator('.arch-text')).toContainText('Deep Isolation Forest');
    // Sans JS, toutes les lectures « sous l'angle » restent affichées.
    await expect(page.locator('.reading-panel:visible')).toHaveCount(5);
  });
});

test('la radiographie se bascule au bouton, à la touche R et s’éteint avec Échap', async ({ page }) => {
  await page.goto('/projets/makora');
  const toggle = page.locator('.site-header .xray-toggle:visible').first();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('r');
  await expect(page.locator('html')).toHaveClass(/xray-on/);
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveClass(/xray-on/);
  await toggle.click();
  await expect(page.locator('html')).toHaveClass(/xray-on/);
  // La couche plan est inerte et cachée aux lecteurs d'écran.
  await expect(page.locator('.figure-frame .xray-plan')).toHaveAttribute('inert', '');
});

test('les onglets « Lu sous l’angle » s’ouvrent sur la dernière facette vue', async ({ page }) => {
  await page.goto('/voir/securite');
  await page.waitForFunction(() => sessionStorage.getItem('lastFacet') === 'securite');
  await page.goto('/projets/makora');
  await expect(page.getByRole('tab', { name: 'Sécurité' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Back-end' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('117');
});

test('les cartes de l’accueil mènent aux fiches', async ({ page }) => {
  await page.goto('/voir/ia');
  await page.locator('[data-flip-id="makora"] .card-title a').click();
  await expect(page).toHaveURL(/\/projets\/makora$/);
  await expect(page.locator('.nav a[hreflang="en"]')).toHaveAttribute('href', '/en/projects/makora');
});

test.describe('ouverture « anomalie isolée »', () => {
  test('joue une fois par session et se passe d’une touche', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-opening', /full|short/);
    await expect(page.locator('.opening-skip')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveAttribute('data-opening', /.+/);
    await page.reload();
    await expect(page.locator('html')).not.toHaveAttribute('data-opening', /.+/);
  });

  test('se termine seule en moins de 4,5 s', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute('data-opening', /.+/, { timeout: 4500 });
  });

  test('n’existe pas en mouvement réduit ni sur les autres pages', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute('data-opening', /.+/);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/projets/makora');
    await expect(page.locator('html')).not.toHaveAttribute('data-opening', /.+/);
  });
});

for (const path of ['/projets/makora', '/en/projects/agt-assist']) {
  test(`accessibilité ${path}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('tier', 'l'));
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}
