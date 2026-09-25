import { readFileSync } from 'node:fs';
import { createRelay, githubPublisher, SubmissionLedger } from './relay';
function required(name: string) { const value = process.env[name]; if (!value) throw new Error(`Set ${name} before starting the contribution relay.`); return value; }
const origin = required('VT_PUBLIC_ORIGIN');
if (new URL(origin).origin !== origin || !origin.startsWith('https://')) throw new Error('VT_PUBLIC_ORIGIN must be an HTTPS origin without a trailing slash.');
const secret = required('VT_RATE_LIMIT_SECRET');
if (secret.length < 32) throw new Error('VT_RATE_LIMIT_SECRET must contain at least 32 random characters.');
function limit(name: string, fallback: number) { const value = Number(process.env[name] ?? fallback); if (!Number.isSafeInteger(value) || value < 1 || value > 10_000) throw new Error(`Invalid ${name}.`); return value; }
const server = createRelay({
  origin,
  trustLoopbackProxy: true,
  ledger: new SubmissionLedger(required('VT_LEDGER_PATH'), secret, limit('VT_CLIENT_HOURLY_LIMIT', 10), limit('VT_GLOBAL_DAILY_LIMIT', 100)),
  publish: githubPublisher({ repository: required('VT_GITHUB_REPOSITORY'), branch: process.env.VT_GITHUB_BASE_BRANCH ?? 'main', appId: required('VT_GITHUB_APP_ID'), installationId: required('VT_GITHUB_INSTALLATION_ID'), privateKey: readFileSync(required('VT_GITHUB_PRIVATE_KEY_PATH'), 'utf8') }),
});
server.listen(limit('VT_RELAY_PORT', 8787), '127.0.0.1', () => console.log('Research contribution relay listening on loopback. Request bodies and addresses are not logged.'));
