import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@\//,
        replacement: fileURLToPath(new URL('./src/', import.meta.url)),
      },
      {
        find: /^@repo\/shared$/,
        replacement: fileURLToPath(
          new URL('../../packages/shared/src/index.ts', import.meta.url),
        ),
      },
      {
        find: /^@repo\/shared\/(.+)$/,
        replacement: fileURLToPath(
          new URL('../../packages/shared/src/$1.ts', import.meta.url),
        ),
      },
      {
        find: /^@repo\/ui$/,
        replacement: fileURLToPath(
          new URL('../../packages/ui/src/index.ts', import.meta.url),
        ),
      },
    ],
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
