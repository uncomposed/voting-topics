import { Fragment, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { LEVELS } from '../catalog';
import { estimateScreens } from '../maxdiff';
import { LEVEL_IDS, type Dimension, type Level, type Pole } from '../model';
import { useDimensions, useProfile, useStacks, useTopics } from '../store';
import { Axis, Direction, OneEnd } from './bits';
import { SynergyTags } from './SynergyTags';

/** A search word matches the start of a word; a short one has to be the whole word, so "bus" does not find "businesses". */
function finds(needle: string, texts: string[]): boolean {
  const words = texts.join(' ').toLowerCase().split(/[^a-z0-9]+/u).filter(Boolean);
  return needle.toLowerCase().split(/[^a-z0-9]+/u).filter(Boolean).every((token) => words.some((word) => (
    token.length <= 3 ? word === token || word === `${token}s` : word.startsWith(token)
  )));
}

export function Choose({ level }: { level: Level }) {
  const meta = LEVELS.find((item) => item.id === level)!;
  const dimensions = useDimensions();
  const topics = useTopics();
  const cared = useProfile((state) => state.topics);
  const picks = useProfile((state) => state.directions);
  const custom = useProfile((state) => state.customDimensions);
  const toggleTopic = useProfile((state) => state.toggleTopic);
  const pick = useProfile((state) => state.pick);
  const [query, setQuery] = useState('');
  const [bothEnds, setBothEnds] = useState<string[]>([]);
  const pickedIds = useStacks()[level].ids;

  const all = useMemo(() => [...dimensions.values()], [dimensions]);
  const here = useMemo(() => all.filter((dimension) => dimension.levels.includes(level)), [all, level]);
  const topicsHere = useMemo(() => topics
    .map((topic) => ({ ...topic, items: here.filter((dimension) => dimension.topics.includes(topic.id)) }))
    .filter((topic) => topic.items.length > 0), [here, topics]);

  // Each level starts with only the topics that already hold one of the person's choices open.
  const [open, setOpen] = useState<string[]>(() => cared.filter((id) => here.some((dimension) => dimension.topics.includes(id) && dimension.id in picks)));
  const lastOpened = useRef<string | null>(null);
  const toggle = (id: string) => {
    const opening = !open.includes(id);
    setOpen((current) => opening ? [...current, id] : current.filter((item) => item !== id));
    lastOpened.current = opening ? id : null;
    if (opening && !cared.includes(id)) toggleTopic(id);
  };
  useEffect(() => {
    if (!lastOpened.current) return;
    const chip = document.getElementById(`topic-${lastOpened.current}`);
    const panel = document.getElementById(`panel-${lastOpened.current}`);
    lastOpened.current = null;
    if (!chip || !panel) return;
    // Keep the tapped topic and the start of its list on screen together.
    if (panel.getBoundingClientRect().top > window.innerHeight * 0.55) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      chip.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    }
  }, [open]);

  const needle = query.trim();
  const labels = useMemo(() => new Map(topics.map((topic) => [topic.id, topic.label])), [topics]);
  const found = useMemo(() => needle
    ? all.filter((dimension) => finds(needle, [dimension.name, ...(dimension.also ?? []), ...dimension.topics.map((id) => labels.get(id) ?? '')]))
    : [], [all, labels, needle]);
  const foundHere = found.filter((dimension) => dimension.levels.includes(level));
  const foundElsewhere = found.filter((dimension) => !dimension.levels.includes(level));

  const customHere = custom.filter((dimension) => dimension.levels.includes(level));
  const shown = new Set([...topicsHere.filter((topic) => open.includes(topic.id)).flatMap((topic) => topic.items.map((dimension) => dimension.id)), ...customHere.map((dimension) => dimension.id)]);
  const hiddenPicks = pickedIds.filter((id) => !shown.has(id) && dimensions.has(id));
  const levelNames = (dimension: Dimension, others: boolean) => LEVELS
    .filter((item) => dimension.levels.includes(item.id) && (!others || item.id !== level))
    .map((item) => item.label.toLowerCase());
  const label = (id: string) => labels.get(id) ?? id;

  const row = (dimension: Dimension) => {
    const atThisLevel = dimension.levels.includes(level);
    const also = levelNames(dimension, true);
    const picked = dimension.id in picks;
    // Where nearly everyone wants the same end, the row is one mark. Both ends appear on request, or if the other end is chosen.
    const oneEnd = dimension.common !== undefined && !bothEnds.includes(dimension.id) && (!picked || picks[dimension.id] === dimension.common);
    return (
      <li className="axis" key={dimension.id} data-on={picked || undefined}>
        <h3 className={oneEnd ? 'visually-hidden' : 'axis-name'}>{dimension.name}</h3>
        {oneEnd
          ? <OneEnd dimension={dimension} picked={picked} onPick={(pole) => pick(dimension.id, pole)} />
          : <Axis dimension={dimension} pole={picks[dimension.id]} onPick={(pole) => pick(dimension.id, pole)} />}
        <p className="axis-meta">
          {dimension.topics.map((id) => <span className="tag" key={id}>{label(id)}</span>)}
          {dimension.asWritten && <span className="tag">Added by you</span>}
          {oneEnd && !dimension.asWritten && (
            <button type="button" className="other-way" aria-label={`Show both ends of ${dimension.name}`} onClick={() => setBothEnds((current) => [...current, dimension.id])}>
              I want the opposite
            </button>
          )}
          {!atThisLevel && <span className="also">Decided at {also.join(' and ')}, so it goes on {also.length > 1 ? 'those lists' : 'that list'}, not {meta.label.toLowerCase()}</span>}
          {atThisLevel && also.length > 0 && <span className="also">Also counts at {also.join(' and ')}</span>}
        </p>
        {picked && <SynergyTags dimensionId={dimension.id} label={dimension.name} />}
      </li>
    );
  };
  const group = (id: string, title: string, items: Dimension[], note?: string) => (
    <section className="group" key={id} aria-labelledby={`group-${id}`}>
      <h2 className="band" id={`group-${id}`}>{title}</h2>
      {note && <p className="group-note">{note}</p>}
      <ul className="axes">{items.map(row)}</ul>
    </section>
  );

  return (
    <div className="choose">
      <div className="choose-main">
        <h1 className="page-title">What do you care about in {meta.place}?</h1>
        <p className="lede">Open anything that matters to you and mark what you want to see happen. Where people pull in opposite directions, you choose which way.</p>

        <label className="search">
          <span>Search every level in your own words</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="rent, police, schools…" />
        </label>

        {needle && (
          <div role="region" aria-label="Search results" aria-live="polite">
            {foundHere.length > 0 && group('search', `Matches for “${needle}”`, foundHere)}
            {foundElsewhere.length > 0 && group('elsewhere', foundHere.length ? 'Decided at other levels' : `“${needle}” is decided at other levels`, foundElsewhere,
              'You can mark these here. They are added to the lists for the levels that decide them.')}
            {found.length === 0 && <p className="empty">Nothing matches “{needle}” at any level. You can add it in your own words below.</p>}
          </div>
        )}

        {!needle && (
          <div className="topics" role="group" aria-label="Things you care about">
            {topicsHere.map((topic) => {
              const isOpen = open.includes(topic.id);
              const chosen = topic.items.filter((dimension) => dimension.id in picks).length;
              return (
                <Fragment key={topic.id}>
                  <button type="button" className="topic" id={`topic-${topic.id}`} aria-expanded={isOpen} aria-controls={isOpen ? `panel-${topic.id}` : undefined} onClick={() => toggle(topic.id)}>
                    {topic.label}{chosen > 0 && <span className="topic-count" aria-label={`, ${chosen} chosen`}>{chosen}</span>}
                  </button>
                  {isOpen && (
                    <section className="group group-inline" id={`panel-${topic.id}`} aria-labelledby={`group-${topic.id}`}>
                      <div className="band">
                        <h2 id={`group-${topic.id}`}>{topic.label}</h2>
                        <button type="button" className="band-close" onClick={() => toggle(topic.id)}>Close</button>
                      </div>
                      <ul className="axes">{topic.items.map(row)}</ul>
                    </section>
                  )}
                </Fragment>
              );
            })}
          </div>
        )}

        {!needle && topicsHere.every((topic) => !open.includes(topic.id)) && pickedIds.length === 0 && (
          <p className="empty">Nothing chosen yet. Open any of the things above to see what could move.</p>
        )}

        {!needle && customHere.length > 0 && group('own', 'Things you added', customHere)}
        {!needle && hiddenPicks.length > 0 && group('kept', 'Already chosen', hiddenPicks.map((id) => dimensions.get(id)!),
          `You chose these earlier, here or at another level. Each one counts at every level that decides it, and you rank it separately at each.`)}

        <AddOwn level={level} topics={topicsHere} />
      </div>

      <aside className="tally" aria-label={`Your ${meta.label.toLowerCase()} directions`}>
        <h2 className="tally-title"><span className="count">{pickedIds.length}</span> chosen at {meta.label.toLowerCase()}</h2>
        {pickedIds.length === 0
          ? <p className="tally-empty">Your directions collect here as you choose them.</p>
          : <ul className="tally-list">{pickedIds.map((id) => {
            const dimension = dimensions.get(id);
            return dimension ? <li key={id}><Direction dimension={dimension} pole={picks[id]} /></li> : null;
          })}</ul>}
        <NextStep level={level} count={pickedIds.length} />
      </aside>
    </div>
  );
}

function NextStep({ level, count }: { level: Level; count: number }) {
  if (count === 0) return null;
  if (count === 1) return <a className="button" href={`#/${level}/stack`}>See my stack</a>;
  const screens = estimateScreens(count);
  return (
    <>
      <a className="button button-primary" href={`#/${level}/compare`}>Sort out what matters most</a>
      <p className="tally-note">{screens === 1 ? 'One quick screen.' : `About ${screens} quick screens.`}</p>
    </>
  );
}

const STARTS: Record<string, { poles: [string, string]; pole: Pole }> = {
  More: { poles: ['Less', 'More'], pole: 1 },
  Less: { poles: ['Less', 'More'], pole: 0 },
  Fewer: { poles: ['Fewer', 'More'], pole: 0 },
  Lower: { poles: ['Lower', 'Higher'], pole: 0 },
  Higher: { poles: ['Lower', 'Higher'], pole: 1 },
  Easier: { poles: ['Harder', 'Easier'], pole: 1 },
  Harder: { poles: ['Harder', 'Easier'], pole: 0 },
  Faster: { poles: ['Slower', 'Faster'], pole: 1 },
  Slower: { poles: ['Slower', 'Faster'], pole: 0 },
  Stronger: { poles: ['Weaker', 'Stronger'], pole: 1 },
  Weaker: { poles: ['Weaker', 'Stronger'], pole: 0 },
};
const OWN_WORDS = 'own';

/** One sentence in the person's words: a starting word and the rest, or the whole thing as they would say it. */
function AddOwn({ level, topics }: { level: Level; topics: Array<{ id: string; label: string }> }) {
  const addDimension = useProfile((state) => state.addDimension);
  const [start, setStart] = useState('');
  const [text, setText] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [at, setAt] = useState<Level[]>([level]);
  const [added, setAdded] = useState('');
  const words = text.trim();
  const ownWords = start === OWN_WORDS;
  const ready = Boolean(start) && words.length > 2 && at.length > 0;
  const preview = !words ? '' : ownWords || !start ? words : `${start} ${words.charAt(0).toLowerCase()}${words.slice(1)}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    const levels = LEVEL_IDS.filter((id) => at.includes(id));
    if (ownWords) addDimension({ name: words.charAt(0).toUpperCase() + words.slice(1), poles: ['Not this', 'This'], topics: tags, levels, pole: 1, asWritten: true });
    else addDimension({ name: words.charAt(0).toUpperCase() + words.slice(1), poles: STARTS[start].poles, topics: tags, levels, pole: STARTS[start].pole });
    setAdded(`Added: ${preview}`);
    setStart(''); setText(''); setTags([]); setAt([level]);
  };

  return (
    <details className="add-own">
      <summary>Add something in your own words</summary>
      <form onSubmit={submit}>
        <fieldset className="field">
          <legend>What do you want to see?</legend>
          <div className="own-sentence">
            <label>
              <span className="visually-hidden">It starts with</span>
              <select value={start} onChange={(event) => setStart(event.currentTarget.value)}>
                <option value="" disabled>It starts with…</option>
                {Object.keys(STARTS).map((word) => <option key={word} value={word}>{word}</option>)}
                <option value={OWN_WORDS}>(none: I’ll write all of it)</option>
              </select>
            </label>
            <label className="own-rest">
              <span className="visually-hidden">The rest of the sentence</span>
              <input value={text} onChange={(event) => setText(event.currentTarget.value)} maxLength={140}
                placeholder={ownWords ? 'Keep the county hospital open' : 'street trees on my block'} />
            </label>
          </div>
          <small>For example “More” + “street trees on my block”. If no starting word fits, choose the last option and write the whole thing.</small>
        </fieldset>
        <p className="preview" aria-live="polite">{preview ? <>Your list will say: <strong>{preview}</strong></> : 'Your list will show it exactly as you write it here.'}</p>
        <details className="own-more">
          <summary>Where it’s decided and what it’s about (optional)</summary>
          <fieldset className="field">
            <legend>Which lists should it go on? It starts on {LEVELS.find((item) => item.id === level)!.label.toLowerCase()}.</legend>
            <div>
              {LEVELS.map((item) => (
                <label className="radio" key={item.id}>
                  <input type="checkbox" checked={at.includes(item.id)}
                    onChange={() => setAt((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])} /> {item.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="field">
            <legend>Show it with related things</legend>
            <div className="topics topics-small">
              {topics.map((topic) => (
                <button key={topic.id} type="button" className="topic" aria-pressed={tags.includes(topic.id)}
                  onClick={() => setTags((current) => current.includes(topic.id) ? current.filter((id) => id !== topic.id) : [...current, topic.id])}>
                  {topic.label}
                </button>
              ))}
            </div>
          </fieldset>
        </details>
        <button className="button" type="submit" disabled={!ready}>Add to my directions</button>
        <p className="keep-status" role="status">{added}</p>
      </form>
    </details>
  );
}
