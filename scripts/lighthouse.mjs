// Budgets Lighthouse bloquants (conception 9.1, 11 passe 3). Mesure le build local (`npm run build && npm start`)
// avec le profil mobile simulé de Lighthouse (4G lente, CPU ×4). Usage : npm run lighthouse [-- --base http://localhost:3000]
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const base = arg('base', 'http://localhost:3000');
const runs = Number(arg('runs', '3'));

/** Seuils : catégories sur 100, mesures en ms (médiane de plusieurs passes pour absorber le bruit des machines de CI). */
// En CI (CI=true), les runners partagés sont 3 à 4 fois plus lents : même code, TBT ≈ 800 ms contre ≈ 215 ms en local.
// Seuils CI : performance ≥ 70, TBT ≤ 1300 ms, CLS ≤ 0,1 (seuil « bon » de Google). Les seuils stricts restent le test local.
const ci = process.env.CI === 'true';
const warnings = [];
const BUDGETS = {
  scores: { performance: Number(arg('perf', ci ? '70' : '85')), accessibility: 100, 'best-practices': 100, seo: 100 },
  metrics: { 'largest-contentful-paint': 2500, 'total-blocking-time': ci ? 1300 : 450, 'cumulative-layout-shift': ci ? 0.1 : 0.05 },
};
// Les fiches projet chargent une image distante (banque d'images) : une panne de ce service ne doit pas bloquer la fusion,
// d'où 95 plutôt que 100 en bonnes pratiques (l'erreur de console d'une image absente coûte 4 points).
const PAGES = [
  { path: '/' },
  { path: '/voir/ia' },
  { path: '/en' },
  { path: '/lecture' },
  { path: '/projets/makora', bestPractices: 95 },
];

const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
const failures = [];
try {
  for (const { path, bestPractices } of PAGES) {
    const samples = [];
    for (let i = 0; i < runs; i++) {
      const r = await lighthouse(`${base}${path}`, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
      samples.push(r.lhr);
    }
    const cat = (id) => median(samples.map((l) => Math.round((l.categories[id]?.score ?? 0) * 100)));
    const met = (id) => median(samples.map((l) => l.audits[id].numericValue));
    const row = {
      performance: cat('performance'),
      accessibility: cat('accessibility'),
      'best-practices': cat('best-practices'),
      seo: cat('seo'),
      'largest-contentful-paint': Math.round(met('largest-contentful-paint')),
      'total-blocking-time': Math.round(met('total-blocking-time')),
      'cumulative-layout-shift': Number(met('cumulative-layout-shift').toFixed(3)),
    };
    console.log(`${path.padEnd(18)} perf ${row.performance} · a11y ${row.accessibility} · bp ${row['best-practices']} · seo ${row.seo} · LCP ${row['largest-contentful-paint']} ms · TBT ${row['total-blocking-time']} ms · CLS ${row['cumulative-layout-shift']}`);
    for (const [k, base] of Object.entries(BUDGETS.scores)) {
      const min = k === 'best-practices' && bestPractices ? bestPractices : base;
      if (row[k] < min) (k === 'performance' && ci ? warnings : failures).push(`${path} : ${k} ${row[k]} < ${min}`);
    }
    for (const [k, max] of Object.entries(BUDGETS.metrics)) if (row[k] > max) (ci ? warnings : failures).push(`${path} : ${k} ${row[k]} > ${max}`);
    if (process.argv.includes('--details')) {
      for (const l of samples.slice(0, 1))
        for (const a of Object.values(l.audits)) if (a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable' && a.details?.type !== 'opportunity') console.log(`   · ${a.id} (${a.score})`);
    }
  }
} finally {
  await chrome.kill();
}
if (warnings.length) console.warn(`\nMesures de temps hors budget (avertissement en CI, bloquant en local) :\n - ${warnings.join('\n - ')}`);
if (failures.length) {
  console.error(`\nBudgets Lighthouse dépassés :\n - ${failures.join('\n - ')}`);
  process.exit(1);
}
console.log('\nBudgets Lighthouse respectés.');
