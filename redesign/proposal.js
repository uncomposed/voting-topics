/* Proposal page: the live sample in the hero, plus the global "take back the controls" action. */
(function () {
  const { data, engine, ui } = VT;

  VT.registerRoom('proposal', () => {
    const el = document.getElementById('hero-sample');
    if (!el) return;
    // The Mayor race in the ballot Maya made for Sam, after Sam re-rated two priorities.
    const shared = new Set(['homes', 'cityhall']);
    const full = ui.mayaWeights();
    const maya = Object.fromEntries(Object.entries(full).filter(([k]) => shared.has(k)));
    const sam = { ...maya, homes: 3, cityhall: 5 };
    const base = data.contests.find((c) => c.id === 'mayor');
    const contest = { ...base, relevant: base.relevant.filter((p) => shared.has(p)) };
    const evidence = data.evidence.filter((e) => shared.has(e.priority));
    const own = engine.evaluate(base, full, data.evidence);
    const m = engine.evaluate(contest, maya, evidence);
    const y = engine.evaluate(contest, sam, evidence);
    el.innerHTML = `<div class="paper" style="padding:10px 14px;margin-bottom:10px">${ui.penLegend(true)}</div>` +
      ui.contestHTML(m, y, { weights: maya, youWeights: sam, evidence, receipts: false, note: false, own, tellDiffers: true });
  });

  VT.act.takeBack = () => {
    VT.state.driving = false;
    VT.state.agents.log.push('You took back the controls');
    VT.render();
    VT.toast('You have the controls');
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', VT.start);
  else VT.start();
})();
