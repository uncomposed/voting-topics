/* The friend's view: a ballot Maya made for one friend. Simple by default, interactive if they want.
   No agent anywhere on this page. */
(function () {
  const { data, engine, ui } = VT;
  const { esc, nick } = ui;
  const S = VT.state;

  function model() {
    const t = VT.tailored();
    const touched = Object.keys(S.you).some((k) => t.shared.has(k) && S.you[k] !== t.weights[k]);
    const yourWeights = { ...t.weights };
    for (const [k, v] of Object.entries(S.you)) if (t.shared.has(k)) yourWeights[k] = v;
    const yours = touched ? t.contests.map((c) => (c.relevant.some((p) => yourWeights[p] > 0) ? engine.evaluate(c, yourWeights, t.evidence) : null)) : null;
    return { ...t, touched, yourWeights, yours };
  }

  const friend = () => S.tailor.friend.trim() || 'you';
  const author = () => S.session.sign.trim() || data.author.name;

  function coverHTML(m) {
    const agentClaims = m.evidence.filter((e) => e.who === 'agent').length;
    const unknown = m.evidence.filter((e) => e.fit == null).length;
    const sources = new Set(m.evidence.map((e) => e.source)).size;
    const left = data.priorities.length - m.priorities.length;
    const votesIn = m.contests.filter((c) => c.authorVotes).length;
    return `<article class="paper timing cover" aria-labelledby="letter-title">
      <p class="eyebrow">Sample ballot · marked up by ${esc(author())}</p>
      <h1 id="letter-title">${S.tailor.friend.trim() ? `${esc(friend())}’s ballot` : 'Your ballot'}, marked up by ${esc(author())}</h1>
      <p class="meta">${esc(data.election.title)} · ${esc(data.election.dateLabel)}</p>
      <blockquote class="pen-note">${esc(S.session.note)}<footer>${esc(author())}</footer></blockquote>
      <ul class="facts" aria-label="About this guide">
        <li class="chip">Built on ${m.priorities.length} of ${esc(author())}’s ${data.priorities.length} priorities, the ones ${esc(author())} thinks you share${left ? `. ${left} left out.` : ''}</li>
        ${votesIn < m.contests.length ? `<li class="chip">${esc(author())} votes in ${votesIn} of these ${m.contests.length} races. The rest are suggestions.</li>` : ''}
        <li class="chip">${m.evidence.length} cited claims from ${sources} sources</li>
        ${unknown ? `<li class="chip">${unknown} unknown</li>` : ''}
        ${agentClaims ? `<li class="chip">${agentClaims} drafted by an agent, all checked by ${esc(author())}</li>` : ''}
      </ul>
      <div class="row">
        <button class="btn" data-act="listen" data-k="listen" type="button" aria-pressed="${S.speaking}">${S.speaking ? 'Stop reading' : 'Read it to me · about 3 min'}</button>
      </div>
      <p class="fiction">${esc(data.election.disclaimer)}</p>
    </article>`;
  }

  /* The whole ballot in one glance: the part people screenshot. */
  function glanceHTML(m) {
    const rows = m.contests.map((c, i) => {
      const r = m.sugg[i];
      const y = m.yours?.[i];
      const tags = [];
      if (!r) tags.push('No suggestion');
      else {
        if (r.close) tags.push('Close call');
        if (S.tailor.tellDiffers && r.key !== m.own[i].key) tags.push(`${author()}’s full list differs`);
      }
      const mark = r ? engine.describeMark(c, r.mark) : 'Your call';
      const you = y && r && y.key !== r.key ? `<span class="g-you"><i class="oval y sm" aria-hidden="true"></i> You: ${esc(engine.describeMark(c, y.mark))}</span>` : '';
      return `<li>
        <a class="g-title" href="#c-${esc(c.id)}" data-act="jump" data-target="c-${esc(c.id)}">${esc(c.title)}<small>${esc(c.instruction)}</small></a>
        <span class="g-mark">${r ? '<i class="oval m sm" aria-hidden="true"></i>' : '<i class="oval sm" aria-hidden="true"></i>'} <span>${esc(mark)}</span>${you}</span>
        <span class="g-tags">${tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</span>
      </li>`;
    }).join('');
    return `<section class="paper glance timing" aria-labelledby="glance-h">
      <header class="contest-bar"><h2 id="glance-h">At a glance</h2><span>Tap a contest to see why</span></header>
      <ol class="glance-list">${rows}</ol>
      <div class="glance-foot">
        <button type="button" class="btn ${S.tuning ? 'btn-quiet' : 'btn-ink'}" data-act="toggleTune" data-k="toggle-tune" aria-expanded="${S.tuning}">${S.tuning ? 'Hide my ratings' : 'Try it with your own ratings'}</button>
        <span class="xs muted">Rules about notes and phones in the voting booth vary. Check yours before you go.</span>
      </div>
    </section>`;
  }

  function valuesHTML(m) {
    const rows = m.priorities.map((p) => {
      const mine = S.you[p.id];
      const changed = mine != null && mine !== p.weight;
      const ovals = [0, 1, 2, 3, 4, 5].map((n) => {
        let cls = '';
        if (changed) { if (n === mine) cls = 'yfill'; if (n === p.weight) cls += ' mring'; }
        else if (n === p.weight) cls = 'm';
        const eff = changed ? mine : p.weight;
        return `<button type="button" class="oval ${cls}" data-act="rate" data-p="${p.id}" data-n="${n}" data-k="rate-${p.id}-${n}" aria-pressed="${n === eff}" aria-label="${esc(p.nick)}: ${n} of 5${n === p.weight ? `, ${esc(author())}’s rating` : ''}">${n}</button>`;
      }).join('');
      return `<div class="prio">
        <div class="prio-head"><strong>${esc(p.nick)}</strong>${changed ? `<span class="who you">You ${mine} · <span style="color:var(--blue)">${esc(author())} ${p.weight}</span></span>` : `<span class="who m">${esc(author())} ${p.weight}</span>`}</div>
        <div class="oval-row" role="group" aria-label="How much ${esc(p.nick)} should move the ballot">${ovals}</div>
        <span class="full">${esc(p.title)}</span>
        ${changed ? `<button type="button" class="linkish" data-act="unrate" data-p="${p.id}" data-k="unrate-${p.id}" style="justify-self:start">Use ${esc(author())}’s rating</button>` : ''}
      </div>`;
    }).join('');

    let agree = `<p class="small muted">Change any rating to compare your marks with ${esc(author())}’s.</p>`;
    if (m.yours) {
      const idx = m.contests.map((c, i) => i).filter((i) => m.sugg[i]);
      const same = idx.map((i) => m.sugg[i].key === m.yours[i].key);
      const n = same.filter(Boolean).length;
      agree = `<div class="agree" role="status" aria-live="polite">
        <span class="agree-count num">${n} of ${idx.length}</span>
        <span class="small">suggestions you would mark the same way.</span>
        <div class="agree-dots" aria-hidden="true">${same.map((s) => `<i class="${s ? 'same' : ''}"></i>`).join('')}</div>
        <span class="xs muted">Solid bar = same mark. Hollow = different. A count to talk about, not a score to win.</span>
      </div>`;
    }

    return `<aside class="values paper" id="tune" aria-labelledby="values-h">
      <p class="eyebrow">Your ratings</p>
      <h2 id="values-h">What matters to you?</h2>
      <p class="small">These are the ${m.priorities.length} priorities ${esc(author())} thinks you share, with ${esc(author())}’s ratings from 0 (not at all) to 5 (a lot). Tap a number to use your own. Your marks appear in orange.</p>
      <div class="pen-legend"><span><i class="oval m" aria-hidden="true"></i> ${esc(author())}</span><span><i class="oval yfill" aria-hidden="true"></i> You</span></div>
      ${agree}
      <div>${rows}</div>
      <div class="row">
        <button type="button" class="btn btn-quiet btn-small" data-act="resetYou" ${m.touched ? '' : 'disabled'}>Back to ${esc(author())}’s ratings</button>
        <button type="button" class="btn btn-quiet btn-small" data-act="evenYou">Start me at 3 for everything</button>
      </div>
      <p class="xs muted">Only these ${m.priorities.length} priorities are in this guide. Something missing? Say so in your reply.</p>
    </aside>`;
  }

  function ballotHTML(m) {
    const blocks = m.contests.map((c, i) => {
      if (!m.sugg[i]) return ui.noSuggestionHTML(c, author());
      return ui.contestHTML(m.sugg[i], m.yours ? m.yours[i] : null, {
        weights: m.weights,
        youWeights: m.yourWeights,
        evidence: m.evidence,
        note: true,
        own: m.own[i],
        tellDiffers: S.tailor.tellDiffers,
        foot: (k) => `<div class="contest-foot"><span class="xs muted">${provenance(m, k)}</span><button type="button" class="btn btn-small btn-orange" data-act="ask" data-c="${k.id}">Ask ${esc(author())} about this</button></div>`,
      });
    }).join('');
    return `<section class="ballot" aria-labelledby="ballot-h">
      <h2 id="ballot-h" class="sr-only">Each contest, and why</h2>
      ${S.tuning ? `<div class="paper" style="padding:12px 16px">${ui.penLegend(Boolean(m.yours))}</div>` : ''}
      ${blocks}
    </section>`;
  }

  function provenance(m, contest) {
    const cells = m.evidence.filter((e) => e.contest === contest.id);
    const agent = cells.filter((e) => e.who === 'agent').length;
    return `${cells.length} claims · ${agent ? `${agent} drafted by an agent and checked by ${esc(author())}` : `all researched by ${esc(author())}`}`;
  }

  function composeReply(m) {
    const lines = [`Hi ${author()}! Thanks for the ballot.`];
    if (m.yours) {
      const idx = m.contests.map((c, i) => i).filter((i) => m.sugg[i]);
      const diffs = idx.filter((i) => m.sugg[i].key !== m.yours[i].key);
      lines.push(`With my own ratings I’d mark ${idx.length - diffs.length} of ${idx.length} the same way you suggested.`);
      for (const i of diffs) {
        const c = m.contests[i];
        const why = c.relevant.filter((p) => m.yourWeights[p] !== m.weights[p]).map((p) => `${nick(p)} ${m.yourWeights[p]} (you: ${m.weights[p]})`);
        lines.push(`• ${c.title}: I’d mark ${engine.describeMark(c, m.yours[i].mark)}. I rated ${engine.joinNames(why)}.`);
      }
    }
    for (const q of S.questions) lines.push(`• Question on ${q}: `);
    if (S.missingNote) lines.push('• Something I care about that isn’t on here: ');
    return lines.join('\n');
  }

  function replyHTML(m) {
    if (!S.replyEdited) S.reply = composeReply(m);
    return `<section class="paper timing reply" id="reply" aria-labelledby="reply-h">
      <p class="eyebrow">Keep the conversation going</p>
      <h2 id="reply-h">Reply to ${esc(author())}</h2>
      <p class="small">This message writes itself from any ratings you changed and questions you asked. Edit it however you like.</p>
      <label class="sr-only" for="reply-text">Your reply</label>
      <textarea id="reply-text" data-input="reply" data-k="reply-text">${esc(S.reply)}</textarea>
      <div class="row">
        <button type="button" class="btn btn-ink" data-act="copyReply">Copy message</button>
        <button type="button" class="btn" data-act="missing" ${S.missingNote ? 'disabled' : ''}>Tell ${esc(author())} something’s missing</button>
        <button type="button" class="btn btn-quiet" data-act="rebuildReply" ${S.replyEdited ? '' : 'disabled'}>Rewrite from my ratings</button>
      </div>
      <p class="xs muted">In the real app this can also attach a link to your version, so ${esc(author())} sees your marks next to theirs. Nothing is sent until you paste it somewhere yourself.</p>
    </section>`;
  }

  function honestyHTML(m) {
    const left = data.priorities.length - m.priorities.length;
    return `<section class="honesty" aria-labelledby="honest-h">
      <h2 id="honest-h">What this guide can’t tell you</h2>
      <ul>
        <li>${esc(author())} chose ${m.priorities.length} of ${data.priorities.length} priorities for this guide.${left ? ` The other ${left} aren’t in the link, so they can’t be shown or counted.` : ''}</li>
        ${m.contests.some((c) => !c.authorVotes) ? `<li>${esc(author())} doesn’t vote in ${m.contests.filter((c) => !c.authorVotes).map((c) => c.title).join(' or ')}. Marks there are suggestions, not ${esc(author())}’s own vote.</li>` : ''}
        <li>The marks come from those priorities and the sources ${esc(author())} read. They are one person’s reasoning, not a poll, an endorsement, or a prediction.</li>
        <li>Your orange marks reuse ${esc(author())}’s evidence. If you disagree with a claim, the fit number needs to change too, and that means making your own copy.</li>
        <li>Unknown means nobody found evidence. It is left out of the math instead of counted as zero.</li>
        <li>“What would change it” only tries one rating at a time.</li>
        <li>${esc(data.election.disclaimer)}</li>
      </ul>
    </section>`;
  }

  function speakScript() {
    const m = model();
    const parts = [`${author()}'s marked-up ballot for ${friend()}. ${data.election.title}, ${data.election.dateLabel}.`, `${author()} writes: ${S.session.note}`, `It's built on ${m.priorities.length} priorities ${author()} thinks you share: ${engine.joinNames(m.priorities.map((p) => p.nick))}.`];
    m.contests.forEach((c, i) => {
      const r = m.sugg[i];
      if (!r) { parts.push(`${c.title}. No suggestion, because none of the shared priorities touch it.`); return; }
      parts.push(`${c.title}. ${c.instruction}. Suggested: ${engine.describeMark(c, r.mark)}.`);
      if (S.tailor.tellDiffers && r.key !== m.own[i].key) parts.push(`With all of ${author()}'s priorities, it would be ${engine.describeMark(m.own[i].contest, m.own[i].mark)}.`);
      if (!c.authorVotes) parts.push(`${author()} doesn't vote in this race.`);
      parts.push(engine.why(r, m.weights, data.priorities));
      if (r.close) parts.push('It is a close call.');
    });
    parts.push('This is a fictional example, made to show the design.');
    return parts.join(' ');
  }

  VT.registerRoom('letter', (el) => {
    const m = model();
    el.innerHTML = `<div class="letter ${S.tuning ? 'wide' : ''}">${coverHTML(m)}${glanceHTML(m)}<div class="letter-grid ${S.tuning ? '' : 'solo'}">${S.tuning ? valuesHTML(m) : ''}${ballotHTML(m)}</div>${replyHTML(m)}${honestyHTML(m)}</div>`;
  });

  VT.act.rate = (b) => {
    const p = b.dataset.p, n = Number(b.dataset.n);
    if (n === ui.mayaWeights()[p]) delete S.you[p]; else S.you[p] = n;
    VT.render();
  };
  VT.act.unrate = (b) => { delete S.you[b.dataset.p]; VT.render(); };
  VT.act.resetYou = () => { S.you = {}; VT.render(); VT.toast('Back to the original ratings'); };
  VT.act.evenYou = () => { S.you = Object.fromEntries([...S.tailor.shared].map((id) => [id, 3])); VT.render(); VT.toast('Every rating set to 3. Now raise what matters to you.'); };
  VT.act.toggleTune = () => {
    S.tuning = !S.tuning;
    VT.render();
    if (S.tuning) { const t = document.getElementById('tune'); if (t) { t.scrollIntoView({ block: 'start' }); t.querySelector('button.oval')?.focus({ preventScroll: true }); } }
  };
  VT.act.jump = (a) => { const t = document.getElementById(a.dataset.target); if (t) { t.scrollIntoView({ block: 'start' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } };
  VT.act.ask = (b) => {
    const c = data.contests.find((x) => x.id === b.dataset.c);
    if (!S.questions.includes(c.title)) S.questions.push(c.title);
    if (S.replyEdited) S.reply += `\n• Question on ${c.title}: `;
    VT.render();
    const ta = document.getElementById('reply-text');
    if (ta) { ta.scrollIntoView({ block: 'center' }); ta.focus(); const at = ta.value.indexOf(`Question on ${c.title}: `); if (at >= 0) { const pos = at + `Question on ${c.title}: `.length; ta.setSelectionRange(pos, pos); } }
  };
  VT.act.missing = () => {
    S.missingNote = true;
    if (S.replyEdited) S.reply += '\n• Something I care about that isn’t on here: ';
    VT.render();
    const ta = document.getElementById('reply-text');
    if (ta) { ta.focus(); const at = ta.value.indexOf('isn’t on here: '); if (at >= 0) ta.setSelectionRange(at + 15, at + 15); }
  };
  VT.onInput.reply = (ta) => { S.reply = ta.value; if (!S.replyEdited) { S.replyEdited = true; const b = document.querySelector('[data-act="rebuildReply"]'); if (b) b.disabled = false; } };
  VT.act.rebuildReply = () => { S.replyEdited = false; VT.render(); };
  VT.act.copyReply = () => VT.copy(S.reply, document.getElementById('reply-text'));
  VT.act.listen = () => {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { VT.toast('Read-aloud isn’t available in this browser'); return; }
    if (S.speaking) { synth.cancel(); S.speaking = false; VT.render(); return; }
    const u = new SpeechSynthesisUtterance(speakScript());
    u.onend = u.onerror = () => { S.speaking = false; VT.render(); };
    synth.cancel();
    synth.speak(u);
    S.speaking = true;
    VT.render();
  };
})();
