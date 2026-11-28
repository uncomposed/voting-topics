import { useEffect, useRef, useState } from 'react';
import { LEVELS } from '../catalog';
import { estimateScreens, isFinished, progress, setSizeFor } from '../maxdiff';
import { phrase, type Level } from '../model';
import { useDimensions, useProfile, useStacks } from '../store';
import { Direction } from './bits';

export function Compare({ level }: { level: Level }) {
  const meta = LEVELS.find((item) => item.id === level)!;
  const dimensions = useDimensions();
  const state = useProfile((profile) => profile.levels[level]);
  const { beginCompare, answerCompare, undoCompare, finishCompare, cancelCompare } = useProfile();
  const [most, setMost] = useState<string | null>(null);
  const [least, setLeast] = useState<string | null>(null);
  const compare = state.compare;
  const current = compare?.queue[0];
  const setKey = current?.join('|') ?? '';
  const picks = useProfile((profile) => profile.directions);
  const stack = useStacks()[level];
  const count = stack.ids.length;
  const hasStack = stack.placed.length > 0;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const answered = compare?.judgments.length ?? 0;

  useEffect(() => { setMost(null); setLeast(null); }, [setKey, answered]);
  // After each answer the old buttons are gone, so put keyboard and screen-reader focus on the new question.
  useEffect(() => { if (setKey && answered > 0) headingRef.current?.focus(); }, [setKey, answered]);

  useEffect(() => {
    if (compare && isFinished(compare)) {
      finishCompare(level);
      window.location.hash = `#/${level}/stack`;
    }
  }, [compare, finishCompare, level]);

  // A pair needs one answer; a larger set needs both ends.
  const isPair = current?.length === 2;
  useEffect(() => {
    if (!current || !most || !current.includes(most)) return;
    const worst = isPair ? current.find((id) => id !== most) : least;
    if (!worst) return;
    const timer = window.setTimeout(() => answerCompare(level, most, worst), 260);
    return () => window.clearTimeout(timer);
  }, [answerCompare, current, isPair, least, level, most]);

  if (count < 2) {
    return (
      <div className="narrow">
        <h1 className="page-title">Nothing to compare yet</h1>
        <p className="lede">Choose at least two directions at the {meta.label.toLowerCase()} level, then come back to sort out which matter most.</p>
        <a className="button button-primary" href={`#/${level}/choose`}>Choose directions</a>
      </div>
    );
  }

  if (!compare || !current) {
    const screens = estimateScreens(count);
    return (
      <div className="narrow">
        <h1 className="page-title">Which of these matter most?</h1>
        <p className="lede">
          You chose {count} directions.{' '}
          {setSizeFor(count) === 2
            ? 'You’ll see them two at a time and pick the one that matters more to you.'
            : `You’ll see them ${count <= 4 ? 'together' : 'a few at a time'} and mark the one that matters most to you and the one that matters least.${count > 3 ? ' Sometimes you’ll be shown just two.' : ''}`}{' '}
          It takes {screens === 1 ? 'one screen' : `about ${screens} quick screens`}. You can stop early, and you can move things by hand afterwards.
        </p>
        {hasStack && <p className="notice">Comparing again replaces the order of your current list.</p>}
        <button className="button button-primary" type="button" onClick={() => beginCompare(level)}>Start comparing</button>
      </div>
    );
  }

  const { done, total } = progress(compare);
  // The count promised at the start never goes up on screen; past it, say what is left instead of a bigger number.
  const promised = estimateScreens(compare.ids.length);
  const choose = (kind: 'most' | 'least', id: string) => {
    if (kind === 'most') { setMost(most === id ? null : id); if (least === id) setLeast(null); }
    else { setLeast(least === id ? null : id); if (most === id) setMost(null); }
  };

  return (
    <div className="narrow compare">
      <h1 className="page-title" tabIndex={-1} ref={headingRef}>{isPair ? 'Of just these two, which matters more?' : 'Which matters most, and which least?'}</h1>
      <p className="progress" aria-live="polite">
        <span className="progress-bar" aria-hidden="true"><span style={{ width: `${(done / total) * 100}%` }} /></span>
        {total === done + 1 ? 'Last one' : total <= promised ? `Screen ${done + 1} of about ${total}` : `Screen ${done + 1}. A few close calls left to settle.`}
      </p>

      <table className="ballot">
        <thead>
          <tr>
            <th scope="col" className="col-mark">Most</th>
            <th scope="col" className="col-text"><span className="visually-hidden">Direction</span></th>
            {!isPair && <th scope="col" className="col-mark">Least</th>}
          </tr>
        </thead>
        <tbody>
          {current.map((id) => {
            const dimension = dimensions.get(id);
            if (!dimension) return null;
            const text = phrase(dimension, picks[id]);
            return (
              <tr key={id} data-most={most === id || undefined} data-least={least === id || undefined}>
                <td className="col-mark">
                  <button type="button" className="mark" aria-pressed={most === id} aria-label={`Matters most: ${text}`} onClick={() => choose('most', id)}>
                    <span className="oval" aria-hidden="true" />
                  </button>
                </td>
                <td className="col-text" aria-hidden="true"><Direction dimension={dimension} pole={picks[id]} /></td>
                {!isPair && (
                  <td className="col-mark">
                    <button type="button" className="mark" aria-pressed={least === id} aria-label={`Matters least: ${text}`} onClick={() => choose('least', id)}>
                      <span className="oval" aria-hidden="true" />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="compare-actions">
        <button className="button button-quiet" type="button" disabled={done === 0} onClick={() => undoCompare(level)}>Back one screen</button>
        {compare.round > 1
          ? <button className="button" type="button" onClick={() => { finishCompare(level); window.location.hash = `#/${level}/stack`; }}>Stop here and see my list</button>
          : <button className="button button-quiet" type="button" onClick={() => { cancelCompare(level); window.location.hash = `#/${level}/choose`; }}>Cancel</button>}
      </div>
    </div>
  );
}
