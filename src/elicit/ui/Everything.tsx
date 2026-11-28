import { useRef, useState, type FormEvent } from 'react';
import { LEVELS } from '../catalog';
import { ProfileSchema, phrase } from '../model';
import { autoGroupName, saveFile, useDimensions, useProfile, useStacks } from '../store';
import { everythingText } from '../takeaway';
import { Direction } from './bits';

export function Everything() {
  const dimensions = useDimensions();
  const profile = useProfile();
  const [status, setStatus] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const stacks = useStacks();
  const total = Object.keys(profile.directions).length;

  const download = () => saveFile(profile);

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
      <h1 className="page-title">Everything you’ve chosen</h1>
      {total === 0 && <p className="lede">Nothing yet. Start with whichever level you know best.</p>}

      <div className="levels-grid">
        {LEVELS.map((level) => {
          const { placed, unplaced } = stacks[level.id];
          return (
            <section className="level-card" key={level.id} aria-labelledby={`all-${level.id}`}>
              <h2 className="band" id={`all-${level.id}`}>{level.label}</h2>
              {placed.length + unplaced.length === 0
                ? <p className="level-empty">{level.blurb} <a href={`#/${level.id}/choose`}>Start {level.label.toLowerCase()}</a></p>
                : (
                  <>
                    <ol className="mini-stack">
                      {placed.map((id) => { const dimension = dimensions.get(id); return dimension ? <li key={id}><Direction dimension={dimension} pole={profile.directions[id]} /></li> : null; })}
                    </ol>
                    {unplaced.length > 0 && placed.length > 0 && <p className="mini-label">Not ranked yet</p>}
                    {unplaced.length > 0 && (
                      <ul className="mini-stack mini-loose">
                        {unplaced.map((id) => { const dimension = dimensions.get(id); return dimension ? <li key={id}><Direction dimension={dimension} pole={profile.directions[id]} /></li> : null; })}
                      </ul>
                    )}
                    <p className="level-links">
                      <a href={`#/${level.id}/stack`}>Open this list</a>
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
        <h2 className="section-title" id="data-title">Keep or move your work</h2>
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
  const chosen = Object.entries(profile.directions);

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    profile.addSynergy(name);
    setName('');
  };

  return (
    <section className="synergies" aria-labelledby="synergy-title">
      <h2 className="section-title" id="synergy-title">Synergies</h2>
      <p>A synergy is a group of your choices that work toward the same thing. Mark the ones that belong together here, or use “Say what this goes with” under any choice. A choice can sit in more than one group.</p>

      {profile.synergies.map((synergy) => {
        // Until the person names a group it carries a name made from its members, which is not shown as if they typed it.
        const autoName = (ids: string[]) => autoGroupName(ids.filter((id) => id in profile.directions && dimensions.has(id)).map((id) => phrase(dimensions.get(id)!, profile.directions[id])));
        const named = synergy.name !== autoName(synergy.dimensionIds);
        const toggle = (id: string) => {
          const next = synergy.dimensionIds.includes(id) ? synergy.dimensionIds.filter((member) => member !== id) : [...synergy.dimensionIds, id];
          profile.toggleSynergyMember(synergy.id, id);
          if (!named) profile.renameSynergy(synergy.id, autoName(next));
        };
        return (
        <article className="synergy" key={synergy.id}>
          <div className="synergy-head">
            <label className="field field-grow">
              <span className="visually-hidden">Group name (optional)</span>
              <input key={named ? 'named' : 'auto'} defaultValue={named ? synergy.name : ''} placeholder="Name this group (optional)" maxLength={60}
                onBlur={(event) => profile.renameSynergy(synergy.id, event.currentTarget.value.trim() || autoName(synergy.dimensionIds))} />
            </label>
            <button className="button button-quiet button-small" type="button" onClick={() => profile.removeSynergy(synergy.id)}>Delete group</button>
          </div>
          <div className="synergy-members" role="group" aria-label={named ? `Choices in ${synergy.name}` : 'Choices in this group'}>
            {chosen.map(([id, pole]) => {
              const dimension = dimensions.get(id);
              if (!dimension) return null;
              return (
                <button key={id} type="button" className="member" aria-pressed={synergy.dimensionIds.includes(id)} onClick={() => toggle(id)}>
                  <Direction dimension={dimension} pole={pole} />
                </button>
              );
            })}
          </div>
        </article>
        );
      })}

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
