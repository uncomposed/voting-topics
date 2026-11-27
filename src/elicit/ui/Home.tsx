import { DIMENSIONS, LEVELS } from '../catalog';
import { stackOrder } from '../model';
import { useProfile } from '../store';
import { Axis } from './bits';

const SAMPLE = DIMENSIONS.find((dimension) => dimension.id === 'housing-cost')!;

export function Home() {
  const levels = useProfile((state) => state.levels);
  const pick = useProfile((state) => state.pick);
  const samplePole = levels.local.picks[SAMPLE.id];

  return (
    <div className="home">
      <h1 className="home-title">Which way should things move?</h1>
      <p className="home-lede">
        Before you look at a single candidate, get clear on what you want. Pick the things you care about, say which
        direction each should go, then sort out which matter most.
      </p>

      <div className="try">
        <p className="try-name">{SAMPLE.name}</p>
        <Axis dimension={SAMPLE} pole={samplePole} onPick={(pole) => pick('local', SAMPLE.id, pole)} />
        <p className="try-note" aria-live="polite">
          {samplePole === undefined
            ? 'Try it. Tap the end you’d want.'
            : <>That’s your first local direction. <a href="#/local/choose">Keep going with local</a></>}
        </p>
      </div>

      <h2 className="section-title">Start with the level you know best</h2>
      <p className="home-sub">Each one stands alone. Finish any of them and you leave with a ranked list for that level.</p>
      <ul className="level-list">
        {LEVELS.map((level) => {
          const state = levels[level.id];
          const { placed, unplaced } = stackOrder(state);
          const count = placed.length + unplaced.length;
          const href = count === 0 ? `#/${level.id}/choose` : placed.length ? `#/${level.id}/stack` : `#/${level.id}/choose`;
          return (
            <li key={level.id}>
              <a className="level-row" href={href}>
                <span className="level-name">{level.label}</span>
                <span className="level-blurb">{level.blurb}</span>
                <span className="level-state">
                  {count === 0 ? 'Not started' : placed.length ? `${count} ranked` : `${count} chosen`}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="home-foot">Everything stays in this browser. Nothing is sent anywhere.</p>
    </div>
  );
}
