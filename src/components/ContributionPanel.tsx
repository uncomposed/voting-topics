import { useState } from 'react';
import { CONTRIBUTION_LICENSE, CONTRIBUTION_LICENSE_HEADER } from '../domain/research';

export function ContributionPanel({ raw, onClose }: { raw: string; onClose: () => void }) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');
  return <section className="contribution-panel"><h3>Contribute public research</h3><p>This exact research payload will be sent to the contribution service and proposed publicly on GitHub. Personal priority weights, profile notes, and ballot choices are excluded. Check free-text research for anything you do not want public. No GitHub account is needed.</p><p>Submitted research is released under <a href={CONTRIBUTION_LICENSE.url} target="_blank" rel="noreferrer">{CONTRIBUTION_LICENSE.name}</a>, a public domain dedication: anyone may copy, change and reuse it without asking or giving credit. Link to sources rather than copying their text.</p><label>Exact public research payload<textarea readOnly value={raw} rows={10} /></label><label className="confirm-row"><input type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} /> I reviewed this payload, I have the right to share it, and I release it under {CONTRIBUTION_LICENSE.name}.</label><div className="button-row"><button className="button button-primary" type="button" disabled={!acknowledged || busy || Boolean(url)} onClick={async () => {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/research-contributions', { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json', [CONTRIBUTION_LICENSE_HEADER]: CONTRIBUTION_LICENSE.id }, body: raw, signal: AbortSignal.timeout(30_000) });
      if (response.status === 429) throw new Error(`Submission rate limit reached. Try again in ${response.headers.get('Retry-After') ?? '60'} seconds.`);
      if (response.status === 503 || response.status === 404 || response.headers.get('content-type')?.includes('text/html')) throw new Error('Public contributions are not configured on this site yet. You can still download and share the research JSON.');
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Submission failed.');
      if (!result.url || !/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/u.test(result.url)) throw new Error('The service returned an invalid review link.');
      setUrl(result.url);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Submission failed.'); } finally { setBusy(false); }
  }}>{busy ? 'Submitting…' : 'Submit research for public review'}</button><button className="button button-secondary" type="button" disabled={busy} onClick={onClose}>Close preview</button></div>{url && <p role="status">Submitted: <a href={url} target="_blank" rel="noreferrer">Review the public pull request</a></p>}{error && <p className="notice notice-error" role="alert">{error}</p>}</section>;
}
