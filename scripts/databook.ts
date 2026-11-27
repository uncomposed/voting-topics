import { readFileSync, writeFileSync } from 'node:fs';
import { DIMENSIONS, TOPICS } from '../src/elicit/catalog';
import { DatabookSchema, problemsIn, render } from '../src/elicit/databook';

/**
 * npm run databook                       check catalogue/databook.json and write catalogue/DATABOOK.md
 * npm run check:databook                 check only; fails if the page is out of date
 * tsx scripts/databook.ts --validate f   check a batch of records in file f (need not cover the catalogue)
 */
const args = process.argv.slice(2);
const batch = args.includes('--validate') ? args[args.indexOf('--validate') + 1] : null;
const source = batch ?? 'catalogue/databook.json';

const parsed = DatabookSchema.safeParse(JSON.parse(readFileSync(source, 'utf8')));
if (!parsed.success) {
  for (const issue of parsed.error.issues) console.error(`record ${String(issue.path[0])}, ${issue.path.slice(1).join('.')}: ${issue.message}`);
  process.exit(1);
}
const found = problemsIn(parsed.data, DIMENSIONS, TOPICS.map((topic) => topic.id), { complete: !batch });
if (found.length) {
  for (const line of found) console.error(line);
  process.exit(1);
}
if (batch) {
  console.log(`${parsed.data.length} records are valid.`);
} else {
  const page = render(parsed.data, new Map(TOPICS.map((topic) => [topic.id, topic.label])));
  if (args.includes('--check')) {
    if (readFileSync('catalogue/DATABOOK.md', 'utf8') !== page) { console.error('catalogue/DATABOOK.md is out of date. Run npm run databook.'); process.exit(1); }
    console.log(`${parsed.data.length} records are valid and the page is current.`);
  } else {
    writeFileSync('catalogue/DATABOOK.md', page);
    console.log(`${parsed.data.length} records written to catalogue/DATABOOK.md.`);
  }
}
