import { useEffect, useState } from 'react';
import { acceptPending, discardPending, useAgentState, type Pending } from '../agent/workflow';
import { browserModelContext, registerBrowserTools } from '../agent/webmcp';
import { ContributionPanel } from './ContributionPanel';

export function AgentPanel() {
  const state = useAgentState();
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!state.enabled) return;
    const controller = new AbortController();
    const context = browserModelContext();
    if (!context) { useAgentState.setState({ connection: 'WebMCP is unavailable in this browser. The website and chatbot briefs still work.' }); return; }
    void registerBrowserTools(context, controller.signal).catch((cause) => {
      if (!controller.signal.aborted) { controller.abort(); useAgentState.setState({ connection: `Connection failed: ${cause instanceof Error ? cause.message : 'Try again.'}` }); }
    });
    return () => controller.abort();
  }, [state.enabled, attempt]);
  const pending = state.pending.filter((item) => item.status === 'pending');
  useEffect(() => { if (pending.length || state.contribution) setExpanded(true); }, [pending.length, state.contribution]);
  return <aside className="agent-panel card" aria-label="Browser agent collaboration">
    <details open={expanded} onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary>Work with your browser agent{pending.length ? ` · ${pending.length} awaiting review` : ''}</summary>
      <p>Talk through priorities, populate an election, research candidates, and review your ballot with your agent. Switch to the website whenever it helps.</p>
      <p>Your selected data can be read by your chosen agent, which may use a cloud service. Voting Topics does not send it to an AI provider. Evidence changes stay pending until you verify them.</p>
      <label className="confirm-row"><input type="checkbox" checked={state.enabled} onChange={(event) => useAgentState.setState({ enabled: event.target.checked, connection: event.target.checked ? 'Connecting…' : 'Not connected' })} /> Allow browser agent access for this tab session</label>
      <p role="status">{state.connection}</p>
      {state.enabled && <button className="button button-secondary" type="button" onClick={() => setAttempt((value) => value + 1)}>Reconnect browser agent</button>}
      {pending.map((item) => <ProposalReview key={item.id} item={item} onError={setError} />)}
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      {state.contribution && <ContributionPanel raw={state.contribution} onClose={() => useAgentState.setState({ contribution: null })} />}
      {state.activity.length > 0 && <details><summary>Recent agent activity · this tab only</summary><ul>{state.activity.map((entry, index) => <li key={index}>{entry}</li>)}</ul></details>}
    </details>
  </aside>;
}

function ProposalReview({ item, onError }: { item: Pending; onError: (message: string) => void }) {
  const [selected, setSelected] = useState(new Set(item.choices?.map((choice) => choice.key) ?? []));
  const preview = item.preview as { sources?: Array<{ id: string; label: string; url: string }> };
  return <section className="agent-proposal"><h3>{item.title}</h3><p>Review the evidence and changes below. Accepting research records your verification. Ask your agent to revise any incorrect claim, or use the regular editor.</p>
    {item.choices?.map((choice) => <label className="proposal-row" key={choice.key}><input type="checkbox" checked={selected.has(choice.key)} onChange={() => setSelected((current) => { const next = new Set(current); if (next.has(choice.key)) next.delete(choice.key); else next.add(choice.key); return next; })} /><span><strong>{choice.label}</strong><small>{choice.detail}</small></span></label>)}
    {preview.sources && <ul>{preview.sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul>}
    <details open={!item.choices || undefined}><summary>Full proposed changes</summary><pre tabIndex={0} aria-label={`${item.title} preview`}>{JSON.stringify(item.preview, null, 2)}</pre></details>
    <div className="button-row"><button className="button button-primary" type="button" disabled={Boolean(item.choices && selected.size === 0)} onClick={() => { try { acceptPending(item.id, item.choices ? selected : undefined); onError(''); } catch (cause) { onError(cause instanceof Error ? cause.message : 'Could not accept.'); } }}>Accept reviewed changes</button><button className="button button-secondary" type="button" onClick={() => discardPending(item.id)}>Discard proposal</button></div>
  </section>;
}
