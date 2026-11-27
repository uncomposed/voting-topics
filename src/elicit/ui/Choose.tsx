import { useMemo, useState, type FormEvent } from 'react';
import { LEVELS } from '../catalog';
import { estimateScreens } from '../maxdiff';
import { LEVEL_IDS, type Dimension, type Level, type Pole } from '../model';
import { useDimensions, useProfile, useStacks, useTopics } from '../store';
import { Axis, Direction } from './bits';
import { SynergyTags } from './SynergyTags';

export function Choose({ level }: { level: Level }) {
  const meta = LEVELS.find((item) => item.id === level)!;
  const dimensions = useDimensions();
  const topics = useTopics();
  const cared = useProfile((state) => state.topics);
  const picks = useProfile((state) => state.directions);
  const toggleTopic = useProfile((state) => state.toggleTopic);
  const pick = useProfile((state) => state.pick);
  const [query, setQuery] = useState('');
  const pickedIds = useStacks()[level].ids;

  const here = useMemo(() => [...dimensions.values()].filter((dimension) => dimension.levels.includes(level)), [dimensions, level]);
  const topicsHere = useMemo(() => topics
    .map((topic) => ({ ...topic, count: here.filter((dimension) => dimension.topics.includes(topic.id)).length }))
    .filter((topic) => topic.count > 0), [here, topics]);

  const needle = query.trim().toLowerCase();
  const groups = useMemo(() => {
    if (needle) {
      const labels = new Map(topics.map((topic) => [topic.id, topic.label.toLowerCase()]));
      const matches = here.filter((dimension) => dimension.name.toLowerCase().includes(needle)
        || dimension.topics.some((id) => labels.get(id)?.includes(needle)));
      return matches.length ? [{ id: 'search', label: `Matches for “${query.trim()}”`, items: matches }] : [];
    }
    const placed = new Set<string>();
    return topicsHere.filter((topic) => cared.includes(topic.id)).map((topic) => {
      const items = here.filter((dimension) => dimension.topics.includes(topic.id) && !placed.has(dimension.id));
      items.forEach((dimension) => placed.add(dimension.id));
      return { id: topic.id, label: topic.label, items };
    }).filter((group) => group.items.length);
  }, [cared, here, needle, query, topics, topicsHere]);

  const shown = new Set(groups.flatMap((group) => group.items.map((dimension) => dimension.id)));
  const hiddenPicks = needle ? [] : pickedIds.filter((id) => !shown.has(id) && dimensions.has(id));
  const elsewhere = (dimension: Dimension) => LEVELS
    .filter((other) => other.id !== level && dimension.levels.includes(other.id))
    .map((other) => other.label.toLowerCase());
  const label = (id: string) => topics.find((topic) => topic.id === id)?.label ?? id;

  const row = (dimension: Dimension) => {
    const also = elsewhere(dimension);
    const picked = dimension.id in picks;
    return (
      <li className="axis" key={dimension.id} data-on={picked || undefined}>
        <h4 className="axis-name">{dimension.name}</h4>
        <Axis dimension={dimension} pole={picks[dimension.id]} onPick={(pole) => pick(dimension.id, pole)} />
        <p className="axis-meta">
          {dimension.topics.map((id) => <span className="tag" key={id}>{label(id)}</span>)}
          {also.length > 0 && <span className="also">Also counts at {also.join(' and ')}</span>}
        </p>
        {picked && <SynergyTags dimensionId={dimension.id} label={dimension.name} />}
      </li>
    );
  };

  return (
    <div className="choose">
      <div className="choose-main">
        <h2 className="page-title">What do you care about in {meta.place}?</h2>
        <p className="lede">Tap anything that matters to you. Each one opens a short list of things that could move, and you say which way.</p>

        <div className="topics" role="group" aria-label="Things you care about">
          {topicsHere.map((topic) => (
            <button key={topic.id} type="button" className="topic" aria-pressed={cared.includes(topic.id)} onClick={() => toggleTopic(topic.id)}>
              {topic.label}
            </button>
          ))}
        </div>

        <label className="search">
          <span>Or search everything at this level</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="rent, police, schools…" />
        </label>

        {groups.length === 0 && !needle && hiddenPicks.length === 0 && (
          <p className="empty">Nothing chosen yet. Pick a few of the things above and the directions for them show up here.</p>
        )}
        {groups.length === 0 && needle && (
          <p className="empty">Nothing at this level matches “{query.trim()}”. You can add it yourself below.</p>
        )}

        {groups.map((group) => (
          <section className="group" key={group.id} aria-labelledby={`group-${group.id}`}>
            <h3 className="band" id={`group-${group.id}`}>{group.label}</h3>
            <ul className="axes">{group.items.map(row)}</ul>
          </section>
        ))}

        {hiddenPicks.length > 0 && (
          <section className="group" aria-labelledby="group-kept">
            <h3 className="band" id="group-kept">Also chosen</h3>
            <ul className="axes">{hiddenPicks.map((id) => row(dimensions.get(id)!))}</ul>
          </section>
        )}

        <AddOwn level={level} topics={topicsHere} />
      </div>

      <aside className="tally" aria-label={`Your ${meta.label.toLowerCase()} directions`}>
        <h3 className="tally-title"><span className="count">{pickedIds.length}</span> chosen at {meta.label.toLowerCase()}</h3>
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
      <p className="tally-note">{screens === 1 ? 'One quick screen.' : `${screens} quick screens at most.`}</p>
    </>
  );
}

function AddOwn({ level, topics }: { level: Level; topics: Array<{ id: string; label: string }> }) {
  const addDimension = useProfile((state) => state.addDimension);
  const [name, setName] = useState('');
  const [low, setLow] = useState('Less');
  const [high, setHigh] = useState('More');
  const [pole, setPole] = useState<Pole>(1);
  const [tags, setTags] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');
  const [at, setAt] = useState<Level[]>([level]);
  const ready = name.trim().length > 2 && low.trim() && high.trim() && at.length > 0;
  const preview = ready ? `${(pole === 0 ? low : high).trim()} ${name.trim().charAt(0).toLowerCase()}${name.trim().slice(1)}` : '';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    addDimension({ name, poles: [low.trim(), high.trim()], topics: tags, newTopic, levels: LEVEL_IDS.filter((id) => at.includes(id)), pole });
    setName(''); setTags([]); setNewTopic(''); setAt([level]);
  };

  return (
    <details className="add-own">
      <summary>Add something that isn’t listed</summary>
      <form onSubmit={submit}>
        <label className="field">
          <span>What could move?</span>
          <input value={name} onChange={(event) => setName(event.currentTarget.value)} placeholder="Street trees in my neighborhood" maxLength={140} />
          <small>Name the thing itself, not a law or a plan for changing it.</small>
        </label>
        <div className="field-pair">
          <label className="field"><span>One end</span><input value={low} onChange={(event) => setLow(event.currentTarget.value)} maxLength={24} /></label>
          <label className="field"><span>Other end</span><input value={high} onChange={(event) => setHigh(event.currentTarget.value)} maxLength={24} /></label>
        </div>
        <fieldset className="field">
          <legend>Which way do you want it to go?</legend>
          <label className="radio"><input type="radio" name="own-pole" checked={pole === 0} onChange={() => setPole(0)} /> {low || 'One end'}</label>
          <label className="radio"><input type="radio" name="own-pole" checked={pole === 1} onChange={() => setPole(1)} /> {high || 'Other end'}</label>
        </fieldset>
        <fieldset className="field">
          <legend>Where is it decided?</legend>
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
          <legend>Tag it, so it shows up with related things</legend>
          <div className="topics topics-small">
            {topics.map((topic) => (
              <button key={topic.id} type="button" className="topic" aria-pressed={tags.includes(topic.id)}
                onClick={() => setTags((current) => current.includes(topic.id) ? current.filter((id) => id !== topic.id) : [...current, topic.id])}>
                {topic.label}
              </button>
            ))}
          </div>
          <label className="field field-inline"><span>or a new tag</span><input value={newTopic} onChange={(event) => setNewTopic(event.currentTarget.value)} maxLength={60} /></label>
        </fieldset>
        {preview && <p className="preview">Reads as: <strong>{preview}</strong></p>}
        <button className="button" type="submit" disabled={!ready}>Add to my directions</button>
      </form>
    </details>
  );
}
