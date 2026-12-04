/* Chapter 6 · Screening and Prevention of Disease — chapter widgets.
   1. #w-who      Which WHO (1968) principle is at stake? (Table 6-1 + the chapter's examples)
   2. #w-bias     Lead time / length time / overdiagnosis explorer
   3. #w-benefit  Absolute vs relative benefit and number needed to screen (chapter's own numbers)
   4. #w-plan     Preventive plan builder (filters Tables 6-4, 6-5, 6-6 and 6-7)
   All clinical content comes from the chapter; illustrative model numbers are labelled as such. */
P1.ready(() => {
  'use strict';
  const { h, $, $$, esc } = P1;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const fmt = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toString();

  /* ================================================================ 1. WHO principles */
  (function who() {
    const root = $('#w-who .w-body');
    if (!root) return;
    const P = [
      'The condition should be an important health problem.',
      'There should be a treatment for the condition.',
      'Facilities for diagnosis and treatment should be available.',
      'There should be a latent stage of the disease.',
      'There should be a test or examination for the condition.',
      'The test should be acceptable to the population.',
      'The natural history of the disease should be adequately understood.',
      'There should be an agreed policy on whom to treat.',
      'The cost of finding a case should be balanced in relation to overall medical expenditure.'
    ];
    const S = [
      { s: 'Alzheimer’s disease is the sixth leading cause of death in the United States, yet there are no curative treatments and a paucity of data that early treatment improves outcomes.',
        q: 'Which principle does it fail?', o: [0, 1, 4, 8], a: 1,
        why: 'It is clearly an important health problem, but having <b>an effective treatment for early disease</b> has proven challenging. Without it, finding the disease early cannot improve outcomes.' },
      { s: 'In some developing countries, “see and treat” approaches are used for cervical cancer screening.',
        q: 'Which principle are these programs designed around?', o: [2, 5, 6, 1], a: 0,
        why: 'Lack of <b>facilities for diagnosis and treatment</b> is a particular challenge for developing countries and may change screening strategies, including the development of “see and treat” approaches.' },
      { s: 'Polypectomy prevents progression to colon cancer.',
        q: 'Which principle does this example show being met?', o: [7, 5, 8, 3], a: 3,
        why: 'A <b>long latent or preclinical phase</b> in which early treatment increases the chance of cure is a hallmark of many cancers; removing polyps during that phase prevents cancer.' },
      { s: 'Most lung tumors were no longer curable by the time a chest x-ray could detect them. Low-dose chest CT detects tumors earlier and reduced lung cancer mortality by 20% in people with at least a 30-pack-year smoking history.',
        q: 'Which principle did the switch to a higher-resolution test satisfy?', o: [0, 3, 5, 7], a: 1,
        why: 'A test (chest x-ray) already existed, but the usable <b>latent stage</b> was too short. The chapter notes that the length of the preclinical phase <b>depends on the resolution of the screening test</b>; chest CT changed the situation.' },
      { s: 'Prostate cancer is often indolent, and competing morbidities such as coronary artery disease may ultimately cause death, so early detection may not change mortality.',
        q: 'Which principle is most in doubt?', o: [1, 2, 6, 5], a: 2,
        why: 'The chapter calls this <b>uncertainty about the natural history</b> of prostate cancer, one reason screening for it is challenging and consensus among advisory groups is lower.' },
      { s: 'That same uncertainty about prostate cancer’s natural history is reflected in controversy about its treatment.',
        q: 'Which further principle does the controversy strain?', o: [8, 4, 0, 7], a: 3,
        why: 'The chapter says only that this controversy adds to the challenge of screening in this disease. The closest WHO principle is that there should be an <b>agreed policy on whom to treat</b>.' },
      { s: 'Screening programs can incur significant economic costs that must be considered in the context of available resources and alternative strategies for improving health outcomes.',
        q: 'Which principle is this?', o: [0, 8, 5, 2], a: 1,
        why: 'The <b>cost of finding a case</b> should be balanced in relation to overall medical expenditure. Later the chapter puts numbers on this: typically $50,000–100,000 per quality-adjusted life-year saved is considered cost-effective.' },
      { s: 'Lifetime cumulative risk: breast cancer 10% for women, colon cancer 6%, hip fracture 16% for white women, domestic violence up to 15% for women (Table 6-2).',
        q: 'These figures mainly support which principle?', o: [3, 6, 7, 0], a: 3,
        why: 'Screening is most effective for <b>relatively common disorders that carry a large disease burden</b>: an important health problem.' }
    ];
    let i = 0, score = 0, answered = false;
    const top = h('div', { class: 'who-top' });
    const scn = h('p', { class: 'who-scn' });
    const qq = h('p', { style: 'margin:0 0 10px;font-weight:600' });
    const opts = h('div', { class: 'who-opts', role: 'group', 'aria-label': 'Answer options' });
    const fb = h('div', { class: 'w-feedback', hidden: true, 'aria-live': 'polite' });
    const next = h('button', { class: 'btn primary', type: 'button', hidden: true }, 'Next scenario →');
    const restart = h('button', { class: 'btn', type: 'button', hidden: true }, 'Start again');
    root.innerHTML = '';
    root.append(h('p', { class: 'w-note' }, 'Teaching point: each WHO principle is a question you can ask of any proposed screening program. Every scenario below is one of the chapter’s own examples.'), top, scn, qq, opts, fb, h('div', { class: 'who-nav' }, next, restart));
    const render = () => {
      answered = false;
      const c = S[i];
      top.innerHTML = `<span>Scenario ${i + 1} of ${S.length}</span><span>Score: ${score}</span>`;
      scn.textContent = c.s; qq.textContent = c.q;
      opts.innerHTML = '';
      c.o.forEach((pi, k) => {
        const b = h('button', { type: 'button' }, P[pi]);
        b.onclick = () => choose(k, b);
        opts.append(b);
      });
      fb.hidden = true; next.hidden = true; restart.hidden = true;
    };
    const choose = (k, b) => {
      if (answered) return;
      answered = true;
      const c = S[i];
      const ok = k === c.a;
      if (ok) score++;
      $$('button', opts).forEach((x, j) => { x.disabled = true; if (j === c.a) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>Yes.</b> ' : '<b>Not quite.</b> The best answer is “' + esc(P[c.o[c.a]]) + '” ') + c.why;
      fb.hidden = false;
      top.innerHTML = `<span>Scenario ${i + 1} of ${S.length}</span><span>Score: ${score}</span>`;
      if (i < S.length - 1) { next.hidden = false; next.focus(); }
      else {
        restart.hidden = false;
        fb.innerHTML += `<p style="margin:.6em 0 0"><b>Finished: ${score} / ${S.length}.</b> The same checklist applies to any new test you are asked about.</p>`;
        restart.focus();
      }
    };
    next.onclick = () => { i++; render(); scn.focus && opts.querySelector('button').focus(); };
    restart.onclick = () => { i = 0; score = 0; render(); };
    render();
  })();

  /* ================================================================ 2a. Lead time */
  (function lead() {
    const root = $('#bias-lead');
    if (!root) return;
    // Illustrative model: biologic onset t=0, symptoms (clinical diagnosis) at t=10, death at t=14.
    const SYM = 10, DEATH = 14, X0 = 40, K = 26; // x = X0 + t*K, t in 0..20
    const X = (t) => X0 + t * K;
    const slider = h('input', { type: 'range', min: '0', max: '8', step: '1', value: '3', id: 'lead-l', 'aria-describedby': 'lead-out' });
    const out = h('output', { for: 'lead-l' });
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 230'); svg.setAttribute('class', 'w-svg');
    svg.setAttribute('role', 'img');
    const res = h('div', { class: 'w-out', id: 'lead-out', 'aria-live': 'polite' });
    root.append(
      h('p', {}, 'One patient, two histories. The cancer starts at year 0, causes symptoms at year 10 and kills the patient at year 14. In the lower lane, screening finds it earlier, but (as in the chapter’s definition) earlier treatment does not move the date of death.'),
      h('div', { class: 'w-row' }, h('label', { for: 'lead-l' }, 'Screening detects the cancer this many years before symptoms'), out, slider),
      svg, res
    );
    const draw = () => {
      const L = Number(slider.value);
      out.textContent = L + ' y';
      const dx = SYM - L;
      const lane = (y, label, diag) => `
        <text x="${X0}" y="${y - 20}" font-size="14" font-weight="700">${label}</text>
        <rect x="${X(0)}" y="${y - 9}" width="${Math.max(0, X(diag) - X(0))}" height="18" rx="4" fill="var(--surface-3)"/>
        <rect x="${X(diag)}" y="${y - 9}" width="${Math.max(0, X(DEATH) - X(diag))}" height="18" rx="4" fill="var(--accent)" opacity=".85"/>
        <line x1="${X(diag)}" x2="${X(diag)}" y1="${y - 14}" y2="${y + 14}" stroke="var(--blue)" stroke-width="3"/>
        <text x="${X(diag)}" y="${y + 30}" font-size="12.5" text-anchor="middle" style="fill:var(--blue)">diagnosis</text>
        <text x="${X(DEATH) + 8}" y="${y + 5}" font-size="13" style="fill:var(--coral)">✝ death</text>
        <text x="${(X(diag) + X(DEATH)) / 2}" y="${y + 4}" font-size="12.5" text-anchor="middle" font-weight="700" style="fill:var(--surface)">${DEATH - diag} y</text>`;
      let ticks = '';
      for (let t = 0; t <= 20; t += 2) ticks += `<line x1="${X(t)}" x2="${X(t)}" y1="200" y2="205" stroke="var(--line-strong)"/><text x="${X(t)}" y="220" font-size="11.5" text-anchor="middle">${t}</text>`;
      svg.innerHTML = `
        <title>Timeline: without screening survival from diagnosis is 4 years; with screening ${L} years earlier it is ${4 + L} years, with the same date of death.</title>
        <line x1="${X(SYM)}" x2="${X(SYM)}" y1="20" y2="198" stroke="var(--muted)" stroke-dasharray="4 4"/>
        <text x="${X(SYM) + 4}" y="16" font-size="12" style="fill:var(--muted)">symptoms</text>
        ${lane(70, 'Not screened', SYM)}
        ${lane(160, 'Screened', dx)}
        <line x1="${X0}" x2="${X(20)}" y1="200" y2="200" stroke="var(--line-strong)"/>${ticks}
        <text x="${X(20)}" y="190" font-size="11" text-anchor="end" style="fill:var(--muted)">years from biologic onset</text>`;
      const s5u = DEATH - SYM >= 5, s5s = DEATH - dx >= 5;
      res.innerHTML = `<b>Survival from diagnosis:</b> ${DEATH - SYM} y unscreened → <b>${DEATH - dx} y</b> screened. <b>Date of death:</b> year ${DEATH} in both.<br>
        Counted as a “5-year survivor”? Unscreened: <b>${s5u ? 'yes' : 'no'}</b>; screened: <b>${s5s ? 'yes' : 'no'}</b>.
        ${L ? `Apparent gain <b>${L} y</b>, real gain <b>0</b>: the diagnosis moved earlier, the death did not move later. Only a mortality endpoint exposes this.` : 'With no lead time the two histories are identical.'}`;
    };
    slider.oninput = draw; draw();
  })();

  /* ================================================================ 2b. Length time */
  (function length() {
    const root = $('#bias-length');
    if (!root) return;
    // Illustrative model: 20 rapidly progressive cancers (detectable preclinical window 1 y) and
    // 20 slowly progressive cancers (window 6 y). A periodic screen every T years catches a cancer
    // if a screen falls inside its window: probability min(1, window / T).
    const N = 20, WF = 1, WS = 6;
    const slider = h('input', { type: 'range', min: '1', max: '6', step: '0.5', value: '3', id: 'len-t' });
    const out = h('output', { for: 'len-t' });
    const grid = h('div', { class: 'dotgrid', role: 'img' });
    const res = h('div', { class: 'w-out', 'aria-live': 'polite' });
    const sharesBox = h('div', { class: 'hbars' });
    root.append(
      h('p', {}, 'Forty people develop the same cancer: half have rapidly progressive disease that is detectable before symptoms for only about 1 year; half have slowly progressive disease detectable for about 6 years. Screening happens at regular intervals.'),
      h('div', { class: 'w-row' }, h('label', { for: 'len-t' }, 'Interval between screens'), out, slider),
      h('div', { class: 'bias-legend' },
        h('span', {}, h('i', { style: 'background:var(--coral)' }), 'rapid, screen-detected'),
        h('span', {}, h('i', { style: 'border:2px solid var(--coral)' }), 'rapid, presents with symptoms'),
        h('span', {}, h('i', { style: 'background:var(--green)' }), 'slow, screen-detected'),
        h('span', {}, h('i', { style: 'border:2px solid var(--green)' }), 'slow, presents with symptoms')),
      h('div', { class: 'twocol' }, grid, h('div', {}, sharesBox, res))
    );
    const draw = () => {
      const T = Number(slider.value);
      out.textContent = (T === 1 ? '1 year' : fmt(T) + ' years');
      const f = Math.round(N * Math.min(1, WF / T)), s = Math.round(N * Math.min(1, WS / T));
      grid.innerHTML = '';
      for (let k = 0; k < N; k++) grid.append(h('span', { class: 'fast' + (k < f ? ' hit' : '') }));
      for (let k = 0; k < N; k++) grid.append(h('span', { class: 'slow' + (k < s ? ' hit' : '') }));
      grid.setAttribute('aria-label', `${f} of 20 rapid and ${s} of 20 slow cancers detected by screening`);
      const pct = Math.round((100 * s) / Math.max(1, f + s));
      sharesBox.innerHTML = `
        <div class="hbar"><span class="lab">Slow cases among all 40</span><span class="track"><span class="fill" style="--v:50%"></span><span class="val">50%</span></span></div>
        <div class="hbar"><span class="lab">Slow cases among screen-detected</span><span class="track"><span class="fill" style="--v:${pct}%"></span><span class="val">${pct}%</span></span></div>`;
      res.innerHTML = `Screening finds <b>${s}/20 slow</b> but only <b>${f}/20 rapid</b> cancers. ${pct > 50
        ? `The screen-detected group is <b>${pct}% slowly progressive</b>, so it will appear to have better disease survival than the unscreened group, even if treatment changed nothing.`
        : 'With screening every year, both kinds are caught and there is no length time distortion in this simple model. Lengthen the interval.'}`;
    };
    slider.oninput = draw; draw();
  })();

  /* ================================================================ 2c. Overdiagnosis */
  (function overdx() {
    const root = $('#bias-od');
    if (!root) return;
    const D = {
      breast: { lab: 'Breast cancer (mammography)', lo: 15, hi: 40, txt: 'as much as 15–40% of breast cancers identified by mammography screening' },
      prostate: { lab: 'Prostate cancer (PSA testing)', lo: 15, hi: 37, txt: '15–37% of prostate cancers identified by prostate-specific antigen testing' }
    };
    let cur = 'breast';
    const pills = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Cancer' });
    const slider = h('input', { type: 'range', id: 'od-p', step: '1' });
    const out = h('output', { for: 'od-p' });
    const grid = h('div', { class: 'dotgrid', role: 'img' });
    const res = h('div', { class: 'w-out', 'aria-live': 'polite' });
    Object.keys(D).forEach((k) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(k === cur) }, D[k].lab);
      b.onclick = () => { cur = k; $$('button', pills).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); setRange(); };
      pills.append(b);
    });
    root.append(
      h('p', {}, 'Overdiagnosis: the screening test identifies disease that would not have presented clinically in the patient’s lifetime. Recent estimates (the chapter’s numbers) give a range; move the slider within it.'),
      pills,
      h('div', { class: 'w-row' }, h('label', { for: 'od-p' }, 'Share of screen-detected cancers that would never have presented'), out, slider),
      h('div', { class: 'bias-legend' },
        h('span', {}, h('i', { style: 'background:var(--gold)' }), 'overdiagnosed: would never have presented clinically'),
        h('span', {}, h('i', { style: 'background:var(--surface-3);border:2px solid var(--line-strong)' }), 'would have presented clinically')),
      h('div', { class: 'twocol' }, grid, res)
    );
    const setRange = () => { const d = D[cur]; slider.min = d.lo; slider.max = d.hi; slider.value = Math.round((d.lo + d.hi) / 2); draw(); };
    const draw = () => {
      const d = D[cur], p = Number(slider.value);
      out.textContent = p + '%';
      grid.innerHTML = '';
      for (let k = 0; k < 100; k++) grid.append(h('span', { class: k < p ? 'od' : 'real' }));
      grid.setAttribute('aria-label', `${p} of 100 screen-detected cancers overdiagnosed`);
      res.innerHTML = `<p style="margin:0 0 .5em">Of <b>100</b> screen-detected cancers, about <b>${p}</b> would never have presented clinically. The chapter’s estimate: ${d.txt}.</p>
        <p style="margin:0 0 .5em">These people cannot benefit from the diagnosis, yet they carry its downstream consequences. And because none of them would have died of the cancer, they swell the count of “survivors”, one more reason survival is a misleading endpoint.</p>
        <p class="w-note" style="margin:0">Why only a range? Measuring overdiagnosis is very difficult: it needs long-term follow-up of an unscreened population to learn the true incidence of disease over time.</p>`;
    };
    slider.oninput = draw; setRange();
  })();

  /* ================================================================ 3. Benefit / NNS */
  (function benefit() {
    const root = $('#w-benefit .w-body');
    if (!root) return;
    const SC = [
      { id: 'mammo', lab: 'Mammography', title: 'Mammography, Swedish trials (ages 40–70), 12 years', arr: [1.2, 1.2], approx: '~', rrr: '14–32% reduction in breast cancer death', outc: 'fewer breast cancer deaths per 1000 screened',
        note: 'Meta-analysis of Swedish mammography trials: ~1.2 fewer women per 1000 would die from breast cancer if screened over a 12-year period.' },
      { id: 'fobt13', lab: 'FOBT, 13 years', title: 'Annual FOBT (aged 50–75), 13 years', arr: [3, 3], approx: '≥~', rrr: '30% reduction in colon cancer death', outc: 'colon cancer lives saved per 1000 screened',
        note: 'At least ~3 lives per 1000 would be saved from colon cancer over a 13-year period. “At least” means the true NNS may be smaller than shown.' },
      { id: 'fobt25', lab: 'FOBT, 25 years', title: 'Annual FOBT, entire 25-year period (estimate)', arr: [20, 24], approx: '', rrr: 'Not restated for this period (30% is the chapter’s figure for FOBT)', outc: 'colon cancer lives saved per 1000 screened',
        note: 'An estimated 20–24 lives per 1000 would be saved over the entire 25-year period. Same test, longer follow-up: the absolute benefit grows because benefit accrues over years.' },
      { id: 'dexa', lab: 'DEXA, women 65–69', title: 'DEXA screening (and appropriate treatment), women aged 65–69', nns: 731, rrr: 'Not given in the chapter', outc: 'hip fractures prevented per 1000 screened',
        note: 'The chapter states the NNS directly: 731 women screened to prevent one hip fracture from osteoporosis. Working backwards, the absolute reduction is 1000 ÷ 731.' },
      { id: 'custom', lab: 'Your own numbers', title: 'Explore: same relative reduction, different baseline risk' }
    ];
    let cur = SC[0];
    const pills = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Scenario' });
    const body = h('div');
    root.innerHTML = '';
    root.append(h('p', { class: 'w-note' }, 'Teaching point: the absolute difference lets you compare the size of benefit across preventive services; the relative reduction alone can make very different benefits look alike. NNS = 1 ÷ absolute risk reduction.'), pills, body);
    SC.forEach((c) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(c === cur) }, c.lab);
      b.onclick = () => { cur = c; $$('button', pills).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render(); };
      pills.append(b);
    });
    const gridSvg = (solid, faint) => {
      // 1000 cells, 40 x 25; first `solid` cells filled, next `faint` cells half-filled
      let s = `<svg class="ben-grid" viewBox="0 0 560 350" role="img" aria-label="1000 people screened; ${solid + faint} highlighted"><g class="ben-cells">`;
      for (let k = 0; k < 1000; k++) {
        const x = (k % 40) * 14, y = Math.floor(k / 40) * 14;
        const cls = k < solid ? ' class="saved"' : '';
        const op = k >= solid && k < solid + faint ? ' class="saved" opacity=".45"' : '';
        s += `<rect x="${x}" y="${y}" width="12" height="12" rx="2"${cls || op}/>`;
      }
      return s + '</g></svg>';
    };
    const metaBox = (big, small) => `<div class="w-out"><b>${big}</b><span>${small}</span></div>`;
    const render = () => {
      body.innerHTML = '';
      if (cur.id === 'custom') return renderCustom();
      let lo, hi, nnsTxt, arrTxt;
      if (cur.nns) {
        lo = hi = 1000 / cur.nns; nnsTxt = String(cur.nns); arrTxt = fmt(lo, 2) + ' per 1000';
      } else {
        [lo, hi] = cur.arr;
        const n1 = Math.round(1000 / hi), n2 = Math.round(1000 / lo);
        nnsTxt = (cur.approx.includes('≥') ? '≤' : '≈') + (n1 === n2 ? n1 : n1 + '–' + n2);
        arrTxt = cur.approx + (lo === hi ? fmt(lo) : lo + '–' + hi) + ' per 1000';
      }
      const solid = Math.round(lo), faint = Math.round(hi) - Math.round(lo);
      body.innerHTML = `<p style="margin:.4em 0 .2em;font-weight:700">${esc(cur.title)}</p>
        <div class="ben-meta">
          ${metaBox(arrTxt, 'absolute reduction: ' + esc(cur.outc))}
          ${metaBox(nnsTxt, 'number needed to screen (1000 ÷ absolute reduction)')}
          ${/^\d/.test(cur.rrr) ? metaBox(esc(cur.rrr.split(' ')[0]), esc(cur.rrr.split(' ').slice(1).join(' ')) || 'relative reduction') : metaBox('—', 'relative reduction: ' + esc(cur.rrr))}
        </div>
        ${gridSvg(Math.max(1, solid), Math.max(0, faint))}
        <p class="w-note">Each square is one person screened (1000 in all). Highlighted: ${esc(cur.outc.split(' per')[0])}${faint ? ' (faint squares = upper end of the range)' : ''}${(lo < 1.5 && lo !== Math.round(lo)) ? '; one square stands for ' + fmt(lo, 2) : ''}.</p>
        <p class="ben-src">${esc(cur.note)}</p>`;
      if (cur.id === 'mammo' || cur.id === 'fobt13') {
        body.insertAdjacentHTML('beforeend', '<div class="w-feedback ok" style="margin-top:10px">Compare the two: relative reductions of <b>14–32%</b> (mammography) and <b>30%</b> (FOBT) look alike, but the absolute benefit is <b>~1.2</b> vs <b>≥~3</b> per 1000, which is why the chapter says colon cancer screening may actually save more women’s lives than mammography.</div>');
      }
    };
    const renderCustom = () => {
      const base = h('input', { type: 'range', min: '1', max: '200', step: '1', value: '10', id: 'ben-base' });
      const rrr = h('input', { type: 'range', min: '1', max: '90', step: '1', value: '30', id: 'ben-rrr' });
      const ob = h('output', { for: 'ben-base' }), orr = h('output', { for: 'ben-rrr' });
      const meta = h('div', { class: 'ben-meta' });
      const gridWrap = h('div');
      const fbk = h('div', { class: 'w-feedback ok', 'aria-live': 'polite' });
      body.append(
        h('p', { style: 'margin:.4em 0 .6em' }, 'Set how many people per 1000 would have the bad outcome without screening, and the relative reduction screening achieves. (Your numbers, not the chapter’s; the arithmetic is the chapter’s.)'),
        h('div', { class: 'w-grid' },
          h('div', { class: 'w-row' }, h('label', { for: 'ben-base' }, 'Events per 1000 without screening'), ob, base),
          h('div', { class: 'w-row' }, h('label', { for: 'ben-rrr' }, 'Relative risk reduction'), orr, rrr)),
        meta, gridWrap, fbk);
      const upd = () => {
        const b = Number(base.value), r = Number(rrr.value) / 100;
        ob.textContent = b + ' / 1000'; orr.textContent = Math.round(r * 100) + '%';
        const arr = b * r, after = b - arr, nns = 1000 / arr;
        meta.innerHTML = metaBox(fmt(arr) + ' per 1000', 'absolute reduction (' + b + ' → ' + fmt(after) + ')') +
          metaBox(Math.round(nns).toLocaleString(), 'number needed to screen') +
          metaBox(Math.round(r * 100) + '%', 'relative reduction');
        gridWrap.innerHTML = gridSvg(Math.round(arr), 0);
        const b10 = b * 10 <= 1000 ? b * 10 : null;
        fbk.innerHTML = `With the same ${Math.round(r * 100)}% relative reduction, ${b10 ? `a group with ten times the baseline risk (${b10} per 1000) would have an NNS of about <b>${Math.round(nns / 10).toLocaleString()}</b>` : 'a lower-risk group would need many more people screened'}, and a group at one-tenth the risk an NNS of about <b>${Math.round(nns * 10).toLocaleString()}</b>. This is why the balance of benefit and harm is often more favorable in higher-risk people.`;
      };
      base.oninput = upd; rrr.oninput = upd; upd();
    };
    render();
  })();

  /* ================================================================ 4. Plan builder */
  (function plan() {
    const root = $('#w-plan .w-body');
    if (!root) return;
    const st = { age: 50, sex: 'F' };
    const FLAGS = [
      ['Smoking', [
        ['ever', 'Has ever smoked'],
        ['py20', 'Smoking history of 20 pack-years or more'],
        ['recent', 'Currently smokes, or quit within the past 15 years']]],
      ['Health and risk', [
        ['wt', 'Overweight or obese'],
        ['htn', 'Hypertension'],
        ['cvd10', '10-year cardiovascular disease risk ≥10%'],
        ['falls', 'Increased risk for falls'],
        ['osteo', 'Risk factors for osteoporosis'],
        ['limited', 'Advanced disease / limited life expectancy']]],
      ['Sexual and reproductive', [
        ['sexact', 'Sexually active'],
        ['highsex', 'High-risk sexual behavior or prior sexually transmitted disease'],
        ['cbear', 'Woman of childbearing age (planning or capable of pregnancy)', 'F'],
        ['hpvnot', 'HPV vaccination not done previously'],
        ['varsus', 'Susceptible to varicella']]],
      ['Cancer risk', [
        ['hibreast', 'High risk for breast cancer', 'F'],
        ['brca', 'At increased risk for deleterious BRCA1/2 mutations', 'F']]]
    ];
    const ageIn = h('input', { type: 'range', min: '15', max: '90', step: '1', value: String(st.age), id: 'plan-age' });
    const ageOut = h('output', { for: 'plan-age' });
    const sexPills = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Sex' });
    [['F', 'Woman'], ['M', 'Man']].forEach(([v, l]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(st.sex === v) }, l);
      b.onclick = () => { st.sex = v; $$('button', sexPills).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); update(); };
      sexPills.append(b);
    });
    const boxes = {};
    const sets = FLAGS.map(([leg, items]) => {
      const fs = h('fieldset', {}, h('legend', {}, leg));
      items.forEach(([k, l, sexOnly]) => {
        const cb = h('input', { type: 'checkbox', 'data-k': k });
        cb.onchange = update;
        boxes[k] = { cb, sexOnly };
        fs.append(h('label', { class: 'w-check' }, cb, h('span', {}, l + (sexOnly === 'F' ? ' (women)' : ''))));
      });
      return fs;
    });
    const famIn = h('input', { type: 'number', class: 'w-input', min: '1', max: '100', id: 'plan-fam', placeholder: 'none', inputmode: 'numeric' });
    famIn.oninput = update;
    sets[3].append(h('div', { class: 'plan-fam' }, h('label', { for: 'plan-fam' }, 'Significant family history of colon cancer: youngest relative’s age at diagnosis'), famIn));
    const out = h('div', { class: 'plan-out', 'aria-live': 'polite' });
    const reset = h('button', { class: 'btn', type: 'button' }, 'Clear risk factors');
    reset.onclick = () => { Object.values(boxes).forEach((b) => { b.cb.checked = false; }); famIn.value = ''; update(); };
    root.innerHTML = '';
    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: age is the most commonly used risk factor, but several recommendations depend on sex and other risk factors, and higher risk can mean starting earlier. Every line below is quoted from Tables 6-4 to 6-7 or the chapter text, with its source. This is a study aid for the chapter, not a clinical decision tool.'),
      h('div', { class: 'w-grid' },
        h('div', {}, h('div', { class: 'w-row' }, h('label', { for: 'plan-age' }, 'Age'), ageOut, ageIn), sexPills, reset),
        h('div', {}, '')),
      h('div', { class: 'plan-in' }, ...sets),
      out
    );
    ageIn.oninput = () => { st.age = Number(ageIn.value); update(); };

    // ---- Table 6-4 (verbatim) with matching rules
    const T4 = [
      ['Abdominal aortic aneurysm', 'Ultrasound', 'Men 65–75 who have ever smoked', 'Once', (s) => s.M && s.age >= 65 && s.age <= 75 && s.f.ever],
      ['Alcohol misuse', 'Alcohol Use Disorders Identification Test', 'All adults', 'Unknown', (s) => s.adult],
      ['Breast cancer', 'Mammography with or without clinical breast examination', 'Women (40?) 50–75', 'Every 2 years', (s) => s.F && s.age >= 50 && s.age <= 75],
      ['Cervical cancer', 'Pap smear', 'Women 21–65', 'Every 3 years', (s) => s.F && s.age >= 21 && s.age <= 65],
      ['Cervical cancer', 'Pap smear and/or HPV testing', 'Women 30–65', 'Every 5 years if HPV negative', (s) => s.F && s.age >= 30 && s.age <= 65],
      ['Chlamydia/gonorrhea', 'Nucleic acid amplification test on urine or cervical swab', 'Sexually active women <25', 'Unknown', (s) => s.F && s.f.sexact && s.age < 25],
      ['Colorectal cancer', 'Fecal occult blood testing', '45–75', 'Every year', (s) => s.age >= 45 && s.age <= 75],
      ['Colorectal cancer', 'Fecal immunochemical-DNA', '45–75', 'Every 1–3 years', (s) => s.age >= 45 && s.age <= 75],
      ['Colorectal cancer', 'Sigmoidoscopy', '45–75', 'Every 5 years', (s) => s.age >= 45 && s.age <= 75],
      ['Colorectal cancer', 'Colonoscopy (or occult blood testing combined with sigmoidoscopy)', '45–75', 'Every 10 years', (s) => s.age >= 45 && s.age <= 75],
      ['Depression+anxiety', 'Screening questions', 'All adults', 'Periodically', (s) => s.adult],
      ['Diabetes', 'Fasting blood glucose or HgbA1c', 'Adults overweight, obese, or with hypertension', 'Every 3 years', (s) => s.adult && (s.f.wt || s.f.htn)],
      ['Hepatitis C', 'Anti-HCV antibody followed by confirmatory PCR', '18–79', 'Once', (s) => s.age >= 18 && s.age <= 79],
      ['HIV', 'Reactive immunoassay or rapid HIV followed by confirmatory test', '15–65', 'At least once', (s) => s.age >= 15 && s.age <= 65],
      ['Hyperlipidemia', 'Cholesterol', '40–75', 'Unknown', (s) => s.age >= 40 && s.age <= 75],
      ['Hypertension', 'Blood pressure', 'All adults', 'Periodically', (s) => s.adult],
      ['Intimate partner violence', 'Screening questions', 'Women of childbearing age', 'Unknown', (s) => s.F && s.f.cbear],
      ['Lung cancer', 'Low-dose computed tomography', 'Adults 50–80 years who have a 20-pack-year smoking history and currently smoke or have quit within the past 15 years', 'Yearly', (s) => s.age >= 50 && s.age <= 80 && s.f.py20 && s.f.recent],
      ['Obesity', 'Body mass index', 'All adults', 'Unknown', (s) => s.adult],
      ['Osteoporosis', 'DEXA', 'Women >65 or >60 with risk factors', 'Unknown', (s) => s.F && (s.age > 65 || (s.age > 60 && s.f.osteo))]
    ];
    // ---- Table 6-5 (verbatim)
    const T5I = [
      ['COVID-19', '>18', '', (s) => s.age > 18],
      ['Tetanus-diphtheria', '>18', 'Every 10 years', (s) => s.age > 18],
      ['Varicella', 'Susceptibles only, >18', 'Two doses', (s) => s.age > 18 && s.f.varsus],
      ['Measles-mumps-rubella', 'Women, childbearing age', 'One dose', (s) => s.F && s.f.cbear],
      ['Pneumococcal', '>64', '20 valent option or 15/23', (s) => s.age > 64],
      ['Influenza', '>18', 'Yearly', (s) => s.age > 18],
      ['Human papillomavirus', 'Up to age 27', 'If not done prior', (s) => s.age <= 27 && s.f.hpvnot],
      ['Zoster', '>60', 'Once', (s) => s.age > 60]
    ];
    const T5C = [
      ['Aspirin', 'Cardiovascular disease', 'Aged 40–59 years with a ≥10% 10-year cardiovascular disease risk (bleeding risk may = benefit for some groups)', (s) => s.age >= 40 && s.age <= 59 && s.f.cvd10],
      ['Folic acid', 'Neural tube defects in baby', 'Women planning or capable of pregnancy', (s) => s.F && s.f.cbear],
      ['Tamoxifen/raloxifene', 'Breast cancer', 'Women at high risk for breast cancer', (s) => s.F && s.f.hibreast],
      ['Vitamin D', 'Fracture/falls', '>64 at increased risk for falls', (s) => s.age > 64 && s.f.falls]
    ];
    // ---- Table 6-6 (verbatim)
    const T6 = [
      ['Alcohol and drug use', '464, 467, 468', () => true],
      ['Genetic counseling for <i>BRCA1/2</i> testing among women at increased risk for deleterious mutations', '84, 480', (s) => s.F && s.f.brca],
      ['Nutrition and diet', '343, 344', () => true],
      ['Sexually transmitted infections', '141, 208', () => true],
      ['Sun exposure', '64', () => true],
      ['Tobacco use', '465', () => true]
    ];
    // ---- Table 6-7 read from the page's own table, so the two can never disagree
    const bands = {};
    $$('#table-6-7 tr[data-band]').forEach((tr) => {
      bands[tr.dataset.band] = {
        label: tr.querySelector('th').textContent.trim(),
        above: tr.dataset.above || null,
        causes: $$('ol.causes li', tr).map((li) => li.textContent.trim()),
        items: $$('ul.ivs li', tr).map((li) => li.innerHTML.trim())
      };
    });
    const bandFor = (a) => (a <= 24 ? '15-24' : a <= 44 ? '25-44' : a <= 64 ? '45-64' : '65+');
    const withTargets = (html, causes) => {
      const m = html.match(/\(([\d,]+)\)\s*$/);
      if (!m) return html;
      const t = m[1].split(',').map((n) => causes[Number(n) - 1]).filter(Boolean);
      return html + (t.length ? ` <span class="tgt">→ ${esc(t.join(', '))}</span>` : '');
    };
    const src = (t) => ` <span class="src">${t}</span>`;

    function update() {
      st.age = Number(ageIn.value);
      ageOut.textContent = st.age + ' y';
      const f = {};
      Object.entries(boxes).forEach(([k, b]) => {
        const dis = b.sexOnly && b.sexOnly !== st.sex;
        b.cb.disabled = !!dis;
        b.cb.closest('label').style.opacity = dis ? '.45' : '';
        f[k] = !dis && b.cb.checked;
      });
      const s = { age: st.age, F: st.sex === 'F', M: st.sex === 'M', adult: st.age >= 18, f };
      const fam = parseInt(famIn.value, 10);
      const band = bands[bandFor(st.age)];
      let html = `<p class="plan-summary">${s.F ? 'Woman' : 'Man'}, ${st.age} years · Table 6-7 age group <b>${esc(band ? band.label : '')}</b></p>`;
      if (band) {
        html += `<h5>Leading causes of death at this age (Table 6-7)</h5><ol class="plan-causes">${band.causes.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>`;
      }
      // screening
      const t4 = T4.filter((r) => r[4](s));
      html += '<h5>Screening tests (Table 6-4)</h5>';
      html += t4.length ? '<ul>' + t4.map((r) => `<li><b>${esc(r[0])}:</b> ${esc(r[1])} — <i>${esc(r[3])}</i>${src('Population: ' + esc(r[2]))}</li>`).join('') + '</ul>' : '<p class="plan-empty">None of the Table 6-4 rows match.</p>';
      if (s.F && st.age >= 40 && st.age < 50) {
        html += `<p class="w-note">Breast cancer: Table 6-4 gives the population as “Women (40?) 50–75”; consensus is lower for screening women in their forties. Table 6-7 (25–44): “Consider individualized breast cancer screening with mammography at age 40.”</p>`;
      }
      // immunization + chemoprevention
      const i5 = T5I.filter((r) => r[3](s));
      html += '<h5>Adult immunization (Table 6-5)</h5>';
      html += i5.length ? '<ul>' + i5.map((r) => `<li><b>${esc(r[0])}</b>${r[2] ? ' — <i>' + esc(r[2]) + '</i>' : ''}${src('Population: ' + esc(r[1]))}</li>`).join('') + '</ul>' : '<p class="plan-empty">None of the Table 6-5 immunization rows match.</p>';
      const c5 = T5C.filter((r) => r[3](s));
      html += '<h5>Chemoprevention (Table 6-5)</h5>';
      html += c5.length ? '<ul>' + c5.map((r) => `<li><b>${esc(r[0])}</b> for ${esc(r[1]).toLowerCase()}${src('Population: ' + esc(r[2]))}</li>`).join('') + '</ul>' : '<p class="plan-empty">None match (these depend on risk factors: 10-year CVD risk, pregnancy, breast cancer risk, falls).</p>';
      // counseling
      html += '<h5>Preventive counseling (Table 6-6)</h5><ul>' + T6.filter((r) => r[2](s)).map((r) => `<li>${r[0]}${src('Chap. ' + r[1])}</li>`).join('') + '</ul>';
      // table 6-7 row
      if (band) {
        html += `<h5>Age-group checklist (Table 6-7, ${esc(band.label)})</h5>`;
        if (band.above) {
          const ab = bands[band.above];
          html += `<details class="more"><summary>As above (the ${esc(ab.label)} row) <span class="hint">${ab.items.length} items</span></summary><div class="body"><ul>${ab.items.map((x) => `<li>${withTargets(x, ab.causes)}</li>`).join('')}</ul></div></details><p class="as-above" style="font-style:italic;margin:.6em 0 .3em">…plus consider the following:</p>`;
        }
        html += '<ul>' + band.items.map((x) => `<li>${withTargets(x, band.causes)}</li>`).join('') + '</ul>';
        html += '<p class="w-note">Purple arrows show the causes of death (from the middle column) that the numbers in parentheses refer to.</p>';
      }
      // notes from the text
      const notes = [];
      if (!s.adult) notes.push('Tables 6-4 and 6-5 are for average-risk <b>adults</b>; at this age only rows whose population explicitly includes it (e.g., HIV 15–65, chlamydia/gonorrhea in sexually active women &lt;25, HPV vaccination up to age 27) are shown.');
      if (!Number.isNaN(fam) && fam > 10) {
        const start = fam - 10;
        notes.push(`<b>Family history of colon cancer:</b> start screening 10 years before the age at which the youngest family member was diagnosed: ${fam} − 10 = <b>age ${start}</b>. ` +
          (start < 45 ? (st.age >= start ? 'This patient has reached that age: <b>screen now</b>, earlier than the average-risk start of 45.' : `Begin at ${start}, earlier than the average-risk start of 45.`) : 'Here that is not earlier than the average-risk start of 45 in Table 6-4.'));
      }
      if (s.M && st.age >= 45) notes.push('<b>Prostate cancer:</b> many expert groups, including the American Cancer Society, recommend an <b>individualized discussion</b> (shared decision-making); some men decline screening, others accept the risks of early detection. Consensus among advisory groups is lower for prostate screening.');
      if (st.age >= 45 && st.age <= 75) notes.push('<b>Choice of colon screening technique</b> is a shared decision: FOBT reduces colon cancer deaths by 15–30%, flexible sigmoidoscopy by ~40–60%, colonoscopy ~50–70% (optimal conditions, extra cost and risk); models suggest similar lives saved and cost per life saved ($10,000–25,000) at appropriate frequencies.');
      if (s.F && f.brca) notes.push('<b>BRCA1/2:</b> mutation carriers have a five- to twentyfold increased risk of breast and ovarian cancer. Genetic counseling should be provided; recommendations often include prophylactic oophorectomy and breast MRI (too harmful at average risk), and some women opt for prophylactic mastectomy.');
      if (f.ever || f.recent) notes.push('<b>Smoking:</b> helping a patient quit is perhaps the single greatest preventive health care measure; getting a 35-year-old smoker to quit adds an average of 3–5 years of life expectancy (Table 6-3).');
      if (st.age > 75) notes.push('<b>Past 75:</b> there are generally few data to support continuing screening for most diseases past age 75, and for many tests the benefit does not accrue until 5–10 years of follow-up. Consider whether to “sunset” screening.');
      if (f.limited) notes.push('<b>Limited life expectancy:</b> there is considerable benefit from shifting the focus from screening procedures to the conditions and interventions more likely to affect quality and length of life.');
      notes.push('Use visits for chronic illness to add a “measure of prevention” (e.g., breast cancer screening at one visit, a colon cancer screening discussion at the next), or offer a clearly defined prevention visit.');
      html += '<h5>Notes from the chapter text</h5><ul>' + notes.map((n) => `<li>${n}</li>`).join('') + '</ul>';
      out.innerHTML = html;
    }
    update();
  })();
});
