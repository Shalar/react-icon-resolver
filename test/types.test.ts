import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('published declarations', () => {
  it('contain no any', () => {
    const dir = join(import.meta.dirname, '..', 'dist');
    const files = readdirSync(dir).filter((file) => file.endsWith('.d.ts'));
    expect(files.length).toBeGreaterThan(3);
    for (const file of files) {
      const code = readFileSync(join(dir, file), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(code, file).not.toMatch(/\bany\b/);
    }
  });
});
