/* Shared state, routing, and the ballot renderer used by every room. */
window.VT = window.VT || {};

(function () {
  const { data, engine } = VT;
  const ROOMS = ['proposal', 'letter', 'session', 'agents'];

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Author priorities plus any added during the session prototype. */
  const allPrios = () => {
    const extra = (VT.state?.session?.priorities ?? []).filter((p) => !data.priorities.some((d) => d.id === p.id));
    return [...data.priorities, ...extra.map((p) => ({ ...p, nick: p.nick ?? p.title }))];
  };
  const prio = (id) => allPrios().find((p) => p.id === id);
  const nick = (id) => prio(id)?.nick ?? id;
  const mayaWeights = () => Object.fromEntries(data.priorities.map((p) => [p.id, p.weight]));

  const ICON_ALERT = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 21h20L12 3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="18" r="1.2" fill="currentColor"/></svg>';
  const ICON_Q = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.2" fill="currentColor"/></svg>';

  function fitDots(fit, confidence) {
    if (fit == null) return '<span class="cell-unknown">Unknown</span>';
    const med = confidence && confidence !== 'high';
    let dots = '';
    for (let i = 1; i <= 5; i++) dots += `<i class="${i <= fit ? 'on' : ''}"></i>`;
    return `<span class="fitdots${med ? ' med' : ''}" aria-hidden="true">${dots}</span> <b class="num">${fit}</b>${med ? ` <span class="muted">${esc(confidence)}</span>` : ''}<span class="sr-only"> fit ${fit} of 5${med ? ', ' + confidence + ' confidence' : ''}</span>`;
  }

  function markHas(contest, mark, optionId) {
    if (mark.selected) return mark.selected.includes(optionId);
    if (mark.position) return mark.position === optionId;
    return false;
  }

  function scoreBars(optionId, maya, you) {
    const m = maya.scores.find((s) => s.optionId === optionId);
    const y = you?.scores.find((s) => s.optionId === optionId);
    const bar = (s, cls, who) => `<div class="bar ${cls}"><div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${(s.score / 5) * 100}%"></div></div><b>${s.score.toFixed(1)}</b><span class="sr-only">${who} ratings give a match of ${s.score.toFixed(1)} out of 5</span></div>`;
    return `<div class="bars">${bar(m, 'm', 'Maya’s')}${y ? bar(y, 'you', 'Your') : ''}</div>`;
  }

  /* Name missing evidence plainly. Confidence-weighted coverage only shows when it drops below the 60% line. */
  function coverageNote(result, optionId) {
    const s = result.scores.find((x) => x.optionId === optionId);
    const cellsFor = result.contest.relevant.map((p) => result.cells.get(optionId + '|' + p));
    const unknown = cellsFor.filter((c) => c && c.fit == null).length;
    const missing = cellsFor.filter((c) => !c).length;
    const bits = [];
    if (unknown) bits.push(`${unknown} unknown`);
    if (missing) bits.push(`${missing} not counted yet`);
    if (s && s.coverage < engine.MIN_COVERAGE) bits.push(`only ${Math.round(s.coverage * 100)}% evidence coverage`);
    return bits.length ? `<small>${bits.join(' · ')}</small>` : '';
  }

  /* Render options in the contest's real ballot layout. */
  function optionsHTML(result, youResult, opts) {
    const { contest, mark } = result;
    const ym = youResult?.mark;
    const labelFor = (o, m, y) => {
      const who = [m ? 'Maya marked' : '', y ? 'you marked' : ''].filter(Boolean).join(' and ');
      return who ? `${o.name}: ${who}` : `${o.name}: not marked`;
    };
    if (contest.method === 'rcv' || contest.method === 'star') {
      const cols = contest.method === 'rcv' ? Array.from({ length: contest.max }, (_, i) => i) : [0, 1, 2, 3, 4, 5];
      const colLabel = (c) => (contest.method === 'rcv' ? engine.ordinal(c + 1) : String(c));
      const pos = (mk, id) => (mk ? (contest.method === 'rcv' ? mk.ranked.indexOf(id) : mk.scores[id]) : -1);
      const rows = contest.options.map((o) => {
        const mp = pos(mark, o.id), yp = pos(ym, o.id);
        const ovals = cols.map((c) => `<span class="oval ${mp === c ? 'm' : ''} ${ym && yp === c ? 'y' : ''}" aria-hidden="true">${esc(colLabel(c))}</span>`).join('');
        const sr = contest.method === 'rcv'
          ? `${o.name}: Maya ranked ${mp >= 0 ? engine.ordinal(mp + 1) : 'not ranked'}${ym ? `, you ranked ${yp >= 0 ? engine.ordinal(yp + 1) : 'not ranked'}` : ''}`
          : `${o.name}: Maya scored ${mp}${ym ? `, you scored ${yp}` : ''}`;
        return `<div class="opt"><div class="opt-name">${esc(o.name)}${coverageNote(result, o.id)}</div><div class="ovals-inline" role="img" aria-label="${esc(sr)}">${ovals}</div>${opts.bars === false ? '' : scoreBars(o.id, result, youResult)}</div>`;
      }).join('');
      const head = `<div class="opt" aria-hidden="true"><span class="xs muted">${contest.method === 'rcv' ? 'Candidate' : 'Candidate'}</span><div class="col-labels">${cols.map((c) => `<span>${esc(contest.method === 'rcv' ? engine.ordinal(c + 1) : c)}</span>`).join('')}</div><span class="xs muted">${opts.bars === false ? '' : 'Match with priorities, 0–5'}</span></div>`;
      return `<div class="method-grid"><div class="opt-table">${head}${rows}</div></div>`;
    }
    const rows = contest.options.map((o) => {
      const m = markHas(contest, mark, o.id), y = ym ? markHas(contest, ym, o.id) : false;
      return `<div class="opt"><span class="oval lg ${m ? 'm' : ''} ${y ? 'y' : ''}" role="img" aria-label="${esc(labelFor(o, m, y))}"></span><div class="opt-name">${esc(o.name)}${coverageNote(result, o.id)}</div>${opts.bars === false ? '' : scoreBars(o.id, result, youResult)}</div>`;
    }).join('');
    return `<div class="opt-table">${rows}</div>`;
  }

  function receiptsHTML(result, evidence, weights, you, key) {
    const { contest } = result;
    const cells = new Map(evidence.filter((e) => e.contest === contest.id).map((e) => [e.option + '|' + e.priority, e]));
    const head = contest.relevant.map((p) => `<th scope="col">${esc(nick(p))}<small>Maya ${weights[p]}${you && you[p] != null && you[p] !== weights[p] ? ` · you ${you[p]}` : ''}</small></th>`).join('');
    const body = contest.options.map((o) => `<tr><th scope="row">${esc(o.name)}</th>${contest.relevant.map((p) => {
      const c = cells.get(o.id + '|' + p);
      if (!c || c.fit == null) return `<td class="hatch-cell"><span class="hatch" style="display:inline-block;width:18px;height:10px;vertical-align:middle;border:1px solid var(--rule-strong)"></span> <b>Unknown</b></td>`;
      return `<td>${fitDots(c.fit, c.confidence)}</td>`;
    }).join('')}</tr>`).join('');
    const sourcesUsed = new Set();
    const claims = contest.options.map((o) => contest.relevant.map((p) => {
      const c = cells.get(o.id + '|' + p);
      if (!c) return '';
      sourcesUsed.add(c.source);
      const src = data.sources[c.source];
      const by = c.who === 'agent' ? 'Drafted by an agent · checked by Maya' : 'Researched by Maya';
      return `<li><strong>${esc(o.name)} · ${esc(nick(p))}: ${c.fit == null ? 'Unknown' : c.fit + ' of 5'}</strong><span>${esc(c.claim)}</span><span class="by">${esc(by)} · <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a></span></li>`;
    }).join('')).join('');
    const n = [...cells.values()].length;
    return `<details class="receipts" data-k="${esc(key)}" ${VT.state.open.has(key) ? 'open' : ''}><summary>See the receipts · ${n} claims, ${sourcesUsed.size} source${sourcesUsed.size === 1 ? '' : 's'}</summary>
      <p class="xs muted" style="margin-top:8px">How well each option fits each priority, 0–5, from cited evidence. Lighter dots mean medium confidence, which counts for less.</p>
      <div class="matrix-scroll"><table class="matrix"><thead><tr><th scope="col">Option</th>${head}</tr></thead><tbody>${body}</tbody></table></div>
      <ul class="claims">${claims}</ul></details>`;
  }

  /* One contest, drawn as a section of a sample ballot. */
  function contestHTML(result, youResult, opts = {}) {
    const { contest } = result;
    const weights = opts.weights;
    const youW = opts.youWeights;
    const differs = youResult && youResult.key !== result.key;
    const active = youResult ?? result;
    const activeW = youResult ? youW : weights;
    const why = engine.why(active, activeW, allPrios());
    const change = engine.whatWouldChange(active, activeW, opts.evidence, allPrios());
    const sorted = [...active.scores].sort((a, b) => b.score - a.score);
    let pair = [sorted[0], sorted[1]];
    if (contest.method === 'choose-up-to') pair = [sorted[contest.max - 1], sorted[contest.max]];
    const margin = pair[1] ? (pair[0].score - pair[1].score) : 0;

    const parts = [];
    parts.push(optionsHTML(result, youResult, opts));

    const lines = [];
    if (differs) {
      const reasons = contest.relevant.filter((p) => youW[p] !== weights[p]).map((p) => `${nick(p)} ${youW[p]} (Maya ${weights[p]})`);
      lines.push(`<div class="changed" role="status"><strong>With your ratings: ${esc(engine.describeMark(contest, youResult.mark))}</strong><span>Maya marked ${esc(engine.describeMark(contest, result.mark))}. You rated ${esc(engine.joinNames(reasons))}.</span></div>`);
    }
    const author = VT.state.session.sign.trim() || data.author.name;
    if (opts.own && opts.tellDiffers && opts.own.key !== result.key) {
      const fullMark = esc(engine.describeMark(opts.own.contest, opts.own.mark));
      const detail = contest.authorVotes
        ? `${esc(author)} votes in this race. With all of ${esc(author)}’s priorities, that ballot marks ${fullMark}.`
        : `With all of ${esc(author)}’s priorities, the numbers would point to ${fullMark}. ${esc(author)} doesn’t vote in this race.`;
      lines.push(`<p class="hl" style="display:block">${ICON_ALERT.replace('<svg', '<svg style="vertical-align:-3px;margin-right:6px"')}<strong>${esc(author)}’s full list points elsewhere.</strong> ${detail} On the priorities you share, they point to ${esc(engine.describeMark(contest, result.mark))}.</p>`);
    } else if (opts.own && contest.authorVotes === false) {
      lines.push(`<p class="xs muted">${esc(author)} doesn’t vote in this race. This is a suggestion from the priorities you share.</p>`);
    }
    lines.push(`<p><strong>Why:</strong> ${esc(why)}</p>`);
    if (change.length) lines.push(`<p><strong>What would change it${youResult ? ' for you' : ''}:</strong> ${esc(change.map((c) => c.text).join(' Or ' ))}</p>`);
    else lines.push(`<p><strong>What would change it${youResult ? ' for you' : ''}:</strong> No single rating change moves this mark.</p>`);
    parts.push(`<div class="explain">${lines.join('')}</div>`);

    if (opts.note && contest.note) parts.push(`<blockquote class="pen-note">${esc(contest.note)}<footer>Maya’s note</footer></blockquote>`);

    if (active.close) {
      const names = pair.map((s) => engine.optionName(contest, s.optionId));
      const call = contest.myCall && !youResult ? ` Maya made the call: she kept ${esc(engine.optionName(contest, contest.myCall.kept))}. “${esc(contest.myCall.reason)}”` : youResult ? ' This is a close call for you too. You decide.' : '';
      parts.push(`<div class="hl">${ICON_ALERT}<span><strong>Close call.</strong> ${esc(names[0])} and ${esc(names[1])} are ${margin.toFixed(2)} apart, under the 0.25 line.${call}</span></div>`);
    }
    if (result.unknowns.length) {
      const u = result.unknowns.map((c) => `${engine.optionName(contest, c.option)} on ${nick(c.priority)}`);
      parts.push(`<div class="hl" style="background:var(--paper-2);border-left-color:var(--hatch)">${ICON_Q}<span><strong>${u.length} unknown:</strong> ${esc(u.join('; '))}. It counts as missing evidence, never as a zero.</span></div>`);
    }
    if (opts.receipts !== false) parts.push(receiptsHTML(result, opts.evidence, weights, youW, 'r-' + contest.id));

    if (opts.foot) parts.push(opts.foot(contest));

    return `<section class="contest paper timing" id="c-${esc(contest.id)}" aria-labelledby="h-${esc(contest.id)}">
      <header class="contest-bar"><h3 id="h-${esc(contest.id)}">${esc(contest.title)}</h3><span>${esc(contest.instruction)}</span></header>
      <div class="contest-body">${parts.join('')}</div></section>`;
  }

  /* Everything the friend's link would carry: shared priorities only, and only their claims. */
  function tailored() {
    const shared = VT.state.tailor.shared;
    const full = mayaWeights();
    const weights = Object.fromEntries(Object.entries(full).filter(([k]) => shared.has(k)));
    const evidence = data.evidence.filter((e) => shared.has(e.priority));
    const own = engine.evaluateAll(data.contests, full, data.evidence);
    const contests = data.contests.map((c, i) => {
      return { ...c, relevant: c.relevant.filter((p) => shared.has(p)), authorVotes: VT.state.session.myBallot.has(c.id) };
    });
    const sugg = contests.map((c, i) => {
      if (!c.relevant.length) return null;
      const r = engine.evaluate(c, weights, evidence);
      if (r.key !== own[i].key) r.contest = { ...r.contest, myCall: undefined };
      return r;
    });
    return { shared, weights, evidence, own, contests, sugg, priorities: data.priorities.filter((p) => shared.has(p.id)), full };
  }

  const EFFECTS = {
    same: { glyph: '=', label: 'Same mark' },
    tighter: { glyph: '↘', label: 'Same mark, closer race' },
    wider: { glyph: '↗', label: 'Same mark, wider margin' },
    changes: { glyph: '⇄', label: 'Different mark' },
    none: { glyph: '—', label: 'No suggestion' },
  };
  function effect(own, sugg) {
    if (!sugg) return { kind: 'none', ...EFFECTS.none };
    if (sugg.key !== own.key) return { kind: 'changes', ...EFFECTS.changes };
    const a = engine.margin(own), b = engine.margin(sugg);
    const gap = (x) => (Number.isFinite(x) ? x.toFixed(2) : '–');
    const detail = `${gap(a)} → ${gap(b)} apart`;
    if (b < a - 0.05) return { kind: 'tighter', ...EFFECTS.tighter, detail };
    if (b > a + 0.05) return { kind: 'wider', ...EFFECTS.wider, detail };
    return { kind: 'same', ...EFFECTS.same, detail };
  }

  function noSuggestionHTML(contest, author) {
    return `<section class="contest paper timing" id="c-${esc(contest.id)}" aria-labelledby="h-${esc(contest.id)}">
      <header class="contest-bar"><h3 id="h-${esc(contest.id)}">${esc(contest.title)}</h3><span>${esc(contest.instruction)}</span></header>
      <div class="contest-body">
        <div class="opt-table">${contest.options.map((o) => `<div class="opt"><span class="oval lg" aria-hidden="true"></span><div class="opt-name">${esc(o.name)}</div><span></span></div>`).join('')}</div>
        <p class="small"><strong>No suggestion here.</strong> None of the priorities ${esc(author)} shared with you touch this contest, so the numbers have nothing to say. It’s all yours.</p>
      </div></section>`;
  }

  function penLegend(showYou) {
    return `<div class="pen-legend" aria-label="Legend"><span><i class="oval m" aria-hidden="true"></i> Maya’s mark (blue pen)</span>${showYou ? '<span><i class="oval y" aria-hidden="true"></i> Your mark (orange pen)</span>' : '<span class="muted">Change a rating to add your own orange marks.</span>'}</div>`;
  }

  /* ---------- State ---------- */
  const initialSessionEvidence = () => {
    const drafts = { 'mayor|avery|transit': 'webmcp', 'mayor|jordan|transit': 'webmcp', 'parks|morgan|care': 'pasted' };
    return data.evidence
      .filter((e) => !['council|sam|streets', 'council|riley|shops'].includes(`${e.contest}|${e.option}|${e.priority}`))
      .map((e) => {
        const k = `${e.contest}|${e.option}|${e.priority}`;
        return { ...e, key: k, status: drafts[k] ? 'draft' : 'verified', lane: drafts[k] ?? (e.who === 'agent' ? 'webmcp' : null), who: drafts[k] ? 'agent' : e.who };
      });
  };

  VT.state = {
    room: 'proposal',
    you: {},
    reply: '',
    replyEdited: false,
    questions: [],
    speaking: false,
    driving: false,
    open: new Set(),
    session: {
      chapter: 1,
      priorities: data.priorities.map((p) => ({ ...p })),
      menuCat: 'Infrastructure & Housing',
      reflect: '',
      checked: new Set(['mayor', 'council']),
      evidence: initialSessionEvidence(),
      relevant: Object.fromEntries(data.contests.map((c) => [c.id, [...c.relevant]])),
      contest: 'mayor',
      cell: 'avery|transit',
      editing: false,
      calls: { council: { choice: 'casey', reason: data.contests.find((c) => c.id === 'council').myCall.reason } },
      confirmed: new Set(['school', 'measure-a']),
      note: data.author.note,
      sign: 'Maya',
      myBallot: new Set(data.contests.filter((c) => c.authorVotes).map((c) => c.id)),
      thinking: null,
    },
    agents: { paste: '', pasteResult: null, log: [] },
    /* A ballot made for one friend: the author's priorities, limited to the ones they share. */
    tailor: {
      friend: 'Sam',
      shared: new Set(['homes', 'cityhall', 'students', 'library', 'water', 'streets']),
      tellDiffers: true,
      sizes: null,
      sizesKey: '',
    },
    tuning: false,
  };

  /* ---------- Render loop ---------- */
  const renderers = {};
  VT.registerRoom = (name, fn) => { renderers[name] = fn; };

  function render() {
    const room = VT.state.room;
    const focusKey = document.activeElement?.dataset?.k;
    for (const r of ROOMS) {
      const el = document.getElementById('room-' + r);
      if (!el) continue;
      el.hidden = r !== room;
    }
    document.querySelectorAll('.rooms a').forEach((a) => {
      if (a.getAttribute('href') === '#' + room) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const banner = document.getElementById('driving-banner');
    if (banner) banner.hidden = !VT.state.driving;
    if (renderers[room]) renderers[room](document.getElementById('room-' + room));
    if (focusKey) {
      const again = document.querySelector(`#room-${room} [data-k="${CSS.escape(focusKey)}"]`);
      if (again && again !== document.activeElement) again.focus({ preventScroll: true });
    }
  }
  VT.render = render;

  function route() {
    const token = location.hash.replace('#', '');
    if (ROOMS.includes(token)) {
      const changed = VT.state.room !== token;
      VT.state.room = token;
      render();
      if (changed) window.scrollTo({ top: 0 });
    }
  }

  /* ---------- Events ---------- */
  VT.act = {};
  VT.onInput = {};
  VT.onChange = {};
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act]');
    if (!t) return;
    const fn = VT.act[t.dataset.act];
    if (fn) { ev.preventDefault(); fn(t, ev); }
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target.closest('[data-input]');
    if (t && VT.onInput[t.dataset.input]) VT.onInput[t.dataset.input](t, ev);
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target.closest('[data-change]');
    if (t && VT.onChange[t.dataset.change]) VT.onChange[t.dataset.change](t, ev);
  });
  document.addEventListener('toggle', (ev) => {
    const k = ev.target?.dataset?.k;
    if (!k || ev.target.tagName !== 'DETAILS') return;
    if (ev.target.open) VT.state.open.add(k); else VT.state.open.delete(k);
  }, true);

  VT.act.scrollTo = (el) => {
    const target = document.getElementById(el.dataset.target);
    if (target) { target.scrollIntoView({ block: 'start' }); const f = target.querySelector('button, a, textarea'); if (f) f.focus({ preventScroll: true }); }
  };
  VT.act.room = (el) => { location.hash = el.dataset.room; };

  let toastTimer;
  VT.toast = (msg) => {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  };

  VT.copy = (text, fallbackEl) => {
    const done = () => VT.toast('Copied');
    try {
      navigator.clipboard.writeText(text).then(done, () => { if (fallbackEl) { fallbackEl.focus(); fallbackEl.select?.(); } VT.toast('Select the text and copy it'); });
    } catch (e) {
      if (fallbackEl) { fallbackEl.focus(); fallbackEl.select?.(); }
      VT.toast('Select the text and copy it');
    }
  };

  /* Compact link payloads, so the prototype can measure real compressed sizes. */
  function linkPayloads(shared) {
    const pr = data.priorities.filter((p) => shared.has(p.id));
    const ids = pr.map((p) => p.id);
    const ev = data.evidence.filter((e) => ids.includes(e.priority));
    const srcIds = [...new Set(ev.map((e) => e.source))];
    const personal = {
      a: VT.state.session.sign, f: VT.state.tailor.friend, n: VT.state.session.note,
      p: pr.map((p) => [p.title, p.nick, p.weight]),
      notes: data.contests.map((c) => c.note || ''),
      calls: Object.entries(VT.state.session.calls).map(([k, v]) => [k, v.choice, v.reason]),
      rel: data.contests.map((c) => c.relevant.filter((p) => ids.includes(p)).map((p) => ids.indexOf(p))),
    };
    const facts = {
      e: [data.election.title, data.election.date],
      c: data.contests.map((c) => [c.title, c.method, c.instruction, c.max || 0, c.options.map((o) => o.name)]),
      s: srcIds.map((k) => [data.sources[k].label, data.sources[k].url]),
      ev: ev.map((e) => { const ci = data.contests.findIndex((c) => c.id === e.contest); return [ci, data.contests[ci].options.findIndex((o) => o.id === e.option), ids.indexOf(e.priority), e.fit, e.confidence ? e.confidence[0] : null, e.claim, srcIds.indexOf(e.source), e.who[0]]; }),
    };
    return {
      embed: { ...personal, ...facts },
      layered: { ...personal, pack: ['https://packs.example.org/riverbend-2026/3f9a1c0e.json', '3f9a1c0e5b7d2a4f8e6c1b0d9a7f5e3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e'] },
    };
  }
  async function linkChars(obj) {
    if (typeof CompressionStream === 'undefined') return null;
    const stream = new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const n = (await new Response(stream).arrayBuffer()).byteLength;
    return Math.floor(n / 3) * 4 + (n % 3 ? (n % 3) + 1 : 0);
  }
  VT.measureLinks = () => {
    const T = VT.state.tailor;
    const key = [...T.shared].sort().join(',') + '|' + VT.state.session.note.length;
    if (T.sizesKey === key) return;
    T.sizesKey = key;
    const all = new Set(data.priorities.map((p) => p.id));
    Promise.all([linkChars(linkPayloads(all).embed), linkChars(linkPayloads(T.shared).embed), linkChars(linkPayloads(T.shared).layered)])
      .then(([everything, shared, layered]) => { if (T.sizesKey !== key) return; T.sizes = { everything, shared, layered }; VT.render(); })
      .catch(() => { T.sizes = { everything: null, shared: null, layered: null }; });
  };

  VT.tailored = tailored;
  VT.effect = effect;
  VT.ui = { esc, prio, nick, allPrios, noSuggestionHTML, EFFECTS, mayaWeights, fitDots, contestHTML, optionsHTML, penLegend, ICON_ALERT, ICON_Q };

  window.addEventListener('hashchange', route);
  /* Called by the last script (proposal.js), after every room has registered. */
  VT.start = () => {
    const token = location.hash.replace('#', '');
    VT.state.room = ROOMS.includes(token) ? token : 'proposal';
    render();
  };
})();
