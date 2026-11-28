import { useId, useState } from 'react';
import { LEVELS } from '../catalog';
import { LEVEL_IDS, phrase } from '../model';
import { autoGroupName, useDimensions, useProfile } from '../store';

/**
 * Say which of the person's other choices one direction goes with, wherever that direction is shown.
 * The person ticks choices; the group (stored as a synergy) is made for them and naming it is optional.
 */
export function SynergyTags({ dimensionId, label }: { dimensionId: string; label: string }) {
  const dimensions = useDimensions();
  const directions = useProfile((state) => state.directions);
  const synergies = useProfile((state) => state.synergies);
  const addSynergy = useProfile((state) => state.addSynergy);
  const renameSynergy = useProfile((state) => state.renameSynergy);
  const removeSynergy = useProfile((state) => state.removeSynergy);
  const toggleMember = useProfile((state) => state.toggleSynergyMember);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const bodyId = useId();

  const known = (id: string) => id in directions && dimensions.has(id);
  const text = (id: string) => phrase(dimensions.get(id)!, directions[id]);
  const nameFor = (ids: string[]) => autoGroupName(ids.filter(known).map(text));

  // This control edits the first group the row is in. Others, if any, are edited on the Everything page.
  const group = synergies.find((synergy) => synergy.dimensionIds.includes(dimensionId));
  const partners = group ? group.dimensionIds.filter((id) => id !== dimensionId && known(id)) : [];
  const named = Boolean(group) && group!.name !== nameFor(group!.dimensionIds);

  // Choices decided at the level on screen come first.
  const level = LEVEL_IDS.find((id) => window.location.hash.startsWith(`#/${id}/`));
  const here = (id: string) => !level || dimensions.get(id)!.levels.includes(level);
  const others = Object.keys(directions).filter((id) => id !== dimensionId && known(id));
  const options = [...others.filter(here), ...others.filter((id) => !here(id))];
  const where = (id: string) => LEVELS.filter((item) => dimensions.get(id)!.levels.includes(item.id)).map((item) => item.label.toLowerCase()).join(' and ');

  const tick = (otherId: string) => {
    if (!group) {
      const id = addSynergy(nameFor([dimensionId, otherId]), dimensionId);
      toggleMember(id, otherId);
      return;
    }
    const leaving = group.dimensionIds.includes(otherId);
    const next = leaving ? group.dimensionIds.filter((id) => id !== otherId) : [...group.dimensionIds, otherId];
    // A group of one is not a group.
    if (leaving && next.filter(known).length < 2) { removeSynergy(group.id); setDraft(null); return; }
    toggleMember(group.id, otherId);
    if (!named) renameSynergy(group.id, nameFor(next));
  };

  const rename = (value: string) => {
    if (!group) return;
    setDraft(value);
    renameSynergy(group.id, value.trim() ? value : nameFor(group.dimensionIds));
  };

  const shownPartners = partners.slice(0, 2).map(text).join('; ');
  const morePartners = partners.length > 2 ? ` and ${partners.length - 2} more` : '';

  // The spoken name starts with the words on screen, then says which choice it belongs to.
  const summary = partners.length > 0
    ? `Goes with: ${shownPartners}${morePartners}${named ? `, group “${group!.name}”` : ''}. ${open ? 'Close' : 'Change'}`
    : open ? 'Close' : 'Say what this goes with';

  return (
    <div className="syn">
      <button type="button" className="syn-toggle" aria-expanded={open} aria-controls={open ? bodyId : undefined} aria-label={`${summary}, for ${label}`} onClick={() => setOpen(!open)}>
        {partners.length > 0 ? (
          <>
            <span className="syn-with">Goes with: {shownPartners}{morePartners}</span>
            {named && <span className="tag tag-synergy">{group!.name}</span>}
            <span className="syn-change">{open ? 'Close' : 'Change'}</span>
          </>
        ) : (
          <span className="syn-prompt">{open ? 'Close' : 'Say what this goes with'}</span>
        )}
      </button>

      {open && (
        <div className="syn-body" id={bodyId}>
          {options.length === 0 ? (
            <p className="syn-help">You haven’t chosen anything else yet. Once you have, you can say here which of your choices go together.</p>
          ) : (
            <fieldset className="syn-list">
              <legend>Which of your other choices does this go with?</legend>
              <p className="syn-help">Tick any that work toward the same thing. They are listed together in the text you copy and on the Everything page. This is optional.</p>
              <ul>
                {options.map((id) => (
                  <li key={id}>
                    <label className="syn-option">
                      <input type="checkbox" checked={partners.includes(id)} onChange={() => tick(id)} />
                      <span>{text(id)}{!here(id) && <span className="syn-level"> ({where(id)})</span>}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}
          {group && partners.length > 0 && (
            <label className="field">
              <span>Name this group (optional)</span>
              <input
                value={draft ?? (named ? group.name : '')}
                onChange={(event) => rename(event.currentTarget.value)}
                onBlur={() => setDraft(null)}
                placeholder="What they work toward, such as “A city I can afford to stay in”"
                maxLength={60}
              />
            </label>
          )}
          <div><button type="button" className="link-button" onClick={() => setOpen(false)}>Done</button></div>
        </div>
      )}
    </div>
  );
}
