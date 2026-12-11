import { facets, whiteLight } from './facets';
import { profile } from './profile';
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
import { method } from './method';
import { timeline } from './timeline';
import type { Project } from './schema';

/**
 * Point d'entrée unique du contenu, partagé par le site 3D et la fonction de l'assistant.
 * La validation (schémas Zod) tourne avant chaque build : `npm run check:content`.
 */
export const projects: Project[] = [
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
];

export { facets, whiteLight, profile, method, timeline };
export { presets } from './assistant';
