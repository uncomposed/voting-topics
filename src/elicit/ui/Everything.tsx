import { useRef, useState, type FormEvent } from 'react';
import { LEVELS } from '../catalog';
import { ProfileSchema, stackOrder } from '../model';
import { useDimensions, useProfile } from '../store';
import { everythingText } from '../takeaway';
import { Direction } from './bits';

export function Everything() {
  const dimensions = useDimensions();
  const profile = useProfile();
  const [status, setStatus] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const total = LEVELS.reduce((sum, level) => sum + Object.keys(profile.levels[level.id].picks).length, 0);

  const download = () => {
    const { version, topics, customTopics, customDimensions, levels, synergies } = profile;
    const blob = new Blob([`${JSON.stringify({ version, topics, customTopics, customDimensions, levels, synergies }, null, 2)}\n`], { type: 'application/json' });
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(blob);
    anchor.download = 'my-directions.json';
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  };

  const open = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = ProfileSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) { setStatus('That file isn’t a Voting Topics directions file, so nothing changed.'); return; }
      if (total > 0 && !window.confirm('Opening this file replaces everything you have here now. Continue?')) return;
      profile.replaceProfile(parsed.data);
      setStatus('Opened.');
    } catch {
      setStatus('That file couldn’t be read, so nothing changed.');
    }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(everythingText(profile, dimensions)); setStatus('Copied.'); }
    catch { setStatus('Copying is blocked in this browser. Use Print instead.'); }
  };

  return (
    <div className="everything">
      <h2 className="page-title">Everything you’ve chosen</h2>
      {total === 0 && <p className="lede">Nothing yet. Start with whichever level you know best.</p>}

      <div className="levels-grid">
        {LEVELS.map((level) => {
          const state = profile.levels[level.id];
          const { placed, unplaced } = stackOrder(state);
          return (
            <section className="level-card" key={level.id} aria-labelledby={`all-${level.id}`}>
              <h3 className="band" id={`all-${level.id}`}>{level.label}</h3>
              {placed.length + unplaced.length === 0
                ? <p className="level-empty">{level.blurb} <a href={`#/${level.id}/choose`}>Start {level.label.toLowerCase()}</a></p>
                : (
                  <>
                    <ol className="mini-stack">
                      {placed.map((id) => { const dimension = dimensions.get(id); return dimension ? <li key={id}><Direction dimension={dimension} pole={state.picks[id]} /></li> : null; })}
                    </ol>
                    {unplaced.length > 0 && (
                      <ul className="mini-stack mini-loose">
                        {unplaced.map((id) => { const dimension = dimensions.get(id); return dimension ? <li key={id}><Direction dimension={dimension} pole={state.picks[id]} /></li> : null; })}
                      </ul>
                    )}
                    <p className="level-links">
                      <a href={`#/${level.id}/stack`}>Open stack</a>
                      {unplaced.length > 0 && <span>{unplaced.length} not ranked</span>}
                    </p>
                  </>
                )}
            </section>
          );
        })}
      </div>

      {total > 0 && <Synergies />}

      <section className="data" aria-labelledby="data-title">
        <h3 className="section-title" id="data-title">Keep or move your work</h3>
        <p>Everything stays in this browser. Nothing is sent anywhere. Save a file if you want a copy or want to continue on another device.</p>
        <div className="keep-actions">
          <button className="button" type="button" disabled={total === 0} onClick={copy}>Copy all as text</button>
          <button className="button" type="button" disabled={total === 0} onClick={() => window.print()}>Print</button>
          <button className="button" type="button" disabled={total === 0} onClick={download}>Save a file</button>
          <button className="button" type="button" onClick={() => fileRef.current?.click()}>Open a saved file</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { void open(event.currentTarget.files?.[0]); event.currentTarget.value = ''; }} />
          <button className="button button-quiet" type="button" disabled={total === 0}
            onClick={() => { if (window.confirm('Erase everything you’ve chosen at every level?')) { profile.reset(); setStatus('Erased.'); } }}>
            Start over
          </button>
        </div>
        <p className="keep-status" role="status">{status}</p>
      </section>
    </div>
  );
}

function Synergies() {
  const dimensions = useDimensions();
  const profile = useProfile();
  const [name, setName] = useState('');
  const chosen = [...new Map(LEVELS.flatMap((level) => Object.entries(profile.levels[level.id].picks))).entries()];

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    profile.addSynergy(name);
    setName('');
  };

  return (
    <section className="synergies" aria-labelledby="synergy-title">
      <h3 className="section-title" id="synergy-title">Directions that work together</h3>
      <p>Some of what you want reinforces the rest. Name a group and tag the directions that belong in it. A direction can sit in more than one group.</p>

      {profile.synergies.map((synergy) => (
        <article className="synergy" key={synergy.id}>
          <div className="synergy-head">
            <label className="field field-grow">
              <span className="visually-hidden">Group name</span>
              <input defaultValue={synergy.name} maxLength={60} onBlur={(event) => profile.renameSynergy(synergy.id, event.currentTarget.value)} />
            </label>
            <button className="button button-quiet button-small" type="button" onClick={() => profile.removeSynergy(synergy.id)}>Delete group</button>
          </div>
          <div className="synergy-members" role="group" aria-label={`Directions in ${synergy.name}`}>
            {chosen.map(([id, pole]) => {
              const dimension = dimensions.get(id);
              if (!dimension) return null;
              return (
                <button key={id} type="button" className="member" aria-pressed={synergy.dimensionIds.includes(id)} onClick={() => profile.toggleSynergyMember(synergy.id, id)}>
                  <Direction dimension={dimension} pole={pole} />
                </button>
              );
            })}
          </div>
        </article>
      ))}

      <form className="synergy-new" onSubmit={add}>
        <label className="field field-grow">
          <span>New group</span>
          <input value={name} onChange={(event) => setName(event.currentTarget.value)} placeholder="A city you can afford to stay in" maxLength={60} />
        </label>
        <button className="button" type="submit" disabled={!name.trim()}>Add group</button>
      </form>
    </section>
  );
}
