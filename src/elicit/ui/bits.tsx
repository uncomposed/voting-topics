import type { Dimension, Pole } from '../model';

/** The two ends of a dimension, drawn as a line with a ballot oval at each end. */
export function Axis({ dimension, pole, onPick }: { dimension: Dimension; pole: Pole | undefined; onPick: (pole: Pole) => void }) {
  return (
    <div className="axis-line" data-picked={pole} role="group" aria-label={dimension.name}>
      {([0, 1] as const).map((end) => (
        <button
          key={end}
          type="button"
          className={`end end-${end}`}
          aria-pressed={pole === end}
          onClick={() => onPick(end)}
        >
          <span className="oval" aria-hidden="true" />
          <span className="end-label">{dimension.poles[end]}</span>
        </button>
      ))}
      <span className="rail" aria-hidden="true" />
    </div>
  );
}

/** Small mark that says which end was chosen, used wherever a direction is listed. */
export function Heading({ pole }: { pole: Pole }) {
  return (
    <svg className="heading-mark" viewBox="0 0 28 12" width="28" height="12" aria-hidden="true" data-pole={pole}>
      <line x1="5" y1="6" x2="23" y2="6" />
      {pole === 0 ? <path d="M9 2 L4 6 L9 10" /> : <path d="M19 2 L24 6 L19 10" />}
    </svg>
  );
}

/** A direction written out: the chosen end in ink, then what it applies to. */
export function Direction({ dimension, pole }: { dimension: Dimension; pole: Pole }) {
  const [first, ...rest] = dimension.name.split(' ');
  const keepCase = first.length > 1 && first === first.toUpperCase();
  const lowered = keepCase ? first : first.charAt(0).toLowerCase() + first.slice(1);
  return (
    <span className="direction">
      <Heading pole={pole} />
      <span><strong>{dimension.poles[pole]}</strong> {[lowered, ...rest].join(' ')}</span>
    </span>
  );
}
