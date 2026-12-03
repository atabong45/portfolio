import 'server-only';
import { z } from 'zod';
import { facets as rawFacets, whiteLight as rawWhiteLight } from './facets';
import { profile as rawProfile } from './profile';
import { agtAssist } from './projects/agt-assist';
import { assistantRag } from './projects/assistant-rag';
import { busStation } from './projects/bus-station';
import { ceSite } from './projects/ce-site';
import { makora } from './projects/makora';
import { FACET_IDS, facetSchema, profileSchema, projectSchema, timelineSchema, whiteLightSchema } from './schema';
import { timeline as rawTimeline } from './timeline';

/**
 * Point d'entrée unique du contenu. Tout est validé à l'import : une donnée invalide fait échouer le build.
 * Réservé au serveur : les composants client reçoivent des vues localisées (lib/view.ts).
 */
const facetsSchema = z
  .array(facetSchema)
  .length(FACET_IDS.length)
  .superRefine((list, ctx) => {
    for (const key of ['id', 'face', 'spectrum'] as const) {
      const values = list.map((f) => f[key]);
      if (new Set(values).size !== values.length) ctx.addIssue({ code: 'custom', message: `Facettes : ${key} en double` });
    }
  });

const projectsSchema = z.array(projectSchema).superRefine((list, ctx) => {
  const slugs = list.map((p) => p.slug);
  if (new Set(slugs).size !== slugs.length) ctx.addIssue({ code: 'custom', message: 'Projets : slug en double' });
});

export const profile = profileSchema.parse(rawProfile);
export const facets = facetsSchema.parse(rawFacets);
export const whiteLight = whiteLightSchema.parse(rawWhiteLight);
export const projects = projectsSchema.parse([makora, agtAssist, assistantRag, busStation, ceSite]);
export const timeline = timelineSchema.parse(rawTimeline);
