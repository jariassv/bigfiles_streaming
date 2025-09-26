import { createReadStream, createWriteStream } from 'node:fs';
import { parse } from '@fast-csv/parse';
import { format } from '@fast-csv/format';
import { createRunningStats, pushSample, finalize, RunningStats } from './utils/stats.ts';

export type MonthKey = `${number}-${string}`; // e.g., 2020-01

export async function processCsv(inputPath: string, outputPath: string): Promise<void> {
  const statsByMonth = new Map<MonthKey, RunningStats>();

  await new Promise<void>((resolve, reject) => {
    const rs = createReadStream(inputPath);
    const parser = parse({ headers: true, ignoreEmpty: true });

    rs.pipe(parser)
      .on('error', reject)
      .on('data', (row: any) => {
        const total = Number(row.total);
        if (!Number.isFinite(total)) return;
        const fechaStr = String(row.fecha);
        const d = new Date(fechaStr);
        if (Number.isNaN(d.getTime())) return;
        const year = d.getUTCFullYear();
        const month = String(d.getUTCMonth() + 1).padStart(2, '0');
        const key: MonthKey = `${year}-${month}`;
        const prev = statsByMonth.get(key) ?? createRunningStats();
        statsByMonth.set(key, pushSample(prev, total));
      })
      .on('end', () => resolve());
  });

  // Write aggregated CSV
  await new Promise<void>((resolve, reject) => {
    const ws = createWriteStream(outputPath);
    const csv = format({ headers: true });
    csv.pipe(ws);

    const keys = Array.from(statsByMonth.keys()).sort();
    for (const key of keys) {
      const stats = statsByMonth.get(key)!;
      const f = finalize(stats);
      csv.write({
        year_month: key,
        count: f.count,
        min: f.min.toFixed(2),
        max: f.max.toFixed(2),
        mean: f.mean.toFixed(4),
        stddev: f.stddev.toFixed(6),
      });
    }

    csv.end();
    ws.on('finish', () => resolve());
    ws.on('error', reject);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const input = process.env.IN || 'data.csv';
  const output = process.env.OUT || 'aggregated.csv';
  processCsv(input, output).then(() => {
    console.log(`Processed ${input} -> ${output}`);
  });
}
