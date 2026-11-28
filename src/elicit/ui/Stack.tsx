import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { LEVELS, officesFor } from '../catalog';
import { SETTLED_TOP, SETTLE_ALL_UP_TO } from '../maxdiff';
import { phrase, type Level, type Pole } from '../model';
import { saveFile, useDimensions, useProfile, useStacks } from '../store';
import { levelText } from '../takeaway';
import { Direction } from './bits';
import { SynergyTags } from './SynergyTags';

export function Stack({ level }: { level: Level }) {
  const meta = LEVELS.find((item) => item.id === level)!;
  const dimensions = useDimensions();
  const profile = useProfile();
  const picks = profile.directions;
  const { placed, unplaced } = useStacks()[level];
  const listRef = useRef<HTMLOListElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [copied, setCopied] = useState('');
  const [removed, setRemoved] = useState<{ id: string; pole: Pole; index: number; text: string; others: string[] } | null>(null);
  const remove = (id: string) => {
    const dimension = dimensions.get(id);
    if (!dimension) return;
    const others = LEVELS.filter((other) => other.id !== level && dimension.levels.includes(other.id)).map((other) => other.label.toLowerCase());
    setRemoved({ id, pole: picks[id], index: placed.indexOf(id), text: phrase(dimension, picks[id]), others });
    profile.unpick(id);
  };
  const undoRemove = () => {
    if (!removed) return;
    profile.pick(removed.id, removed.pole);
    if (removed.index >= 0) profile.moveTo(level, removed.id, removed.index);
    setRemoved(null);
  };
  // Offices are tied to rows only where a level's offices differ in what they decide.
  const perRow = level === 'local' || level === 'state';
  const offices = (id: string) => { const dimension = dimensions.get(id); return dimension ? officesFor(dimension, level) : []; };
  const tally = meta.deciders
    .map((office) => ({ office, count: [...placed, ...unplaced].filter((id) => offices(id).includes(office)).length }))
    .filter((entry) => entry.count > 0);

  const undoRef = useRef<HTMLButtonElement>(null);
  // The row and its Remove button are gone, so put focus on the way back.
  useEffect(() => { if (removed) undoRef.current?.focus(); }, [removed]);

  const undoBar = removed && (
    <p className="notice undo" role="status">
      Removed “{removed.text}”{removed.others.length ? `, here and at ${removed.others.join(' and ')}` : ''}.{' '}
      <button type="button" className="link-button" ref={undoRef} onClick={undoRemove}>Undo</button>
    </p>
  );

  if (placed.length + unplaced.length === 0) {
    return (
      <div className="narrow">
        {undoBar}
        <h1 className="page-title">Your {meta.label.toLowerCase()} list is empty</h1>
        <p className="lede">Choose the directions you care about in {meta.place} and they’ll be listed here in order of importance.</p>
        <a className="button button-primary" href={`#/${level}/choose`}>Choose directions</a>
      </div>
    );
  }

  const onDragStart = (id: string) => (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(id);
  };
  const onDragMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!dragging || !listRef.current) return;
    const rows = [...listRef.current.querySelectorAll<HTMLElement>('[data-row]')].filter((row) => row.dataset.row !== dragging);
    const target = rows.filter((row) => { const box = row.getBoundingClientRect(); return box.top + box.height / 2 < event.clientY; }).length;
    if (target !== placed.indexOf(dragging)) profile.moveTo(level, dragging, target);
  };

  const copy = async () => {
    const text = levelText(profile, level, dimensions);
    try { await navigator.clipboard.writeText(text); setCopied('Copied.'); }
    catch { setCopied('Copying is blocked in this browser. Use Print instead.'); }
  };

  return (
    <div className="stack-page">
      <div className="stack-main">
        <h1 className="page-title">What you want to see move in {meta.place}</h1>
        {placed.length > 0
          ? <p className="lede">Most important at the top. Move a row if the order isn’t quite right.{placed.length > SETTLE_ALL_UP_TO && ` The top ${SETTLED_TOP} follow your answers exactly. Further down the order is a best fit from fewer answers.`}</p>
          : <p className="lede">These aren’t in order yet. Compare them and the list sorts itself, or place them yourself.</p>}

        <div className="keep-actions">
          <button className={placed.length ? 'button button-primary' : 'button'} type="button" onClick={copy}>Copy as text</button>
          <button className="button" type="button" onClick={() => window.print()}>Print</button>
          <button className="button" type="button" onClick={() => { saveFile(profile); setCopied('Saved as my-directions.json. Open it again from the Everything page.'); }}>Save a file</button>
          <span className="keep-status" role="status">{copied}</span>
        </div>

        {undoBar}
        {placed.length > 0 && (
          <ol className="stack" ref={listRef}>
            {placed.map((id, index) => {
              const dimension = dimensions.get(id);
              if (!dimension) return null;
              const text = phrase(dimension, picks[id]);
              return (
                <li className="stack-row" key={id} data-row={id} data-dragging={dragging === id || undefined}>
                  <span className="rank">{index + 1}</span>
                  <div className="stack-text">
                    <Direction dimension={dimension} pole={picks[id]} />
                    {perRow && <span className="row-offices">{offices(id).length ? `Usually decided by: ${offices(id).join(' · ')}` : 'You added this one, so we can’t say who decides it.'}</span>}
                    <SynergyTags dimensionId={id} label={dimension.name} />
                  </div>
                  <div className="row-controls">
                    <button type="button" className="icon" aria-label={`Move up: ${text}`} disabled={index === 0} onClick={() => profile.moveTo(level, id, index - 1)}>
                      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 10l5-5 5 5" /></svg>
                    </button>
                    <button type="button" className="icon" aria-label={`Move down: ${text}`} disabled={index === placed.length - 1} onClick={() => profile.moveTo(level, id, index + 1)}>
                      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 6l5 5 5-5" /></svg>
                    </button>
                    <button type="button" className="icon grip" title="Drag to reorder" aria-label={`Drag to reorder: ${text}`}
                      onPointerDown={onDragStart(id)} onPointerMove={onDragMove} onPointerUp={() => setDragging(null)} onPointerCancel={() => setDragging(null)}>
                      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 5h12M2 8h12M2 11h12" /></svg>
                    </button>
                    <button type="button" className="icon" aria-label={`Remove: ${text}`} onClick={() => remove(id)}>
                      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {unplaced.length > 0 && (
          <section className="unplaced" aria-labelledby="unplaced-title">
            <h2 className="band" id="unplaced-title">{placed.length ? 'Not placed yet' : 'Chosen, not ranked'}</h2>
            <ul className="stack stack-loose">
              {unplaced.map((id) => {
                const dimension = dimensions.get(id);
                if (!dimension) return null;
                const text = phrase(dimension, picks[id]);
                return (
                  <li className="stack-row" key={id}>
                    <span className="rank rank-none" aria-hidden="true" />
                    <div className="stack-text"><Direction dimension={dimension} pole={picks[id]} /></div>
                    <div className="row-controls">
                      <button type="button" className="button button-small" aria-label={`Put at the top: ${text}`} onClick={() => profile.moveTo(level, id, 0)}>Put at top</button>
                      <button type="button" className="button button-small" aria-label={`Put at the bottom: ${text}`} onClick={() => profile.moveTo(level, id, placed.length)}>Put at bottom</button>
                      <button type="button" className="icon" aria-label={`Remove: ${text}`} onClick={() => remove(id)}>
                        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {placed.length + unplaced.length > 1 && (
              <a className="button button-primary" href={`#/${level}/compare`}>{placed.length ? 'Compare everything again' : 'Sort out what matters most'}</a>
            )}
          </section>
        )}
      </div>

      <aside className="keep">
        <h2 className="keep-title">Who decides these</h2>
        {perRow ? (
          <>
            <ul className="deciders">{tally.map(({ office, count }) => <li key={office}>{office} <span className="decider-count">{count} of yours</span></li>)}</ul>
            <p className="keep-note">The offices that usually have a say over each of your directions. This is a rule of thumb by subject. It is not looked up for where you live, so check the names on your own ballot.</p>
          </>
        ) : (
          <>
            <ul className="deciders">{meta.deciders.map((decider) => <li key={decider}>{decider}</li>)}</ul>
            <p className="keep-note">At this level each of these offices has a hand in all of your directions.</p>
          </>
        )}
        <p className="keep-links">
          <a href={`#/${level}/choose`}>Add or change directions</a>
          {placed.length > 1 && <a href={`#/${level}/compare`}>Compare again</a>}
          <a href="#/everything">See every level and your groups, or open a saved file</a>
        </p>
      </aside>
    </div>
  );
}
