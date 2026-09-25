import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import reviewSchema from '../schemas/review.v1.schema.json';
import { ResearchPackSchema } from '../vendor/research';
import { canonicalize } from '../vendor/portable';

const digestPattern = /^[a-f0-9]{64}$/u;
const digest = z.string().regex(digestPattern);
export const ReviewSchema = z.object({
  version: z.literal('us-election-research.review.v1'), researchDigest: digest,
  country: z.literal('US'), state: z.string().nullable().refine((value) => reviewSchema.properties.state.enum.includes(value)),
  coverage: z.enum(['election-details-only', 'partial-research', 'complete-declared-scope']),
  asOfDate: z.string().date(), summary: z.string().min(20).max(2000), supersedes: z.array(digest).max(20),
}).strict().superRefine((value, ctx) => {
  if (new Set(value.supersedes).size !== value.supersedes.length || value.supersedes.includes(value.researchDigest)) ctx.addIssue({ code: 'custom', message: 'Invalid supersedes references.' });
});
export function validatePack(raw: string, expectedDigest?: string, allowFictional = false) {
  if (Buffer.byteLength(raw) > 1_000_000) throw new Error('Research exceeds 1 MB.');
  const input: unknown = JSON.parse(raw);
  const pack = ResearchPackSchema.parse(input);
  if (canonicalize(input) !== canonicalize(pack)) throw new Error('Unexpected or incomplete fields.');
  const actualDigest = createHash('sha256').update(canonicalize(pack)).digest('hex');
  if (expectedDigest && actualDigest !== expectedDigest) throw new Error('Filename digest does not match content.');
  if (pack.election.isFictional && !allowFictional) throw new Error('Fictional data belongs only in fixtures.');
  if (canonicalize(pack.election.authorship) !== '{"kind":"import"}' || Object.keys(pack.election.lineage).length || pack.election.contests.some((contest) => canonicalize(contest.verification) !== '{"status":"draft"}')) throw new Error('Private provenance or verification assertions are forbidden.');
  for (const source of [...pack.election.sources, ...pack.sources]) {
    const url = new URL(source.url);
    if (url.username || url.password) throw new Error('Source URLs must not contain credentials.');
    if (!allowFictional && /(^|\.)(example\.(org|com|net)|localhost)$/u.test(url.hostname)) throw new Error('Placeholder source URL.');
  }
  for (const contest of pack.election.contests) {
    if (!contest.sourceIds.length || contest.options.some((option) => !option.sourceIds.length)) throw new Error('Every contest and option needs an election source reference.');
  }
  for (const map of pack.contests) {
    const contest = pack.election.contests.find((contest) => contest.id === map.contestId)!;
    for (const option of contest.options) for (const topic of map.relevantTopicIds) {
      if (!map.assessments.some((cell) => cell.optionId === option.id && cell.topicId === topic)) throw new Error('Omitted assessment cell: use explicit Unknown.');
    }
  }
  return { pack, digest: actualDigest };
}
export function validatePublication(raw: string, reviewRaw: string, expectedDigest: string, knownDigests: Set<string>) {
  const { pack } = validatePack(raw, expectedDigest);
  if (Buffer.byteLength(reviewRaw) > 10_000) throw new Error('Review exceeds 10 KB.');
  const review = ReviewSchema.parse(JSON.parse(reviewRaw));
  if (review.researchDigest !== expectedDigest) throw new Error('Review is for a different pack.');
  if (review.asOfDate > new Date().toISOString().slice(0, 10)) throw new Error('Review date is in the future.');
  if (review.supersedes.some((id) => !knownDigests.has(id))) throw new Error('Correction references unknown research.');
  if (review.coverage === 'election-details-only' && pack.contests.length) throw new Error('Research coverage label omits included assessments.');
  if (review.coverage !== 'election-details-only' && !pack.contests.length) throw new Error('No research for this coverage label.');
  if (review.coverage === 'complete-declared-scope' && pack.contests.length !== pack.election.contests.length) throw new Error('Complete scope omits contests.');
  return review;
}
export function validateDirectory(root = '.') {
  const files = readdirSync(resolve(root, 'research')).filter((file) => file !== '.gitkeep');
  const known = new Set(files.map((name) => name.replace(/\.json$/u, '')));
  for (const name of files) {
    if (!/^[a-f0-9]{64}\.json$/u.test(name)) throw new Error('Unexpected research filename.');
    const path = resolve(root, 'research', name); const reviewPath = resolve(root, 'reviews', name);
    if (!lstatSync(path).isFile() || lstatSync(path).isSymbolicLink() || !lstatSync(reviewPath).isFile() || lstatSync(reviewPath).isSymbolicLink()) throw new Error('Only regular JSON files are accepted.');
    validatePublication(readFileSync(path, 'utf8'), readFileSync(reviewPath, 'utf8'), name.slice(0, -5), known);
  }
  for (const name of readdirSync(resolve(root, 'reviews')).filter((file) => file !== '.gitkeep')) if (!files.includes(name)) throw new Error('Orphan review record.');
  return files.length;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) console.log(`Validated ${validateDirectory(process.argv[2])} published research packs.`);
