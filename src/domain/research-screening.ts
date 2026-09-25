import type { ResearchPack } from './research';

// Blocks only what is clearly harmful before research becomes a public pull request.
// Everything else stays "not reviewed yet" until a maintainer reviews it; these rules never judge whether a claim is true.
export type ScreeningRule = 'shortened-link' | 'ip-link' | 'link-login' | 'voting-method' | 'election-postponed' | 'id-number' | 'card-number';
export interface ScreeningProblem { rule: ScreeningRule; where: string; message: string }

const MESSAGES: Record<ScreeningRule, string> = {
  'shortened-link': 'uses a shortened link. Use the full address so reviewers can see where it goes.',
  'ip-link': 'links to a bare IP address. Use the site’s normal address.',
  'link-login': 'has a username or password inside a link. Remove it.',
  'voting-method': 'says people can vote by text message or social media. U.S. elections don’t accept votes that way.',
  'election-postponed': 'says an election was postponed, cancelled or moved. Only the official election office announces that, so it can’t be submitted here.',
  'id-number': 'contains what looks like a Social Security number.',
  'card-number': 'contains what looks like a payment card number.',
};

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'rebrand.ly', 'cutt.ly', 'shorturl.at', 'tiny.cc', 'lnkd.in', 'rb.gy', 't.ly', 'v.gd', 'bl.ink', 'short.io', 's.id'];
const URL_PATTERN = /\bhttps?:\/\/[^\s<>"'`]+/giu;
const BARE_SHORTENER = new RegExp(`(?:^|[\\s(])(?:${SHORTENERS.map((host) => host.replace(/\./gu, '\\.')).join('|')})\\/\\S+`, 'iu');
const VOTING_METHOD = [
  /\b(?:vote|votes|voting|cast\s+(?:a|your)\s+ballot|ballots?)\s+(?:by|via|over|through|using|on)\s+(?:text(?:\s+message)?|texting|sms|twitter|x\.com|tweet(?:ing)?|facebook|instagram|tiktok|social\s+media|dm|direct\s+message)\b/iu,
  /\b(?:text|tweet|dm)\s+(?:in\s+)?(?:your|a|us\s+your)\s+(?:vote|ballot)s?\b/iu,
];
const POSTPONED = /\belection(?:\s+day)?\s+(?:has\s+been|is|was|will\s+be|have\s+been)\s+(?:postponed|cancell?ed|moved|rescheduled|delayed)\b/iu;
const SSN = /\b\d{3}-\d{2}-\d{4}\b/u;
const CARD = /\b\d(?:[ -]?\d){12,18}\b/gu;

function luhn(digits: string) {
  let sum = 0;
  for (let index = 0; index < digits.length; index += 1) {
    let digit = Number(digits[digits.length - 1 - index]);
    if (index % 2 === 1) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit;
  }
  return sum % 10 === 0;
}

function linkRules(value: string): ScreeningRule[] {
  let url: URL;
  try { url = new URL(value); } catch { return []; }
  const host = url.hostname.toLowerCase();
  const rules: ScreeningRule[] = [];
  if (url.username || url.password) rules.push('link-login');
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/u.test(host) || host.startsWith('[')) rules.push('ip-link');
  if (SHORTENERS.some((shortener) => host === shortener || host.endsWith(`.${shortener}`))) rules.push('shortened-link');
  return rules;
}

function textRules(value: string): ScreeningRule[] {
  const rules = [...(value.match(URL_PATTERN) ?? []).flatMap(linkRules)];
  if (BARE_SHORTENER.test(value)) rules.push('shortened-link');
  // Numbers inside links (article ids and the like) are not personal data.
  const prose = value.replace(URL_PATTERN, ' ');
  if (VOTING_METHOD.some((pattern) => pattern.test(prose))) rules.push('voting-method');
  if (POSTPONED.test(prose)) rules.push('election-postponed');
  if (SSN.test(prose)) rules.push('id-number');
  if ((prose.match(CARD) ?? []).some((match) => luhn(match.replace(/\D/gu, '')))) rules.push('card-number');
  return rules;
}

// Names a location the way a submitter would recognise it, without echoing the offending text.
function describe(pack: ResearchPack, path: Array<string | number>): string {
  const contestTitle = (id: string) => pack.election.contests.find((contest) => contest.id === id)?.title ?? id;
  const [root, index, child, childIndex, field] = path;
  if (root === 'contests' && typeof index === 'number' && child === 'assessments' && typeof childIndex === 'number') {
    const cell = pack.contests[index].assessments[childIndex];
    const option = pack.election.contests.find((contest) => contest.id === cell.contestId)?.options.find((item) => item.id === cell.optionId)?.name ?? cell.optionId;
    const outcome = pack.outcomes.find((item) => item.id === cell.topicId)?.title ?? cell.topicId;
    return `The claim for ${option} on “${outcome}” (${contestTitle(cell.contestId)})${field ? `, ${String(field)}` : ''}`;
  }
  if (root === 'sources' && typeof index === 'number') return `The source “${pack.sources[index].label}”`;
  if (root === 'outcomes' && typeof index === 'number') return `The priority “${pack.outcomes[index].title}”`;
  if (root === 'election' && index === 'contests' && typeof child === 'number') return `The contest “${pack.election.contests[child].title}”`;
  if (root === 'election' && index === 'sources' && typeof child === 'number') return `The election source “${pack.election.sources[child].label}”`;
  if (root === 'election') return 'The election details';
  return 'The research';
}

export function screenResearch(pack: ResearchPack): ScreeningProblem[] {
  const problems: ScreeningProblem[] = [];
  const seen = new Set<string>();
  const visit = (value: unknown, path: Array<string | number>) => {
    if (typeof value === 'string') {
      for (const rule of textRules(value)) {
        const where = describe(pack, path);
        const key = `${rule}\0${where}`;
        if (!seen.has(key)) { seen.add(key); problems.push({ rule, where, message: `${where} ${MESSAGES[rule]}` }); }
      }
    } else if (Array.isArray(value)) value.forEach((item, index) => visit(item, [...path, index]));
    else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) visit(item, [...path, key]);
  };
  visit(pack, []);
  return problems;
}
