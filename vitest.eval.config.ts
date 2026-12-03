import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Évaluation sur le vrai modèle (20 questions) : lancée à la main, jamais en CI (`npm run eval:assistant`). */
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
      'server-only': fileURLToPath(new URL('./tests/unit/stubs/empty.ts', import.meta.url)),
    },
  },
  test: { include: ['tests/eval/**/*.eval.ts'], environment: 'node', testTimeout: 60_000 },
});
