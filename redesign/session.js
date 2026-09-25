/* The author's guided session: five chapters, one decision at a time, with an agent alongside. */
(function () {
  const { data, engine, ui } = VT;
  const { esc } = ui;
  const S = VT.state;
  const X = S.session;

  const CHAPTERS = [
    { n: 1, label: 'What matters to you', hint: 'Priorities you reuse' },
    { n: 2, label: 'What’s on your ballot', hint: 'Checked against the official source' },
    { n: 3, label: 'Who stands where', hint: 'One claim at a time' },
    { n: 4, label: 'Your marks', hint: 'Close calls are yours' },
    { n: 5, label: 'Make one for a friend', hint: 'Pick what you share' },
  ];
  const LANES = { webmcp: 'Browser agent (WebMCP)', computer: 'Screen agent (computer use)', pasted: 'Pasted chatbot reply' };

  const pr = (id) => X.priorities.find((p) => p.id === id);
  const pnick = (id) => pr(id)?.nick ?? id;
  const weights = () => Object.fromEntries(X.priorities.map((p) => [p.id, p.weight ?? 0]));
  const contests = () => data.contests.map((c) => ({ ...c, relevant: X.relevant[c.id], myCall: undefined }));
  const contestById = (id) => contests().find((c) => c.id === id);
  const cellOf = (contestId, key) => X.evidence.find((e) => e.key === contestId + '|' + key);
  const drafts = () => X.evidence.filter((e) => e.status === 'draft');
  const missing = () => contests().flatMap((c) => c.options.flatMap((o) => c.relevant.filter((p) => !cellOf(c.id, o.id + '|' + p)).map((p) => ({ c, o, p }))));
  const verifiedEvidence = () => X.evidence.filter((e) => e.status === 'verified');

  function chapterDone(n) {
    if (n === 1) return X.priorities.every((p) => p.weight != null);
    if (n === 2) return X.checked.size === data.contests.length;
    if (n === 3) return drafts().length === 0 && missing().length === 0;
    if (n === 4) return X.confirmed.size === data.contests.length;
    return false;
  }

  function pathHTML() {
    return `<nav class="path" aria-label="Chapters">
      <h2 class="eyebrow">Maya’s guide · in progress</h2>
      ${CHAPTERS.map((c) => `<button type="button" class="${chapterDone(c.n) ? 'done' : ''}" data-act="chapter" data-n="${c.n}" data-k="ch-${c.n}" ${X.chapter === c.n ? 'aria-current="step"' : ''}>
        <span class="step-num" aria-hidden="true">${chapterDone(c.n) ? '✓' : c.n}</span>
        <span class="step-label">${esc(c.label)}<small>${chapterDone(c.n) ? 'Done' : esc(c.hint)}</small></span>
      </button>`).join('')}
    </nav>`;
  }

  /* ---------- Chapter 1 ---------- */
  function ch1() {
    const kept = new Set(X.priorities.map((p) => p.title));
    const cat = data.menu.find((m) => m.category === X.menuCat) ?? data.menu[0];
    const catChips = data.menu.map((m) => `<button type="button" class="chip" data-act="menuCat" data-cat="${esc(m.category)}" aria-pressed="${m.category === X.menuCat}">${esc(m.category)}</button>`).join('');
    const cards = cat.items.map((t) => `<button type="button" class="outcome" data-act="keep" data-title="${esc(t)}" aria-pressed="${kept.has(t)}" data-k="keep-${esc(t)}"><span class="kept">${kept.has(t) ? '✓ On your list' : 'Tap to keep'}</span><span>${esc(t)}</span></button>`).join('');
    const rows = X.priorities.map((p) => {
      const ovals = [0, 1, 2, 3, 4, 5].map((n) => `<button type="button" class="oval ${p.weight === n ? 'm' : ''}" data-act="srate" data-p="${esc(p.id)}" data-n="${n}" data-k="srate-${esc(p.id)}-${n}" aria-pressed="${p.weight === n}" aria-label="${esc(p.nick ?? p.title)}: ${n} of 5">${n}</button>`).join('');
      return `<div class="rate-row"><div><strong>${esc(p.nick ?? p.title)}</strong> ${p.weight == null ? '<span class="unrated">Not rated yet</span>' : ''}<div class="xs muted">${esc(p.title)}</div></div><div class="oval-row" role="group" aria-label="Rating for ${esc(p.nick ?? p.title)}">${ovals}</div></div>`;
    }).join('');

    const pick = X.reflect ? pr(X.reflect) : null;
    const fives = X.priorities.filter((p) => p.weight === 5).length;
    let feedback = '';
    if (pick) {
      if (pick.weight === 5) feedback = `<p>That matches: you rated <strong>${esc(pick.nick ?? pick.title)}</strong> 5. ${fives > 2 ? `You have ${fives} priorities at 5, and that’s fine. Five means “a lot,” not “the only one.”` : ''}</p>`;
      else feedback = `<div class="hl">${ui.ICON_ALERT}<span>You picked <strong>${esc(pick.nick ?? pick.title)}</strong> as your one, but rated it ${pick.weight ?? 'nothing yet'}. Maybe it deserves a 5, or maybe some of your 5s are really 4s. Your call.</span></div><div class="row"><button type="button" class="btn btn-small" data-act="makeFive">Make it a 5</button></div>`;
    }

    return `<div class="stage-card paper">
        <p class="eyebrow">Chapter 1 of 5</p>
        <h2>What should be better in two years?</h2>
        <p class="lede">Pick outcomes you care about, not parties or bills. You’ll reuse this list for every election, and friends will see it at the top of your guide.</p>
        <h3>Browse the menu</h3>
        <div class="cat-chips" role="group" aria-label="Menu categories">${catChips}</div>
        <div class="outcomes">${cards}</div>
        <p class="xs muted">Menu outcomes keep the same wording for everyone, so friends compare like with like. You can also write your own.</p>
      </div>
      <div class="stage-card paper">
        <h3>How much should each one move your ballot?</h3>
        <div class="scale-anchors" aria-hidden="true"><span>0 not at all</span><span>3 matters</span><span>5 a lot</span></div>
        <div class="rate-list">${rows}</div>
      </div>
      <div class="reflect">
        <p class="eyebrow">One question before you move on</p>
        <label for="reflect-pick"><strong>If only one of these could get better next year, which would you pick?</strong></label>
        <select id="reflect-pick" data-change="reflect" data-k="reflect-pick"><option value="">Choose one</option>${X.priorities.map((p) => `<option value="${esc(p.id)}" ${X.reflect === p.id ? 'selected' : ''}>${esc(p.nick ?? p.title)}</option>`).join('')}</select>
        ${feedback}
      </div>
      ${nextBtn(2)}`;
  }

  /* ---------- Chapter 2 ---------- */
  function ch2() {
    const src = data.sources['s-sample'];
    const rows = data.contests.map((c) => {
      const ok = X.checked.has(c.id);
      return `<div class="rate-row"><div><strong>${esc(c.title)}</strong> <span class="chip">${esc(c.instruction)}</span><div class="small muted">${esc(c.area)} · ${esc(c.options.map((o) => o.name).join(', '))}</div></div>
        <div class="stack-sm" style="justify-items:end"><button type="button" class="btn btn-small ${ok ? 'btn-ink' : ''}" data-act="checkContest" data-c="${c.id}" data-k="check-${c.id}" aria-pressed="${ok}" ${S.driving && !ok ? 'disabled title="Only you can check this"' : ''}>${ok ? '✓ Checked by you' : 'Matches the sample ballot'}</button>
        <label class="switch xs"><input type="checkbox" data-change="myBallot" data-c="${c.id}" data-k="mine-${c.id}" ${X.myBallot.has(c.id) ? 'checked' : ''}> I vote in this race</label></div></div>`;
    }).join('');
    const mini = [
      ['Vote for one', ['m', ''], null],
      ['Vote for up to two', ['m', 'm', ''], null],
      ['Rank up to three', null, 'rcv'],
      ['Score each 0 to 5', null, 'star'],
      ['Vote yes or no', ['m', ''], 'yn'],
    ].map(([label, marks, kind]) => {
      let body = '';
      if (kind === 'rcv') body = ['A', 'B', 'C'].map((n, i) => `<div class="row" style="gap:6px">${[0, 1, 2].map((c) => `<span class="oval ${c === i ? 'm' : ''}" aria-hidden="true">${c + 1}</span>`).join('')}<span>${n}</span></div>`).join('');
      else if (kind === 'star') body = [['A', 4], ['B', 2]].map(([n, s]) => `<div class="row" style="gap:4px">${[0, 1, 2, 3, 4, 5].map((c) => `<span class="oval ${c === s ? 'm' : ''}" aria-hidden="true">${c}</span>`).join('')}<span>${n}</span></div>`).join('');
      else body = marks.map((m, i) => `<div class="row" style="gap:8px"><span class="oval ${m}" aria-hidden="true"></span><span>${kind === 'yn' ? (i ? 'No' : 'Yes') : 'Candidate ' + 'ABC'[i]}</span></div>`).join('');
      return `<div class="mini"><header>${esc(label)}</header><div class="mini-body">${body}</div></div>`;
    }).join('');
    return `<div class="stage-card paper">
        <p class="eyebrow">Chapter 2 of 5</p>
        <h2>What’s on your ballot?</h2>
        <p class="lede">${esc(data.election.jurisdiction)} · ${esc(data.election.dateLabel)}</p>
        <p class="small">You can research races you don’t vote in. A friend in another city will want suggestions for theirs. Just mark which races are on your own ballot, so nobody mistakes a suggestion for your vote.</p>
        <div class="claim-card is-draft">
          <div class="provenance"><span class="chip chip-dash">Draft from your agent</span><span class="chip">${esc(LANES.webmcp)}</span><span>Source: <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a></span></div>
          <p class="claim-body">Your agent read the official sample ballot and found ${data.contests.length} contests. Names and voting rules have to be exactly right, so each contest needs your check against the source.</p>
          <div class="rate-list">${rows}</div>
        </div>
      </div>
      <div class="stage-card paper">
        <h3>Five ways a ballot can ask</h3>
        <p class="small">Voting Topics turns your ratings into the mark each contest actually accepts. Friends see it in the same layout as the real ballot.</p>
        <div class="mini-ballots">${mini}</div>
      </div>
      ${nextBtn(3)}`;
  }

  /* ---------- Chapter 3 ---------- */
  function ch3() {
    const c = contestById(X.contest);
    const tabs = contests().map((k) => {
      const d = X.evidence.filter((e) => e.contest === k.id && e.status === 'draft').length;
      const m = missing().filter((x) => x.c.id === k.id).length;
      const todo = d + m;
      return `<button type="button" class="chip" data-act="scontest" data-c="${k.id}" aria-pressed="${k.id === X.contest}">${esc(k.title)}${todo ? ` · ${todo} to do` : ' · ✓'}</button>`;
    }).join('');
    const relChips = X.priorities.filter((p) => p.weight != null).map((p) => `<button type="button" class="chip" data-act="relevant" data-p="${esc(p.id)}" aria-pressed="${c.relevant.includes(p.id)}">${esc(p.nick ?? p.title)}</button>`).join('');
    const head = c.relevant.map((p) => `<th scope="col">${esc(pnick(p))}<small>you rated ${pr(p)?.weight}</small></th>`).join('');
    const body = c.options.map((o) => `<tr><th scope="row">${esc(o.name)}</th>${c.relevant.map((p) => {
      const key = o.id + '|' + p;
      const cell = cellOf(c.id, key);
      const sel = X.cell === key;
      let cls = 'empty', inner = 'Needs research';
      if (X.thinking === c.id + '|' + key) { cls = 'draft'; inner = 'Agent looking…'; }
      else if (cell && cell.status === 'draft') { cls = 'draft'; inner = `Draft · ${cell.fit == null ? 'Unknown' : cell.fit}`; }
      else if (cell && cell.fit == null) { cls = 'unknown hatch'; inner = '<span style="background:var(--paper);padding:0 4px">Unknown</span>'; }
      else if (cell) { cls = 'done'; inner = ui.fitDots(cell.fit, cell.confidence); }
      return `<td><button type="button" class="rcell ${cls}" data-act="cell" data-cell="${esc(key)}" data-k="cell-${esc(key)}" aria-pressed="${sel}" aria-label="${esc(o.name)} on ${esc(pnick(p))}: ${cls === 'empty' ? 'needs research' : cls.startsWith('draft') ? 'draft waiting for you' : 'checked'}">${inner}</button></td>`;
    }).join('')}</tr>`).join('');

    return `<div class="stage-card paper">
        <p class="eyebrow">Chapter 3 of 5</p>
        <h2>Who stands where?</h2>
        <p class="lede">One option and one priority at a time. Your agent can draft a claim, but only you can mark it checked.</p>
        <div class="contest-tabs" role="group" aria-label="Contests">${tabs}</div>
      </div>
      <div class="stage-card paper">
        <h3>Which of your priorities can the ${esc(c.title.replace(/,.*$/, ''))} actually affect?</h3>
        <p class="small muted">Choose by the office’s powers, not by who you like. Everything you pick here needs a claim for every option.</p>
        <div class="cat-chips" role="group" aria-label="Relevant priorities">${relChips}</div>
        <div class="matrix-scroll"><table class="rmatrix"><thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody></table></div>
        <p class="xs muted">Dashed = a draft waiting for you. Stripes = Unknown, checked by you. Dots = fit from 0 to 5.</p>
        ${claimCard(c)}
      </div>
      ${nextBtn(4)}`;
  }

  function claimCard(c) {
    const [optId, pid] = (X.cell || '').split('|');
    const o = c.options.find((x) => x.id === optId);
    if (!o || !c.relevant.includes(pid)) return '<p class="small muted">Pick a cell to work on it.</p>';
    const cell = cellOf(c.id, X.cell);
    const p = pr(pid);
    const q = `<p class="claim-q">Does ${esc(o.name)} advance “${esc(p.nick ?? p.title)}”?</p><p class="small muted">${esc(p.title)}</p>`;
    if (X.editing) return formCard(c, o, p, cell, q);
    if (X.thinking === c.id + '|' + X.cell) return `<div class="claim-card is-draft">${q}<p role="status">Your agent is reading sources…</p></div>`;
    if (!cell) {
      return `<div class="claim-card">${q}<p>Nobody has looked yet.</p><div class="row">
        <button type="button" class="btn btn-ink" data-act="askAgent">Ask my agent to draft it</button>
        <button type="button" class="btn" data-act="editCell">I’ll write it myself</button></div></div>`;
    }
    const src = data.sources[cell.source];
    const srcLink = src ? `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a>` : 'No source';
    if (cell.status === 'draft') {
      return `<div class="claim-card is-draft">${q}
        <div class="provenance"><span class="chip chip-dash">Draft · not counted yet</span><span class="chip">${esc(LANES[cell.lane] ?? 'Agent')}</span></div>
        <p class="claim-body"><strong>${cell.fit == null ? 'Suggests Unknown' : `Fit ${cell.fit} of 5`}</strong>${cell.confidence ? ` · ${esc(cell.confidence)} confidence` : ''}</p>
        <p class="claim-body">${esc(cell.claim)}</p>
        <p class="small">Source: ${srcLink}</p>
        <div class="row">
          <button type="button" class="btn btn-ink" data-act="verifyCell" ${S.driving ? 'disabled' : ''}>I checked the source. Looks right.</button>
          <button type="button" class="btn" data-act="editCell">Change it</button>
          <button type="button" class="btn btn-quiet" data-act="rejectCell">Throw it out</button>
        </div>
        ${S.driving ? '<p class="xs muted">An agent is driving the screen, so checking is locked. Take back the controls to check drafts.</p>' : ''}
      </div>`;
    }
    return `<div class="claim-card">${q}
      <div class="provenance"><span class="chip">✓ Checked by you</span>${cell.who === 'agent' ? `<span class="chip">Drafted by ${esc(LANES[cell.lane] ?? 'an agent')}</span>` : ''}</div>
      <p class="claim-body"><strong>${cell.fit == null ? 'Unknown' : `Fit ${cell.fit} of 5`}</strong>${cell.confidence ? ` · ${esc(cell.confidence)} confidence` : ''}</p>
      <p class="claim-body">${esc(cell.claim)}</p>
      <p class="small">Source: ${srcLink}</p>
      <div class="row"><button type="button" class="btn btn-quiet btn-small" data-act="editCell">Edit</button></div>
    </div>`;
  }

  function formCard(c, o, p, cell, q) {
    const f = X.form;
    const ovals = [0, 1, 2, 3, 4, 5].map((n) => `<button type="button" class="oval lg ${f.fit === n ? 'm' : ''}" data-act="formFit" data-n="${n}" data-k="ff-${n}" aria-pressed="${f.fit === n}" aria-label="Fit ${n} of 5">${n}</button>`).join('');
    const sources = Object.entries(data.sources).map(([id, s]) => `<option value="${id}" ${f.source === id ? 'selected' : ''}>${esc(s.label)}</option>`).join('');
    return `<div class="claim-card">${q}
      <div class="form-grid">
        <div><span class="small"><strong>How well does ${esc(o.name)} fit this outcome?</strong></span>
          <div class="oval-row" role="group" aria-label="Fit">${ovals}</div>
          <div class="scale-anchors" aria-hidden="true" style="max-width:300px"><span>0 works against</span><span>5 strongly advances</span></div></div>
        <label for="f-claim">What did you find? One or two sentences.<textarea id="f-claim" rows="3" data-input="formClaim" data-k="f-claim">${esc(f.claim)}</textarea></label>
        <div class="cols-2">
          <label for="f-source">Source<select id="f-source" data-change="formSource" data-k="f-source">${sources}</select></label>
          <label for="f-conf">How sure is the source?<select id="f-conf" data-change="formConf" data-k="f-conf">${['high', 'medium', 'low'].map((k) => `<option ${f.confidence === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
        </div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-ink" data-act="saveCell" ${S.driving ? 'disabled' : ''}>Save and mark checked</button>
        <button type="button" class="btn" data-act="saveUnknown" ${S.driving ? 'disabled' : ''}>No evidence: save as Unknown</button>
        <button type="button" class="btn btn-quiet" data-act="cancelEdit">Cancel</button>
      </div>
    </div>`;
  }

  /* ---------- Chapter 4 ---------- */
  function ch4() {
    const w = weights();
    const ev = verifiedEvidence();
    const pending = drafts().length + missing().length;
    const blocks = contests().map((c) => {
      const r = engine.evaluate(c, w, ev);
      return ui.contestHTML(r, null, {
        weights: w, youWeights: w, evidence: ev, note: false,
        foot: () => footFor(c, r),
      });
    }).join('');
    return `<div class="stage-card paper">
        <p class="eyebrow">Chapter 4 of 5</p>
        <h2>Your marks</h2>
        <p class="lede">This is the ballot your ratings and checked claims produce. Drafts don’t count until you check them.</p>
        ${pending ? `<div class="hl">${ui.ICON_ALERT}<span><strong>${pending} ${pending === 1 ? 'claim isn’t' : 'claims aren’t'} counted yet.</strong> They are drafts or still need research.</span></div><div class="row"><button type="button" class="btn btn-small" data-act="chapter" data-n="3">Go check them</button></div>` : ''}
      </div>
      <div class="ballot">${blocks}</div>
      ${nextBtn(5)}`;
  }

  function footFor(c, r) {
    const done = X.confirmed.has(c.id);
    let call = '';
    if (r.close && (c.method === 'choose-up-to' || c.method === 'fptp' || c.method === 'rcv')) {
      const s = [...r.scores].sort((a, b) => b.score - a.score);
      const pair = c.method === 'choose-up-to' ? [s[c.max - 1], s[c.max]] : [s[0], s[1]];
      const saved = X.calls[c.id] ?? { choice: pair[0].optionId, reason: '' };
      call = `<fieldset class="reflect" style="margin:0"><legend class="eyebrow" style="padding:0 6px">Your call</legend>
        <p class="small">${esc(engine.optionName(c, pair[0].optionId))} and ${esc(engine.optionName(c, pair[1].optionId))} are too close for the numbers to decide. Which one gets the ${c.method === 'choose-up-to' ? 'last seat' : 'spot'}?</p>
        <div class="row">${pair.map((x) => `<label class="switch"><input type="radio" name="call-${c.id}" data-change="call" data-c="${c.id}" value="${x.optionId}" ${saved.choice === x.optionId ? 'checked' : ''}> ${esc(engine.optionName(c, x.optionId))}</label>`).join('')}</div>
        <label for="why-${c.id}" class="small"><strong>Why, in a sentence friends will see</strong></label>
        <textarea id="why-${c.id}" rows="2" data-input="callWhy" data-c="${c.id}" data-k="why-${c.id}" style="padding:8px;border:2px solid var(--rule-strong);border-radius:8px;background:var(--paper)">${esc(saved.reason)}</textarea>
      </fieldset>`;
    }
    const mine = X.myBallot.has(c.id);
    return `${call}<div class="contest-foot"><span class="xs muted">${mine ? '' : '<span class="chip">Not on your ballot · suggestions only</span> '}${done ? 'You confirmed this contest.' : 'Look over the marks, then confirm.'}</span>
      <button type="button" class="btn btn-small ${done ? 'btn-ink' : ''}" data-act="confirm" data-c="${c.id}" data-k="confirm-${c.id}" aria-pressed="${done}" ${S.driving && !done ? 'disabled' : ''}>${done ? '✓ Looks right' : 'Looks right'}</button></div>`;
  }

  /* ---------- Chapter 5 ---------- */
  function ch5() {
    const T = S.tailor;
    const t = VT.tailored();
    const name = T.friend.trim() || 'your friend';
    const usedIn = (pid) => data.contests.filter((c) => c.relevant.includes(pid)).map((c) => c.title.replace(/[,:].*$/, ''));
    const rows = data.priorities.map((p) => `<label class="share-row" for="share-${p.id}">
        <input type="checkbox" id="share-${p.id}" data-change="share" data-p="${p.id}" data-k="share-${p.id}" ${T.shared.has(p.id) ? 'checked' : ''}>
        <span><strong>${esc(p.nick)}</strong><br><span class="xs muted">${esc(p.title)}</span><br><span class="used">Used in: ${esc(usedIn(p.id).join(', ') || 'no contests')}</span></span>
        <span class="chip">You rated ${p.weight}</span>
      </label>`).join('');
    const effects = data.contests.map((c, i) => {
      const own = t.own[i], sg = t.sugg[i];
      const e = VT.effect(own, sg);
      return `<tr><th scope="row">${esc(c.title)}${X.myBallot.has(c.id) ? '' : '<br><span class="xs muted">Not on your ballot</span>'}</th><td>${esc(engine.describeMark(c, own.mark))}</td><td>${sg ? esc(engine.describeMark(c, sg.mark)) : '<em>No suggestion</em>'}</td>
        <td><span class="effect ${e.kind}"><b aria-hidden="true">${e.glyph}</b>${esc(e.label)}</span>${e.detail ? `<br><span class="xs muted">${esc(e.detail)}</span>` : ''}${sg?.close ? '<br><span class="xs">Close call</span>' : ''}</td></tr>`;
    }).join('');
    const left = data.priorities.length - t.priorities.length;
    VT.measureLinks();
    const z = T.sizes;
    const max = Math.max(4000, ...(z ? [z.everything, z.shared, z.layered].filter(Boolean) : [0])) * 1.08;
    const pct = (n) => `${Math.min(100, (n / max) * 100)}%`;
    const meterRow = (label, n) => `<div class="meter-row"><span>${label}</span><div class="meter-track" aria-hidden="true">${n ? `<div class="meter-fill" style="width:${pct(n)}"></div>` : ''}<i class="meter-line" style="left:${pct(2000)}"></i><i class="meter-line" style="left:${pct(4000)}"></i></div><b class="num">${n ? n.toLocaleString() : '…'}</b></div>`;
    const meter = z && z.everything === null
      ? '<p class="small muted">This browser can’t measure compressed size here.</p>'
      : `<div class="meter" role="group" aria-label="Link size in characters">
          ${meterRow('Everything, all your priorities', z?.everything)}
          ${meterRow(`Everything, only what you share with ${esc(name)}`, z?.shared)}
          ${meterRow('Just the personal part, research linked by address', z?.layered)}
          <div class="meter-scale" aria-hidden="true"><div></div><div><span style="left:${pct(2000)}">2,000</span><span style="left:${pct(4000)}">4,000</span></div><div></div></div>
        </div>`;

    return `<div class="stage-card paper">
        <p class="eyebrow">Chapter 5 of 5</p>
        <h2>Make one for a friend</h2>
        <p class="lede">Your full list stays yours. For each friend, pick their election and the priorities you share. Their ballot is built from those alone.</p>
        <div class="form-grid cols-2">
          <label for="t-friend">Who is it for?<input id="t-friend" value="${esc(T.friend)}" data-input="tfriend" data-change="tfriend" data-k="t-friend" autocomplete="off"></label>
          <label for="t-election">Which election?<select id="t-election" data-change="telection" data-k="t-election"><option>${esc(data.election.title)} · ${data.contests.length} contests</option><option value="new">Start a new election…</option></select></label>
        </div>
      </div>
      <div class="stage-card paper">
        <h3>Which of your priorities do you share with ${esc(name)}?</h3>
        <p class="small">Leave out what you know ${esc(name)} doesn’t share. Your ratings don’t change. Only the list does.</p>
        <div class="row"><button type="button" class="chip" data-act="tpreset" data-v="all">All of them</button><button type="button" class="chip" data-act="tpreset" data-v="fives">Only my 5s</button><button type="button" class="chip" data-act="tpreset" data-v="none">None</button><span class="xs muted">${t.priorities.length} of ${data.priorities.length} chosen</span></div>
        <div class="share-list">${rows}</div>
      </div>
      <div class="stage-card paper">
        <h3>What changes for ${esc(name)}</h3>
        <p class="small">Leaving out priorities ${esc(name)} doesn’t hold stops them from pulling candidates apart, so what’s left reflects what you share. That can narrow a gap, widen one, or change a mark, so each effect is shown before you send.</p>
        <div class="matrix-scroll"><table class="effect-table"><thead><tr><th scope="col">Contest</th><th scope="col">With all your priorities</th><th scope="col">For ${esc(name)}</th><th scope="col">What happened</th></tr></thead><tbody>${effects}</tbody></table></div>
        <label class="switch"><input type="checkbox" data-change="tellDiffers" data-k="tell-differs" ${T.tellDiffers ? 'checked' : ''}> <span><strong>Tell ${esc(name)} when all my priorities point somewhere else</strong><br><span class="xs muted">Recommended. It also says whether you vote in that race, so a suggestion never reads as your own vote.</span></span></label>
        <p class="small"><strong>Always shown:</strong> ${esc(name)} sees which races you vote in yourself, and that this uses ${t.priorities.length} of your ${data.priorities.length} priorities.${left ? ` The ${left} you left out aren’t in the link at all, not even their names.` : ''}</p>
      </div>
      <div class="stage-card paper">
        <h3>Say hello</h3>
        <div class="form-grid">
          <label for="s-note">A note at the top<textarea id="s-note" rows="4" data-input="note" data-k="s-note">${esc(X.note)}</textarea></label>
          <label for="s-sign" style="max-width:260px">Sign it as<input id="s-sign" value="${esc(X.sign)}" data-input="sign" data-k="s-sign"></label>
        </div>
        <h3>How long is the link?</h3>
        <p class="small">Measured live with real compression on this guide. Guides travel through texts and group chats, where short links hold up best.</p>
        ${meter}
        <p class="xs muted">Numbers are link characters after the site address. The marks at 2,000 and 4,000 are rough guides: 4,000 is the current pilot target. The third bar keeps the election and claims in a separate public file, checked by its fingerprint. See “What goes in the link” in the proposal.</p>
        <div class="row">
          <button type="button" class="btn btn-ink" data-act="room" data-room="letter">Preview what ${esc(name)} sees</button>
          <button type="button" class="btn" data-act="copyLink">Copy link</button>
        </div>
      </div>`;
  }

  function nextBtn(n) {
    if (n > 5) return '';
    return `<div class="row" style="justify-content:flex-end"><button type="button" class="btn btn-ink" data-act="chapter" data-n="${n}">Next: ${esc(CHAPTERS[n - 1].label)}</button></div>`;
  }

  /* ---------- Copilot ---------- */
  const SCRIPT = {
    1: [['agent', 'Want to talk it through? What’s been bugging you about Riverbend lately?'], ['me', 'Rent, mostly. And the lead pipes near the elementary school.'], ['agent', 'Those match two menu outcomes: affordable homes and safe water. You said both matter a lot, so I set them to 5. Change either number if that’s off.']],
    2: [['agent', 'I read the county’s official sample ballot and drafted 5 contests. Please check each one against the source. I can misread names and voting rules.']],
    3: [['agent', 'I drafted claims for the Mayor’s transit plans and one for Parks. Each cites its source. I haven’t found anything on Sam Diaz and safe streets yet.'], ['me', 'Why medium confidence on Avery’s bus plan?'], ['agent', 'The plan names routes but no money. A promise without a funding source gets medium.']],
    4: [['agent', 'The second council seat is a close call between Casey and Sam. I won’t pick for you. Both sets of receipts are one tap away.']],
    5: [['agent', 'Want help picking what you share with Sam? Tell me what you two talk about, and I’ll suggest a list. You decide, and I won’t send anything.'], ['me', 'We agree on housing and schools. Sam doesn’t care much about climate.'], ['agent', 'Then climate stays out. Heads up: with climate and health care both out, Parks has nothing to go on, and dropping errands without a car turns the Mayor race into a close call. The table shows each change.']],
  };

  function copilotHTML() {
    const d = drafts().length;
    const bubbles = SCRIPT[X.chapter].map(([who, t]) => `<p class="bubble ${who}"><span class="who">${who === 'agent' ? 'Your agent' : 'You'}</span>${esc(t)}</p>`).join('');
    const log = S.agents.log.slice(-4).reverse().map((l) => `<li class="xs">${esc(l)}</li>`).join('');
    return `<aside class="copilot paper" aria-labelledby="copilot-h">
      <div class="row" style="justify-content:space-between"><h2 id="copilot-h">Your agent</h2><span class="chip">Simulated</span></div>
      <p class="xs muted">Any agent you bring: a browser agent over WebMCP, a screen agent, or a chatbot you paste into. This panel shows a sample conversation.</p>
      <div class="stack-sm" aria-label="Conversation">${bubbles}</div>
      <button type="button" class="btn btn-small ${d ? 'btn-ink' : 'btn-quiet'}" data-act="room" data-room="agents">${d ? `${d} draft${d === 1 ? '' : 's'} waiting for you` : 'Nothing waiting'} · open the tray</button>
      <label class="switch"><input type="checkbox" data-change="driving" data-k="driving" ${S.driving ? 'checked' : ''}> <span><strong>Let an agent drive the screen</strong><br><span class="xs muted">For computer use. Everything it makes becomes a draft, and checking is locked until you take back control.</span></span></label>
      ${log ? `<div><p class="eyebrow">Agent activity</p><ul class="stack-sm" style="padding-left:18px;margin:6px 0 0">${log}</ul></div>` : ''}
    </aside>`;
  }

  VT.registerRoom('session', (el) => {
    const body = { 1: ch1, 2: ch2, 3: ch3, 4: ch4, 5: ch5 }[X.chapter]();
    el.innerHTML = `<div class="session">${pathHTML()}<section class="stage" aria-label="${esc(CHAPTERS[X.chapter - 1].label)}">${body}</section>${copilotHTML()}</div>`;
  });

  /* ---------- Actions ---------- */
  const A = VT.act;
  A.chapter = (b) => { X.chapter = Number(b.dataset.n); X.editing = false; if (S.room !== 'session') location.hash = 'session'; VT.render(); document.querySelector('#room-session .stage')?.scrollIntoView({ block: 'start' }); };
  A.menuCat = (b) => { X.menuCat = b.dataset.cat; VT.render(); };
  A.keep = (b) => {
    const t = b.dataset.title;
    const existing = X.priorities.find((p) => p.title === t);
    if (existing) {
      const used = Object.values(X.relevant).some((list) => list.includes(existing.id));
      if (used) { VT.toast('That one is used in your research. Remove it from a contest first.'); return; }
      X.priorities = X.priorities.filter((p) => p !== existing);
    } else {
      X.priorities.push({ id: 'p-' + Math.random().toString(36).slice(2, 8), title: t, nick: null, weight: null });
      VT.toast('Kept. Now give it a rating below.');
    }
    VT.render();
  };
  A.srate = (b) => { const p = pr(b.dataset.p); if (p) p.weight = Number(b.dataset.n); VT.render(); };
  VT.onChange.reflect = (s) => { X.reflect = s.value; VT.render(); };
  A.makeFive = () => { const p = pr(X.reflect); if (p) p.weight = 5; VT.render(); VT.toast('Set to 5'); };
  A.checkContest = (b) => { const id = b.dataset.c; if (X.checked.has(id)) X.checked.delete(id); else X.checked.add(id); VT.render(); };
  A.scontest = (b) => {
    X.contest = b.dataset.c; X.editing = false;
    const c = contestById(X.contest);
    const firstTodo = c.options.flatMap((o) => c.relevant.map((p) => o.id + '|' + p)).find((k) => { const e = cellOf(c.id, k); return !e || e.status === 'draft'; });
    X.cell = firstTodo ?? (c.options[0].id + '|' + c.relevant[0]);
    VT.render();
  };
  A.relevant = (b) => {
    const list = X.relevant[X.contest];
    const id = b.dataset.p;
    if (list.includes(id)) { if (list.length === 1) { VT.toast('Keep at least one priority'); return; } X.relevant[X.contest] = list.filter((x) => x !== id); }
    else X.relevant[X.contest] = [...list, id];
    VT.render();
  };
  A.cell = (b) => { X.cell = b.dataset.cell; X.editing = false; VT.render(); };
  const upsert = (entry) => {
    const i = X.evidence.findIndex((e) => e.key === entry.key);
    if (i >= 0) X.evidence[i] = entry; else X.evidence.push(entry);
  };
  VT.session = { upsert, contestById, cellOf, pnick, LANES, drafts, missing };
  A.verifyCell = () => { const e = cellOf(X.contest, X.cell); if (e) { e.status = 'verified'; VT.toast('Checked. It now counts.'); } VT.render(); };
  A.rejectCell = () => { X.evidence = X.evidence.filter((e) => e.key !== X.contest + '|' + X.cell); VT.toast('Draft thrown out'); VT.render(); };
  A.editCell = () => {
    const e = cellOf(X.contest, X.cell);
    X.form = { fit: e?.fit ?? null, claim: e?.claim ?? '', source: e?.source ?? Object.keys(data.sources)[1], confidence: e?.confidence ?? 'high' };
    X.editing = true; VT.render();
  };
  A.cancelEdit = () => { X.editing = false; VT.render(); };
  A.formFit = (b) => { X.form.fit = Number(b.dataset.n); VT.render(); };
  VT.onInput.formClaim = (t) => { X.form.claim = t.value; };
  VT.onChange.formSource = (s) => { X.form.source = s.value; };
  VT.onChange.formConf = (s) => { X.form.confidence = s.value; };
  const saveForm = (unknown) => {
    const f = X.form;
    if (!unknown && f.fit == null) { VT.toast('Choose a fit from 0 to 5'); return; }
    if (f.claim.trim().length < 10) { VT.toast('Write at least a short sentence about what you found'); return; }
    const [option, priority] = X.cell.split('|');
    const prev = cellOf(X.contest, X.cell);
    upsert({ contest: X.contest, option, priority, key: X.contest + '|' + X.cell, fit: unknown ? null : f.fit, confidence: unknown ? null : f.confidence, claim: f.claim.trim(), source: f.source, who: prev?.who === 'agent' ? 'agent' : 'author', lane: prev?.lane ?? null, status: 'verified' });
    X.editing = false;
    VT.toast(unknown ? 'Saved as Unknown' : 'Saved and checked');
    VT.render();
  };
  A.saveCell = () => saveForm(false);
  A.saveUnknown = () => saveForm(true);
  A.askAgent = () => {
    const key = X.contest + '|' + X.cell;
    X.thinking = key; VT.render();
    setTimeout(() => {
      X.thinking = null;
      const [option, priority] = X.cell.split('|');
      const known = key === 'council|sam|streets';
      upsert({ contest: X.contest, option, priority, key, status: 'draft', lane: 'webmcp', who: 'agent',
        fit: known ? 3 : null, confidence: known ? 'medium' : null,
        claim: known ? 'Said speed limits should be reviewed. Offered no plan.' : 'I searched the candidate forum and campaign statements and found nothing on this. I suggest Unknown.',
        source: known ? 's-forum' : 's-forum' });
      S.agents.log.push(`Drafted ${VT.session.pnick(priority)} for ${engine.optionName(contestById(X.contest), option)}`);
      if (S.room === 'session') VT.render();
    }, 1300);
  };
  A.confirm = (b) => { const id = b.dataset.c; if (X.confirmed.has(id)) X.confirmed.delete(id); else X.confirmed.add(id); VT.render(); };
  VT.onChange.call = (r) => { const id = r.dataset.c; X.calls[id] = { ...(X.calls[id] ?? { reason: '' }), choice: r.value }; };
  VT.onInput.callWhy = (t) => { const id = t.dataset.c; X.calls[id] = { ...(X.calls[id] ?? {}), reason: t.value }; };
  VT.onInput.note = (t) => { X.note = t.value; };
  VT.onInput.sign = (t) => { X.sign = t.value; };
  A.copyLink = () => VT.copy(location.href.split('#')[0] + '#letter');
  VT.onInput.tfriend = (i) => { S.tailor.friend = i.value; };
  VT.onChange.tfriend = () => VT.render();
  VT.onChange.telection = (sel) => { if (sel.value === 'new') { sel.value = sel.options[0].value; VT.toast('In the real app this opens chapter 2 with a blank ballot for their district.'); } };
  VT.onChange.share = (c) => { const id = c.dataset.p; if (c.checked) S.tailor.shared.add(id); else S.tailor.shared.delete(id); for (const k of Object.keys(S.you)) if (!S.tailor.shared.has(k)) delete S.you[k]; VT.render(); };
  A.tpreset = (b) => {
    const v = b.dataset.v;
    S.tailor.shared = new Set(v === 'all' ? data.priorities.map((p) => p.id) : v === 'fives' ? data.priorities.filter((p) => p.weight === 5).map((p) => p.id) : []);
    VT.render();
  };
  VT.onChange.tellDiffers = (c) => { S.tailor.tellDiffers = c.checked; VT.render(); };
  VT.onChange.myBallot = (c) => { const id = c.dataset.c; if (c.checked) X.myBallot.add(id); else X.myBallot.delete(id); VT.render(); };
  VT.onChange.driving = (c) => { S.driving = c.checked; S.agents.log.push(c.checked ? 'You handed the screen to an agent' : 'You took back the controls'); VT.render(); };
})();
