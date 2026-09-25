/* Scoring engine for the prototype.
   The score, coverage, and ballot translation follow src/domain/scoring.ts exactly.
   "why" and "whatWouldChange" are new: they are the explanations this redesign proposes. */
window.VT = window.VT || {};

(function () {
  const CONFIDENCE = { low: 0.5, medium: 0.75, high: 1 };
  const MIN_COVERAGE = 0.6;
  const CLOSE = 0.25;

  function cellsFor(contestId, evidence) {
    const map = new Map();
    for (const e of evidence) if (e.contest === contestId) map.set(e.option + '|' + e.priority, e);
    return map;
  }

  function scoreOption(contest, optionId, weights, cells) {
    let num = 0, den = 0, covNum = 0, covDen = 0;
    const parts = [];
    for (const p of contest.relevant) {
      const w = weights[p];
      if (w == null || w === 0) continue;
      covDen += w;
      const cell = cells.get(optionId + '|' + p);
      if (!cell || cell.fit == null) continue;
      const c = CONFIDENCE[cell.confidence] ?? 1;
      num += w * cell.fit * c;
      den += w * c;
      covNum += w * c;
      parts.push({ priority: p, weight: w, fit: cell.fit, confidence: cell.confidence, contribution: w * cell.fit * c });
    }
    return { optionId, score: den === 0 ? 0 : num / den, coverage: covDen === 0 ? 1 : covNum / covDen, parts };
  }

  function sorted(scores) {
    return [...scores].sort((a, b) => b.score - a.score || a.optionId.localeCompare(b.optionId));
  }

  function translate(contest, scores) {
    const s = sorted(scores);
    switch (contest.method) {
      case 'fptp':
        return { mark: { selected: s.length ? [s[0].optionId] : [] }, close: s.length > 1 && s[0].score - s[1].score < CLOSE };
      case 'choose-up-to': {
        const selected = s.slice(0, contest.max).map((x) => x.optionId);
        const close = s.length > contest.max && s[contest.max - 1].score - s[contest.max].score < CLOSE;
        return { mark: { selected }, close };
      }
      case 'rcv': {
        const ranked = s.slice(0, contest.max);
        const close = ranked.some((x, i) => i > 0 && ranked[i - 1].score - x.score < CLOSE);
        return { mark: { ranked: ranked.map((x) => x.optionId) }, close };
      }
      case 'star':
        return { mark: { scores: Object.fromEntries(scores.map((x) => [x.optionId, Math.round(x.score)])) }, close: false };
      default: {
        const yes = scores.find((x) => x.optionId === 'yes')?.score ?? 0;
        const no = scores.find((x) => x.optionId === 'no')?.score ?? 0;
        const close = Math.abs(yes - no) < CLOSE;
        return { mark: { position: close ? 'abstain' : yes > no ? 'yes' : 'no' }, close };
      }
    }
  }

  function markKey(mark) {
    if (mark.selected) return 'S:' + [...mark.selected].sort().join(',');
    if (mark.ranked) return 'R:' + mark.ranked.join(',');
    if (mark.scores) return 'T:' + Object.keys(mark.scores).sort().map((k) => k + '=' + mark.scores[k]).join(',');
    return 'Y:' + mark.position;
  }

  function optionName(contest, id) {
    return contest.options.find((o) => o.id === id)?.name ?? id;
  }

  function joinNames(list) {
    if (list.length <= 1) return list.join('');
    return list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  }

  function describeMark(contest, mark) {
    if (mark.selected) return mark.selected.length ? joinNames(mark.selected.map((id) => optionName(contest, id))) : 'No selection';
    if (mark.ranked) return mark.ranked.map((id, i) => ordinal(i + 1) + ' ' + optionName(contest, id)).join(', ');
    if (mark.scores) return contest.options.map((o) => o.name + ' ' + mark.scores[o.id]).join(', ');
    return mark.position === 'abstain' ? 'Leave blank (too close to call)' : mark.position === 'yes' ? 'Yes' : 'No';
  }

  function ordinal(n) {
    return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
  }

  /* The two options whose order decides the mark. */
  function decidingPair(contest, scores) {
    const s = sorted(scores);
    if (contest.method === 'choose-up-to' && s.length > contest.max) return [s[contest.max - 1], s[contest.max]];
    return [s[0], s[1]];
  }

  function evaluate(contest, weights, evidence) {
    const cells = cellsFor(contest.id, evidence);
    const scores = contest.options.map((o) => scoreOption(contest, o.id, weights, cells));
    const { mark, close } = translate(contest, scores);
    const lowCoverage = scores.filter((x) => x.coverage < MIN_COVERAGE).map((x) => x.optionId);
    const unknowns = [...cells.values()].filter((c) => c.fit == null && contest.relevant.includes(c.priority));
    return { contest, scores, mark, key: markKey(mark), close, lowCoverage, unknowns, cells };
  }

  /* Plain-language trade-off between the two options that decide the mark. */
  function why(result, weights, priorities) {
    const { contest, scores, cells } = result;
    const [a, b] = decidingPair(contest, scores);
    if (!a || !b) return '';
    const nick = (id) => priorities.find((p) => p.id === id)?.nick ?? id;
    const aLeads = [], bLeads = [];
    const ordered = [...contest.relevant].sort((x, y) => (weights[y] ?? 0) - (weights[x] ?? 0));
    for (const p of ordered) {
      const ca = cells.get(a.optionId + '|' + p), cb = cells.get(b.optionId + '|' + p);
      if (!ca || !cb || ca.fit == null || cb.fit == null) continue;
      if (ca.fit > cb.fit) aLeads.push(nick(p));
      else if (cb.fit > ca.fit) bLeads.push(nick(p));
    }
    const an = optionName(contest, a.optionId), bn = optionName(contest, b.optionId);
    const parts = [];
    if (aLeads.length) parts.push(`${an} leads on ${joinNames(aLeads)}.`);
    if (bLeads.length) parts.push(`${bn} leads on ${joinNames(bLeads)}.`);
    if (!bLeads.length && aLeads.length) parts.push(`${bn} does not lead on anything weighed here.`);
    return parts.join(' ');
  }

  /* Smallest single-rating change that would change the mark. */
  function whatWouldChange(result, weights, evidence, priorities) {
    const { contest, key } = result;
    const found = [];
    for (const p of contest.relevant) {
      const current = weights[p] ?? 0;
      for (let d = 1; d <= 5; d++) {
        const hasBasis = (r) => contest.relevant.some((q) => (q === p ? r : weights[q] ?? 0) > 0);
        const hit = [current - d, current + d].filter((r) => r >= 0 && r <= 5 && hasBasis(r))
          .map((r) => ({ r, next: evaluate(contest, { ...weights, [p]: r }, evidence) }))
          .find((t) => t.next.key !== key);
        if (hit) { found.push({ priority: p, from: current, to: hit.r, dist: d, mark: hit.next.mark }); break; }
      }
    }
    if (!found.length) return [];
    const min = Math.min(...found.map((f) => f.dist));
    const nick = (id) => priorities.find((p) => p.id === id)?.nick ?? id;
    return found.filter((f) => f.dist === min).slice(0, 2).map((f) => ({
      ...f,
      text: `${nick(f.priority)} at ${f.to}${f.to === 0 || f.to === 5 ? '' : f.to < f.from ? ' or lower' : ' or higher'} changes this to ${describeMark(contest, f.mark)}.`,
    }));
  }

  /* Score gap between the two options that decide the mark. */
  function margin(result) {
    const [a, b] = decidingPair(result.contest, result.scores);
    return a && b ? a.score - b.score : Infinity;
  }

  function evaluateAll(contests, weights, evidence) {
    return contests.map((c) => ({ ...evaluate(c, weights, evidence), weights }));
  }

  VT.engine = { evaluate, evaluateAll, margin, why, whatWouldChange, describeMark, optionName, markKey, ordinal, joinNames, MIN_COVERAGE, CLOSE };
})();
