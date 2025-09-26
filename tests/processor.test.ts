import { describe, it, expect } from 'vitest';
import { writeFileSync, readFileSync } from 'node:fs';
import { processCsv } from '../src/processor.ts';

function csvToArray(csv: string) {
  const lines = csv.trim().split(/\r?\n/);
  const headers = lines[0].split(',');
  return lines.slice(1).map((line) => {
    const cols = line.split(',');
    const obj: any = {};
    headers.forEach((h, i) => (obj[h] = cols[i]));
    return obj;
  });
}

describe('processor', () => {
  it('aggregates by year-month with correct stats', async () => {
    const inputPath = 'tmp_input.csv';
    const outputPath = 'tmp_output.csv';

    writeFileSync(
      inputPath,
      [
        'id,order_id,customer_id,total,fecha',
        '1,10,1,10.00,2015-01-15T00:00:00.000Z',
        '2,11,2,20.00,2015-01-20T00:00:00.000Z',
        '3,12,3,30.00,2015-02-01T00:00:00.000Z',
        '4,13,1,40.00,2015-02-10T00:00:00.000Z',
        '5,14,2,50.00,2015-02-20T00:00:00.000Z',
      ].join('\n')
    );

    await processCsv(inputPath, outputPath);

    const out = readFileSync(outputPath, 'utf8');
    const rows = csvToArray(out);

    // Expect two months: 2015-01 and 2015-02
    expect(rows.length).toBe(2);

    const jan = rows.find((r) => r.year_month === '2015-01')!;
    expect(jan.count).toBe('2');
    expect(jan.min).toBe('10.00');
    expect(jan.max).toBe('20.00');
    expect(Number(jan.mean)).toBeCloseTo(15.0, 6);
    expect(Number(jan.stddev)).toBeCloseTo(7.0710678118654755, 6);

    const feb = rows.find((r) => r.year_month === '2015-02')!;
    expect(feb.count).toBe('3');
    expect(feb.min).toBe('30.00');
    expect(feb.max).toBe('50.00');
    expect(Number(feb.mean)).toBeCloseTo(40.0, 6);
    expect(Number(feb.stddev)).toBeCloseTo(10.0, 6);
  });
});
