// Mesure du JS initial de l'accueil prérendu et des lots chargés à la demande (3D, GSAP).
// Budgets : conception 9.1, révisés en passe 1 (docs/adr-004-budget-js.md). Usage : npm run build && npm run size
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_INITIAL = 160 * 1024; // socle Next 16 + React 19 (~135 Ko) + code du site
const BUDGET_APP = 30 * 1024; // code propre au site dans le JS initial
const BUDGET_3D = 300 * 1024;
const root = '.next';
const chunksDir = join(root, 'static/chunks');
const read = (f) => readFileSync(join(chunksDir, f));
const gz = (f) => gzipSync(read(f)).length;
const kb = (n) => `${(n / 1024).toFixed(1)} Ko`;

const html = readFileSync(join(root, 'server/app/fr.html'), 'utf8');
// Les scripts noModule (polyfills pour vieux navigateurs) ne sont pas téléchargés par les navigateurs modernes.
const tags = [...html.matchAll(/<script[^>]*>/g)].map((m) => m[0]).filter((t) => !/noModule/i.test(t));
const initial = [...new Set(tags.map((t) => t.match(/src="[^"]*\/chunks\/([^"]+\.js)"/)?.[1]).filter(Boolean))];
const all = readdirSync(chunksDir).filter((f) => f.endsWith('.js'));
const has = (f, re) => re.test(read(f).toString('utf8'));

const initialSize = initial.reduce((s, f) => s + gz(f), 0);
const appSize = initial.filter((f) => has(f, /data-facet-link|hydrateTier|prism-svg|tier-switch/)).reduce((s, f) => s + gz(f), 0);
const lazy = all.filter((f) => !initial.includes(f));
const three = lazy.filter((f) => has(f, /WebGLRenderer/));
const threeSize = three.reduce((s, f) => s + gz(f), 0);
const gsapInInitial = initial.some((f) => has(f, /GreenSock/));
const threeInInitial = initial.some((f) => has(f, /WebGLRenderer/));

console.log(`JS initial (accueil)     : ${kb(initialSize)} compressé, ${initial.length} fichiers (budget ${kb(BUDGET_INITIAL)})`);
console.log(`  dont code du site      : ${kb(appSize)} (budget ${kb(BUDGET_APP)})`);
console.log(`Lot 3D à la demande      : ${kb(threeSize)} compressé (budget ${kb(BUDGET_3D)})`);
console.log(`GSAP dans le JS initial  : ${gsapInInitial ? 'OUI' : 'non'} · three dans le JS initial : ${threeInInitial ? 'OUI' : 'non'}`);

const ok = initialSize <= BUDGET_INITIAL && appSize <= BUDGET_APP && threeSize <= BUDGET_3D && !gsapInInitial && !threeInInitial;
console.log(ok ? 'Budgets respectés.' : 'Budget dépassé.');
if (!ok) process.exitCode = 1;
