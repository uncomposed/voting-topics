import { useState } from 'react';
import { DIMENSIONS, LEVELS } from '../catalog';
import { phrase, type Pole } from '../model';
import { useStacks } from '../store';
import { Axis } from './bits';

const SAMPLE = DIMENSIONS.find((dimension) => dimension.id === 'infill')!;

export function Home() {
  const stacks = useStacks();
  // The sample is only a try: it is not saved as one of the person's directions.
  const [samplePole, setSamplePole] = useState<Pole>();

  return (
    <div className="home">
      <div className="home-head">
        <h1 className="home-title">Which way should things move?</h1>
        <p className="home-lede">
          Before you look at a single candidate, get clear on what you want. Pick the things you care about, say which
          direction each should go, then sort out which matter most.
        </p>
      </div>

      <div className="home-levels">
        <h2 className="section-title">Start with the level you know best</h2>
        <p className="home-sub">Each one stands alone. Finish any of them and you leave with a ranked list for that level.</p>
        <ul className="level-list">
          {LEVELS.map((level) => {
            const { placed, unplaced } = stacks[level.id];
            const count = placed.length + unplaced.length;
            const href = count === 0 ? `#/${level.id}/choose` : placed.length ? `#/${level.id}/stack` : `#/${level.id}/choose`;
            return (
              <li key={level.id}>
                <a className="level-row" href={href}>
                  <span className="level-name">{level.label}</span>
                  <span className="level-blurb">{level.blurb}</span>
                  <span className="level-state">
                    {count === 0 ? 'Not started' : !placed.length ? `${count} chosen` : unplaced.length ? `${placed.length} ranked, ${unplaced.length} to place` : `${count} ranked`}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="home-foot">
          A direction counts at every level that decides it, so choosing at one level can start another.
          Everything stays in this browser. Nothing is sent anywhere.
        </p>
      </div>

      <div className="try">
        <p className="try-label">This is a direction. Try one.</p>
        <p className="try-name">{SAMPLE.name}</p>
        <Axis dimension={SAMPLE} pole={samplePole} onPick={(pole) => setSamplePole(samplePole === pole ? undefined : pole)} />
        <p className="try-note" aria-live="polite">
          {samplePole === undefined
            ? 'Choose the end you’d want.'
            : <>You’d want: <strong>{phrase(SAMPLE, samplePole)}</strong>. That was only a try and isn’t saved. <a href="#/local/choose">Start with local</a></>}
        </p>
      </div>
    </div>
  );
}
