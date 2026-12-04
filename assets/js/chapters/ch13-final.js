/* Chapter 13 (page 3 of 3) — Ethics, withdrawal & the last hours.
   Widgets: #w-proxy (legal decision path), #w-vent (ventilator withdrawal step-through),
   #w-terms (Table 13-8 definitions sorter), #w-final (Table 13-9 final-hours guide).
   All content comes from Harrison's 22e Chapter 13; Tables 13-8 and 13-9 are read from the page. */
P1.ready(() => {
  'use strict';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  /* ------------------------------------------------ 1. Legal decision path */
  (function proxy() {
    const root = document.querySelector('#w-proxy .w-body');
    if (!root) return;
    const N = {
      start: { q: 'Is the patient competent to decide?', opts: [['Yes', 'competent'], ['No', 'wishes']] },
      wishes: { q: 'Did the incompetent patient leave explicit wishes or an advance care directive?', opts: [['Yes', 'directive'], ['No', 'terminal']] },
      terminal: { q: 'Is the patient terminally ill?', opts: [['Yes — terminally ill', 'kin'], ['No — conscious and incompetent but not terminally ill', 'notTerminal']] },
      competent: { end: 'The patient’s own right to refuse',
        html: '<p>Patients have a <b>moral as well as legal right</b> to refuse medical interventions (the current legal consensus in the United States and most wealthy countries).</p><p>In theory four countervailing interests could limit it — preservation of life, prevention of suicide, protection of third parties such as children, and preservation of the integrity of the medical profession — but in practice these <b>almost never override</b> a competent patient’s refusal.</p>' },
      directive: { end: 'Follow the patient’s stated wishes',
        html: '<p>American courts have held that incompetent patients also have a right to refuse medical interventions. The four countervailing interests <b>almost never override</b> the right of incompetent patients who have left explicit wishes or advance care directives.</p>' },
      kin: { end: 'Next of kin can exercise the right to refuse',
        html: '<p>For patients who are incompetent and terminally ill and who have not completed an advance care directive, <b>next of kin</b> can exercise the right to refuse — although this may be <b>restricted in some states</b>, depending on how clear and convincing the evidence is of the patient’s preferences.</p><p>For incompetent patients who appointed a proxy without specific indications of their wishes, or never completed an advance care directive, three criteria have been suggested to guide the decision. Next question: on what basis should the proxy decide?</p>', next: 'criteria' },
      notTerminal: { end: 'Families’ authority is limited',
        html: '<p>Courts have <b>limited families’ ability</b> to terminate life-sustaining treatments in patients who are conscious and incompetent but not terminally ill.</p>' },
      criteria: { q: 'Which standard should guide the proxy? Pick one to see the chapter’s verdict.', crit: true }
    };
    const CRIT = [
      ['Ordinary vs extraordinary care', '<p><b>Give ordinary care; extraordinary care could be terminated.</b></p><p class="w-feedback no">Verdict: the distinction is <b>too vague</b>. Courts and commentators widely agree it should <b>not</b> be used to justify decisions about stopping treatment.</p>'],
      ['Substituted judgment', '<p><b>The proxy imagines what the incompetent patient would do if competent.</b> Many courts have advocated it.</p><p class="w-feedback no">Weakness: multiple studies show many proxies, even close family members, <b>cannot accurately predict</b> what the patient would have wanted — it becomes more of a guessing game than a way of fulfilling the patient’s wishes.</p>'],
      ['Best interests', '<p><b>The proxy balances benefits and risks and selects treatments whose benefits maximally outweigh the burdens.</b> The clinician’s crucial role: explain the known benefits and burdens accurately and dispassionately.</p><p class="w-feedback no">Weakness: there is <b>no single way</b> to balance benefits and burdens — it depends on personal values (being alive though mentally incapacitated is a benefit to some, the worst possible existence to others), and families may disagree or even conflict.</p>']
    ];
    let path = [];
    function render(id) {
      const n = N[id];
      const crumbs = path.length ? '<div class="px-path" aria-label="Your answers">' + path.map((p) => '<span>' + esc(p) + '</span>').join('') + '</div>' : '';
      let body = '';
      if (n.q && !n.crit) {
        body = '<p class="px-q">' + esc(n.q) + '</p><div class="w-choices">' + n.opts.map((o, i) => '<button type="button" data-i="' + i + '">' + esc(o[0]) + '</button>').join('') + '</div>';
      } else if (n.crit) {
        body = '<p class="px-q">' + esc(n.q) + '</p><div class="w-choices" role="group" aria-label="Decision standards">' + CRIT.map((c, i) => '<button type="button" aria-pressed="false" data-c="' + i + '">' + esc(c[0]) + '</button>').join('') + '</div><div class="w-out px-crit" aria-live="polite"><p class="w-note">Choose a standard above.</p></div><p class="w-note" style="margin-top:10px"><b>In practice</b>, physicians rely on family members to make the decisions they feel are best and object only if those decisions seem to demand treatments the physicians consider not beneficial.</p>';
      } else {
        body = '<div class="w-out px-end" aria-live="polite"><h5>' + esc(n.end) + '</h5>' + n.html + '</div>' + (n.next ? '<p style="margin-top:12px"><button type="button" class="btn primary px-next">How should the proxy decide? →</button></p>' : '');
      }
      root.innerHTML = '<p class="w-note">Teaching point: the chapter’s legal framework depends on competence, documented wishes and terminal illness; where wishes are unclear, each decision standard has a known weakness.</p>' + crumbs + body +
        '<p style="margin-top:12px"><button type="button" class="btn px-restart">↺ Start again</button></p>';
      root.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { const o = n.opts[+b.dataset.i]; path.push(n.q.replace(/\?$/, '') + ': ' + o[0].split(' — ')[0]); render(o[1]); }));
      root.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
        root.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        root.querySelector('.px-crit').innerHTML = CRIT[+b.dataset.c][1];
      }));
      const nx = root.querySelector('.px-next');
      if (nx) nx.addEventListener('click', () => { path.push('Proxy decides'); render(n.next); });
      root.querySelector('.px-restart').addEventListener('click', () => { path = []; render('start'); });
    }
    render('start');
  })();

  /* ------------------------------------------- 2. Ventilator withdrawal */
  (function vent() {
    const root = document.querySelector('#w-vent .w-body');
    if (!root) return;
    let approach = null, bolus = 8, secretions = null, i = 0;
    const steps = [
      { t: 'Choose the approach', f: () =>
        '<p>The two approaches are <b>terminal extubation</b> and <b>terminal weaning</b>. The ATS 2008 guidelines: there is no single correct process; be proficient in both and balance benefits, burdens and patient and caregiver preferences.</p>' +
        '<div class="w-choices" role="group" aria-label="Approach"><button type="button" data-a="ext" aria-pressed="' + (approach === 'ext') + '">Terminal extubation</button><button type="button" data-a="wean" aria-pressed="' + (approach === 'wean') + '">Terminal weaning</button></div>' +
        (approach === 'ext' ? '<div class="w-out"><p><b>Removal of the endotracheal tube.</b> 13% of ICU physicians extubate (most use both techniques).</p><p>The chapter lists no drawbacks of extubation itself; its criticisms are of weaning, which can prolong the dying process and does not allow the family to be with the patient unencumbered by an endotracheal tube.</p></div>'
          : approach === 'wean' ? '<div class="w-out"><p><b>Gradual reduction of FIO<sub>2</sub> or ventilator rate.</b> Preferred by one-third of ICU physicians.</p><p>Recommended by some because patients do not develop upper airway obstruction and the distress of secretions or stridor; however, it can prolong the dying process and keeps the tube between patient and family.</p></div>'
          : '<p class="w-note">Pick one to see its trade-offs.</p>') },
      { t: 'Stop neuromuscular blocking agents', f: () =>
        '<p>For conscious or semiconscious patients, <b>terminate neuromuscular blockers</b> and give sedatives and analgesics before withdrawal.</p><div class="w-out"><p><b>Why:</b> without paralysis, patients can <b>show discomfort</b>, which makes it possible to titrate sedatives and analgesics; it also permits <b>interaction between patients and their families</b>.</p></div>' },
      { t: 'Sedative bolus before withdrawal', f: () =>
        '<p>A common practice is to inject a bolus of:</p><div class="cards two"><div class="card"><span class="tag">Option</span><h4>Midazolam</h4><p class="w-big">2–4 mg</p></div><div class="card"><span class="tag">Option</span><h4>Lorazepam</h4><p class="w-big">2–4 mg</p></div></div>' },
      { t: 'Morphine bolus and infusion', f: () =>
        '<p>Follow with a <b>bolus of 5–10 mg of morphine</b> and a <b>continuous infusion at 50% of the bolus dose per hour</b> during weaning.</p>' +
        '<div class="w-out vt-calc"><div class="w-row"><label for="vt-bolus">Morphine bolus</label><output id="vt-out">' + bolus + ' mg</output><input type="range" id="vt-bolus" min="5" max="10" step="1" value="' + bolus + '"></div>' +
        '<p style="margin:0">Starting infusion = 50% × <span id="vt-b2">' + bolus + '</span> mg = <b class="w-val" id="vt-inf">' + (bolus / 2) + ' mg/h</b></p></div>' +
        '<p class="w-note">Worked arithmetic of the chapter’s rule only. Higher doses will be needed for patients already receiving sedatives and opioids.</p>' },
      { t: 'Secretions?', f: () =>
        '<p>Does the patient have <b>significant upper airway secretions</b>?</p><div class="w-choices" role="group" aria-label="Secretions"><button type="button" data-s="y" aria-pressed="' + (secretions === 'y') + '">Yes</button><button type="button" data-s="n" aria-pressed="' + (secretions === 'n') + '">No</button></div>' +
        (secretions === 'y' ? '<div class="w-out"><p><b>IV scopolamine at a rate of 100 μg/h</b> can be administered.</p></div>' : secretions === 'n' ? '<div class="w-out"><p>No scopolamine infusion is indicated for this reason; continue to watch for distress.</p></div>' : '') },
      { t: 'Titrate to comfort', f: () =>
        '<ul><li>For <b>respiratory distress or signs of pain</b>: give additional morphine boluses or increase the infusion rate.</li><li>Patients <b>already receiving sedatives and opioids</b> will need higher doses.</li><li>Treatment for common symptoms such as <b>dyspnea and agitation continues</b> after ventilatory support is withdrawn.</li></ul>' },
      { t: 'Prepare the family for the timing', f: () =>
        '<div class="stats"><div class="stat"><span class="n">1 h</span><span class="l">median time to death after stopping the ventilator</span></div><div class="stat"><span class="n">≤10%</span><span class="l">unexpectedly survive 1 day or more</span></div></div>' +
        '<p>Women and older patients tend to survive longer after extubation. Reassure the family about <b>both</b> continued symptom treatment <b>and</b> the uncertainty of how long the patient will survive.</p>' }
    ];
    function render() {
      const s = steps[i];
      root.innerHTML = '<p class="w-note">Teaching point: comfort is planned before the ventilator is stopped — paralytics off, sedative and opioid on board — and the family is told what to expect.</p>' +
        '<div class="vt-prog" aria-hidden="true">' + steps.map((_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</div>' +
        '<p class="vt-step">Step ' + (i + 1) + ' of ' + steps.length + '</p><h5 tabindex="-1">' + s.t + '</h5>' + s.f() +
        '<div class="vt-nav"><button type="button" class="btn vt-prev"' + (i === 0 ? ' disabled' : '') + '>← Back</button>' +
        (i < steps.length - 1 ? '<button type="button" class="btn primary vt-next">Next →</button>' : '<button type="button" class="btn vt-reset">↺ Start again</button>') + '</div>';
      root.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { approach = b.dataset.a; render(); }));
      root.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { secretions = b.dataset.s; render(); }));
      const r = root.querySelector('#vt-bolus');
      if (r) r.addEventListener('input', () => {
        bolus = +r.value;
        root.querySelector('#vt-out').textContent = bolus + ' mg';
        root.querySelector('#vt-b2').textContent = bolus;
        root.querySelector('#vt-inf').textContent = (bolus / 2) + ' mg/h';
      });
      const go = (d) => { i = Math.max(0, Math.min(steps.length - 1, i + d)); render(); const h5 = root.querySelector('h5'); if (h5) h5.focus({ preventScroll: true }); };
      root.querySelector('.vt-prev').addEventListener('click', () => go(-1));
      const nx = root.querySelector('.vt-next'); if (nx) nx.addEventListener('click', () => go(1));
      const rs = root.querySelector('.vt-reset'); if (rs) rs.addEventListener('click', () => { approach = null; secretions = null; bolus = 8; i = 0; render(); });
    }
    render();
  })();

  /* --------------------------------------- 3. Table 13-8 definitions sorter */
  (function terms() {
    const root = document.querySelector('#w-terms .w-body');
    if (!root) return;
    const table = {};
    document.querySelectorAll('#table-13-8 tbody tr').forEach((tr) => {
      const c = tr.querySelectorAll('th, td');
      if (c.length >= 3) table[c[0].textContent.trim()] = { def: c[1].textContent.trim(), legal: c[2].textContent.trim() };
    });
    const T = ['Voluntary active euthanasia', 'Involuntary active euthanasia', 'Passive euthanasia', 'Physician-assisted suicide', 'None of these — symptom management'];
    const S = [
      { s: 'At a competent patient’s informed request, the physician injects a medication intended to cause the patient’s death.', a: 0,
        why: 'The physician administers the intervention, with the patient’s informed consent.' },
      { s: 'A physician writes a prescription for medication that a patient may take at home, later, to end their life if they choose.', a: 3,
        why: 'The physician provides the means; the patient performs the final act.' },
      { s: 'At the request of a patient on a ventilator, the team withdraws mechanical ventilation, and the patient dies.', a: 2,
        why: 'Withdrawing life-sustaining treatment to let the patient die. The chapter stresses that terminating life-sustaining care has long been considered ethical and legal and should not be conflated with euthanasia or PAS.' },
      { s: 'A dying patient with severe dyspnea is given titrated morphine to relieve breathlessness.', a: 4,
        why: 'Providing opioids to manage symptoms such as pain or dyspnea has long been considered ethical by the profession and legal by courts, and should not be conflated with euthanasia or PAS.' },
      { s: 'A competent patient is never asked; the physician administers a medication intended to cause the patient’s death.', a: 1,
        why: 'The patient was competent to consent but did not — here, was not asked.' },
      { s: 'Consistent with a terminally ill patient’s advance directive, the team decides not to start dialysis, and the patient dies.', a: 2,
        why: 'Withholding (not starting) a life-sustaining treatment counts the same as withdrawing it in Table 13-8’s definition.' },
      { s: 'In the Netherlands, a patient takes pills prescribed for this purpose but regurgitates them; the physician then administers a medication to end the patient’s life.', a: 0,
        why: 'The chapter notes that in the Netherlands problems were more common with PAS, sometimes requiring the physician to intervene and provide euthanasia — the physician now administers the intervention, with consent.' },
      { s: 'A Dutch clinician calls removing a patient’s ventilator “physician-assisted death (PAD).” Which Table 13-8 term describes the act itself?', a: 2,
        why: 'In the Netherlands, PAD refers to terminating life-sustaining treatments such as a ventilator — one reason the chapter says the terms are used inconsistently and prefers “PAS.”' }
    ];
    let order = shuffle(S.map((_, k) => k)), pos = 0, score = 0, answered = false;
    function legalLine(k) {
      const row = table[T[k]];
      return row ? '<p style="margin:6px 0 0"><b>' + esc(T[k]) + ':</b> ' + esc(row.def) + '. <b>Legal status:</b> ' + esc(row.legal) + '.</p>' : '';
    }
    function render() {
      if (pos >= order.length) {
        root.innerHTML = '<div class="w-out"><p class="w-big">' + score + ' / ' + order.length + '</p><p>Scenarios sorted correctly. The two questions that separate the terms: who performs the final act, and what the patient consented to.</p></div><p style="margin-top:12px"><button type="button" class="btn primary tm-again">↺ Try again (new order)</button></p>';
        root.querySelector('.tm-again').addEventListener('click', () => { order = shuffle(order); pos = 0; score = 0; answered = false; render(); });
        return;
      }
      const sc = S[order[pos]];
      root.innerHTML = '<p class="w-note">Teaching point: apply Table 13-8’s definitions exactly — and recognise what is <i>not</i> euthanasia or PAS.</p>' +
        '<p class="tm-count">Scenario ' + (pos + 1) + ' of ' + order.length + ' · Score ' + score + '</p><p class="tm-scn">' + esc(sc.s) + '</p>' +
        '<div class="w-choices tm-choices" role="group" aria-label="Terms">' + T.map((t, k) => '<button type="button" data-k="' + k + '">' + esc(t) + '</button>').join('') + '</div>' +
        '<div class="w-feedback" hidden aria-live="polite"></div><div class="tm-nav"></div>';
      answered = false;
      const fb = root.querySelector('.w-feedback');
      root.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const k = +b.dataset.k, ok = k === sc.a;
        if (ok) score++;
        root.querySelectorAll('[data-k]').forEach((x) => { const xk = +x.dataset.k; if (xk === sc.a) x.classList.add('right'); else if (xk === k) x.classList.add('wrong'); x.disabled = true; });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.innerHTML = '<p style="margin:0"><b>' + (ok ? 'Correct — ' : 'Not quite — the answer is ') + esc(T[sc.a]) + '.</b> ' + esc(sc.why) + '</p>' +
          (sc.a < 4 ? legalLine(sc.a) : '');
        const nav = root.querySelector('.tm-nav');
        nav.innerHTML = '<button type="button" class="btn primary">' + (pos < order.length - 1 ? 'Next scenario →' : 'See score') + '</button>';
        nav.querySelector('button').addEventListener('click', () => { pos++; render(); });
      }));
    }
    render();
  })();

  /* ------------------------------------------ 4. Table 13-9 final-hours guide */
  (function finalHours() {
    const root = document.querySelector('#w-final .w-body');
    if (!root) return;
    const rows = [];
    document.querySelectorAll('#table-13-9 tbody tr').forEach((tr) => {
      const c = tr.querySelectorAll('th, td');
      if (c.length < 4) return;
      const blank = (el) => !!el.querySelector('.ch13f-blank');
      const items = (el) => { const li = el.querySelectorAll('li'); return li.length ? Array.from(li).map((x) => x.innerHTML) : [el.innerHTML]; };
      rows.push({ name: c[0].textContent.trim(), comp: blank(c[1]) ? null : items(c[1]), fam: blank(c[2]) ? null : c[2].textContent.trim(), adv: items(c[3]) });
    });
    if (!rows.length) return;
    // rows whose concerns or advice overlap, so they are never used as each other's distractors
    const group = (n) => (/rattle|apnea/i.test(n) ? 'breath' : /incontinence|mucosal/i.test(n) ? 'odor' : n);
    let mode = 'explore', sel = 0, qOrder = [], qPos = 0, qScore = 0;
    const list = (arr) => '<ul>' + arr.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
    function panel(r) {
      return '<div class="fn-panel">' +
        '<div class="fn-box"><h5>Potential complication</h5>' + (r.comp ? list(r.comp) : '<p class="ch13f-blank">— (blank in the table)</p>') + '</div>' +
        '<div class="fn-box fam"><h5>Family’s possible reaction and concern</h5>' + (r.fam ? '<p><i>“' + esc(r.fam) + '”</i></p>' : '<p class="ch13f-blank">— (blank in the table)</p>') + '</div>' +
        '<div class="fn-box adv"><h5>Advice and intervention</h5>' + list(r.adv) + '</div></div>';
    }
    function frame(inner) {
      root.innerHTML = '<p class="w-note">Teaching point: every change in the final days has a predictable family fear; name it, reassure with the chapter’s explanation, then give the targeted intervention (Table 13-9).</p>' +
        '<div class="w-choices fn-modes" role="group" aria-label="Mode"><button type="button" data-m="explore" aria-pressed="' + (mode === 'explore') + '">Explore the changes</button><button type="button" data-m="practice" aria-pressed="' + (mode === 'practice') + '">What would you say?</button></div>' + inner;
      root.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; if (mode === 'practice') startPractice(); else renderExplore(); }));
    }
    function renderExplore() {
      frame('<div class="w-choices" role="group" aria-label="Change in the patient’s condition">' + rows.map((r, k) => '<button type="button" data-r="' + k + '" aria-pressed="' + (k === sel) + '">' + esc(r.name) + '</button>').join('') + '</div><div aria-live="polite">' + panel(rows[sel]) + '</div>');
      root.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { sel = +b.dataset.r; renderExplore(); }));
    }
    function startPractice() {
      qOrder = shuffle(rows.map((r, k) => k).filter((k) => rows[k].fam)); qPos = 0; qScore = 0; renderPractice();
    }
    function renderPractice() {
      if (qPos >= qOrder.length) {
        frame('<div class="w-out"><p class="w-big">' + qScore + ' / ' + qOrder.length + '</p><p>Family concerns answered with the chapter’s reassurance.</p></div><p style="margin-top:12px"><button type="button" class="btn primary fn-again">↺ Practise again</button></p>');
        root.querySelector('.fn-again').addEventListener('click', startPractice);
        return;
      }
      const k = qOrder[qPos], r = rows[k];
      const pool = shuffle(rows.map((_, j) => j).filter((j) => j !== k && rows[j].fam && group(rows[j].name) !== group(r.name))).slice(0, 2);
      const opts = shuffle([k].concat(pool));
      frame('<p class="tm-count" style="font-size:13px;color:var(--muted)">Concern ' + (qPos + 1) + ' of ' + qOrder.length + ' · Score ' + qScore + '</p>' +
        '<p class="fn-quote">The family says: “' + esc(r.fam) + '”</p><p style="margin:0 0 8px"><b>Your best first response?</b></p>' +
        '<div class="fn-opts">' + opts.map((j) => '<button type="button" class="btn" data-o="' + j + '">' + rows[j].adv[0] + '</button>').join('') + '</div>' +
        '<div class="w-feedback" hidden aria-live="polite"></div><div class="tm-nav" style="margin-top:12px"></div>');
      let done = false;
      root.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
        if (done) return; done = true;
        const j = +b.dataset.o, ok = j === k;
        if (ok) qScore++;
        root.querySelectorAll('[data-o]').forEach((x) => { const xj = +x.dataset.o; if (xj === k) x.classList.add('right'); else if (xj === j) x.classList.add('wrong'); x.disabled = true; });
        const fb = root.querySelector('.w-feedback');
        fb.hidden = false; fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.innerHTML = '<p style="margin:0 0 8px"><b>' + (ok ? 'Right.' : 'Not this one.') + '</b> The change is <b>' + esc(r.name) + '</b>. Full row of Table 13-9:</p>' + panel(r);
        const nav = root.querySelector('.tm-nav');
        nav.innerHTML = '<button type="button" class="btn primary">' + (qPos < qOrder.length - 1 ? 'Next concern →' : 'See score') + '</button>';
        nav.querySelector('button').addEventListener('click', () => { qPos++; renderPractice(); });
      }));
    }
    renderExplore();
  })();
});
