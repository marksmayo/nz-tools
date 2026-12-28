import { defineConfig } from 'vitest/config';
const cat = process.env.CAT;
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Astro templates hold markup only and are covered by the Playwright suite.
      include: cat ? [`src/tools/${cat}/**/*.ts`, `src/lib/${cat}*.ts`] : ['src/**/*.ts'],
      reportsDirectory: `coverage/${cat ?? 'all'}`,
      reporter: cat ? ['text'] : ['text-summary', 'html', 'json-summary'],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});
