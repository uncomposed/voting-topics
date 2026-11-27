import { useEffect, useState } from 'react';
import { LEVELS } from '../catalog';
import { LEVEL_IDS, type Level } from '../model';
import { useProfile } from '../store';
import { Choose } from './Choose';
import { Compare } from './Compare';
import { Everything } from './Everything';
import { Home } from './Home';
import { Stack } from './Stack';

type Step = 'choose' | 'compare' | 'stack';
type Route = { page: 'home' } | { page: 'everything' } | { page: 'level'; level: Level; step: Step };

function parse(hash: string): Route {
  const [first, second] = hash.replace(/^#\/?/u, '').split('/');
  if (first === 'everything') return { page: 'everything' };
  if ((LEVEL_IDS as readonly string[]).includes(first)) {
    const step: Step = second === 'compare' || second === 'stack' ? second : 'choose';
    return { page: 'level', level: first as Level, step };
  }
  return { page: 'home' };
}

const STEPS: Array<{ id: Step; label: string }> = [
  { id: 'choose', label: 'Choose' },
  { id: 'compare', label: 'Compare' },
  { id: 'stack', label: 'Stack' },
];

export default function App() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  const levels = useProfile((state) => state.levels);

  useEffect(() => {
    const onChange = () => { setRoute(parse(window.location.hash)); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const meta = route.page === 'level' ? LEVELS.find((level) => level.id === route.level)! : null;

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="masthead">
        <a className="brand" href="#/">Voting Topics</a>
        <nav className="levels-nav" aria-label="Levels of government">
          {LEVELS.map((level) => {
            const count = Object.keys(levels[level.id].picks).length;
            const current = route.page === 'level' && route.level === level.id;
            return (
              <a key={level.id} href={`#/${level.id}/choose`} aria-current={current ? 'page' : undefined}>
                {level.label}{count > 0 && <span className="pill" aria-label={`${count} chosen`}>{count}</span>}
              </a>
            );
          })}
          <a className="nav-all" href="#/everything" aria-current={route.page === 'everything' ? 'page' : undefined}>Everything</a>
        </nav>
      </header>

      {route.page === 'level' && meta && (
        <div className="level-head">
          <p className="level-head-name">{meta.label}</p>
          <nav className="steps" aria-label={`${meta.label} steps`}>
            {STEPS.map((step, index) => (
              <a key={step.id} href={`#/${route.level}/${step.id}`} aria-current={route.step === step.id ? 'step' : undefined}>
                <span className="step-number">{index + 1}</span>{step.label}
              </a>
            ))}
          </nav>
        </div>
      )}

      <main id="main" className="page">
        {route.page === 'home' && <Home />}
        {route.page === 'everything' && <Everything />}
        {route.page === 'level' && route.step === 'choose' && <Choose level={route.level} key={route.level} />}
        {route.page === 'level' && route.step === 'compare' && <Compare level={route.level} key={route.level} />}
        {route.page === 'level' && route.step === 'stack' && <Stack level={route.level} key={route.level} />}
      </main>
    </>
  );
}
