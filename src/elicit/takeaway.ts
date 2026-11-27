import { LEVELS } from './catalog';
import { idsAt, phrase, stackOrder, type Dimension, type Level, type Profile } from './model';

/** Plain-text version of one level's stack, for pasting into a message or notes. */
export function levelText(profile: Profile, level: Level, dimensions: Map<string, Dimension>): string {
  const meta = LEVELS.find((item) => item.id === level)!;
  const { placed, unplaced } = stackOrder(profile.levels[level].order, idsAt(profile.directions, level, dimensions));
  const line = (id: string) => {
    const dimension = dimensions.get(id);
    return dimension ? phrase(dimension, profile.directions[id]) : null;
  };
  const lines = [`What I want to see move in ${meta.place}`, ''];
  placed.forEach((id, index) => { const text = line(id); if (text) lines.push(`${index + 1}. ${text}`); });
  if (unplaced.length) {
    if (placed.length) lines.push('', 'Not ranked yet:');
    unplaced.forEach((id) => { const text = line(id); if (text) lines.push(`- ${text}`); });
  }
  const members = new Set([...placed, ...unplaced]);
  const synergies = profile.synergies
    .map((synergy) => ({ name: synergy.name, ids: synergy.dimensionIds.filter((id) => members.has(id)) }))
    .filter((synergy) => synergy.ids.length > 1);
  if (synergies.length) {
    lines.push('', 'These go together:');
    for (const synergy of synergies) lines.push(`- ${synergy.name}: ${synergy.ids.map((id) => line(id)).filter(Boolean).join('; ')}`);
  }
  lines.push('', `Decided by: ${meta.deciders.join(', ')}`);
  return lines.join('\n');
}

export function everythingText(profile: Profile, dimensions: Map<string, Dimension>): string {
  return LEVELS
    .filter((level) => idsAt(profile.directions, level.id, dimensions).length)
    .map((level) => levelText(profile, level.id, dimensions))
    .join('\n\n\n');
}
