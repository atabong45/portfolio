import 'server-only';
import { z } from 'zod';
import { facets as rawFacets, whiteLight as rawWhiteLight } from './facets';
import { profile as rawProfile } from './profile';
import { agtAssist } from './projects/agt-assist';
import { assistantRag } from './projects/assistant-rag';
import { busStation } from './projects/bus-station';
import { ceSite } from './projects/ce-site';
import { makora } from './projects/makora';
import { unity } from './projects/unity';
import { odooAuditor } from './projects/odoo-migration-auditor';
import { andjeun } from './projects/andjeun-etl';
import { traficReseau } from './projects/classification-trafic-reseau';
import { imgproc } from './projects/imgproc';
import { umlJava } from './projects/uml-vers-java';
import { imagerieMedicale } from './projects/imagerie-medicale';
import { smaNettoyage } from './projects/sma-nettoyage';
import { agenceVoyage } from './projects/agence-voyage';
import { simulationMl } from './projects/simulation-ml';
import { tableauDeBord } from './projects/tableau-de-bord';
import { carteBassins } from './projects/carte-bassins';
import { ecommerceMoodle } from './projects/e-commerce-moodle';
import { FACET_IDS, facetSchema, methodSchema, profileSchema, projectSchema, timelineSchema, whiteLightSchema } from './schema';
import { method as rawMethod } from './method';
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
export const projects = projectsSchema.parse([
    makora,
    agtAssist,
    assistantRag,
    busStation,
    unity,
    odooAuditor,
    andjeun,
    traficReseau,
    imgproc,
    umlJava,
    imagerieMedicale,
    smaNettoyage,
    agenceVoyage,
    simulationMl,
    tableauDeBord,
    carteBassins,
    ecommerceMoodle,
    ceSite,
  ]);
export const timeline = timelineSchema.parse(rawTimeline);
export const method = methodSchema.parse(rawMethod);
