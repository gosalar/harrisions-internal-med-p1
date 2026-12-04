/* Chapter 11 · Racial and Ethnic Disparities in Health Care — widgets
   Mounts: w-le, w-quality, w-egfr, w-sdoh, w-trust, w-mapper. Styles live in the page <style>. */
P1.ready(() => {
  'use strict';
  const { h } = P1;
  const mount = (id) => document.querySelector('#' + id + ' .w-body');
  const shuffle = (a) => {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };
  const r1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
  const pct = (n, d) => (d ? r1((n / d) * 100) : '0.0');
  const choiceGroup = (label, items, current, onPick) => {
    const wrap = h('div', { class: 'w-choices', role: 'group', 'aria-label': label });
    const btns = items.map(([key, text]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(key === current), onclick: () => { current = key; btns.forEach((x, i) => x.setAttribute('aria-pressed', String(items[i][0] === key))); onPick(key); } }, text);
      wrap.appendChild(b);
      return b;
    });
    return wrap;
  };

  /* ------------------------------------------------ 1. Life-expectancy gap explorer (Fig. 11-1) */
  (function lifeExpectancy() {
    const root = mount('w-le');
    if (!root) return;
    const DATA = [
      ['Non-Hispanic Asian female', 85.9],
      ['Hispanic female', 81.3],
      ['Non-Hispanic Asian male', 81.1],
      ['Non-Hispanic White female', 80.1],
      ['Non-Hispanic Black female', 75.4],
      ['Non-Hispanic White male', 74.8],
      ['Hispanic male', 74.6],
      ['Non-Hispanic American Indian or Alaska Native female', 70.7],
      ['Non-Hispanic Black male', 67.8],
      ['Non-Hispanic American Indian or Alaska Native male', 63.8]
    ];
    const PRESETS = [
      ['White vs Black, females', 3, 4],
      ['White vs Black, males', 5, 8],
      ['White vs AI/AN, males', 5, 9],
      ['Hispanic vs White, males', 6, 5],
      ['Highest vs lowest', 0, 9]
    ];
    let a = 3, b = 4;
    const mkSel = (id, label, get, set) => {
      const sel = h('select', { class: 'w-select', id });
      DATA.forEach(([n, v], i) => sel.appendChild(h('option', { value: String(i) }, `${n} (${r1(v)})`)));
      sel.value = String(get());
      sel.addEventListener('change', () => { set(+sel.value); draw(); });
      return h('div', {}, h('label', { for: id }, label), sel);
    };
    const selA = mkSel('le-a', 'Group A', () => a, (v) => { a = v; });
    const selB = mkSel('le-b', 'Group B', () => b, (v) => { b = v; });
    const pick = h('div', { class: 'le-pick' }, selA, selB);
    const presets = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Preset comparisons' },
      PRESETS.map(([t, pa, pb]) => h('button', { type: 'button', onclick: () => { a = pa; b = pb; selA.querySelector('select').value = String(a); selB.querySelector('select').value = String(b); draw(); } }, t)));
    const out = h('div', { class: 'w-out', 'aria-live': 'polite' });
    const bars = h('div', { class: 'hbars', role: 'list', 'aria-label': 'Life expectancy at birth by group, United States 2020' });
    root.append(pick, presets, out, bars, h('p', { class: 'w-note' }, 'Bars are drawn on the figure’s 0–100 year axis. Values are life expectancy at birth in years, 2020.'));

    function draw() {
      const va = DATA[a][1], vb = DATA[b][1];
      const d = Math.round((va - vb) * 10) / 10;
      let msg;
      if (a === b) msg = 'Choose two different groups to see a gap.';
      else if (d === 0) msg = 'Life expectancy is the same for the two groups.';
      else msg = `<b>${DATA[d > 0 ? a : b][0]}</b> has the higher life expectancy at birth, by <b>${r1(Math.abs(d))} years</b>.`;
      out.innerHTML = '';
      out.append(
        h('div', { class: 'le-gap' }, h('span', { class: 'w-big' }, a === b ? '0.0 y' : r1(Math.abs(d)) + ' y'), h('span', { html: msg }))
      );
      bars.innerHTML = '';
      DATA.forEach(([n, v], i) => {
        const cls = 'hbar' + (i === a && i === b ? ' is-a' : i === a ? ' is-a' : i === b ? ' is-b' : ' dim');
        const tag = i === a && i !== b ? ' (A)' : i === b && i !== a ? ' (B)' : '';
        bars.appendChild(h('div', { class: cls, role: 'listitem' },
          h('span', { class: 'lab' }, n + tag),
          h('span', { class: 'track' }, h('span', { class: 'fill', style: `--v:${Math.max(0, Math.min(100, v))}%` }), h('span', { class: 'val' }, r1(v)))));
      });
    }
    draw();
  })();

  /* ------------------------------------------------ 2. Quality-measure explorer (Figs. 11-4, 11-5) */
  (function quality() {
    const root = mount('w-quality');
    if (!root) return;
    const VIEWS = {
      f4: {
        title: 'Fig. 11-4: care compared with white people (most recent data year, 2017–2020)',
        cats: ['Better', 'Same', 'Worse'],
        groups: [
          { n: 'AI/AN', full: 'American Indian or Alaska Native', N: 110, c: [13, 50, 47] },
          { n: 'Asian', full: 'Asian', N: 172, c: [48, 76, 48] },
          { n: 'Black', full: 'Black', N: 190, c: [19, 86, 85] },
          { n: 'NHPI', full: 'Native Hawaiian/Pacific Islander', N: 73, c: [13, 33, 27] },
          { n: 'Hispanic', full: 'Hispanic', N: 190, c: [33, 84, 73] }
        ],
        take: (g) => `<b>${g.c[2]} of ${g.N} measures (${pct(g.c[2], g.N)}%)</b> showed worse care than for white people, versus ${g.c[0]} (${pct(g.c[0], g.N)}%) showing better care.`
      },
      f5: {
        title: 'Fig. 11-5: measures with a baseline disparity, trend 2000–2020',
        cats: ['Improving', 'Not changing', 'Worsening'],
        groups: [
          { n: 'AI/AN', full: 'American Indian or Alaska Native', N: 38, c: [3, 35, 0] },
          { n: 'Asian', full: 'Asian', N: 43, c: [1, 42, 0] },
          { n: 'Black', full: 'Black', N: 72, c: [5, 62, 5] },
          { n: 'NHPI', full: 'Native Hawaiian/Pacific Islander', N: 18, c: [1, 17, 0] },
          { n: 'Hispanic', full: 'Hispanic', N: 58, c: [5, 53, 0] }
        ],
        take: (g) => `Only <b>${g.c[0]} of ${g.N} (${pct(g.c[0], g.N)}%)</b> baseline disparities were improving; <b>${g.c[1] + g.c[2]} of ${g.N} (${pct(g.c[1] + g.c[2], g.N)}%)</b> were not changing or were worsening.` + (g.c[2] ? ` Black is the only group with a worsening segment (${g.c[2]} measures).` : '')
      }
    };
    let view = 'f4', sel = 2;
    const rowsEl = h('div', { class: 'q-rows', role: 'group', 'aria-label': 'Groups' });
    const legend = h('div', { class: 'q-legend', 'aria-hidden': 'true' });
    const out = h('div', { class: 'w-out', 'aria-live': 'polite' });
    const title = h('p', { class: 'w-note' });
    const toggle = choiceGroup('Which AHRQ view', [['f4', 'Fig. 11-4: better / same / worse'], ['f5', 'Fig. 11-5: trend since 2000']], view, (k) => { view = k; draw(); });
    root.append(toggle, title, legend, rowsEl, out);

    function draw() {
      const V = VIEWS[view];
      title.innerHTML = `<b>${V.title}.</b> Segment width is proportional to the number of measures; numbers are counts as printed in the figure.`;
      legend.innerHTML = '';
      V.cats.forEach((c, i) => legend.appendChild(h('span', {}, h('i', { class: 's' + i }), c)));
      rowsEl.innerHTML = '';
      V.groups.forEach((g, gi) => {
        const track = h('span', { class: 'q-track' });
        g.c.forEach((n, i) => {
          if (!n) return;
          track.appendChild(h('span', { class: 'q-seg s' + i, style: `flex:0 0 ${Math.max(0, (n / g.N) * 100)}%`, title: `${V.cats[i]}: ${n} of ${g.N}` }, String(n)));
        });
        rowsEl.appendChild(h('button', { type: 'button', class: 'q-row', 'aria-pressed': String(gi === sel), 'aria-label': `${g.full}, n = ${g.N}: ` + g.c.map((n, i) => `${V.cats[i]} ${n}`).join(', '), onclick: () => { sel = gi; draw(); } },
          h('span', { class: 'q-lab' }, `${g.n} (n=${g.N})`), track));
      });
      const g = V.groups[sel];
      out.innerHTML = '';
      out.append(
        h('p', { style: 'margin:0 0 6px' }, h('b', {}, `${g.full} (n = ${g.N} measures)`)),
        h('ul', { style: 'margin:0 0 8px; padding-left:20px' }, g.c.map((n, i) => h('li', {}, `${V.cats[i]}: ${n} (${pct(n, g.N)}%)`))),
        h('p', { style: 'margin:0', html: V.take(g) })
      );
    }
    draw();
  })();

  /* ------------------------------------------------ 3. eGFR race-factor worked example */
  (function egfr() {
    const root = mount('w-egfr');
    if (!root) return;
    const F = 1.159, MAX = 140;
    const xIn = h('input', { type: 'range', id: 'eg-x', min: '5', max: '120', step: '1', value: '26' });
    const cIn = h('input', { type: 'range', id: 'eg-c', min: '10', max: '90', step: '1', value: '30' });
    const xOut = h('output', { for: 'eg-x' });
    const cOut = h('output', { for: 'eg-c' });
    const scale = h('div', { class: 'eg-scale', role: 'img' });
    const ticks = h('div', { class: 'eg-key', style: 'justify-content:space-between; margin-bottom:10px', 'aria-hidden': 'true' }, [0, 35, 70, 105, 140].map((t) => h('span', {}, String(t))));
    const key = h('div', { class: 'eg-key', 'aria-hidden': 'true' },
      h('span', {}, h('i', { style: 'background:var(--blue)' }), 'eGFR without the race factor'),
      h('span', {}, h('i', { style: 'background:var(--coral)' }), 'eGFR with the black race factor (× 1.159)'),
      h('span', {}, h('i', { style: 'background:var(--ink)' }), 'Your hypothetical cut-off'));
    const res = h('div', { class: 'eg-row' });
    const fb = h('div', { class: 'w-feedback', 'aria-live': 'polite' });
    const left = (v) => Math.max(0, Math.min(100, (v / MAX) * 100)) + '%';
    root.append(
      h('div', { class: 'w-row' }, h('label', { for: 'eg-x' }, 'eGFR calculated without the race factor (mL/min/1.73 m²)'), xOut, xIn),
      h('div', { class: 'w-row' }, h('label', { for: 'eg-c' }, 'Hypothetical decision cut-off (act when eGFR is below this)'), cOut, cIn),
      res, scale, ticks, key, fb,
      h('p', { class: 'w-note', style: 'margin-top:12px' }, 'Chapter facts behind this: the CKD-EPI black race factor increases eGFR by 15.9% for a given serum creatinine compared with a nonblack patient of the same age, sex and serum creatinine. It is unclear how to apply it when race is unknown or ambiguous (e.g., multiracial patients). Cystatin C–based eGFR is more accurate than CKD-EPI and does not require race.')
    );

    function draw() {
      const x = +xIn.value, c = +cIn.value, y = x * F;
      xOut.textContent = String(x);
      cOut.textContent = String(c);
      res.innerHTML = '';
      res.append(
        h('div', { class: 'w-out' }, h('div', { class: 'w-note', style: 'margin:0' }, 'Without race factor'), h('div', { class: 'w-big', style: 'color:var(--blue)' }, r1(x))),
        h('div', { class: 'w-out' }, h('div', { class: 'w-note', style: 'margin:0' }, 'With black race factor (+15.9%)'), h('div', { class: 'w-big', style: 'color:var(--coral)' }, r1(y)), h('div', { class: 'w-note', style: 'margin:0' }, `${x} × 1.159 = ${r1(y)} (+${r1(y - x)})`))
      );
      scale.innerHTML = '';
      scale.append(
        h('div', { class: 'eg-band', style: `left:${left(x)}; width:${Math.max(0, Math.min(100, (y / MAX) * 100) - Math.min(100, (x / MAX) * 100))}%` }),
        h('div', { class: 'eg-mark m0', style: `left:${left(x)}` }),
        h('div', { class: 'eg-mark m1', style: `left:${left(y)}` }),
        h('div', { class: 'eg-mark cut', style: `left:${left(c)}` })
      );
      scale.setAttribute('aria-label', `eGFR ${r1(x)} without and ${r1(y)} with the race factor; cut-off ${c}`);
      const belowX = x < c, belowY = y < c;
      if (belowX && !belowY) {
        fb.className = 'w-feedback no';
        fb.innerHTML = `<b>The label alone crosses the line.</b> Without the factor the eGFR (${r1(x)}) is below ${c}; with it (${r1(y)}) it is not. The chapter’s concern: the higher eGFR is likely to <b>disadvantage blacks for early referral to a nephrologist, early treatment of advanced chronic kidney disease, and kidney transplantation</b>.`;
      } else if (belowX && belowY) {
        fb.className = 'w-feedback ok';
        fb.innerHTML = `Both values are below ${c}, so this cut-off does not separate the two patients, but the black-labelled value is still 15.9% higher (${r1(y)} versus ${r1(x)}). Move the sliders to find where the factor changes the decision.`;
      } else {
        fb.className = 'w-feedback ok';
        fb.innerHTML = `Both values are at or above ${c}, so this cut-off does not separate the two patients, but the black-labelled value is still 15.9% higher (${r1(y)} versus ${r1(x)}). Move the sliders to find where the factor changes the decision.`;
      }
    }
    xIn.addEventListener('input', draw);
    cIn.addEventListener('input', draw);
    draw();
  })();

  /* ------------------------------------------------ 4. NIMHD framework explorer (Fig. 11-6) */
  (function sdoh() {
    const root = mount('w-sdoh');
    if (!root) return;
    const LEVELS = ['Individual', 'Interpersonal', 'Community', 'Societal'];
    const OUTCOMES = ['Individual health', 'Family/organizational health', 'Community health', 'Population health'];
    const SHORT = ['Indiv.', 'Inter.', 'Comm.', 'Soc.'];
    const OSHORT = ['Indiv.', 'Family', 'Comm.', 'Pop.'];
    const DOMAINS = [
      { n: 'Biological', c: [
        ['Biological vulnerability and mechanisms'],
        ['Caregiver–child interaction', 'Family microbiome'],
        ['Community illness exposure', 'Herd immunity'],
        ['Sanitation', 'Immunization', 'Pathogen exposure']] },
      { n: 'Behavioral', c: [
        ['Health behaviors', 'Coping strategies'],
        ['Family functioning', 'School/work functioning'],
        ['Community functioning'],
        ['Policies and laws']] },
      { n: 'Physical/built environment', c: [
        ['Personal environment'],
        ['Household environment', 'School/work environment'],
        ['Community environment', 'Community resources'],
        ['Societal structure']] },
      { n: 'Sociocultural environment', c: [
        ['Sociodemographics', 'Limited English', 'Cultural identity', 'Response to discrimination'],
        ['Social networks', 'Family/peer norms', 'Interpersonal discrimination'],
        ['Community norms', 'Local structural discrimination'],
        ['Social norms', 'Societal structural discrimination']] },
      { n: 'Health care system', c: [
        ['Insurance coverage', 'Health literacy', 'Treatment preferences'],
        ['Patient–clinician relationship', 'Medical decision-making'],
        ['Availability of services', 'Safety net services'],
        ['Quality of care', 'Health care policies']] }
    ];
    const ALL = [];
    DOMAINS.forEach((d, r) => d.c.forEach((fs, c) => fs.forEach((f) => ALL.push({ f, r, c }))));
    let mode = 'explore', selCell = null;
    let order = [], idx = 0, score = 0, answered = 0, firstTry = true, solved = false;

    const modeEl = choiceGroup('Mode', [['explore', 'Explore the cells'], ['test', 'Test me']], mode, (m) => { mode = m; selCell = null; if (m === 'test') startTest(); draw(); });
    const gridEl = h('div', { class: 'sd-grid' });
    const panel = h('div', { class: 'w-out', style: 'margin-top:12px', 'aria-live': 'polite' });
    const nextBtn = h('button', { type: 'button', class: 'btn primary', onclick: () => { idx++; solved = false; firstTry = true; draw(); } }, 'Next factor →');
    const restartBtn = h('button', { type: 'button', class: 'btn', onclick: () => { startTest(); draw(); } }, 'Restart');
    const fb = h('div', { class: 'w-feedback', hidden: true, 'aria-live': 'polite' });
    const testBar = h('div', { style: 'margin-top:12px' });
    root.append(modeEl, gridEl, panel, testBar);

    function startTest() { order = shuffle(ALL).slice(0, 10); idx = 0; score = 0; answered = 0; firstTry = true; solved = false; }

    const cellLabel = (r, c) => `${DOMAINS[r].n}, ${LEVELS[c]} level`;

    function clickCell(r, c) {
      if (mode === 'explore') { selCell = [r, c]; draw(); return; }
      if (solved || idx >= order.length) return;
      const it = order[idx];
      const ok = it.r === r && it.c === c;
      if (firstTry) { answered++; if (ok) score++; firstTry = false; }
      if (ok) {
        solved = true;
        selCell = [r, c];
        fb.className = 'w-feedback ok';
        fb.innerHTML = `<b>Correct.</b> “${it.f}” sits in <b>${DOMAINS[r].n}</b> at the <b>${LEVELS[c]}</b> level. Other factors in this cell: ${DOMAINS[r].c[c].filter((x) => x !== it.f).join('; ') || 'none'}.`;
      } else {
        selCell = null;
        fb.className = 'w-feedback no';
        fb.innerHTML = `<b>Not quite.</b> That is ${cellLabel(r, c)}. Try another cell.`;
        wrongCells.add(r + ',' + c);
      }
      fb.hidden = false;
      draw(true);
    }
    const wrongCells = new Set();

    function draw(keepWrong) {
      if (!keepWrong) wrongCells.clear();
      gridEl.innerHTML = '';
      gridEl.append(h('div', { class: 'corner' }, 'Domain ↓ · Level →'));
      LEVELS.forEach((l, i) => gridEl.appendChild(h('div', { class: 'sd-h', title: l }, h('span', { class: 'f' }, l), h('span', { class: 's' }, SHORT[i]))));
      const cur = mode === 'test' && idx < order.length ? order[idx] : null;
      DOMAINS.forEach((d, r) => {
        gridEl.appendChild(h('div', { class: 'sd-rh' }, d.n));
        d.c.forEach((fs, c) => {
          const num = r * 4 + c + 1;
          const isSel = selCell && selCell[0] === r && selCell[1] === c;
          let cls = 'sd-cell';
          if (mode === 'test') {
            if (solved && cur && cur.r === r && cur.c === c) cls += ' ok';
            else if (wrongCells.has(r + ',' + c)) cls += ' no';
          }
          const showFactors = mode === 'explore';
          gridEl.appendChild(h('button', {
            type: 'button', class: cls, 'aria-pressed': String(!!isSel),
            'aria-label': showFactors ? `${num}. ${cellLabel(r, c)}: ${fs.join(', ')}` : `${num}. ${cellLabel(r, c)}`,
            onclick: () => clickCell(r, c)
          }, h('span', { class: 't' }, showFactors ? fs.join(' · ') : '?'), h('span', { class: 'n' }, String(num))));
        });
      });
      gridEl.appendChild(h('div', { class: 'sd-rh', style: 'background:var(--blue-soft)' }, 'Health outcomes'));
      OUTCOMES.forEach((o, i) => gridEl.appendChild(h('div', { class: 'sd-out', title: o }, h('span', { class: 'f' }, o), h('span', { class: 's' }, OSHORT[i]))));

      panel.innerHTML = '';
      testBar.innerHTML = '';
      if (mode === 'explore') {
        panel.hidden = false;
        if (!selCell) {
          panel.append(h('p', { style: 'margin:0' }, 'Select a cell (on a phone the cells show numbers; the details appear here). Read across a row to follow one domain from the person to society; read down a column to see every domain at one level.'));
        } else {
          const [r, c] = selCell;
          panel.append(
            h('p', { style: 'margin:0 0 6px' }, h('b', {}, cellLabel(r, c))),
            h('ul', { style: 'margin:0 0 8px; padding-left:20px' }, DOMAINS[r].c[c].map((f) => h('li', {}, f))),
            h('p', { class: 'w-note', style: 'margin:0', html: `This level connects to the outcome <b>${OUTCOMES[c]}</b>. Cells are not mutually exclusive and the factors are illustrative, not comprehensive.` })
          );
        }
      } else {
        panel.hidden = true;
        if (idx >= order.length) {
          testBar.append(h('p', { class: 'sd-prompt' }, `Finished: ${score} of ${order.length} placed correctly on the first try.`), restartBtn);
          return;
        }
        const it = order[idx];
        testBar.append(
          h('p', { class: 'sd-prompt', html: `Factor ${idx + 1} of ${order.length} · Score ${score}/${answered}<br>Where does <b>“${it.f}”</b> belong in the framework?` }),
          fb, h('div', { style: 'display:flex; gap:8px; margin-top:10px' }, nextBtn, restartBtn)
        );
        nextBtn.disabled = !solved;
        if (!solved && firstTry) fb.hidden = true;
      }
    }
    draw();
  })();

  /* ------------------------------------------------ 5. Past experience versus future fear (Fig. 11-10) */
  (function trust() {
    const root = mount('w-trust');
    if (!root) return;
    const G = ['Whites', 'Blacks', 'Latinos'];
    const PAST = [15, 35, 36], FUT = [22, 65, 58];
    let view = 'both';
    const out = h('div', { class: 't-chart' });
    const note = h('div', { class: 'w-out', 'aria-live': 'polite' });
    const ctrl = choiceGroup('View', [['both', 'Past and future'], ['gap', 'Gap versus whites'], ['rise', 'Future minus past']], view, (k) => { view = k; draw(); });
    root.append(h('div', { class: 't-ctrl' }, ctrl), out, note, h('p', { class: 'w-note' }, 'Source figure: percent reporting unfair treatment based on race/ethnicity (Kaiser Family Foundation, 2005; n = 3884). Differences and ratios are calculated from the printed values.'));

    const group = (title, vals, max, unit) => {
      const g = h('div', { class: 't-group' }, h('h5', {}, title));
      const bars = h('div', { class: 'hbars', style: 'margin:0', role: 'list' });
      vals.forEach((v, i) => bars.appendChild(h('div', { class: 'hbar', role: 'listitem' },
        h('span', { class: 'lab' }, G[i]),
        h('span', { class: 'track' }, h('span', { class: 'fill c' + i, style: `--v:${Math.max(0, Math.min(100, (v / max) * 100))}%` }), h('span', { class: 'val' }, (v > 0 && unit === 'pts' ? '+' : '') + v + (unit === 'pts' ? ' pts' : '%'))))));
      g.appendChild(bars);
      return g;
    };

    function draw() {
      out.innerHTML = '';
      if (view === 'both') {
        out.append(group('Past unfair treatment based on race/ethnicity', PAST, 80, '%'), group('Future unfair treatment (fear of being treated unfairly)', FUT, 80, '%'));
        note.innerHTML = 'In every group the fear of <b>future</b> unfair treatment is higher than the reported <b>past</b> experience: whites 15 → 22, blacks 35 → 65, Latinos 36 → 58.';
      } else if (view === 'gap') {
        const gp = [PAST[1] - PAST[0], PAST[2] - PAST[0]], gf = [FUT[1] - FUT[0], FUT[2] - FUT[0]];
        out.append(
          gapGroup('Past: points above whites', gp, 50),
          gapGroup('Future: points above whites', gf, 50)
        );
        note.innerHTML = `Past: blacks <b>+${gp[0]}</b> points (${r1(PAST[1] / PAST[0])}× the white figure), Latinos <b>+${gp[1]}</b> (${r1(PAST[2] / PAST[0])}×). Future: blacks <b>+${gf[0]}</b> (${r1(FUT[1] / FUT[0])}×), Latinos <b>+${gf[1]}</b> (${r1(FUT[2] / FUT[0])}×). The gap between groups widens when people look ahead.`;
      } else {
        const d = FUT.map((v, i) => v - PAST[i]);
        out.append(group('Future minus past, percentage points', d, 40, 'pts'));
        note.innerHTML = `The expected-minus-experienced difference is <b>+${d[0]}</b> for whites, <b>+${d[1]}</b> for blacks and <b>+${d[2]}</b> for Latinos: anticipated unfair treatment exceeds past experience most for blacks. The chapter links such mistrust to the legacy of discrimination, segregation, medical experimentation and the Tuskegee syphilis study (1932 to 1972).`;
      }
    }
    function gapGroup(title, vals, max) {
      const g = h('div', { class: 't-group' }, h('h5', {}, title));
      const bars = h('div', { class: 'hbars', style: 'margin:0', role: 'list' });
      [1, 2].forEach((gi, k) => bars.appendChild(h('div', { class: 'hbar', role: 'listitem' },
        h('span', { class: 'lab' }, G[gi] + ' minus whites'),
        h('span', { class: 'track' }, h('span', { class: 'fill c' + gi, style: `--v:${Math.max(0, Math.min(100, (vals[k] / max) * 100))}%` }), h('span', { class: 'val' }, '+' + vals[k] + ' pts')))));
      g.appendChild(bars);
      return g;
    }
    draw();
  })();

  /* ------------------------------------------------ 6. Root causes → solutions mapper */
  (function mapper() {
    const root = mount('w-mapper');
    if (!root) return;
    const LVL = { system: 'Health system', provider: 'Provider', patient: 'Patient', general: 'General', practice: 'Clinician at bedside', text: 'Chapter text' };
    const REM = {
      struct: ['text', 'Policies must address the root structural causes; policies that do not will not address health and health care inequities.'],
      wf: ['system', 'Increase underrepresented minorities in the health care workforce, with institutional change in medical schools that dismantles the structural racism behind the opportunity gap.'],
      ins: ['system', 'Increase insurance coverage and access (the ACA, with Medicaid expansion, cut the uninsured share and improved access for blacks and Hispanics).'],
      cys: ['text', 'Use cystatin C–based eGFR, which is more accurate than the CKD-EPI equation and does not require race.'],
      ml: ['text', 'Assess machine learning algorithms for accuracy and fairness; the allocation bias was remedied by using direct measures of illness and illness severity instead of cost.'],
      data: ['system', 'Collect, report and track data on access and use by race/ethnicity (and primary language).'],
      sdoh: ['system', 'Collect, report and track SDOH data (a “psychosocial vital sign”) and use the national sources: NHQDR, CDC SVI and the HOPE Initiative.'],
      guide: ['system', 'Encourage evidence-based guidelines and quality improvement, implemented for all patients regardless of race and ethnicity.'],
      interp: ['system', 'Support language interpretation services.'],
      cross: ['provider', 'Integrate cross-cultural education into the training of all health professionals (disparities, use of interpreters, communication and negotiation across cultures).'],
      decis: ['provider', 'Teach the impact of race, ethnicity and culture on clinical decision-making (Liaison Committee on Medical Education directive on unconscious effects).'],
      nav: ['patient', 'Educate patients on how to navigate the system and how best to access care.'],
      part: ['patient', 'Use interventions that increase patients’ participation in treatment decisions.'],
      aware: ['general', 'Increase awareness of disparities and their root causes among professionals and the public: an important first step to generate discourse and mobilize action.'],
      research: ['general', 'Conduct further research: beyond black versus white, and on contributing factors and tested interventions.'],
      pAware: ['practice', 'Be aware that disparities exist, and monitor your own behavior in practice.'],
      pCult: ['practice', 'Practise culturally competent care: the individual patient as teacher; elicit understanding, decision-making preferences and the role of family; use interpreters; build trust.'],
      pStereo: ['practice', 'Avoid stereotyping: work in diverse teams with equal power, self-monitor, and offer the same things in the same ways to all patients.'],
      pTrust: ['practice', 'Work to build trust: be aware of mistrust, reassure, communicate with integrity, and share decisions.']
    };
    const GROUPS = [
      ['Race, racism and algorithms', [
        { id: 'struct', n: 'Structural racism', why: 'Racism’s structure can persist in policies without explicitly prejudiced individuals (e.g., the legacy of residential segregation).', r: ['struct', 'wf', 'ins'] },
        { id: 'alg', n: 'Race in clinical algorithms (CKD-EPI eGFR)', why: 'The black race factor raises eGFR by 15.9%, likely disadvantaging blacks for referral, treatment and transplantation.', r: ['cys'] },
        { id: 'ai', n: 'Biased machine-learning models', why: 'Models trained on historical cost data under-scored sicker black patients because less had been spent on their care.', r: ['ml'] }
      ]],
      ['Health-system factors', [
        { id: 'complex', n: 'System complexity', why: 'Hard to navigate, especially with limited English, low health literacy, mistrust or unfamiliarity with the Western model of care.', r: ['nav', 'interp'] },
        { id: 'measure', n: 'Systems not set up to measure disparities', why: 'Few hospitals or plans stratify quality data by race/ethnicity or language, and even fewer use it to target interventions.', r: ['data', 'sdoh'] },
        { id: 'lang', n: 'Language barriers', why: 'Misunderstanding, inappropriate medication use, lack of informed consent and more adverse events when no trained interpreter is used.', r: ['interp', 'cross', 'pCult'] },
        { id: 'access', n: 'Lack of access and insurance', why: 'Lack of access to high-quality care is an important driver of disparities.', r: ['ins'] }
      ]],
      ['Provider-level factors', [
        { id: 'uncert', n: 'Clinical uncertainty', why: 'Signals that are harder to read can lead to different decisions for the same clinical condition, even without prejudice.', r: ['cross', 'pCult', 'guide'] },
        { id: 'stereo', n: 'Stereotyping and unconscious bias', why: 'Subconscious categorization, activated most under stress, multitasking and time pressure.', r: ['decis', 'pStereo', 'guide'] },
        { id: 'unaware', n: 'Lack of awareness of disparities', why: 'Awareness has done little for the general public and was fairly successful among physicians.', r: ['aware', 'pAware'] }
      ]],
      ['Patient-level factors', [
        { id: 'mistrust', n: 'Mistrust', why: 'Rooted in discrimination, segregation, medical experimentation and the Tuskegee study (1932 to 1972).', r: ['pTrust', 'part', 'pCult'] },
        { id: 'empower', n: 'Lack of empowerment or involvement', why: 'Difficulty navigating the system and lack of involvement in the encounter can be barriers to care.', r: ['nav', 'part'] },
        { id: 'knowledge', n: 'Little known beyond black–white', why: 'Most literature compares blacks with whites, and less has tested interventions.', r: ['research', 'data'] }
      ]]
    ];
    const CAUSES = GROUPS.flatMap(([, cs]) => cs);
    let mode = 'browse', cur = CAUSES[0].id;
    let q = null, score = 0, answered = 0, firstTry = true;

    const lvlTag = (k) => h('span', { class: 'lvl ' + REM[k][0] }, LVL[REM[k][0]]);
    const modeEl = choiceGroup('Mode', [['browse', 'Browse'], ['test', 'Test me']], mode, (m) => { mode = m; if (m === 'test') { score = 0; answered = 0; newQ(); } draw(); });
    const body = h('div');
    root.append(modeEl, body);

    function newQ() {
      const cause = shuffle(CAUSES)[0];
      const right = shuffle(cause.r)[0];
      const pool = Object.keys(REM).filter((k) => !cause.r.includes(k));
      const opts = shuffle([right, ...shuffle(pool).slice(0, 3)]);
      q = { cause, right, opts, done: false };
      firstTry = true;
    }

    function draw() {
      body.innerHTML = '';
      if (mode === 'browse') {
        const left = h('div');
        GROUPS.forEach(([title, cs]) => {
          left.appendChild(h('div', { class: 'mp-group' }, h('h5', {}, title),
            h('div', { class: 'w-choices', role: 'group', 'aria-label': title }, cs.map((c) => h('button', { type: 'button', 'aria-pressed': String(c.id === cur), onclick: () => { cur = c.id; draw(); } }, c.n)))));
        });
        const c = CAUSES.find((x) => x.id === cur);
        const right = h('div', { 'aria-live': 'polite' },
          h('h5', { style: 'margin:0 0 4px;font-size:15px' }, c.n),
          h('p', { class: 'w-note', style: 'margin:0 0 6px' }, c.why),
          h('ul', { class: 'mp-list' }, c.r.map((k) => h('li', {}, lvlTag(k), REM[k][1]))));
        body.appendChild(h('div', { class: 'mp-cols' }, left, right));
        return;
      }
      if (!q) newQ();
      const nb = h('button', { type: 'button', class: 'btn primary', disabled: !q.done, onclick: () => { newQ(); draw(); } }, 'Next cause →');
      const fb = h('div', { class: 'w-feedback', hidden: true, 'aria-live': 'polite' });
      const opts = h('div', { class: 'mp-opts', role: 'group', 'aria-label': 'Candidate interventions' });
      q.opts.forEach((k) => {
        const b = h('button', { type: 'button', class: 'btn' }, h('span', {}, REM[k][1]));
        b.addEventListener('click', () => {
          if (q.done) return;
          const ok = q.cause.r.includes(k);
          if (firstTry) { answered++; if (ok) score++; firstTry = false; }
          scoreEl.textContent = `Score ${score}/${answered}`;
          b.classList.add(ok ? 'correct' : 'wrong');
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          if (ok) {
            q.done = true;
            [...opts.children].forEach((x) => { x.disabled = true; });
            fb.innerHTML = `<b>Correct.</b> The chapter’s remedies for <b>${q.cause.n}</b>:<ul class="mp-list" style="margin-top:8px">` + q.cause.r.map((r) => `<li><span class="lvl ${REM[r][0]}">${LVL[REM[r][0]]}</span>${REM[r][1]}</li>`).join('') + '</ul>';
            nb.disabled = false; nb.focus();
          } else {
            b.disabled = true;
            fb.innerHTML = '<b>Not quite.</b> That remedy is matched to a different root cause in the chapter. Try again.';
          }
        });
        opts.appendChild(b);
      });
      const scoreEl = h('span', { class: 'mp-score' }, `Score ${score}/${answered}`);
      body.append(
        scoreEl,
        h('p', { class: 'sd-prompt', style: 'margin:8px 0 0', html: `Root cause: <b>${q.cause.n}</b>` }),
        h('p', { class: 'w-note', style: 'margin:4px 0 0' }, q.cause.why),
        h('p', { style: 'margin:10px 0 0;font-weight:600' }, 'Which intervention does the chapter recommend for this cause?'),
        opts, fb, nb
      );
    }
    draw();
  })();
});
