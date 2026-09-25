import { execFileSync } from 'node:child_process';
import { validatePublication } from './validate';
const [base, head] = process.argv.slice(2);
if (![base, head].every((value) => /^[a-f0-9]{40}$/u.test(value ?? ''))) throw new Error('Expected pinned full Git commit ids.');
const git = (...args: string[]) => execFileSync('git', args, { maxBuffer: 5_000_000 }).toString('utf8');
const changed = git('diff', '--name-status', '--no-renames', '-z', base, head).split('\0').filter(Boolean);
const data: string[] = []; const infrastructure: string[] = [];
for (let i = 0; i < changed.length; i += 2) {
  const status = changed[i], path = changed[i + 1];
  if (/^(research|reviews)\//u.test(path)) {
    if (!/^(research|reviews)\/[a-f0-9]{64}\.json$/u.test(path) || status !== 'A') throw new Error('Research and review records are append-only digest-addressed JSON.');
    const entry = git('ls-tree', head, '--', path);
    if (!entry.startsWith('100644 blob ')) throw new Error('Executable files and symlinks are forbidden.');
    data.push(path);
  } else infrastructure.push(path);
}
if (data.length && infrastructure.length) throw new Error('Submit tooling/schema changes separately from research.');
if (data.length > 40) throw new Error('Review at most 20 packs per PR.');
const known = new Set(git('ls-tree', '-r', '--name-only', base, '--', 'research').split('\n').filter(Boolean).map((name) => name.replace(/^research\//u, '').replace(/\.json$/u, '')));
for (const path of data) {
  const id = path.split('/')[1].slice(0, -5);
  validatePublication(git('show', `${head}:research/${id}.json`), git('show', `${head}:reviews/${id}.json`), id, known);
}
console.log(data.length ? `Validated ${data.length / 2} research publications using trusted base-branch tooling.` : 'Infrastructure-only PR: code-owner review required; no research mixed in.');
