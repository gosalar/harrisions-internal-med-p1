/* Chapter 2 · Promoting Good Health — chapter widgets.
   All content comes from Harrison's 22e, Chapter 2. */
P1.ready(() => {
  'use strict';
  const { h } = P1;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const uid = (() => { let n = 0; return (p) => `ch02-${p}-${++n}`; })();

  /* ------------------------------------------------------------------
     1. Square the curve (interactive Fig. 2-1)
     Curves are traced from the printed figure: normative aging bows down
     like a quarter-ellipse to zero at ~82 y; the squared curve falls from
     1 to ~0.95 at ~81 y and then to zero at ~87 y.                     */
  (function curve() {
    const root = document.querySelector('#w-curve .w-body');
    if (!root) return;
    const NORM_END = 82, SQ_KNEE = 81, SQ_END = 87;
    const normative = (a) => (a >= NORM_END ? 0 : Math.sqrt(Math.max(0, 1 - (a / NORM_END) ** 2)));
    const squared = (a) => (a <= SQ_KNEE ? 1 - 0.05 * a / SQ_KNEE : a >= SQ_END ? 0 : 0.95 * (SQ_END - a) / (SQ_END - SQ_KNEE));
    // Blend: both shapes are rescaled to end at the same death age D, then mixed.
    const deathAge = (t) => NORM_END + (SQ_END - NORM_END) * t;
    const blended = (a, t) => {
      const D = deathAge(t);
      if (a >= D) return 0;
      return (1 - t) * normative(a * NORM_END / D) + t * squared(a * SQ_END / D);
    };
    const integrate = (f, end) => { let s = 0; const n = 400, dx = end / n; for (let i = 0; i < n; i++) s += f((i + 0.5) * dx) * dx; return s; };
    const yearsAbove = (f, end, thr) => { let s = 0; const n = 400, dx = end / n; for (let i = 0; i < n; i++) if (f((i + 0.5) * dx) >= thr) s += dx; return s; };

    // geometry
    const W = 600, H = 330, L = 52, R = 584, T = 16, B = 280;
    const X = (a) => L + (R - L) * a / 100;
    const Y = (v) => B - (B - T) * v;
    const pathFor = (f) => { let d = ''; for (let a = 0; a <= 100; a += 0.5) d += (a ? 'L' : 'M') + X(a).toFixed(1) + ' ' + Y(f(a)).toFixed(1); return d; };

    const intro = h('p', { class: 'w-note', html: '<b>Teaching point:</b> prevention aims to move a patient from the red curve (normative aging, gradual loss of the stock of health) toward the dashed curve (squared curve, compression of morbidity). Drag the slider and watch two things change at once: <b>life is longer</b> and <b>far less of it is spent with lost health</b>. The curves are traced from Fig. 2-1, which is schematic, so the numbers illustrate the idea rather than measure any real patient.' });

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'w-svg', role: 'img', 'aria-label': 'Stock of health against age, with normative, squared and adjustable curves' });
    // grid + axes
    for (let v = 0; v <= 1.0001; v += 0.2) {
      svg.append(svgEl('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), stroke: 'var(--line)', 'stroke-width': 1 }));
      const tx = svgEl('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12 }); tx.textContent = v.toFixed(1).replace('.0', v ? '.0' : ''); svg.append(tx);
    }
    for (let a = 0; a <= 100; a += 20) {
      const tx = svgEl('text', { x: X(a), y: B + 18, 'text-anchor': 'middle', 'font-size': 12 }); tx.textContent = a; svg.append(tx);
    }
    svg.append(svgEl('line', { x1: L, x2: L, y1: T, y2: B, stroke: 'var(--ink-soft)', 'stroke-width': 1.2 }));
    svg.append(svgEl('line', { x1: L, x2: R, y1: B, y2: B, stroke: 'var(--ink-soft)', 'stroke-width': 1.2 }));
    const xl = svgEl('text', { x: (L + R) / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 13 }); xl.textContent = 'Age (years)'; svg.append(xl);
    const yl = svgEl('text', { x: 14, y: (T + B) / 2, 'text-anchor': 'middle', 'font-size': 13, transform: `rotate(-90 14 ${(T + B) / 2})` }); yl.textContent = 'Stock of health'; svg.append(yl);

    const morbArea = svgEl('path', { fill: 'var(--coral-soft)', stroke: 'none', opacity: 0.9 });
    const healthArea = svgEl('path', { fill: 'var(--accent-soft)', stroke: 'none' });
    svg.append(healthArea, morbArea);
    svg.append(svgEl('path', { d: pathFor(normative), fill: 'none', stroke: 'var(--coral)', 'stroke-width': 2.2 }));
    svg.append(svgEl('path', { d: pathFor(squared), fill: 'none', stroke: 'var(--blue)', 'stroke-width': 2.2, 'stroke-dasharray': '7 5' }));
    const you = svgEl('path', { fill: 'none', stroke: 'var(--accent)', 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    svg.append(you);
    const ageLine = svgEl('line', { y1: T, y2: B, stroke: 'var(--ink-soft)', 'stroke-width': 1, 'stroke-dasharray': '3 4' });
    const ageDot = svgEl('circle', { r: 6, fill: 'var(--accent)', stroke: 'var(--surface)', 'stroke-width': 2 });
    svg.append(ageLine, ageDot);

    const legend = h('div', { class: 'curve-legend', html: '<span><i class="sw"></i>Normative aging (Fig. 2-1, red)</span><span><i class="sw sq"></i>Squared curve (Fig. 2-1, dashed)</span><span><i class="sw you"></i>Your patient’s trajectory</span><span style="display:inline-flex;align-items:center;gap:6px"><i style="display:inline-block;width:14px;height:12px;background:var(--coral-soft);border:1px solid var(--coral)"></i>Health lost before death</span>' });

    const idT = uid('t'), idA = uid('a');
    const outT = h('output', { for: idT });
    const inT = h('input', { type: 'range', id: idT, min: 0, max: 100, step: 1, value: 0 });
    const outA = h('output', { for: idA });
    const inA = h('input', { type: 'range', id: idA, min: 0, max: 100, step: 1, value: 60 });
    const rowT = h('div', { class: 'w-row' }, h('label', { for: idT }, 'Success of prevention (0 = normative aging, 100 = squared curve)'), outT, inT);
    const rowA = h('div', { class: 'w-row' }, h('label', { for: idA }, 'Inspect age'), outA, inA);

    const sLife = h('b'), sHealthy = h('b'), sLost = h('b'), sAt = h('b');
    const stats = h('div', { class: 'curve-stats' },
      h('div', { class: 'w-out' }, sLife, h('span', {}, 'age at death (schematic)')),
      h('div', { class: 'w-out' }, sHealthy, h('span', {}, 'years lived with stock of health ≥ 0.8')),
      h('div', { class: 'w-out' }, sLost, h('span', {}, 'health lost before death (shaded area, in “full-health years”)')),
      h('div', { class: 'w-out' }, sAt, h('span', { class: 'at-lab' }, 'stock of health at the inspected age')));
    const msg = h('p', { class: 'w-feedback ok', 'aria-live': 'polite' });

    root.append(intro, svg, legend, rowT, rowA, stats, msg);

    function update() {
      const t = Number(inT.value) / 100, age = Number(inA.value);
      const f = (a) => blended(a, t);
      const D = deathAge(t);
      you.setAttribute('d', pathFor(f));
      // shaded areas: health retained (under curve) and lost (between curve and 1, up to death)
      let up = `M${X(0)} ${Y(1)}`, low = '';
      for (let a = 0; a <= D; a += 0.5) low += `L${X(a).toFixed(1)} ${Y(f(a)).toFixed(1)}`;
      morbArea.setAttribute('d', `${up}${low}L${X(D).toFixed(1)} ${Y(0)}L${X(D).toFixed(1)} ${Y(1)}Z`);
      healthArea.setAttribute('d', `M${X(0)} ${Y(0)}${low}L${X(D).toFixed(1)} ${Y(0)}Z`);
      const healthy = integrate(f, D), lost = D - healthy, good = yearsAbove(f, D, 0.8);
      outT.textContent = Math.round(t * 100) + '%';
      outA.textContent = age + ' y';
      sLife.textContent = D.toFixed(0) + ' y';
      sHealthy.textContent = good.toFixed(0) + ' y';
      sLost.textContent = lost.toFixed(1);
      const v = f(age);
      sAt.textContent = v.toFixed(2);
      ageLine.setAttribute('x1', X(age)); ageLine.setAttribute('x2', X(age));
      ageDot.setAttribute('cx', X(age)); ageDot.setAttribute('cy', Y(v));
      const lost0 = NORM_END - integrate(normative, NORM_END);
      if (t < 0.05) msg.innerHTML = '<b>Normative aging.</b> Health is lost steadily from birth and ever faster later on, so a long stretch of life is spent with substantial morbidity before death at about 82 years.';
      else if (t > 0.95) msg.innerHTML = '<b>Squared curve: the likely ideal for most patients.</b> Death is later, and the stock of health stays near full until shortly before it. Health lost before death has shrunk from about ' + lost0.toFixed(0) + ' to ' + lost.toFixed(0) + ' full-health years: that is compression of morbidity.';
      else msg.innerHTML = 'Moving toward the squared curve gains <b>' + (D - NORM_END).toFixed(1) + ' years of life</b> but, more importantly, cuts health lost before death from about ' + lost0.toFixed(0) + ' to ' + lost.toFixed(1) + ' full-health years. Prevention extends the <b>health span</b>, not just the life span.';
    }
    inT.addEventListener('input', update);
    inA.addEventListener('input', update);
    update();
  })();

  /* ------------------------------------------------------------------
     2. Name the level of prevention                                    */
  (function sorter() {
    const root = document.querySelector('#w-sort .w-body');
    if (!root) return;
    const LEVELS = ['Tertiary', 'Secondary', 'Primary', 'Primordial', 'Screening'];
    const ITEMS = [
      { s: 'Thrombectomy for a patient presenting with acute ischemic stroke.', a: 'Tertiary', why: 'Rapid action to prevent imminent death and preserve organ function in acute illness; thrombolysis or thrombectomy in acute ischemic stroke is the chapter’s example.' },
      { s: 'Tamoxifen for a woman after surgery for early-stage, estrogen receptor–positive breast cancer.', a: 'Secondary', why: 'She is already affected; tamoxifen reduces recurrent breast cancer (including in the contralateral breast) and death.' },
      { s: 'Starting antihypertensive therapy in a 55-year-old with elevated blood pressure and no cardiovascular disease.', a: 'Primary', why: 'Reduces incident disease in someone who has a risk factor; BP treatment reduces stroke, heart failure and coronary heart disease.' },
      { s: 'Community and school policies that help children keep healthy eating patterns and physical activity so they never develop hypertension or dyslipidemia.', a: 'Primordial', why: 'Prevents the risk factors themselves by acting on upstream determinants (eating patterns, physical activity, environmental and social determinants), relying on public health and social policy.' },
      { s: 'A statin for a patient 1 year after a myocardial infarction.', a: 'Secondary', why: 'Statins after MI are the chapter’s example of evidence-based secondary prevention medication; only ~50% of patients are taking them by 1 year.' },
      { s: 'Checking lipids and glucose in an asymptomatic adult to find dyslipidemia or hyperglycemia.', a: 'Screening', why: 'Screening detects disease or preclinical markers early; it serves prevention when it identifies markers such as dyslipidemia or hyperglycemia associated with elevated risk.' },
      { s: 'Treating a hypertensive patient back to <120/<80 mmHg.', a: 'Primary', why: 'Risk factor already present, no disease yet. Note the chapter’s warning: these patients still have twice the cardiovascular risk of those who never developed hypertension, which is why primordial prevention is the ultimate strategy.' },
      { s: 'Helping a young adult keep optimal blood pressure, lipids, glucose and weight into middle age, without ever needing medication.', a: 'Primordial', why: 'Maintaining optimal levels of all major risk factors into middle age essentially abolishes lifetime CVD risk, lengthens life and compresses morbidity.' }
    ];
    let correct = 0, answered = 0;
    const score = h('p', { class: 'w-note', 'aria-live': 'polite' });
    const setScore = () => { score.innerHTML = `<span class="sort-score">${correct} / ${answered}</span> correct of ${ITEMS.length} scenarios.`; };
    root.append(h('p', { class: 'w-note', html: '<b>Teaching point:</b> the level of prevention depends on where the person is on the path from no risk factors → risk factors → disease → acute event, not on the drug or test used. Tap a level for each scenario.' }));
    ITEMS.forEach((it, i) => {
      const fb = h('p', { class: 'w-feedback', hidden: true });
      const btns = LEVELS.map((lv) => h('button', { type: 'button', 'aria-pressed': 'false' }, lv));
      const group = h('div', { class: 'w-choices', role: 'group', 'aria-label': `Level of prevention for scenario ${i + 1}` }, btns);
      let done = false;
      btns.forEach((b) => b.addEventListener('click', () => {
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        const ok = b.textContent === it.a;
        if (!done) { done = true; answered++; if (ok) correct++; setScore(); }
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (ok ? '<b>Correct: ' : '<b>Not quite. Answer: ') + it.a + '.</b> ' + it.why;
      }));
      root.append(h('div', { class: 'sort-item' }, h('p', { class: 'sc' }, `${i + 1}. ${it.s}`), group, fb));
    });
    setScore();
    root.append(score);
  })();

  /* ------------------------------------------------------------------
     3. Life's Essential 8 — overall score is the average of 8 metrics */
  (function le8() {
    const root = document.querySelector('#w-le8 .w-body');
    if (!root) return;
    const METRICS = ['Diet', 'Physical activity', 'Sleep', 'Nicotine exposure', 'Body mass index', 'Blood lipids', 'Glycemia', 'Blood pressure'];
    const vals = [80, 80, 80, 80, 80, 80, 80, 80];
    root.append(h('p', { class: 'w-note', html: '<b>Teaching point:</b> each metric is scored 0–100 (higher is better) and the overall score is simply their <b>average</b>. Enter metric scores (the chapter does not give the rules for scoring each metric, so set them directly) and see how one poor metric pulls the whole score down, and how improving any one of them raises it.' }));
    const grid = h('div', { class: 'le8-grid' });
    const bars = h('div', { class: 'le8-bars', 'aria-hidden': 'true' });
    const big = h('div', { class: 'w-big' });
    const meter = h('i');
    const note = h('p', { class: 'w-note', 'aria-live': 'polite' });
    const fills = [], outs = [], barOuts = [];
    METRICS.forEach((m, i) => {
      const id = uid('le8');
      const out = h('output', { for: id }, String(vals[i]));
      const inp = h('input', { type: 'range', id, min: 0, max: 100, step: 5, value: vals[i] });
      inp.addEventListener('input', () => { vals[i] = Number(inp.value); update(); });
      outs.push(out);
      grid.append(h('div', { class: 'w-row' }, h('label', { for: id }, m), out, inp));
      const fill = h('i'); fills.push(fill);
      const bo = h('output'); barOuts.push(bo);
      bars.append(h('div', { class: 'le8-bar' }, h('span', {}, m), h('span', { class: 'meter' }, fill), bo));
    });
    const presets = h('div', { class: 'w-choices' },
      h('button', { type: 'button', onclick: () => setAll([80, 80, 80, 80, 80, 80, 80, 80]) }, 'All 80'),
      h('button', { type: 'button', onclick: () => setAll([80, 80, 80, 0, 80, 80, 80, 80]) }, 'Smoker, otherwise 80'),
      h('button', { type: 'button', onclick: () => setAll([40, 30, 50, 100, 50, 60, 70, 50]) }, 'Mixed profile'),
      h('button', { type: 'button', onclick: () => setAll([100, 100, 100, 100, 100, 100, 100, 100]) }, 'All optimal'));
    function setAll(arr) {
      arr.forEach((v, i) => { vals[i] = v; });
      grid.querySelectorAll('input').forEach((inp, i) => { inp.value = vals[i]; });
      update();
    }
    root.append(presets, h('div', { class: 'w-grid' }, grid, h('div', { class: 'w-out' }, h('div', { class: 'w-note' }, 'Overall cardiovascular health score'), big, h('div', { class: 'meter', style: 'margin:8px 0 10px' }, meter), bars, note)));
    function update() {
      const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
      big.textContent = avg.toFixed(1) + ' / 100';
      meter.style.width = clamp(avg, 0, 100) + '%';
      vals.forEach((v, i) => {
        outs[i].textContent = v; barOuts[i].textContent = v;
        fills[i].style.width = clamp(v, 0, 100) + '%';
        fills[i].className = v < avg ? 'low' : '';
      });
      const min = Math.min(...vals), lows = METRICS.filter((m, i) => vals[i] === min);
      const gain = (100 - min) / 8;
      note.innerHTML = min === 100
        ? 'All eight metrics optimal. Higher scores at all ages are associated with greater longevity, less CVD, less dementia, cancer and diabetes, compression of morbidity, better quality of life and lower health care costs.'
        : `Lowest: <b>${lows.join(', ')}</b> (${min}). Raising ${lows.length > 1 ? 'one of these' : 'it'} to 100 would lift the overall score by ${gain.toFixed(1)} points (each metric carries 1/8 of the weight). Bars in coral are below the current average.`;
    }
    update();
  })();

  /* ------------------------------------------------------------------
     4. Physical activity checker — Table 2-2                           */
  (function activity() {
    const root = document.querySelector('#w-act .w-body');
    if (!root) return;
    const GROUPS = [['3-5', '3–5 years'], ['6-17', '6–17 years'], ['18-64', '18–64 years'], ['65', '≥65 years']];
    let group = '18-64';
    root.append(h('p', { class: 'w-note', html: '<b>Teaching point:</b> Table 2-2 sets age-specific targets, and the text stresses that the biggest gain is moving from nothing to something. Enter what a patient actually does; the checker applies Table 2-2. Table 2-2 allows “an equivalent combination” of moderate and vigorous activity without defining it; this checker uses a <b>derived</b> conversion (not stated in the chapter) based on its paired ranges, 150–300 min of moderate versus 75–150 min of vigorous: <b>1 vigorous minute ≈ 2 moderate minutes</b>.' }));
    const choiceBtns = GROUPS.map(([k, lab]) => h('button', { type: 'button', 'aria-pressed': String(k === group), 'data-k': k }, lab));
    root.append(h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Age group' }, choiceBtns));

    const mkRange = (label, min, max, step, val, unit) => {
      const id = uid('act');
      const out = h('output', { for: id });
      const inp = h('input', { type: 'range', id, min, max, step, value: val });
      const row = h('div', { class: 'w-row' }, h('label', { for: id }, label), out, inp);
      const sync = () => { out.textContent = inp.value + unit; };
      inp.addEventListener('input', () => { sync(); update(); });
      sync();
      return { row, inp };
    };
    const mkCheck = (label) => {
      const inp = h('input', { type: 'checkbox' });
      inp.addEventListener('change', update);
      return { row: h('label', { class: 'w-check' }, inp, h('span', {}, label)), inp };
    };

    // panels
    const pre = { active: mkCheck('Physically active throughout the day'), variety: mkCheck('Caregivers encourage active play with a variety of activity types') };
    const kid = {
      mvpa: mkRange('Moderate-to-vigorous activity per day', 0, 180, 5, 45, ' min'),
      vig: mkRange('Days/week including vigorous activity', 0, 7, 1, 2, ' d'),
      mus: mkRange('Days/week with muscle-strengthening', 0, 7, 1, 1, ' d'),
      bone: mkRange('Days/week with bone-strengthening (e.g., running, jumping rope)', 0, 7, 1, 3, ' d')
    };
    const adult = {
      mod: mkRange('Moderate-intensity aerobic activity per week (5–6 on a 0–10 scale)', 0, 600, 10, 60, ' min'),
      vig: mkRange('Vigorous-intensity aerobic activity per week (7–8 on a 0–10 scale)', 0, 300, 5, 0, ' min'),
      mus: mkRange('Days/week of muscle-strengthening (all major muscle groups)', 0, 7, 1, 0, ' d'),
      spread: mkCheck('Activity spread through the week, in episodes of at least 5 min'),
      sit: mkCheck('Long sedentary periods (e.g., seated at work or in front of screens)')
    };
    const older = { balance: mkCheck('Includes balance training (multicomponent activity)'), chronic: mkCheck('Chronic conditions prevent 150 min/week of moderate activity') };

    const pPre = h('div', { class: 'act-panel' }, pre.active.row, pre.variety.row);
    const pKid = h('div', { class: 'act-panel w-grid' }, h('div', {}, kid.mvpa.row, kid.vig.row), h('div', {}, kid.mus.row, kid.bone.row));
    const pAdult = h('div', { class: 'act-panel' }, h('div', { class: 'w-grid' }, h('div', {}, adult.mod.row, adult.vig.row), h('div', {}, adult.mus.row, adult.spread.row, adult.sit.row)));
    const pOld = h('div', { class: 'act-panel' }, older.balance.row, older.chronic.row);
    const result = h('div', { class: 'w-out act-result', 'aria-live': 'polite' });
    root.append(pPre, pKid, pAdult, pOld, result);

    choiceBtns.forEach((b) => b.addEventListener('click', () => {
      group = b.dataset.k;
      choiceBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      update();
    }));

    const li = (ok, txt) => `<li><span class="${ok ? 'tick' : 'cross'}" aria-hidden="true">${ok ? '✓' : '✗'}</span> <span class="sr-only">${ok ? 'Met:' : 'Not met:'}</span> ${txt}</li>`;

    function update() {
      pPre.hidden = group !== '3-5';
      pKid.hidden = group !== '6-17';
      pAdult.hidden = !(group === '18-64' || group === '65');
      pOld.hidden = group !== '65';
      let html = '';
      if (group === '3-5') {
        html = '<p><b>Preschool (3–5 years)</b></p><ul>' +
          li(pre.active.inp.checked, 'Physically active throughout the day to enhance growth and development.') +
          li(pre.variety.inp.checked, 'Adult caregivers encourage active play that includes a variety of activity types.') + '</ul>';
      } else if (group === '6-17') {
        const m = Number(kid.mvpa.inp.value), v = Number(kid.vig.inp.value), mu = Number(kid.mus.inp.value), bo = Number(kid.bone.inp.value);
        html = '<p><b>Children and adolescents (6–17 years)</b></p><ul>' +
          li(m >= 60, `60 min (1 h) or more of moderate-to-vigorous activity daily (now ${m} min), most of it aerobic.`) +
          li(v >= 3, `Vigorous-intensity activity on at least 3 days a week (now ${v}).`) +
          li(mu >= 3, `Muscle-strengthening on at least 3 days a week, as part of the 60 min (now ${mu}).`) +
          li(bo >= 3, `Bone-strengthening on at least 3 days a week, as part of the 60 min (now ${bo}).`) + '</ul>' +
          '<p class="w-note">Also provide opportunities and encouragement for activities that are age-appropriate, enjoyable and varied.</p>';
      } else {
        const mod = Number(adult.mod.inp.value), vig = Number(adult.vig.inp.value), mus = Number(adult.mus.inp.value);
        const eq = mod + 2 * vig;
        const limited = group === '65' && older.chronic.inp.checked;
        let band;
        if (eq === 0) band = '<b>No aerobic activity.</b> The largest marginal benefit comes from going from none to low levels of moderate activity: “If you are doing nothing, do something.”';
        else if (eq < 150) band = `<b>${eq} moderate-equivalent min/week: some benefit.</b> Adults who sit less and do any amount of moderate-to-vigorous activity gain some health benefits. “If you are doing something, do more, every day.”`;
        else if (eq <= 300) band = `<b>${eq} moderate-equivalent min/week: in the range for substantial health benefits</b> (150–300 moderate or 75–150 vigorous, or an equivalent combination).`;
        else band = `<b>${eq} moderate-equivalent min/week: beyond 300.</b> Additional health benefits are gained beyond the equivalent of 300 min of moderate activity, though the marginal gain per extra minute slowly diminishes.`;
        html = `<p><b>${group === '65' ? 'Older adults (≥65 years): the adult guidelines apply, plus older-adult additions' : 'Adults (18–64 years)'}</b></p>` +
          `<p>${band}</p><ul>` +
          li(eq >= 150 || limited, limited ? 'Cannot reach 150 min because of chronic conditions: be as physically active as abilities and conditions allow.' : `Aerobic target ≥150 moderate-equivalent min/week (${mod} moderate + 2 × ${vig} vigorous = ${eq}).`) +
          li(mus >= 2, `Muscle-strengthening of moderate or greater intensity, all major muscle groups, on 2 or more days a week (now ${mus}).`) +
          li(adult.spread.inp.checked, 'Aerobic activity spread throughout the week, in episodes of at least 5 min.') +
          li(!adult.sit.inp.checked, adult.sit.inp.checked ? 'Sedentary time has harms independent of inactivity: move more, sit less; even standing at the desk and gentle stretching may help.' : 'Moves more and sits less through the day.');
        if (group === '65') {
          html += li(older.balance.inp.checked, 'Multicomponent activity that includes balance training as well as aerobic and muscle-strengthening activities.') +
            '</ul><p class="w-note">Older adults should set effort relative to their fitness, and those with chronic conditions should understand whether and how their conditions affect safe regular activity.</p>';
        } else html += '</ul>';
        html += '<p class="w-note">New exerciser worried about sudden cardiac death? Build aerobic duration gradually toward at least 30 min, 5 times a week; add intervals once comfortable. Strength work: e.g., 3 sets of 15–20 comfortable repetitions, no breath-holding or straining against a closed glottis.</p>';
      }
      result.innerHTML = html;
    }
    update();
  })();

  /* ------------------------------------------------------------------
     5. Wellness-visit planner                                          */
  (function planner() {
    const root = document.querySelector('#w-plan .w-body');
    if (!root) return;
    root.append(h('p', { class: 'w-note', html: '<b>Teaching point:</b> a wellness visit has limited time, so spend it on what affects longevity, health span and quality of life. Describe the patient; the planner lists what this chapter recommends, puts the patient’s chosen area (or, if undecided, the fastest acute-risk reducers) first, and links back to the text. It does not replace clinical judgment or the chapters it cross-references.' }));

    const fields = {};
    const chk = (key, label) => { const inp = h('input', { type: 'checkbox' }); fields[key] = inp; return h('label', { class: 'w-check' }, inp, h('span', {}, label)); };
    const num = (key, label, val, min, max, step) => {
      const id = uid('pl');
      const inp = h('input', { type: 'number', class: 'w-input', id, value: val, min, max, step, inputmode: 'decimal' });
      fields[key] = inp;
      return h('div', { class: 'plan-field' }, h('label', { for: id }, label), inp);
    };
    const sel = (key, label, opts) => {
      const id = uid('pl');
      const s = h('select', { class: 'w-select', id }, opts.map(([v, t]) => h('option', { value: v }, t)));
      fields[key] = s;
      return h('div', { class: 'plan-field' }, h('label', { for: id }, label), s);
    };

    const form = h('div', { class: 'plan-form' },
      h('fieldset', {}, h('legend', {}, 'Patient'),
        num('age', 'Age (years)', 52, 18, 110, 1),
        sel('sex', 'Sex', [['m', 'Man'], ['f', 'Woman']]),
        chk('cvd', 'Established disease, e.g., prior myocardial infarction'),
        chk('pregnant', 'Pregnant')),
      h('fieldset', {}, h('legend', {}, 'Risk factors'),
        chk('bp', 'Significantly elevated blood pressure'),
        chk('lipids', 'Dyslipidemia'),
        chk('smoke', 'Smokes tobacco'),
        chk('ecig', 'Uses e-cigarettes / vapes'),
        chk('overweight', 'Overweight or obese'),
        chk('gaining', 'Still gaining weight'),
        chk('ed', 'Rapid weight shifts, electrolyte disturbance or underweight')),
      h('fieldset', {}, h('legend', {}, 'Behaviors'),
        num('sleep', 'Sleep (h/night)', 7, 0, 14, 0.5),
        num('act', 'Moderate-equivalent activity (min/week)', 150, 0, 2000, 10),
        chk('processed', 'Mostly processed, packaged or eaten-out food'),
        chk('ssb', 'Sugar-sweetened beverages or nonnutritious snacks'),
        chk('alcohol', 'Drinks alcohol'),
        num('drinks', 'Typical drinks on a drinking day', 0, 0, 30, 1)),
      h('fieldset', {}, h('legend', {}, 'Symptoms & concerns'),
        chk('snore', 'Snoring, poor sleep quality or daytime somnolence'),
        chk('apnea', 'Witnessed apneic spells'),
        chk('mood', 'Low mood, or depression'),
        chk('memory', 'Memory or cognitive concerns (patient or family)'),
        chk('suicide', 'History of suicide attempt'),
        chk('opioid', 'Uses opioids'),
        chk('hesitant', 'Reluctant about vaccination')),
      h('fieldset', {}, h('legend', {}, 'Readiness'),
        sel('ready', 'Area the patient feels ready to change', [['', 'Uncertain / no preference'], ['diet', 'Eating pattern'], ['activity', 'Physical activity'], ['sleep', 'Sleep'], ['weight', 'Weight'], ['smoke', 'Tobacco'], ['alcohol', 'Alcohol'], ['bp', 'Blood pressure'], ['lipids', 'Lipids']])));

    const btn = h('button', { type: 'button', class: 'btn primary', style: 'margin-top:14px' }, 'Build the plan');
    const out = h('div', { class: 'plan-out', 'aria-live': 'polite', hidden: true });
    root.append(form, btn, out);

    const link = (id, txt) => ` <a href="#${id}">${txt || 'Read'} ↑</a>`;
    function build() {
      const v = (k) => fields[k].type === 'checkbox' ? fields[k].checked : fields[k].value;
      const age = Number(v('age')) || 0, sleep = Number(v('sleep')), act = Number(v('act')), drinks = Number(v('drinks'));
      const sex = v('sex');
      const items = {}; // key -> html
      const add = (k, html) => { items[k] = html; };

      if (v('cvd')) add('cvd', '<b>Secondary prevention:</b> high risk of progression, so implement <b>all</b> evidence-based strategies (drug therapy plus therapeutic lifestyle change). Ask about barriers: costs, time, health literacy, and patient/caregiver capacity to organize the regimen. Only ~50% are still on drugs such as statins 1 year after MI.' + link('prioritizing'));
      if (v('bp')) add('bp', '<b>Blood pressure:</b> both a chronic risk factor and an acute trigger for cardiovascular events; control gives a rapid fall in acute event risk. Even when treated to &lt;120/&lt;80 mmHg, risk remains twice that of people who never developed hypertension, so act early.' + link('primordial'));
      if (v('lipids')) add('lipids', '<b>Dyslipidemia:</b> frame primary prevention around absolute risk, the patient’s understanding and tolerance of risk, readiness and preferences about drug therapy; discuss absolute benefits and harms.' + (v('bp') ? ' With significant BP elevation too, start with BP control if the patient has no preference.' : '') + link('prioritizing'));
      if (v('smoke')) add('smoke', '<b>Tobacco:</b> assess past quit attempts and current readiness; use positive health messaging (not just a list of risks), frequent follow-up and reinforcement, nicotine replacement and other cessation medications. Recidivism is the rule: expect relapse and try again. Cessation reduces acute event risk faster than some other lifestyle changes.' + link('tobacco'));
      if (v('ecig')) add('ecig', '<b>E-cigarettes / vaping:</b> some evidence for helping adults quit combustible tobacco, but may transfer and worsen nicotine addiction; vaping other substances (often with flavorings) is linked to pulmonary and cardiovascular damage and should be actively discouraged.' + link('tobacco'));
      if (v('ed')) add('ed', '<b>Possible eating disorder:</b> anorexia and bulimia should be suspected particularly in younger women with rapid weight shifts, electrolyte disturbances or underweight status.' + link('weight'));
      if (v('overweight') || v('gaining')) add('weight', '<b>Weight:</b> ' + (v('gaining') ? 'first aim for <b>weight stabilization</b> (risk is driven more by continued gain than by weight status itself). ' : 'start by aiming for stabilization, then weight loss if ready. ') + 'There is no standard solution: experiment and document (food, weight and activity logs, apps, structured programs); negative calorie balance matters far more than macronutrient mix; consider early dietician referral. GLP1 receptor agonists can give up to 20% weight loss, with access, cost and long-term safety issues.' + link('weight'));
      if (sleep < 7) add('sleep', `<b>Sleep ${sleep} h:</b> &lt;7 h is associated with obesity, diabetes, elevated BP, CVD, depression and all-cause mortality. Suggest a sleep log, daily activity, avoiding eating and alcohol close to bedtime, regular sleep habits; discourage regular sedative use.` + link('sleep'));
      else if (sleep > 9 && age >= 18) add('sleep', `<b>Sleep ${sleep} h:</b> regular sleep &gt;9 h is appropriate when recovering from sleep deprivation or illness; for most adults its health effects are uncertain.` + link('sleep'));
      if (v('snore') || v('apnea')) add('osa', '<b>Possible OSA:</b> ' + ((v('overweight') && (v('apnea') || v('snore'))) ? 'obesity with daytime somnolence or witnessed apneas is exactly where the chapter says to be alert. ' : '') + 'Screen (Epworth Sleepiness Scale, STOP or STOP-Bang) before considering a formal sleep study. (USPSTF: evidence insufficient for screening <i>asymptomatic</i> adults.)' + link('osa'));
      if (act < 150) add('activity', `<b>Activity ${act} min/week:</b> ` + (act === 0 ? '“If you are doing nothing, do something”: the biggest marginal benefit comes from moving off zero.' : 'below the 150 min moderate / 75 min vigorous target; “do more, every day.”') + ' Add muscle-strengthening on ≥2 days, reduce sedentary time' + (age >= 65 ? ', and include balance training (multicomponent activity)' : '') + '. Build duration gradually.' + link('activity'));
      if (v('processed') || v('ssb')) add('diet', '<b>Eating pattern:</b> ' + (v('processed') ? 'cook most meals from whole foods (processed food is high in sodium and refined sugars and starches); when eating out choose fruits, vegetables, lean proteins and whole grains and minimize sauces and dressings. ' : '') + (v('ssb') ? 'Minimize sugar-sweetened beverages and nonnutritious snacks; use small amounts of nuts and seeds or more fruit and vegetables. ' : '') + 'Use the healthy plate: half vegetables and whole fruits.' + link('diet'));
      const limit = sex === 'm' ? 2 : 1;
      if (v('pregnant') && v('alcohol')) add('alcohol', '<b>Alcohol in pregnancy:</b> some adults should not drink alcohol, such as women who are pregnant (Table 2-1).' + link('table-2-1'));
      else if (v('alcohol')) add('alcohol', `<b>Alcohol:</b> screen with CAGE (most effective in a systematic review: reasonable sensitivity, high specificity). Table 2-1 limit if drinking: ${limit} drink${limit > 1 ? 's' : ''} or less a day for ${sex === 'm' ? 'men' : 'women'}` + (drinks > limit ? ` (this patient: ${drinks}, above the limit)` : '') + '; drinking less is better than more.' + link('alcohol-opioids'));
      if (v('opioid')) add('opioid', '<b>Opioids:</b> high potential for dependency and abuse; use a rapid screening tool for opioid dependence.' + link('alcohol-opioids'));
      if (v('mood')) add('mood', '<b>Mood:</b> assess for depression (screening tools in Chap. 463) and assess suicidal ideation.' + link('mental-health'));
      else if (v('suicide')) add('mood', '<b>Prior suicide attempt:</b> assess suicidal ideation.' + link('safety'));
      if (v('memory') || (v('mood') && age >= 65)) add('memory', '<b>Cognition:</b> anticipate decline with aging or comorbid illness (including depression); use the General Practitioner Assessment of Cognition or the Mini-Cog.' + link('mental-health'));
      if (v('hesitant')) add('vax', '<b>Vaccine reluctance:</b> listen to concerns first, then explain benefits to the individual, family and community and review the low risk of harm. No current vaccine is worse than the disease it prevents.' + link('vaccination'));

      // ordering: patient's chosen area first; otherwise fastest acute-risk reducers
      const ready = v('ready');
      const readyMap = { diet: 'diet', activity: 'activity', sleep: 'sleep', weight: 'weight', smoke: 'smoke', alcohol: 'alcohol', bp: 'bp', lipids: 'lipids' };
      let first = [], why = '';
      if (ready && items[readyMap[ready]]) { first = [readyMap[ready]]; why = 'Start where the patient feels ready to change: this leads to better adherence and more success in the short and longer term (motivational interviewing).'; }
      else if (ready) { why = 'The patient’s chosen area is not flagged as a problem in this profile; explore it with motivational interviewing anyway. Readiness predicts adherence.'; }
      else {
        first = ['bp', 'smoke'].filter((k) => items[k]);
        if (first.length) why = 'The patient is uncertain, so start with the risk factors whose control most rapidly reduces acute event risk' + (items.bp && items.lipids ? ' (blood pressure before lipids)' : '') + '.';
      }
      if (items.cvd && !first.includes('cvd')) first.unshift('cvd');
      if (items.ed && !first.includes('ed')) first.unshift('ed');
      const rest = Object.keys(items).filter((k) => !first.includes(k));

      const always = [
        'Set clear expectations for the visit; skip the low-yield <b>comprehensive physical examination</b> in an asymptomatic patient.' + link('periodic'),
        `Age-appropriate <b>screening tests</b> for chronic disease and risk factors (USPSTF <i>Guide to Clinical Preventive Services</i>), <b>immunizations</b>, and <b>chemoprevention</b> if at risk.` + link('wellness-contents'),
        'Assess health behaviors: <b>the act of asking itself changes behavior</b>.' + link('behaviors'),
        '<b>Safety questions:</b> seat belt use, domestic violence, gun safety in the home.' + link('safety'),
        'Counsel on <b>age-appropriate vaccinations</b> for the patient and their children.' + link('vaccination'),
        'Frame goals positively (health promotion) and <b>schedule follow-up</b> for findings and continued counseling.' + link('approach')
      ];
      out.hidden = false;
      out.innerHTML =
        (first.length || why ? `<div class="w-out first"><h5>Start here</h5>${why ? `<p class="w-note" style="margin:0 0 4px">${why}</p>` : ''}${first.length ? '<ul>' + first.map((k) => `<li>${items[k]}</li>`).join('') + '</ul>' : ''}</div>` : '') +
        (rest.length ? `<div class="w-out"><h5>Also address (this or later visits)</h5><ul>${rest.map((k) => `<li>${items[k]}</li>`).join('')}</ul></div>` : (first.length ? '' : '<div class="w-out"><h5>Profile-specific items</h5><p class="w-note" style="margin:0">No specific risk flags entered. Reinforce healthy behaviors with positive messaging.</p></div>')) +
        `<div class="w-out"><h5>Every wellness visit</h5><ul>${always.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    }
    btn.addEventListener('click', build);
    form.addEventListener('change', () => { if (!out.hidden) build(); });
  })();
});
