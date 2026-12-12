import { defineConfig } from 'vitest/config';

const base =
  process.env.GITHUB_PAGES === 'true' ? '/SciSeedChecker/' : '/';

export default defineConfig({
  base,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
