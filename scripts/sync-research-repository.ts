import { readFile, writeFile } from 'node:fs/promises';
import { createResearchPack } from '../src/domain/research';
import { DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace } from '../src/domain/demo';
const check = process.argv.includes('--check');
const entries = new Map<string, string>();
for (const name of ['schema', 'portable', 'research']) entries.set(`vendor/${name}.ts`, await readFile(`src/domain/${name}.ts`, 'utf8'));
entries.set('schemas/research-pack.v1.schema.json', await readFile('public/schemas/research-pack.v1.schema.json', 'utf8'));
entries.set('fixtures/fictional-pack.json', `${JSON.stringify(createResearchPack(DEMO_ELECTION, DEMO_PROFILE, createDemoWorkspace()), null, 2)}\n`);
for (const [path, content] of entries) {
  const target = `research-repository/${path}`;
  if (check) { if (await readFile(target, 'utf8').catch(() => '') !== content) throw new Error(`Research repository contract drift: ${path}`); }
  else await writeFile(target, content);
}
