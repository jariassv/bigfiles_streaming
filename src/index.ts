import { generateCsv } from './generator.ts';
import { processCsv } from './processor.ts';

async function main() {
  const dataPath = process.env.OUT || 'data.csv';
  const rows = process.env.ROWS ? Number(process.env.ROWS) : 1_000_000;
  const aggregatedPath = process.env.AGG_OUT || 'aggregated.csv';

  await generateCsv(dataPath, rows);
  await processCsv(dataPath, aggregatedPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
