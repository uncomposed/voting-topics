import { useState, type FormEvent } from 'react';
import { useProfile } from '../store';

/** Tag one direction into synergies, wherever that direction is shown. */
export function SynergyTags({ dimensionId, label }: { dimensionId: string; label: string }) {
  const synergies = useProfile((state) => state.synergies);
  const addSynergy = useProfile((state) => state.addSynergy);
  const toggle = useProfile((state) => state.toggleSynergyMember);
  const [name, setName] = useState('');
  const mine = synergies.filter((synergy) => synergy.dimensionIds.includes(dimensionId));

  const create = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    addSynergy(name, dimensionId);
    setName('');
  };

  return (
    <details className="syn">
      <summary aria-label={`Synergies for ${label}`}>
        {mine.length
          ? mine.map((synergy) => <span className="tag tag-synergy" key={synergy.id}>{synergy.name}</span>)
          : <span className="syn-prompt">Group with other directions</span>}
      </summary>
      <div className="syn-body">
        <p className="syn-help">A synergy is a name for directions that work toward the same thing. Tag two or more with it and they are shown together.</p>
        {synergies.length > 0 && (
          <div className="syn-choices" role="group" aria-label="Synergies">
            {synergies.map((synergy) => (
              <button key={synergy.id} type="button" className="topic" aria-pressed={synergy.dimensionIds.includes(dimensionId)} onClick={() => toggle(synergy.id, dimensionId)}>
                {synergy.name}
              </button>
            ))}
          </div>
        )}
        <form className="syn-new" onSubmit={create}>
          <label className="field field-grow">
            <span>{synergies.length ? 'Or start a new synergy' : 'Name what this works toward'}</span>
            <input value={name} onChange={(event) => setName(event.currentTarget.value)} placeholder="A city you can afford to stay in" maxLength={60} />
          </label>
          <button className="button button-small" type="submit" disabled={!name.trim()}>Add</button>
        </form>
      </div>
    </details>
  );
}
