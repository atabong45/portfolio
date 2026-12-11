/** Valide tout le contenu avec les schémas Zod : une donnée invalide fait échouer le build. */
import { z } from 'zod';
import { facets, method, profile, projects, timeline, whiteLight, presets } from '../src/content';
import { FACET_IDS, facetSchema, methodSchema, profileSchema, projectSchema, timelineSchema, whiteLightSchema } from '../src/content/schema';
import { ACTION_TYPES } from '../src/lib/assistant/limits';

const problems: string[] = [];
const check = (name: string, schema: z.ZodType, value: unknown) => {
  const r = schema.safeParse(value);
  if (!r.success) problems.push(`${name}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
};

check('profile', profileSchema, profile);
check('whiteLight', whiteLightSchema, whiteLight);
check('facets', z.array(facetSchema).length(FACET_IDS.length), facets);
check('method', methodSchema, method);
check('timeline', timelineSchema, timeline);
projects.forEach((p) => check(`project ${p.slug}`, projectSchema, p));

const slugs = new Set(projects.map((p) => p.slug));
if (slugs.size !== projects.length) problems.push('projets : slug en double');
for (const m of method) if (!slugs.has(m.proof.project)) problems.push(`méthode ${m.id} : projet inconnu ${m.proof.project}`);
for (const p of presets)
  for (const a of p.actions) {
    if (!ACTION_TYPES.includes(a.type)) problems.push(`question ${p.id} : action inconnue ${a.type}`);
    if (a.type === 'openProject' && !slugs.has(a.target ?? '')) problems.push(`question ${p.id} : projet inconnu ${a.target}`);
    if (a.type === 'setFacet' && !FACET_IDS.includes(a.target as never)) problems.push(`question ${p.id} : facette inconnue ${a.target}`);
  }

if (problems.length) {
  console.error(`Contenu invalide :\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Contenu valide : ${projects.length} projets, ${facets.length} facettes, ${presets.length} questions suggérées.`);
