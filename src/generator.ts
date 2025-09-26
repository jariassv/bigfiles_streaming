import { createWriteStream } from 'node:fs';
import { format } from '@fast-csv/format';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((Math.random() * (max - min) + min) * factor) / factor;
}

function randomDateBetween(start: Date, end: Date): Date {
  const startMs = start.getTime();
  const endMs = end.getTime();
  const ts = startMs + Math.random() * (endMs - startMs);
  return new Date(ts);
}

export async function generateCsv(
  outputPath: string,
  numRows = 1_000_000
): Promise<void> {
  const ws = createWriteStream(outputPath);
  const csvStream = format({ headers: true });
  csvStream.pipe(ws);

  const startDate = new Date('2015-01-01T00:00:00Z');
  const endDate = new Date('2025-12-31T23:59:59Z');

  for (let i = 1; i <= numRows; i++) {
    const order_id = randomInt(1, 10_000_000);
    const customer_id = randomInt(1, 1_000_000);
    const total = randomFloat(1, 1000, 2);
    const fecha = randomDateBetween(startDate, endDate).toISOString();

    const ok = csvStream.write({ id: i, order_id, customer_id, total, fecha });
    if (!ok) {
      await new Promise((resolve) => csvStream.once('drain', resolve));
    }
  }

  csvStream.end();

  await new Promise<void>((resolve, reject) => {
    ws.on('finish', () => resolve());
    ws.on('error', reject);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.env.OUT || 'data.csv';
  const rows = process.env.ROWS ? Number(process.env.ROWS) : 1_000_000;
  generateCsv(out, rows).then(() => {
    console.log(`Generated ${rows} rows to ${out}`);
  });
}
