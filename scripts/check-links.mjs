// Vérifie que chaque lien externe du contenu répond (conception 6.5). Lancé chaque semaine (links.yml), pas à chaque
// demande de fusion, pour ne pas rendre la CI fragile. Les images distantes sont vérifiées avec la même règle.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const files = [...walk('content'), 'messages/fr.json', 'messages/en.json'].filter((f) => /\.(ts|json)$/.test(f));
const urls = new Set();
for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/https:\/\/[^\s'"`)]+/g)) urls.add(m[0].replace(/[.,;]+$/, ''));

const bad = [];
await Promise.all(
  [...urls].map(async (url) => {
    try {
      const r = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'portfolio-link-check' } });
      // 403 et 429 : le site existe mais refuse les robots (LinkedIn, Oracle, etc.).
      if (!r.ok && ![403, 429].includes(r.status)) bad.push(`${r.status} ${url}`);
    } catch (e) {
      bad.push(`${e.cause?.code ?? e.name} ${url}`);
    }
  }),
);
console.log(`${urls.size} liens vérifiés.`);
if (bad.length) {
  console.error(`Liens en échec :\n - ${bad.sort().join('\n - ')}`);
  process.exit(1);
}
