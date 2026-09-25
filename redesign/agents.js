/* Bring your own agent: three lanes (WebMCP, computer use, paste) that all end in one review tray. */
(function () {
  const { data, engine, ui } = VT;
  const { esc } = ui;
  const S = VT.state;
  const X = S.session;

  const TOOLS = [
    ['vt_get_session', 'read', 'Where the person is, what is done, and what is left.'],
    ['vt_next_step', 'read', 'The one question to ask next, in plain words. Keeps the agent and the screen on the same path.'],
    ['vt_set_rating', 'personal', 'Applies a rating the person just said out loud. Shows in the activity log with Undo.'],
    ['vt_suggest_priorities', 'draft', 'Outcome cards for the person to keep or skip.'],
    ['vt_propose_contests', 'draft', 'Contests read from an official source, each waiting for a check.'],
    ['vt_propose_evidence', 'draft', 'Fit, claim, confidence, and source URL for one option and one priority.'],
    ['vt_get_tray', 'read', 'Drafts waiting for the person, and why each one is waiting.'],
    ['vt_preview_letter', 'read', 'What friends will see, so the agent can talk it through.'],
  ];
  const KIND = { read: 'Reads only', personal: 'Personal edit', draft: 'Makes a draft' };

  const briefContest = () => data.contests.find((c) => c.id === 'council');

  function briefText() {
    const c = briefContest();
    const rel = X.relevant[c.id];
    return [
      'VOTING TOPICS RESEARCH BRIEF',
      `Election: ${data.election.title} (fictional), ${data.election.dateLabel}`,
      `Contest: ${c.title}. ${c.instruction}.`,
      `Options: ${c.options.map((o) => o.name).join(', ')}`,
      '',
      'Priorities to check. These are outcomes, not policies:',
      ...rel.map((p) => `- ${p}: ${ui.prio(p)?.title}`),
      '',
      'For each option and priority you find evidence for, write one line:',
      'EVIDENCE | option name | priority id | fit 0-5 | high, medium, or low | source URL | one-sentence claim',
      '',
      'Fit: 0 means works against the outcome, 5 means strongly advances it.',
      'If you look and find nothing, write:',
      'UNKNOWN | option name | priority id | where you looked',
      '',
      'Use only sources a person can open. Do not guess.',
      'Your lines become drafts. A person checks each one before it counts.',
    ].join('\n');
  }

  const SAMPLE_REPLY = [
    'Here is what I found for County Council.',
    'EVIDENCE | Sam Diaz | streets | 3 | medium | https://example.org/riverbend/council-forum | Said speed limits should be reviewed but offered no plan.',
    'EVIDENCE | Casey Brooks | streets | 2 | high | https://example.org/riverbend/council-forum | Voted against the 2025 speed-camera pilot.',
    'UNKNOWN | Riley Chen | shops | Searched the forum transcript and campaign site.',
    'EVIDENCE | Sam Diaz | climate | 4 | high | none | Seems supportive of climate action.',
  ].join('\n');
  if (!S.agents.paste) S.agents.paste = SAMPLE_REPLY;

  function parseReply(text) {
    const c = briefContest();
    const rel = X.relevant[c.id];
    const added = [], skipped = [];
    text.split('\n').forEach((raw, i) => {
      const line = raw.trim();
      if (!/^(EVIDENCE|UNKNOWN)\s*\|/i.test(line)) return;
      const f = line.split('|').map((x) => x.trim());
      const kind = f[0].toUpperCase();
      const opt = c.options.find((o) => o.name.toLowerCase() === (f[1] || '').toLowerCase());
      const pid = f[2];
      const where = `Line ${i + 1}`;
      if (!opt) return skipped.push(`${where}: “${f[1]}” isn’t an option in this contest.`);
      if (!rel.includes(pid)) return skipped.push(`${where}: “${pid}” isn’t a priority in this brief.`);
      const key = `${c.id}|${opt.id}|${pid}`;
      const existing = X.evidence.find((e) => e.key === key);
      const already = () => skipped.push(`${where}: ${opt.name} on ${ui.nick(pid)} is already checked. Open it in the session to change it.`);
      if (kind === 'UNKNOWN') {
        if (existing && existing.status === 'verified') return already();
        VT.session.upsert({ contest: c.id, option: opt.id, priority: pid, key, fit: null, confidence: null, claim: `Agent found nothing. ${f[3] || ''}`.trim(), source: 's-forum', who: 'agent', lane: 'pasted', status: 'draft' });
        return added.push(`${opt.name} on ${ui.nick(pid)}: suggests Unknown`);
      }
      const fit = Number(f[3]);
      const conf = (f[4] || '').toLowerCase();
      const url = f[5] || '';
      const claim = f.slice(6).join(' | ');
      if (!Number.isInteger(fit) || fit < 0 || fit > 5) return skipped.push(`${where}: fit must be a whole number from 0 to 5.`);
      if (!['high', 'medium', 'low'].includes(conf)) return skipped.push(`${where}: confidence must be high, medium, or low.`);
      if (!/^https?:\/\//i.test(url)) return skipped.push(`${where}: needs a source link starting with http. A claim nobody can open can’t be checked.`);
      if (claim.length < 10) return skipped.push(`${where}: the claim needs at least a short sentence.`);
      if (existing && existing.status === 'verified') return already();
      let sid = Object.keys(data.sources).find((k) => data.sources[k].url === url);
      if (!sid) { sid = 's-' + Math.random().toString(36).slice(2, 7); data.sources[sid] = { label: url.replace(/^https?:\/\//, '').split('/')[0], url }; }
      VT.session.upsert({ contest: c.id, option: opt.id, priority: pid, key, fit, confidence: conf, claim, source: sid, who: 'agent', lane: 'pasted', status: 'draft' });
      added.push(`${opt.name} on ${ui.nick(pid)}: fit ${fit}`);
    });
    return { added, skipped };
  }

  function trayHTML() {
    const items = X.evidence.filter((e) => e.status === 'draft');
    const list = items.map((e) => {
      const c = VT.session.contestById(e.contest);
      const src = data.sources[e.source];
      return `<article class="tray-item" aria-label="Draft: ${esc(engine.optionName(c, e.option))} on ${esc(ui.nick(e.priority))}">
        <div class="tray-meta"><span class="chip chip-dash">Draft</span><span class="chip">${esc(VT.session.LANES[e.lane] ?? 'Agent')}</span><span class="xs muted">${esc(c.title)}</span></div>
        <strong>${esc(engine.optionName(c, e.option))} · ${esc(ui.nick(e.priority))}</strong>
        <span>${e.fit == null ? '<b>Suggests Unknown</b>' : ui.fitDots(e.fit, e.confidence)}</span>
        <p class="small">${esc(e.claim)}</p>
        <p class="xs">Source: ${src ? `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a>` : 'none'}</p>
        <div class="row">
          <button type="button" class="btn btn-small btn-ink" data-act="trayVerify" data-key="${esc(e.key)}" ${S.driving ? 'disabled' : ''}>I checked the source. Looks right.</button>
          <button type="button" class="btn btn-small" data-act="trayOpen" data-key="${esc(e.key)}">Change it in the session</button>
          <button type="button" class="btn btn-small btn-quiet" data-act="trayReject" data-key="${esc(e.key)}">Throw it out</button>
        </div>
      </article>`;
    }).join('');
    return `<section class="tray paper timing" id="tray" aria-labelledby="tray-h">
      <p class="eyebrow">Where every lane ends</p>
      <h2 id="tray-h">Review tray · ${items.length} waiting</h2>
      <p class="small">Drafts don’t change any score until a person checks them. ${S.driving ? '<strong>An agent is driving the screen, so checking is locked.</strong>' : 'Check each against its source, change it, or throw it out.'}</p>
      ${items.length ? list : '<p class="small muted">Nothing waiting. Use the buttons above to see drafts arrive.</p>'}
    </section>`;
  }

  VT.registerRoom('agents', (el) => {
    const hasWebMCP = ('modelContext' in navigator) || ('modelContext' in document);
    const pr = S.agents.pasteResult;
    el.innerHTML = `<div class="wrap stack" style="gap:28px">
      <header class="stack-sm">
        <p class="eyebrow">Bring your own agent</p>
        <h1 style="font-size:var(--t-3xl);font-weight:900;font-stretch:70%;text-transform:uppercase;line-height:.92">Any agent. Three ways in. One tray.</h1>
        <p class="lede">People already have an agent they trust. Voting Topics shouldn’t pick one for them or call one itself. It should be easy for any agent to help, and it should be impossible for any agent to decide.</p>
      </header>

      <div class="flow" aria-label="How agent work flows">
        <div class="flow-box"><strong>Your agent</strong><ul><li>In the page (WebMCP)</li><li>On the screen (computer use)</li><li>Copy and paste (any chatbot)</li></ul></div>
        <div class="flow-arrow" aria-hidden="true">→</div>
        <div class="flow-box"><strong>Review tray</strong><span class="small">Every claim, contest, and relevance choice arrives as a draft with its source and its lane.</span></div>
        <div class="flow-arrow" aria-hidden="true">→</div>
        <div class="flow-box"><strong>Your guide</strong><span class="small">Only what a person checked counts toward marks or gets shared.</span></div>
      </div>

      <div class="lanes">
        <section class="lane paper" aria-labelledby="lane1">
          <p class="eyebrow">Lane 1 · in the page</p>
          <h3 id="lane1">Browser agent over WebMCP</h3>
          <p class="small">The page offers tools to an agent running in the same browser tab. It’s the most precise lane: the agent reads real state and writes drafts through the same checks as the screen.</p>
          <p class="xs"><strong>This browser:</strong> ${hasWebMCP ? 'offers WebMCP. The tools below are still simulated in this prototype.' : 'doesn’t offer WebMCP yet, so this lane is simulated here.'}</p>
          <ul class="tools">${TOOLS.map(([n, k, d]) => `<li><span class="row" style="gap:6px"><code>${n}</code><span class="chip ${k === 'draft' ? 'chip-dash' : ''}">${KIND[k]}</span></span><span class="xs muted">${esc(d)}</span></li>`).join('')}</ul>
          <p class="xs"><strong>No tool can:</strong> mark a claim checked, publish a guide, or send a message.</p>
          <button type="button" class="btn btn-ink" data-act="simWebmcp">Simulate: agent calls vt_propose_evidence</button>
        </section>

        <section class="lane paper" aria-labelledby="lane2">
          <p class="eyebrow">Lane 2 · on the screen</p>
          <h3 id="lane2">Screen agent (computer use)</h3>
          <p class="small">A screen agent clicks like a person, so the page can’t tell who clicked. The person flips a switch before handing over. While it’s on, everything made is a draft and checking is locked.</p>
          <label class="switch"><input type="checkbox" data-change="driving" ${S.driving ? 'checked' : ''}> <strong>An agent is driving the screen</strong></label>
          <p class="xs muted">This is a convention the person controls, not a guarantee. It keeps honest agents honest and makes handoffs visible.</p>
          <p class="small"><strong>Screens an agent can read are screens people can read:</strong></p>
          <ol class="small" style="margin:0;padding-left:20px;display:grid;gap:4px">
            <li>One task per screen.</li>
            <li>State written in words, like “2 of 6 checked.”</li>
            <li>Buttons named for what they do.</li>
            <li>Nothing that only appears on hover or needs dragging.</li>
          </ol>
          <button type="button" class="btn" data-act="simComputer">Simulate: screen agent fills a research card</button>
        </section>

        <section class="lane paper" aria-labelledby="lane3">
          <p class="eyebrow">Lane 3 · copy and paste</p>
          <h3 id="lane3">Any chatbot</h3>
          <p class="small">For everyone else. Copy a short brief, paste it anywhere, paste the answer back. The format is plain lines a person can read, not JSON.</p>
          <pre class="brief" tabindex="0" aria-label="Research brief">${esc(briefText())}</pre>
          <button type="button" class="btn btn-small" data-act="copyBrief">Copy brief</button>
          <label for="paste" class="small"><strong>Paste the chatbot’s reply</strong></label>
          <textarea id="paste" class="paste" data-input="paste" data-k="paste">${esc(S.agents.paste)}</textarea>
          <button type="button" class="btn btn-ink" data-act="readReply">Read the reply</button>
          ${pr ? `<div class="stack-sm small" role="status">
            <p><strong>${pr.added.length} draft${pr.added.length === 1 ? '' : 's'} added to the tray.</strong>${pr.added.length ? ' ' + esc(pr.added.join('; ')) + '.' : ''}</p>
            ${pr.skipped.length ? `<p><strong>${pr.skipped.length} line${pr.skipped.length === 1 ? '' : 's'} skipped:</strong></p><ul style="margin:0;padding-left:18px">${pr.skipped.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
          </div>` : ''}
        </section>
      </div>

      ${trayHTML()}

      <section class="paper card" aria-labelledby="rules-h">
        <h2 id="rules-h" style="font-size:var(--t-xl);font-stretch:80%;text-transform:uppercase">Rules every lane follows</h2>
        <ol class="numbered">
          <li><span><strong>Agents draft. People check.</strong> Evidence, contests, and relevance choices always land in the tray.</span></li>
          <li><span><strong>Ratings you say out loud apply right away.</strong> They show in the activity log and can be undone. They are your words, not the agent’s research.</span></li>
          <li><span><strong>Only a person can check a claim, publish a guide, or send a message.</strong></span></li>
          <li><span><strong>Every draft names its lane and its source.</strong> A claim without a link a person can open can’t be checked.</span></li>
          <li><span><strong>Everything works with no agent at all.</strong> The lanes save typing. They never add a capability the screen lacks.</span></li>
        </ol>
      </section>
    </div>`;
  });

  const A = VT.act;
  const openCell = (key) => { const [c, o, p] = key.split('|'); X.contest = c; X.cell = o + '|' + p; X.chapter = 3; X.editing = false; location.hash = 'session'; };
  A.trayVerify = (b) => { const e = X.evidence.find((x) => x.key === b.dataset.key); if (e) e.status = 'verified'; VT.toast('Checked. It now counts.'); VT.render(); };
  A.trayReject = (b) => { X.evidence = X.evidence.filter((x) => x.key !== b.dataset.key); VT.toast('Draft thrown out'); VT.render(); };
  A.trayOpen = (b) => openCell(b.dataset.key);
  A.copyBrief = () => VT.copy(briefText(), document.querySelector('pre.brief'));
  VT.onInput.paste = (t) => { S.agents.paste = t.value; };
  A.readReply = () => { S.agents.pasteResult = parseReply(S.agents.paste); S.agents.log.push(`Read a pasted reply: ${S.agents.pasteResult.added.length} drafts`); VT.render(); };

  function firstOpenCell() {
    const miss = VT.session.missing()[0];
    return miss ? { c: miss.c, o: miss.o, p: miss.p } : null;
  }
  const simulate = (lane) => {
    const t = firstOpenCell();
    if (!t) { VT.toast('Every cell already has a claim or a draft. Throw one out to try again.'); return; }
    const known = t.c.id === 'council' && t.o.id === 'sam' && t.p === 'streets';
    VT.session.upsert({ contest: t.c.id, option: t.o.id, priority: t.p, key: `${t.c.id}|${t.o.id}|${t.p}`, status: 'draft', lane, who: 'agent',
      fit: known ? 3 : null, confidence: known ? 'medium' : null,
      claim: known ? 'Said speed limits should be reviewed. Offered no plan.' : 'Searched the forum transcript and campaign statements. Found nothing on this. Suggests Unknown.',
      source: 's-forum' });
    S.agents.log.push(`${lane === 'webmcp' ? 'vt_propose_evidence' : 'Screen agent'}: drafted ${ui.nick(t.p)} for ${t.o.name}`);
    VT.toast('A new draft is in the tray');
    VT.render();
    document.getElementById('tray')?.scrollIntoView({ block: 'start' });
  };
  A.simWebmcp = () => simulate('webmcp');
  A.simComputer = () => {
    if (!S.driving) { S.driving = true; S.agents.log.push('You handed the screen to an agent'); }
    simulate('computer');
  };
})();
