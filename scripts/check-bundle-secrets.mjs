// Vérifie qu'aucune clé ni aucun code d'appel au modèle n'est livré au navigateur (conception 11, passe 4).
// À lancer après `npm run build`. Examine les fichiers servis au public : JS du client, HTML prérendu, fichiers statiques.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const FORBIDDEN = [
  ['nom de variable de la clé', /GEMINI_API_KEY/],
  ['nom de variable du modèle', /GEMINI_MODEL/],
  ['SDK du modèle', /@google\/genai/],
  ['point d’accès de l’API du modèle', /generativelanguage\.googleapis\.com/],
  ['en-tête de clé d’API', /x-goog-api-key/i],
  ['clé d’API Google', /AIza[0-9A-Za-z_-]{35}/],
];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const roots = ['.next/static', '.next/server/app', 'public'];
const hits = [];
let scanned = 0;
for (const root of roots) {
  try {
    for await (const file of walk(root)) {
      if (!/\.(js|mjs|html|json|txt|rsc|css|map)$/.test(file) || file.endsWith('.nft.json')) continue;
      // Les routes de l'assistant tournent côté serveur : leur code n'est pas servi.
      if (/\.next\/server\/app\/api\//.test(file)) continue;
      const text = await readFile(file, 'utf8');
      scanned++;
      for (const [name, re] of FORBIDDEN) if (re.test(text)) hits.push(`${file} : ${name}`);
    }
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
}
if (!scanned) {
  console.error('Aucun fichier à examiner : lancer `npm run build` d’abord.');
  process.exit(1);
}
if (hits.length) {
  console.error(`Éléments sensibles dans le code livré au navigateur :\n - ${hits.join('\n - ')}`);
  process.exit(1);
}
console.log(`Aucune clé ni appel au modèle dans les ${scanned} fichiers publics examinés.`);
