import { parts, type Dimension, type Pole } from '../model';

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

/** A dimension nearly everyone wants moved the same way: one mark that says "this matters to me". */
export function OneEnd({ dimension, picked, onPick }: { dimension: Dimension; picked: boolean; onPick: (pole: Pole) => void }) {
  const pole = dimension.common ?? 0;
  const [lead, rest] = parts(dimension, pole);
  return (
    <div className="one-end" role="group" aria-label={dimension.name}>
      <button type="button" className="end" aria-pressed={picked} onClick={() => onPick(pole)}>
        <span className="oval" aria-hidden="true" />
        <span className="end-label">{lead && <><strong>{lead}</strong>{' '}</>}{rest}</span>
      </button>
    </div>
  );
}

/** A direction written out: the chosen end in bold, then what it applies to. */
export function Direction({ dimension, pole }: { dimension: Dimension; pole: Pole }) {
  const [lead, rest] = parts(dimension, pole);
  return <span className="direction"><span>{lead && <><strong>{lead}</strong>{' '}</>}{rest}</span></span>;
}
