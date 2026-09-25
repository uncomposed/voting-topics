import { useEffect, useMemo, useRef, useState } from 'react';
import { changeText, composeReply, describeMark, friendMarks, guideFacts, markKey, readAloudScript, readContests, whyText, type ContestReading, type Ratings } from '../domain/reading';
import { MINIMUM_COVERAGE } from '../domain/scoring';
import type { PeerGuide } from '../domain/schema';
import './shared-guide.css';

interface Props {
  guide: PeerGuide;
  onFork: (authorLabel: string) => void;
  onImportElection: () => void;
}

function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function SharedGuide({ guide, onFork, onImportElection }: Props) {
  const [author, setAuthor] = useState('My copy');
  const [tuning, setTuning] = useState(false);
  const [ratings, setRatings] = useState<Ratings>({});
  const [questions, setQuestions] = useState<string[]>([]);
  const [missing, setMissing] = useState(false);
  const [reply, setReply] = useState('');
  const [replyEdited, setReplyEdited] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const [listenStatus, setListenStatus] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const ratingsRef = useRef<HTMLElement>(null);

  const by = guide.authorLabel;
  const readings = useMemo(() => readContests(guide), [guide]);
  const facts = useMemo(() => guideFacts(guide), [guide]);
  const touched = Object.keys(ratings).length > 0;
  const yours = useMemo(() => (touched ? friendMarks(guide, ratings) : null), [guide, ratings, touched]);
  const composed = composeReply(guide, readings, ratings, yours, questions, missing);
  const replyText = replyEdited ? reply : composed;

  const sourceMap = new Map(guide.mapping.sources.map((source) => [source.id, source]));
  const topicMap = new Map(guide.profile.topics.map((topic) => [topic.id, topic]));
  const lowCoverageCount = guide.draft.contests.flatMap((contest) => contest.optionScores).filter((score) => score.coverage < MINIMUM_COVERAGE).length;
  const researchNeededCount = guide.draft.contests.filter((contest) => contest.status === 'research-needed').length;
  const hasWarnings = facts.unknowns + lowCoverageCount + researchNeededCount + facts.overrides > 0;
  const differs = (index: number) => Boolean(yours && readings[index].authorMark && yours[index] && markKey(yours[index]) !== markKey(readings[index].authorMark));
  const compared = readings.map((_reading, index) => index).filter((index) => readings[index].authorMark && yours?.[index]);
  const same = compared.filter((index) => !differs(index));

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const rate = (topicId: string, stars: number) => setRatings((current) => {
    const next = { ...current };
    if (topicMap.get(topicId)?.stars === stars) delete next[topicId]; else next[topicId] = stars;
    return next;
  });
  const toggleTuning = () => {
    setTuning((open) => !open);
    if (!tuning) requestAnimationFrame(() => { ratingsRef.current?.scrollIntoView({ block: 'start' }); ratingsRef.current?.querySelector<HTMLButtonElement>('button.pen-oval')?.focus({ preventScroll: true }); });
  };
  const focusReply = (marker: string) => requestAnimationFrame(() => {
    const area = replyRef.current;
    if (!area) return;
    area.scrollIntoView({ block: 'center' });
    area.focus();
    const at = area.value.indexOf(marker);
    if (at >= 0) area.setSelectionRange(at + marker.length, at + marker.length);
  });
  const ask = (title: string) => {
    if (!questions.includes(title)) setQuestions([...questions, title]);
    if (replyEdited) setReply(`${reply}\n• Question on ${title}: `);
    focusReply(`Question on ${title}: `);
  };
  const tellMissing = () => {
    setMissing(true);
    if (replyEdited) setReply(`${reply}\n• Something I care about that isn’t on here: `);
    focusReply('isn’t on here: ');
  };
  const copyReply = async () => {
    try {
      await navigator.clipboard.writeText(replyText);
      setCopyStatus('Copied. Paste it wherever you and the author talk.');
    } catch {
      replyRef.current?.select();
      setCopyStatus('Select and copy the message yourself. Your browser blocked automatic copying.');
    }
  };
  const listen = () => {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { setListenStatus('Read-aloud isn’t available in this browser.'); return; }
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    const utterance = new SpeechSynthesisUtterance(readAloudScript(guide, readings, facts));
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  };

  return (
    <main className="page shared-page reading-page" id="main">
      <div className="page-heading">
        <p className="eyebrow">Sample ballot · marked up by {by}</p>
        <h1>{guide.election.title}</h1>
        <p>Shared by <strong>{by}</strong>. The whole ballot is right below, with the reasons and receipts under each race. Nothing you do here changes {by}’s copy.</p>
        {guide.lineage.parentSnapshotDigest && <p className="lineage">Forked from {guide.lineage.parentAuthorLabel ?? 'another peer'} · {guide.lineage.changesFromParent.length ? guide.lineage.changesFromParent.join(' · ') : 'no change summary supplied'}</p>}
        <ul aria-label="About this guide" className="reading-facts">
          <li>Weighs {plural(facts.priorities.length, 'priority', 'priorities')}</li>
          <li>{plural(facts.claims, 'cited claim')} from {plural(facts.sources, 'source')}</li>
          {facts.unknowns > 0 && <li>{facts.unknowns} unknown</li>}
          {facts.chatbotClaims > 0 && <li>{facts.chatbotClaims} proposed by a chatbot, all checked by {by}</li>}
          {facts.overrides > 0 && <li>{plural(facts.overrides, 'mark')} chosen by hand</li>}
        </ul>
        <div className="button-row"><button aria-pressed={speaking} className="button button-secondary" onClick={listen} type="button">{speaking ? 'Stop reading' : 'Read it to me'}</button></div>
        {listenStatus && <p className="muted-note" role="status">{listenStatus}</p>}
      </div>

      {hasWarnings && <section className="share-warning shared-warning" role="status"><p className="eyebrow">Shared with amber warnings</p><h2>Inspect evidence limitations and human judgment</h2><ul>{facts.unknowns > 0 && <li>{facts.unknowns} option-priority {facts.unknowns === 1 ? 'cell is' : 'cells are'} explicitly Unknown.</li>}{lowCoverageCount > 0 && <li>{lowCoverageCount} option {lowCoverageCount === 1 ? 'has' : 'have'} less than 60% weighted evidence coverage.</li>}{researchNeededCount > 0 && <li>{researchNeededCount} contest {researchNeededCount === 1 ? 'is' : 'are'} labeled RESEARCH NEEDED.</li>}{facts.overrides > 0 && <li>{facts.overrides} final ballot {facts.overrides === 1 ? 'mark is a labeled human override' : 'marks are labeled human overrides'}.</li>}</ul></section>}

      <section aria-labelledby="glance-heading" className="card glance">
        <div className="glance-head"><h2 id="glance-heading">At a glance</h2><span>Tap a race to see why</span></div>
        <ol className="glance-list">
          {readings.map((reading, index) => <li key={reading.contest.id}>
            <a className="glance-title" href={`#contest-${reading.contest.id}`} onClick={(event) => { event.preventDefault(); const target = document.getElementById(`contest-${reading.contest.id}`); target?.scrollIntoView({ block: 'start' }); target?.focus({ preventScroll: true }); }}>{reading.contest.title}</a>
            <span className="glance-mark"><span aria-hidden="true" className={`pen-dot ${reading.authorMark ? 'pen-dot-author' : ''}`} />{describeMark(reading.contest, reading.authorMark)}</span>
            {differs(index) && <span className="glance-yours"><span aria-hidden="true" className="pen-dot pen-dot-you" />You: {describeMark(reading.contest, yours![index])}</span>}
            <span className="glance-tags">
              {reading.draft.status === 'close-call' && <span className="reading-tag">Close call</span>}
              {reading.draft.status === 'research-needed' && <span className="reading-tag">Research needed</span>}
              {reading.overridden && <span className="reading-tag">Chosen by hand</span>}
            </span>
          </li>)}
        </ol>
        <div className="glance-foot">
          <button aria-expanded={tuning} className={`button ${tuning ? 'button-quiet' : 'button-primary'}`} onClick={toggleTuning} type="button">{tuning ? 'Hide my ratings' : 'Try it with your own ratings'}</button>
          <span>Rules about notes and phones in the voting booth vary. Check yours before you go.</span>
        </div>
      </section>

      <div className={tuning ? 'reading-grid' : undefined}>
        {tuning && <aside aria-labelledby="ratings-heading" className="card reading-ratings" id="your-ratings" ref={ratingsRef}>
          <p className="eyebrow">Your ratings</p>
          <h2 id="ratings-heading">What matters to you?</h2>
          <p>These are the {facts.priorities.length} priorities {by} weighed, with {by}’s ratings from 0 (not at all) to 5 (a lot). Tap a number to use your own.</p>
          <p className="pen-legend"><span><span aria-hidden="true" className="pen-oval pen-oval-author pen-sample" /> Ring: {by}</span><span><span aria-hidden="true" className="pen-oval pen-oval-you pen-sample" /> Filled: you</span></p>
          {yours ? <div aria-live="polite" className="agree" role="status"><strong>{same.length} of {compared.length}</strong> races you would mark the same way. A count to talk about, not a score to win.</div> : <p className="muted-note">Change any rating to compare your marks with {by}’s.</p>}
          {facts.priorities.map((topic) => {
            const mine = ratings[topic.id];
            const changed = mine !== undefined;
            return <div className="reading-priority" key={topic.id}>
              <div className="reading-priority-head"><strong>{topic.title}</strong><span>{changed ? <>You {mine} · {by} {topic.stars}</> : <>{by} {topic.stars}</>}</span></div>
              <div aria-label={`How much “${topic.title}” should move the ballot`} className="pen-row" role="group">
                {[0, 1, 2, 3, 4, 5].map((stars) => <button aria-label={`${stars} of 5${stars === topic.stars ? `, ${by}’s rating` : ''}`} aria-pressed={stars === (changed ? mine : topic.stars)} className={`pen-oval${stars === topic.stars ? ' pen-oval-author' : ''}${changed && stars === mine ? ' pen-oval-you' : ''}`} key={stars} onClick={() => rate(topic.id, stars)} type="button">{stars}</button>)}
              </div>
              {changed && <button className="link-button" onClick={() => rate(topic.id, topic.stars ?? 0)} type="button">Use {by}’s rating</button>}
            </div>;
          })}
          <div className="button-row">
            <button className="button button-quiet button-small" disabled={!touched} onClick={() => setRatings({})} type="button">Back to {by}’s ratings</button>
            <button className="button button-quiet button-small" onClick={() => setRatings(Object.fromEntries(facts.priorities.filter((topic) => topic.stars !== 3).map((topic) => [topic.id, 3])))} type="button">Start me at 3 for everything</button>
          </div>
          <p className="muted-note">Only these priorities are in this guide. Something missing? Say so in your reply.</p>
        </aside>}

        <div className="stack">
          {readings.map((reading, index) => <ContestCard
            ask={ask}
            by={by}
            guide={guide}
            key={reading.contest.id}
            reading={reading}
            sourceMap={sourceMap}
            topicMap={topicMap}
            yours={differs(index) ? describeMark(reading.contest, yours![index]) : null}
          />)}
        </div>
      </div>

      <section aria-labelledby="reply-heading" className="card reading-reply" id="reply">
        <p className="eyebrow">Keep the conversation going</p>
        <h2 id="reply-heading">Reply to {by}</h2>
        <p>This message writes itself from any ratings you changed and questions you asked. Edit it however you like. Nothing is sent until you paste it somewhere yourself.</p>
        <label className="sr-only" htmlFor="reply-text">Your reply</label>
        <textarea id="reply-text" onChange={(event) => { setReply(event.currentTarget.value); setReplyEdited(true); }} ref={replyRef} rows={6} value={replyText} />
        <div className="button-row">
          <button className="button button-primary" onClick={copyReply} type="button">Copy message</button>
          <button className="button button-secondary" disabled={missing} onClick={tellMissing} type="button">Tell {by} something’s missing</button>
          <button className="button button-quiet" disabled={!replyEdited} onClick={() => setReplyEdited(false)} type="button">Rewrite from my ratings</button>
        </div>
        {copyStatus && <p className="muted-note" role="status">{copyStatus}</p>}
      </section>

      <section aria-labelledby="honest-heading" className="card reading-honesty">
        <h2 id="honest-heading">What this guide can’t tell you</h2>
        <ul>
          <li>The link carries only the {plural(facts.priorities.length, 'priority', 'priorities')} {by} tied to this ballot. Anything else {by} cares about isn’t in it, so it can’t be shown or counted.</li>
          <li>The marks come from those priorities and the sources {by} read. They are one person’s reasoning, not a poll, an endorsement, or a prediction.</li>
          {facts.overrides > 0 && <li>{plural(facts.overrides, 'mark was', 'marks were')} chosen by hand. Each one shows what the scores alone suggested.</li>}
          <li>Your orange marks reuse {by}’s evidence. If you disagree with a claim, the fit rating needs to change too, and that means making your own copy.</li>
          <li>Unknown means nobody found evidence. It is left out of the math instead of counted as zero.</li>
          <li>“What would change it” only tries one rating at a time.</li>
          <li>Snapshot fingerprint <code>{guide.snapshotDigest.slice(0, 12)}…</code>. The app checks it when the link opens, so an altered link won’t load.</li>
        </ul>
      </section>

      <aside className="card fork-panel">
        <h2>Make it yours</h2>
        <p>Your copy preserves this snapshot as its parent, keeps existing local work, and becomes independently editable. There is no canonical group mapping.</p>
        <label>Your author label<input value={author} onChange={(event) => setAuthor(event.currentTarget.value)} /></label>
        <div className="button-row"><button className="button button-primary" disabled={!author.trim()} onClick={() => onFork(author.trim())} type="button">Make my copy</button><button className="button button-secondary" onClick={onImportElection} type="button">Save election only</button></div>
      </aside>
    </main>
  );
}

interface CardProps {
  guide: PeerGuide;
  reading: ContestReading;
  by: string;
  yours: string | null;
  sourceMap: Map<string, PeerGuide['mapping']['sources'][number]>;
  topicMap: Map<string, PeerGuide['profile']['topics'][number]>;
  ask: (title: string) => void;
}

function ContestCard({ guide, reading, by, yours, sourceMap, topicMap, ask }: CardProps) {
  const { contest, draft } = reading;
  const mapping = guide.mapping.contests.find((candidate) => candidate.contestId === contest.id);
  const why = whyText(guide, contest, reading.why);
  return <article aria-labelledby={`contest-heading-${contest.id}`} className="card review-card reading-card" id={`contest-${contest.id}`} tabIndex={-1}>
    <div className="review-heading"><div><p className="eyebrow">{contest.method.replace(/-/gu, ' ')} · official rules {contest.verification.status}</p><h2 id={`contest-heading-${contest.id}`}>{contest.title}</h2></div><span className={`status status-${draft.status}`}>{draft.status.replace('-', ' ')}</span></div>
    <div className="official-draft"><span>{reading.overridden ? `${by}’s mark · chosen by hand` : `${by}’s mark`}</span><strong>{reading.authorMark ? describeMark(contest, reading.authorMark) : 'No suggestion yet. The research isn’t finished.'}</strong></div>
    {yours && <p className="your-mark"><span aria-hidden="true" className="pen-dot pen-dot-you" /><strong>You: {yours}</strong> <span>with your ratings</span></p>}
    {reading.overridden && <p>The scores alone suggested {describeMark(contest, draft.translated)}. {by} chose differently by hand.</p>}
    {why ? <p>{why}</p> : <p>{draft.explanation}</p>}
    {draft.status === 'close-call' && <p>This is a close call. A small change in ratings could flip it.</p>}
    {reading.changes.length > 0 && <div className="reading-change"><h3>What would change it</h3><ul>{reading.changes.map((change) => <li key={change.topicId}>{changeText(guide, contest, change)}</li>)}</ul></div>}
    {reading.note && <blockquote>{reading.note}<footer>{reading.noteByChatbot ? 'Chatbot-drafted · human-verified' : `${by}’s note`}</footer></blockquote>}
    <details>
      <summary>Receipts: scores, sources, and who wrote each claim</summary>
      <div className="score-grid">{draft.optionScores.map((option) => <div className="scorecard" key={option.optionId}><strong>{contest.options.find((candidate) => candidate.id === option.optionId)?.name}</strong><span className="big-score">{option.score.toFixed(1)}<small>/5</small></span><span>{Math.round(option.coverage * 100)}% coverage</span></div>)}</div>
      {mapping && <p className="provenance-badge">Relevance: {mapping.authorship.kind === 'chatbot' ? 'chatbot-proposed · human-verified' : mapping.authorship.kind === 'import' ? 'imported · human-verified' : 'human-authored'}</p>}
      {mapping?.assessments.map((assessment) => <div className="contribution" key={`${assessment.optionId}-${assessment.topicId}`}><strong>{contest.options.find((option) => option.id === assessment.optionId)?.name} × {topicMap.get(assessment.topicId)?.title}</strong><small className="provenance-badge">{assessment.authorship.kind === 'chatbot' ? 'Chatbot-proposed · human-verified' : assessment.authorship.kind === 'import' ? 'Imported · human-verified' : 'Human-authored'}{assessment.authorship.toolLabel ? ` · ${assessment.authorship.toolLabel}` : ''}</small>{assessment.status === 'unknown' ? <span>Unknown — {assessment.note ?? 'no reliable evidence found'}</span> : <><span>{assessment.stars}/5 fit · {assessment.confidence} confidence</span><p>{assessment.reason}</p>{assessment.sourceIds.map((id) => sourceMap.get(id)).filter(Boolean).map((source) => <a href={source!.url} key={source!.id} rel="noreferrer" target="_blank">{source!.label}</a>)}</>}</div>)}
    </details>
    <div className="reading-card-foot">
      <span>{plural(reading.claims, 'claim')}{reading.unknowns ? ` · ${reading.unknowns} unknown` : ''} · {reading.chatbotClaims ? `${reading.chatbotClaims} proposed by a chatbot and checked by ${by}` : `all researched by ${by}`}</span>
      <button className="button button-secondary button-small" onClick={() => ask(contest.title)} type="button">Ask {by} about this</button>
    </div>
  </article>;
}
