import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: { target: 'baseline-widely-available' },
  test: { environment: 'node', include: ['tests/unit/**/*.test.js'], restoreMocks: true },
});
