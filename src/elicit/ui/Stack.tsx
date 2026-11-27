import { useRef, useState, type PointerEvent } from 'react';
import { LEVELS } from '../catalog';
import { type Level } from '../model';
import { useDimensions, useProfile, useStacks } from '../store';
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
  const remove = (id: string) => {
    const others = LEVELS.filter((other) => other.id !== level && dimensions.get(id)?.levels.includes(other.id)).map((other) => other.label.toLowerCase());
    if (others.length && !window.confirm(`This direction also counts at ${others.join(' and ')}. Remove it everywhere?`)) return;
    profile.unpick(id);
  };

  if (placed.length + unplaced.length === 0) {
    return (
      <div className="narrow">
        <h2 className="page-title">Your {meta.label.toLowerCase()} stack is empty</h2>
        <p className="lede">Choose the directions you care about in {meta.place} and they’ll stack up here in order of importance.</p>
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
        <h2 className="page-title">What you want to see move in {meta.place}</h2>
        {placed.length > 0
          ? <p className="lede">Most important at the top. Move a row if the order isn’t quite right.</p>
          : <p className="lede">These aren’t in order yet. Compare them and the stack sorts itself, or place them yourself.</p>}

        {placed.length > 0 && (
          <ol className="stack" ref={listRef}>
            {placed.map((id, index) => {
              const dimension = dimensions.get(id);
              if (!dimension) return null;
              const text = `${dimension.poles[picks[id]]} ${dimension.name}`;
              return (
                <li className="stack-row" key={id} data-row={id} data-dragging={dragging === id || undefined}>
                  <span className="rank">{index + 1}</span>
                  <div className="stack-text">
                    <Direction dimension={dimension} pole={picks[id]} />
                    <SynergyTags dimensionId={id} label={dimension.name} />
                  </div>
                  <div className="row-controls">
                    <button type="button" className="icon" aria-label={`Move up: ${text}`} disabled={index === 0} onClick={() => profile.moveTo(level, id, index - 1)}>
                      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 10l5-5 5 5" /></svg>
                    </button>
                    <button type="button" className="icon" aria-label={`Move down: ${text}`} disabled={index === placed.length - 1} onClick={() => profile.moveTo(level, id, index + 1)}>
                      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 6l5 5 5-5" /></svg>
                    </button>
                    <button type="button" className="icon grip" aria-label={`Drag to reorder: ${text}`}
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
            <h3 className="band" id="unplaced-title">{placed.length ? 'Not placed yet' : 'Chosen, not ranked'}</h3>
            <ul className="stack stack-loose">
              {unplaced.map((id) => {
                const dimension = dimensions.get(id);
                if (!dimension) return null;
                const text = `${dimension.poles[picks[id]]} ${dimension.name}`;
                return (
                  <li className="stack-row" key={id}>
                    <span className="rank rank-none" aria-hidden="true">–</span>
                    <div className="stack-text"><Direction dimension={dimension} pole={picks[id]} /></div>
                    <div className="row-controls">
                      <button type="button" className="button button-small" aria-label={`Put at the top: ${text}`} onClick={() => profile.moveTo(level, id, 0)}>Top</button>
                      <button type="button" className="button button-small" aria-label={`Put at the bottom: ${text}`} onClick={() => profile.moveTo(level, id, placed.length)}>Bottom</button>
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
        <h3 className="keep-title">Who decides this</h3>
        <ul className="deciders">{meta.deciders.map((decider) => <li key={decider}>{decider}</li>)}</ul>
        <p className="keep-note">These are the offices and votes where your {meta.label.toLowerCase()} stack applies.</p>
        <div className="keep-actions">
          <button className="button button-primary" type="button" onClick={copy}>Copy as text</button>
          <button className="button" type="button" onClick={() => window.print()}>Print</button>
        </div>
        <p className="keep-status" role="status">{copied}</p>
        <p className="keep-links">
          <a href={`#/${level}/choose`}>Add or change directions</a>
          {placed.length > 1 && <a href={`#/${level}/compare`}>Compare again</a>}
          <a href="#/everything">See every level and synergy</a>
        </p>
      </aside>
    </div>
  );
}
