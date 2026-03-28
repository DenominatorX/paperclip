import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    environmentMatchGlobs: [
      ['src/lib/ai/key-vault.test.ts', 'jsdom'],
      ['src/lib/ai/oauth-providers.test.ts', 'jsdom'],
    ],
  },
});
