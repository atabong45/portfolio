import type { Project } from '../schema';

export const unity: Project = {
  slug: 'unity',
  title: { fr: 'UNITY', en: 'UNITY' },
  oneLiner: { fr: 'Générateur de jeux de données d’assurance santé réalistes, avec anomalies étiquetées et causes racines, pour entraîner et évaluer les détecteurs.', en: 'Generator of realistic health-insurance datasets with labelled anomalies and root causes, to train and evaluate detectors.' },
  status: 'recherche',
  period: '2025 – 2026',
  role: { fr: 'Conception et développement (sous-projet de MAKORA).', en: 'Design and development (MAKORA sub-project).' },
  tier: 'solide',
  weights: { ia: 2, architecture: 2, 'back-end': 2, 'front-end': 0, devops: 0, securite: 1 },
  readings: {
    ia: {
      fr: 'Injection d’anomalies en quatre catégories (fraude 40 %, erreur 30 %, biais 15 %, technique 15 %, taux global 8 %), chaque ligne portant son étiquette et sa cause racine.',
      en: 'Anomaly injection in four categories (fraud 40%, error 30%, bias 15%, technical 15%, overall rate 8%), each row carrying its label and root cause.',
    },
    architecture: {
      fr: 'Six moteurs indépendants (identité et contrat, médical CIM-10, financier, temporel, preuves OCR, anomalies) composés en un seul pipeline.',
      en: 'Six independent engines (identity and contract, ICD-10 medical, financial, temporal, OCR evidence, anomalies) composed into one pipeline.',
    },
    'back-end': {
      fr: 'Pipeline Python de génération en masse, avec factures rendues en images (cachets, bruit de numérisation) grâce à OpenCV.',
      en: 'Python bulk-generation pipeline, with invoices rendered as images (stamps, scan noise) using OpenCV.',
    },
    securite: {
      fr: 'Identifiants hachés en SHA-256 dès l’entrée du pipeline.',
      en: 'Identifiers hashed with SHA-256 as soon as they enter the pipeline.',
    },
  },
  keyFigures: [
    { value: '124', label: { fr: 'colonnes par dossier', en: 'columns per record' }, source: 'README pipeline_database_assurance_sante' },
    { value: '6', label: { fr: 'moteurs de génération', en: 'generation engines' }, source: 'README pipeline_database_assurance_sante' },
    { value: '8 %', label: { fr: 'de dossiers anormaux', en: 'of anomalous records' }, source: 'README pipeline_database_assurance_sante' },
  ],
  layers: [
    {
      id: 'domaine',
      title: { fr: 'Moteurs', en: 'Engines' },
      components: [{ name: { fr: 'Identité et contrat', en: 'Identity and contract' } }, { name: { fr: 'Médical · CIM-10', en: 'Medical · ICD-10' } }, { name: { fr: 'Financier · mercuriales', en: 'Financial · price lists' } }, { name: 'Temporel' }],
    },
    {
      id: 'ia',
      title: { fr: 'Anomalies', en: 'Anomalies' },
      components: [{ name: { fr: 'Injection en 4 catégories', en: '4-category injection' } }, { name: 'Label_Anomalie' }, { name: 'Cause_Racine_RCA' }],
    },
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: { fr: 'Factures en images · OpenCV', en: 'Invoice images · OpenCV' } }, { name: { fr: 'Hybride France / Cameroun', en: 'Hybrid France / Cameroon' } }, { name: 'Synthea' }],
    },
    {
      id: 'securite',
      title: { fr: 'Sécurité', en: 'Security' },
      components: [{ name: { fr: 'SHA-256 dès l’entrée', en: 'SHA-256 on entry' } }],
    },
  ],
  decisions: [
    {
      title: { fr: 'Hybrider deux régimes', en: 'Mixing two regimes' },
      choice: { fr: 'Moitié France (flux numériques), moitié Cameroun (flux papier).', en: 'Half France (digital flows), half Cameroon (paper flows).' },
      why: { fr: 'Le détecteur doit tenir aussi bien sur des preuves propres que sur des documents numérisés et bruités.', en: 'The detector must hold up on clean evidence as well as on noisy scanned documents.' },
    },
    {
      title: { fr: 'Étiqueter à la source', en: 'Labelling at the source' },
      choice: { fr: 'Chaque anomalie injectée porte son étiquette et sa cause racine.', en: 'Each injected anomaly carries its label and its root cause.' },
      why: { fr: 'On mesure le détecteur et le moteur de causes racines contre une vérité connue.', en: 'The detector and the root-cause engine are measured against a known truth.' },
    },
  ],
  body: {
    problem: { fr: 'Entraîner et évaluer un détecteur de fraude demande des dossiers étiquetés, que les assureurs ne partagent pas. Il fallait fabriquer des données réalistes dont on connaît la vérité.', en: 'Training and evaluating a fraud detector needs labelled claims, which insurers do not share. Realistic data with a known ground truth had to be built.' },
    work: { fr: 'Un pipeline à six moteurs, bâti sur Synthea, produit des dossiers d’assurance santé hybrides France et Cameroun, injecte des anomalies en quatre catégories, hache les identifiants dès l’entrée et génère des factures sous forme d’images avec OpenCV.', en: 'A six-engine pipeline built on Synthea produces hybrid France and Cameroon health-insurance records, injects anomalies in four categories, hashes identifiers on entry and generates invoices as images with OpenCV.' },
    results: { fr: 'Un jeu de 140 225 lignes sur 124 colonnes, avec l’étiquette d’anomalie et la cause racine, aligné sur HL7 FHIR et le code CIMA.', en: 'A dataset of 140,225 rows over 124 columns, with the anomaly label and root cause, aligned with HL7 FHIR and the CIMA code.' },
    limits: { fr: 'Les données sont synthétiques : elles reflètent les règles que j’ai modélisées, pas la réalité d’un assureur.', en: 'The data is synthetic: it reflects the rules I modelled, not the reality of an insurer.' },
  },
  stack: ['Python', 'Synthea', 'OpenCV', 'HL7 FHIR'],
  links: { code: ['https://github.com/atabong45/pipeline_database_assurance_sante'] },
  media: [
  ],
};
