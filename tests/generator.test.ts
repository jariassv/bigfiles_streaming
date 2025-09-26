import { describe, it, expect } from 'vitest';
import { statSync, readFileSync } from 'node:fs';
import { generateCsv } from '../src/generator.ts';

function countLines(s: string) {
  return s.trim().split(/\r?\n/).length;
}

describe('generator', () => {
  it('generates the requested number of rows', async () => {
    const path = 'tmp_gen.csv';
    await generateCsv(path, 1000);
    const content = readFileSync(path, 'utf8');
    // header + 1000 rows
    expect(countLines(content)).toBe(1001);
  });

  it('writes via streaming (file exists before done)', async () => {
    const path = 'tmp_gen_stream.csv';
    const p = generateCsv(path, 200_000);
    // Give a moment for stream to open
    await new Promise((r) => setTimeout(r, 50));
    const st = statSync(path);
    expect(st.size).toBeGreaterThan(0);
    await p;
  }, 60_000);
});
