/* Chapter 4 — Decision-Making in Clinical Medicine: chapter widgets
 * Mounts: w-sys, w-bias, w-roc, w-bayes, w-nomo, w-wells, w-nnt
 * The maths lives in the pure object M (exported for node tests). */
(() => {
  'use strict';

  /* ================================================================
   * Pure maths
   * ================================================================ */
  const M = {
    /* standard normal CDF (erfc, Numerical Recipes erfcc, fractional error < 1.2e-7) */
    phi(x) {
      const z = Math.abs(x) / Math.SQRT2;
      const t = 1 / (1 + 0.5 * z);
      const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
        t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
      const erfc = r; // erfc(z) for z >= 0
      return x >= 0 ? 1 - 0.5 * erfc : 0.5 * erfc;
    },
    pdf(x, mu) { return Math.exp(-0.5 * (x - mu) * (x - mu)) / Math.sqrt(2 * Math.PI); },
    /* binormal test: no-disease ~ N(0,1), disease ~ N(d,1); positive if value > c */
    specificity(c) { return M.phi(c); },
    sensitivity(c, d) { return 1 - M.phi(c - d); },
    auc(d) { return M.phi(d / Math.SQRT2); },
    /* probabilities */
    odds(p) { return p / (1 - p); },
    prob(o) { return o / (1 + o); },
    /* Bayes with sensitivity / specificity (all as fractions 0..1) */
    postPos(pre, se, sp) {
      const num = pre * se, den = pre * se + (1 - pre) * (1 - sp);
      return den === 0 ? NaN : num / den;
    },
    postNeg(pre, se, sp) {
      const num = pre * (1 - se), den = pre * (1 - se) + (1 - pre) * sp;
      return den === 0 ? NaN : num / den;
    },
    lrPos(se, sp) { return sp === 1 ? (se === 0 ? NaN : Infinity) : se / (1 - sp); },
    lrNeg(se, sp) { return sp === 0 ? (se === 1 ? NaN : Infinity) : (1 - se) / sp; },
    /* Bayes via odds: posttest odds = pretest odds x LR */
    postFromLR(pre, lr) {
      if (pre <= 0) return 0;
      if (pre >= 1) return 1;
      if (!isFinite(lr)) return lr > 0 ? 1 : 0;
      return M.prob(M.odds(pre) * lr);
    },
    /* Wells clinical prediction rule for PE (Table 4-2). Points stored in half-points. */
    WELLS: [
      { id: 'dvt', label: 'Clinical signs of deep-vein thrombosis', half: 6 },
      { id: 'alt', label: 'Alternative diagnosis is less likely than PE', half: 6 },
      { id: 'hr', label: 'Heart rate >100 beats/min', half: 3 },
      { id: 'imm', label: 'Immobilization ≥3 days or surgery in previous 4 weeks', half: 3 },
      { id: 'hx', label: 'History of deep-vein thrombosis or PE', half: 3 },
      { id: 'hemo', label: 'Hemoptysis', half: 2 },
      { id: 'ca', label: 'Malignancy (with treatment within 6 months) or palliative', half: 2 }
    ],
    wellsScore(flags) { // flags: array of booleans in WELLS order
      return M.WELLS.reduce((s, w, i) => s + (flags[i] ? w.half : 0), 0) / 2;
    },
    wellsCategory(score) { // Score >6.0 High; 2.0-6.0 Intermediate; <2.0 Low
      if (score > 6) return 'High';
      if (score >= 2) return 'Intermediate';
      return 'Low';
    },
    /* NNT = 1 / ARR; control and rrr as fractions */
    nnt(control, rrr) {
      const treated = control * (1 - rrr);
      const arr = control - treated;
      return { treated, arr, nnt: arr > 0 ? 1 / arr : Infinity };
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
  if (typeof P1 === 'undefined' || typeof document === 'undefined') return;

  /* ================================================================
   * UI helpers
   * ================================================================ */
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const num = (v, d) => (isFinite(v) ? v.toFixed(d) : '—');
  const pct = (p, d = 1) => (isFinite(p) ? (p > 0 && p < 0.001 ? (p * 100).toPrecision(2) : (p * 100).toFixed(d)) + '%' : 'undefined');
  const fmtN = (n) => {
    if (!isFinite(n)) return '—';
    const r = Math.abs(n - Math.round(n)) < 0.05 ? Math.round(n) : Math.round(n * 10) / 10;
    return r.toLocaleString('en-US');
  };
  const fmtLR = (lr) => {
    if (!isFinite(lr)) return lr > 0 ? '∞' : '—';
    if (lr >= 10) return lr.toFixed(1).replace(/\.0$/, '');
    if (lr >= 1) return lr.toFixed(2).replace(/0$/, '').replace(/\.0$/, '');
    return lr.toFixed(lr < 0.1 ? 3 : 2).replace(/0$/, '');
  };
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const mkSlider = (min, max, step, value, label) => {
    const r = el('input');
    r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = value;
    if (label) r.setAttribute('aria-label', label);
    return r;
  };
  const mkNum = (min, max, step, value, label) => {
    const n = el('input', 'c4-num');
    n.type = 'number'; n.min = min; n.max = max; n.step = step; n.value = value;
    n.inputMode = 'decimal';
    if (label) n.setAttribute('aria-label', label);
    return n;
  };
  const choices = (host, label, opts, onPick, initial) => {
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', label);
    const btns = opts.map(([v, t]) => {
      const b = el('button'); b.type = 'button'; b.textContent = t;
      b.setAttribute('aria-pressed', String(v === initial));
      b.addEventListener('click', () => { btns.forEach((x, k) => x.setAttribute('aria-pressed', String(opts[k][0] === v))); onPick(v); });
      host.appendChild(b);
      return b;
    });
    return { set(v) { btns.forEach((x, k) => x.setAttribute('aria-pressed', String(opts[k][0] === v))); } };
  };

  /* ================================================================
   * Generic "classify the scenario" trainer (w-sys, w-bias)
   * ================================================================ */
  function trainer(root, cfg) {
    let order, idx, score, answered, missed;
    const wrap = el('div');
    root.innerHTML = '';
    root.appendChild(wrap);
    const intro = el('p', 'w-note', cfg.intro);
    const prog = el('div', 'c4-progress');
    const prText = el('span'); const meter = el('div', 'meter'); const bar = el('i'); meter.appendChild(bar);
    prog.append(prText, meter);
    const card = el('div', 'c4-item');
    const q = el('p'); q.setAttribute('aria-live', 'polite');
    const opts = el('div', 'w-choices');
    const fb = el('div', 'w-feedback'); fb.hidden = true; fb.setAttribute('aria-live', 'polite');
    card.append(q, opts);
    const nav = el('div', 'c4-nav');
    const next = el('button', 'btn primary', 'Next'); next.type = 'button';
    const grow = el('span', 'grow');
    const restart = el('button', 'btn', 'Restart'); restart.type = 'button';
    nav.append(next, grow, restart);
    wrap.append(intro, prog, card, fb, nav);
    const summary = el('div', 'w-out'); summary.hidden = true; summary.setAttribute('aria-live', 'polite');
    wrap.appendChild(summary);

    function start() {
      order = cfg.items.map((_, i) => i);
      idx = 0; score = 0; missed = []; answered = false;
      summary.hidden = true; card.style.display = ''; prog.style.display = ''; nav.style.display = '';
      show();
    }
    function show() {
      const it = cfg.items[order[idx]];
      answered = false;
      q.innerHTML = it.q;
      opts.innerHTML = '';
      cfg.options.forEach(([id, label]) => {
        const b = el('button'); b.type = 'button'; b.textContent = label; b.dataset.id = id;
        b.addEventListener('click', () => pick(id, b));
        opts.appendChild(b);
      });
      fb.hidden = true; fb.className = 'w-feedback';
      next.disabled = true;
      next.textContent = idx === cfg.items.length - 1 ? 'See result' : 'Next';
      prText.textContent = `Item ${idx + 1} of ${cfg.items.length} · Score ${score}`;
      bar.style.width = (idx / cfg.items.length * 100) + '%';
    }
    function pick(id, btn) {
      if (answered) return;
      answered = true;
      const it = cfg.items[order[idx]];
      const ok = id === it.a;
      if (ok) score++; else missed.push(order[idx]);
      [...opts.children].forEach((b) => {
        b.disabled = true;
        if (b.dataset.id === it.a) b.dataset.state = 'ok';
        else if (b === btn) b.dataset.state = 'no';
      });
      const right = cfg.options.find((o) => o[0] === it.a)[1];
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${ok ? '' : `This is <b>${esc(right)}</b>. `}${it.why}`;
      fb.hidden = false;
      next.disabled = false;
      prText.textContent = `Item ${idx + 1} of ${cfg.items.length} · Score ${score}`;
      bar.style.width = ((idx + 1) / cfg.items.length * 100) + '%';
      next.focus({ preventScroll: true });
    }
    function finish() {
      card.style.display = 'none'; fb.hidden = true; nav.style.display = 'none'; prog.style.display = 'none';
      const n = cfg.items.length;
      let html = `<p class="w-big">${score} / ${n}</p><p>${esc(cfg.done(score, n))}</p>`;
      if (missed.length) {
        html += `<p><b>Review these:</b></p><ul>` + missed.map((i) => `<li>${cfg.items[i].q}<br><span class="w-note">${cfg.items[i].why}</span></li>`).join('') + '</ul>';
      }
      summary.innerHTML = html;
      const again = el('button', 'btn primary', 'Try again'); again.type = 'button';
      again.addEventListener('click', start);
      summary.appendChild(again);
      summary.hidden = false;
    }
    next.addEventListener('click', () => {
      if (!answered) return;
      if (idx === cfg.items.length - 1) finish(); else { idx++; show(); }
    });
    restart.addEventListener('click', start);
    start();
  }

  P1.ready(() => {
    /* ================================================================
     * 1. w-sys — System 1 or System 2?
     * ================================================================ */
    (function sys() {
      const root = document.querySelector('#w-sys .w-body');
      if (!root) return;
      trainer(root, {
        intro: 'For each example, decide: is this fast, effortless intuition (System 1) or slow, methodical analysis (System 2)? Answers follow the chapter’s own examples.',
        options: [['s1', 'System 1 · fast intuition'], ['s2', 'System 2 · slow analysis']],
        items: [
          { q: '“Black woman plus hilar adenopathy equals sarcoid.”', a: 's1', why: 'A memorized association applied at once. Intuition uses pattern recognition and “rules of thumb”, and the clinician is often unable to say how the judgment was formulated.' },
          { q: 'A student reads about the causes of hilar adenopathy and, from that list, picks out the diseases that are more common in black women.', a: 's2', why: 'Slow, methodical, deliberative, effortful reasoning — the chapter’s example of analysis.' },
          { q: 'Examining the patient for skin or eye findings that occur with sarcoid.', a: 's2', why: 'Deliberately testing a hypothesis. The chapter lists this alongside the student’s reading as an example of analytic reasoning.' },
          { q: 'An otherwise healthy 46-year-old nonsmoker, recovering from an apparent viral bronchitis, coughs up a little blood-streaked sputum. The experienced clinician sees acute bronchitis and a chest x-ray for reassurance, without effort.', a: 's1', why: 'Pattern recognition: experienced clinicians recognize familiar patterns, such as these hemoptysis scenarios, quickly and effortlessly.' },
          { q: 'Recognizing a person’s face, a dog’s breed or a piece of music from a few notes within milliseconds, without being able to say which features prompted it.', a: 's1', why: 'The chapter’s analogy for pattern recognition, an important part of System 1 that appears largely effortless.' },
          { q: 'The diagnosis seems obvious, but the clinician stops to ask whether it accounts for all of the presenting symptoms and signs and explains all the ancillary findings.', a: 's2', why: 'Diagnostic verification is the deliberative, systematic reflection that guards against premature closure after pattern recognition.' },
          { q: 'A student (or an experienced clinician working outside their own area) has no large library of stored patterns, so works through the case with more intensive and comprehensive data collection.', a: 's2', why: 'Without an extensive stored repertoire, the clinician must use the more laborious System 2 approach.' },
          { q: 'Facing a complex or unfamiliar diagnostic problem, the clinician proceeds step by step: generating hypotheses, refining them during the history, examining, then verifying the working diagnosis.', a: 's2', why: 'For complex or unfamiliar problems clinicians typically resort to analytic reasoning using the hypothetico-deductive model.' },
          { q: 'Applying a heuristic — a cognitive shortcut that gives a quick and easy path to a conclusion.', a: 's1', why: 'Heuristics are part of the intuitive system. Used improperly, they can lead to errors.' }
        ],
        done: (s, n) => (s === n ? 'All correct. Remember the chapter’s caution: the split is a useful but simplistic model of a continuum, and pattern recognition still needs diagnostic verification.' : 'The distinction is arbitrary and simplistic but useful: System 1 is effortless pattern recognition and heuristics; System 2 is deliberate and effortful.')
      });
    })();

    /* ================================================================
     * 2. w-bias — Name that shortcut
     * ================================================================ */
    (function bias() {
      const root = document.querySelector('#w-bias .w-body');
      if (!root) return;
      trainer(root, {
        intro: 'Which heuristic is at work (and going wrong) in each scenario? Scenarios are built from the chapter’s examples.',
        options: [['rep', 'Representativeness'], ['avail', 'Availability'], ['anch', 'Anchoring'], ['simp', 'Simplicity (Occam’s razor)']],
        items: [
          { q: 'A patient with hypertension has headache, palpitations and diaphoresis. The clinician judges pheochromocytoma “quite likely”.', a: 'rep', why: 'Judging by similarity to the classic triad. Other causes of hypertension are much more common, and the triad can occur in patients without pheochromocytoma: the low underlying prevalence (pretest probability) is ignored.' },
          { q: 'At a morbidity and mortality conference the clinician heard about an elderly patient with painless acute dyspnea who proved to have an acute MI, with a malpractice accusation attached. The case now springs to mind first with every similar patient.', a: 'avail', why: 'Judgment driven by how easily prior similar cases come to mind. A case tied to a malpractice accusation may be even more memorable.' },
          { q: 'A clinician still judges the probability of coronary artery disease to be high despite a negative exercise perfusion test, and proceeds to cardiac catheterization.', a: 'anch', why: 'Insufficient adjustment of the initial probability after a negative test, compared with Bayes’ theorem. Bayes’ rule is the explicit antidote.' },
          { q: 'The clinician settles on the simplest single explanation and never returns to a significant symptom that it does not account for.', a: 'simp', why: 'Occam’s razor has no biologic basis. Its errors include premature closure and neglect of unexplained significant symptoms or findings.' },
          { q: 'After one memorable patient with a sore throat turned out to have leukemia, the clinician worries about leukemia in every sore throat. (Likewise, a young athlete with leg pain who proved to have an osteosarcoma.)', a: 'avail', why: 'Rare catastrophic outcomes become memorable with a clarity and force disproportionate to their likelihood in future diagnosis (recall bias).' },
          { q: 'A patient with a common disease presents atypically, and the clinician judges the disease unlikely because the picture does not match the usual pattern.', a: 'rep', why: 'Atypical presentations of common diseases may lead to underestimating their likelihood. The shortcut matches findings to a memorized pattern.' },
          { q: 'After a positive test the clinician barely moves the probability of disease up from the first impression, far less than Bayes’ theorem would require. This is also called conservatism or stickiness.', a: 'anch', why: 'Anchoring (conservatism, stickiness): sticking to the initial diagnosis instead of adjusting the probability up or down after a test result.' },
          { q: 'A clinician with little experience of tuberculosis and sarcoid keeps missing them, because these multisystem diseases manifest in so many different patterns.', a: 'rep', why: 'Inexperience with a disease and the breadth of its presentations may cause diagnostic delays or errors; the representativeness heuristic depends on having the right stored patterns.' },
          { q: 'A case publicized in the media, or one the clinician saw last week, dominates the next clinical judgment.', a: 'avail', why: 'Cases publicized in the media or recently experienced are easier to recall and therefore more influential on clinical judgments.' }
        ],
        done: (s, n) => (s === n ? 'All correct. The chapter adds a caution: so far there is little evidence that teaching physicians to watch for the more than 100 identified cognitive biases has reduced diagnostic errors.' : 'Each heuristic fails in a recognizable way. Note the chapter’s caution: little evidence so far that teaching clinicians about the more than 100 identified biases reduces diagnostic errors.')
      });
    })();

    /* ================================================================
     * 3. w-roc — move the cut point
     * ================================================================ */
    (function roc() {
      const root = document.querySelector('#w-roc .w-body');
      if (!root) return;
      const PRESETS = [[0, 'No predictive value'], [1, 'Fair test'], [2, 'Good test']];
      const st = { d: 2, c: 1 };
      root.innerHTML = '';
      const pHost = el('div', 'w-choices');
      const lab1 = el('p', 'w-note', 'Test quality (how far apart the two groups’ results are)');
      const row = el('div', 'w-row');
      const lab = el('label', null, 'Cut point: test is “positive” above this value'); lab.htmlFor = 'c4-roc-cut';
      const out = el('output'); out.setAttribute('aria-live', 'off');
      const slider = mkSlider(-3, 5, 0.05, st.c, 'Cut point');
      slider.id = 'c4-roc-cut';
      row.append(lab, out, slider);
      const hint = el('p', 'w-note', 'Drag right for a stricter cut point (lower sensitivity, higher specificity); drag left for a laxer one (higher sensitivity, lower specificity).');

      const grid = el('div', 'w-grid');
      const left = el('div'), right = el('div');
      const dist = sv('svg', { viewBox: '0 0 360 175', class: 'w-svg', role: 'img', 'aria-label': 'Two overlapping bell curves of test results: patients without disease and patients with disease, with a dashed cut-point line' }, left);
      const legend = el('div', 'c4-legend', '<span><i style="background:color-mix(in srgb, var(--blue) 55%, transparent)"></i>False positives (no disease, test positive)</span><span><i style="background:color-mix(in srgb, var(--coral) 55%, transparent)"></i>True positives (disease, test positive)</span>');
      left.appendChild(legend);
      const rocSvg = sv('svg', { viewBox: '0 0 260 250', class: 'w-svg', role: 'img', 'aria-label': 'ROC curve: sensitivity against 1 minus specificity, with the current cut point marked' }, right);
      grid.append(left, right);

      const stats = el('div', 'c4-stats');
      const msg = el('div', 'w-out'); msg.setAttribute('aria-live', 'polite');
      const cmp = el('p', 'w-note');
      root.append(lab1, pHost, row, hint, grid, stats, msg, cmp);

      const pc = choices(pHost, 'Test quality', PRESETS, (v) => { st.d = v; render(); }, st.d);

      // static scaffolding for the distribution plot
      const X0 = -3.5, X1 = 6.5, PX0 = 10, PX1 = 350, BASE = 145, TOP = 18;
      const xp = (x) => PX0 + (x - X0) / (X1 - X0) * (PX1 - PX0);
      const yp = (dens) => BASE - dens / 0.42 * (BASE - TOP);
      const gDist = sv('g', {}, dist);
      // static scaffolding for the ROC plot
      const RX0 = 42, RX1 = 242, RY0 = 218, RY1 = 18;
      const rx = (f) => RX0 + f * (RX1 - RX0), ry = (f) => RY0 - f * (RY0 - RY1);
      for (let i = 0; i <= 4; i++) {
        sv('line', { class: 'grid', x1: rx(i / 4), y1: RY0, x2: rx(i / 4), y2: RY1 }, rocSvg);
        sv('line', { class: 'grid', x1: RX0, y1: ry(i / 4), x2: RX1, y2: ry(i / 4) }, rocSvg);
        const t1 = sv('text', { x: rx(i / 4), y: RY0 + 13, 'text-anchor': 'middle', 'font-size': 10 }, rocSvg); t1.textContent = (i / 4).toFixed(2).replace(/0$/, '').replace(/\.0$/, '');
        const t2 = sv('text', { x: RX0 - 5, y: ry(i / 4) + 3.5, 'text-anchor': 'end', 'font-size': 10 }, rocSvg); t2.textContent = (i / 4).toFixed(2).replace(/0$/, '').replace(/\.0$/, '');
      }
      sv('rect', { class: 'ax', x: RX0, y: RY1, width: RX1 - RX0, height: RY0 - RY1 }, rocSvg);
      const xl = sv('text', { x: (RX0 + RX1) / 2, y: 244, 'text-anchor': 'middle', 'font-size': 10.5 }, rocSvg); xl.textContent = 'False-positive rate (1 – specificity)';
      const yl = sv('text', { x: 11, y: (RY0 + RY1) / 2, 'text-anchor': 'middle', 'font-size': 10.5, transform: `rotate(-90 11 ${(RY0 + RY1) / 2})` }, rocSvg); yl.textContent = 'True-positive rate (sensitivity)';
      const gRoc = sv('g', {}, rocSvg);

      function render() {
        const { d, c } = st;
        const se = M.sensitivity(c, d), sp = M.specificity(c);
        out.textContent = c.toFixed(2);
        slider.setAttribute('aria-valuetext', `cut point ${c.toFixed(2)}: sensitivity ${(se * 100).toFixed(0)}%, specificity ${(sp * 100).toFixed(0)}%`);
        pc.set(d);

        // distributions
        gDist.innerHTML = '';
        const N = 140;
        const curvePts = (mu) => { const a = []; for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / N; a.push([xp(x), yp(M.pdf(x, mu))]); } return a; };
        const poly = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
        const closed = (mu) => poly([[xp(X0), BASE], ...curvePts(mu), [xp(X1), BASE]]);
        sv('polygon', { class: 'healthy', points: closed(0) }, gDist);
        sv('polygon', { class: 'sick', points: closed(d) }, gDist);
        const tail = (mu) => { const pts = []; for (let i = 0; i <= N; i++) { const x = c + (X1 - c) * i / N; pts.push([xp(x), yp(M.pdf(x, mu))]); } return poly([[xp(c), BASE], ...pts, [xp(X1), BASE]]); };
        if (c < X1) {
          sv('polygon', { class: 'fp', points: tail(0) }, gDist);
          sv('polygon', { class: 'tp', points: tail(d) }, gDist);
        }
        sv('line', { class: 'ax', x1: PX0, y1: BASE, x2: PX1, y2: BASE }, gDist);
        const cx = clamp(xp(c), PX0, PX1);
        sv('line', { class: 'cut', x1: cx, y1: TOP - 6, x2: cx, y2: BASE }, gDist);
        const t0 = sv('text', { x: xp(0) - 4, y: TOP + 6, 'text-anchor': 'end', 'font-size': 11 }, gDist); t0.textContent = 'No disease';
        const t1 = sv('text', { x: xp(d) + 4, y: TOP + 6, 'text-anchor': 'start', 'font-size': 11 }, gDist); t1.textContent = d === 0 ? '(same curve)' : 'Disease';
        const tl = sv('text', { x: PX0, y: BASE + 16, 'font-size': 10.5 }, gDist); tl.textContent = '← lower test value';
        const tr = sv('text', { x: PX1, y: BASE + 16, 'text-anchor': 'end', 'font-size': 10.5 }, gDist); tr.textContent = 'higher test value →';
        const tc = sv('text', { x: cx, y: TOP - 8, 'text-anchor': 'middle', 'font-size': 10.5 }, gDist); tc.textContent = 'cut point';

        // ROC
        gRoc.innerHTML = '';
        const pts = [];
        for (let i = 0; i <= 120; i++) { const cc = -4.5 + (d + 9) * i / 120; pts.push([rx(1 - M.specificity(cc)), ry(M.sensitivity(cc, d))]); }
        // pts run from top-right (lax) to bottom-left (strict); close under curve
        sv('polygon', { class: 'area', points: poly([[rx(0), ry(0)], ...pts.slice().reverse(), [rx(1), ry(0)]]) }, gRoc);
        sv('line', { class: 'diag', x1: rx(0), y1: ry(0), x2: rx(1), y2: ry(1) }, gRoc);
        sv('polyline', { class: 'curve', points: poly(pts) }, gRoc);
        sv('circle', { class: 'pt', cx: rx(1 - sp), cy: ry(se), r: 6 }, gRoc);
        const at = sv('text', { x: rx(0.97), y: ry(0.04), 'text-anchor': 'end', 'font-size': 10.5 }, gRoc);
        at.textContent = `Area ${M.auc(d).toFixed(2)}`;

        stats.innerHTML = '';
        [[pct(se, 0), 'Sensitivity (true-positive rate)'], [pct(sp, 0), 'Specificity (true-negative rate)'],
         [pct(1 - sp, 0), 'False-positive rate = 1 – specificity'], [pct(1 - se, 0), 'False-negative rate = 1 – sensitivity'],
         [M.auc(d).toFixed(2), 'Area under ROC curve']].forEach(([v, l]) => {
          stats.appendChild(el('div', 'c4-stat', `<b>${v}</b><span>${l}</span>`));
        });

        let m;
        if (d === 0) m = '<b>No predictive value.</b> The ROC curve is the 45° line (area 0.5, “flipping a coin”): at every cut point sensitivity = 1 – specificity, so the test gives no diagnostic information however you set the cut point.';
        else if (se >= 0.9 && sp < 0.9) m = '<b>A laxer cut point:</b> high sensitivity, with specificity sacrificed (more false positives). The chapter says a high-sensitivity cut point suits a test where treatment is safe with substantial benefit and the test is low-risk, e.g., phenylketonuria in newborns. (SnNout: a negative result on a very sensitive test helps rule disease out.)';
        else if (sp >= 0.9 && se < 0.9) m = '<b>A stricter cut point:</b> high specificity, with sensitivity sacrificed (more false negatives). The chapter says a high-specificity cut point suits situations where treatment carries substantial risk of harm, e.g., chemotherapy for cancer. (SpPin: a positive result on a very specific test helps rule disease in.)';
        else if (se >= 0.9 && sp >= 0.9) m = '<b>Both high.</b> Only a good test (large ROC area) allows sensitivity and specificity to be high together.';
        else m = '<b>A middle cut point.</b> Move it right (stricter) to gain specificity at the cost of sensitivity, or left (laxer) to do the reverse. Where to set it depends on the relative harms and benefits of treatment for those without versus with disease, and on the prevalence of disease.';
        msg.innerHTML = m;
        cmp.textContent = 'Each point on the ROC curve is a potential cut point with its own sensitivity and specificity. The area under the curve (0.5 = no information, 1.0 = perfect test) measures the test’s information content: a larger ROC area means increased diagnostic accuracy.';
      }
      slider.addEventListener('input', () => { st.c = parseFloat(slider.value); render(); });
      render();
    })();

    /* ================================================================
     * 4. w-bayes — calculator (Se/Sp and likelihood ratios via odds)
     * ================================================================ */
    (function bayes() {
      const root = document.querySelector('#w-bayes .w-body');
      if (!root) return;
      const st = { mode: 'ss', pre: 50, se: 90, sp: 90, lrLog: Math.log10(9), lr: 9, note: '' };
      const PRESETS = [
        { t: 'Chapter example: 64-year-old woman', pre: 50, se: 90, sp: 90 },
        { t: 'SPECT, 41-year-old man (pretest 10%)', pre: 10, se: 90, sp: 90 },
        { t: 'SPECT, 60-year-old man (pretest 80%)', pre: 80, se: 90, sp: 90 },
        { t: 'Treadmill (Se 60, Sp 75) at 50%', pre: 50, se: 60, sp: 75, note: 'The chapter quotes 80% here because it uses the likelihood ratio of 4 drawn in Fig. 4-2. With the text’s average sensitivity 60% and specificity 75% (LR+ 2.4), Bayes’ rule gives about 71%.' },
        { t: 'Se 90 / Sp 55 → LR+ 2.0', pre: 50, se: 90, sp: 55 },
        { t: 'HIV screening, first-time blood donors', pre: 0.01, se: 100, sp: 99.995, note: 'The chapter gives the pretest probability (prevalence 0.01%), the specificity (99.995%) and the result (a positive test raises the likelihood of HIV to only 67%), but not the sensitivity; 100% is assumed here, which reproduces the 67%.' }
      ];
      root.innerHTML = '';
      const modeHost = el('div', 'w-choices c4-mode');
      const presetHost = el('div', 'c4-presets');
      presetHost.setAttribute('role', 'group'); presetHost.setAttribute('aria-label', 'Examples from the chapter');
      const inputs = el('div');
      const result = el('div');
      root.append(el('p', 'w-note', 'Choose how to describe the test, then set the numbers (or load an example from the chapter).'), modeHost, presetHost, inputs, result);

      // parameter rows
      const rows = {};
      const addRow = (key, label, min, max, step, toSlider, fromSlider) => {
        const wrap = el('div', 'c4-prm');
        const id = 'c4-bayes-' + key;
        const lb = el('label', null, label); lb.htmlFor = id + '-n';
        const n = mkNum(min, max, 'any', st[key], label); n.id = id + '-n';
        const r = mkSlider(min, max, step, toSlider ? toSlider(st[key]) : st[key], label + ' (slider)');
        r.addEventListener('input', () => { st[key] = fromSlider ? fromSlider(parseFloat(r.value)) : parseFloat(r.value); n.value = fmtIn(st[key]); render(); });
        n.addEventListener('input', () => {
          let v = parseFloat(n.value);
          if (!isFinite(v)) return;
          v = clamp(v, min, max); st[key] = v; r.value = toSlider ? toSlider(v) : v; render();
        });
        wrap.append(lb, n, r);
        rows[key] = { wrap, n, r, toSlider };
        inputs.appendChild(wrap);
      };
      const fmtIn = (v) => String(Math.round(v * 100000) / 100000);
      addRow('pre', 'Pretest probability (%)', 0, 100, 0.1);
      addRow('se', 'Sensitivity (%)', 0, 100, 0.1);
      addRow('sp', 'Specificity (%)', 0, 100, 0.1);
      // LR row: log scale 0.01 .. 50
      (() => {
        const wrap = el('div', 'c4-prm');
        const lb = el('label', null, 'Likelihood ratio of the result (LR)'); lb.htmlFor = 'c4-bayes-lr-n';
        const n = mkNum(0.01, 50, 'any', fmtIn(st.lr), 'Likelihood ratio'); n.id = 'c4-bayes-lr-n';
        const r = mkSlider(-2, Math.log10(50), 0.01, st.lrLog, 'Likelihood ratio (slider, log scale)');
        r.addEventListener('input', () => { st.lrLog = parseFloat(r.value); st.lr = Math.pow(10, st.lrLog); n.value = fmtIn(Math.round(st.lr * 1000) / 1000); render(); });
        n.addEventListener('input', () => { let v = parseFloat(n.value); if (!isFinite(v) || v <= 0) return; v = clamp(v, 0.01, 50); st.lr = v; st.lrLog = Math.log10(v); r.value = st.lrLog; render(); });
        wrap.append(lb, n, r);
        rows.lr = { wrap, n, r };
        inputs.appendChild(wrap);
      })();

      const mc = choices(modeHost, 'Method', [['ss', 'Sensitivity & specificity'], ['lr', 'Likelihood ratio (odds)']], (v) => { st.mode = v; st.note = ''; render(); }, st.mode);
      PRESETS.forEach((p) => {
        const b = el('button', 'btn'); b.type = 'button'; b.textContent = p.t; b.style.whiteSpace = 'normal'; b.style.textAlign = 'left';
        b.addEventListener('click', () => {
          st.mode = 'ss'; st.pre = p.pre; st.se = p.se; st.sp = p.sp; st.note = p.note || '';
          syncInputs(); render();
        });
        presetHost.appendChild(b);
      });
      function syncInputs() {
        ['pre', 'se', 'sp'].forEach((k) => { rows[k].n.value = fmtIn(st[k]); rows[k].r.value = st[k]; });
        rows.lr.n.value = fmtIn(Math.round(st.lr * 1000) / 1000); rows.lr.r.value = st.lrLog;
      }
      const f4 = (x) => (Math.round(x * 100000) / 100000).toString();

      function render() {
        mc.set(st.mode);
        const ss = st.mode === 'ss';
        rows.se.wrap.style.display = ss ? '' : 'none'; rows.sp.wrap.style.display = ss ? '' : 'none'; rows.lr.wrap.style.display = ss ? 'none' : '';
        const pre = st.pre / 100, se = st.se / 100, sp = st.sp / 100;
        let html = '';
        if (ss) {
          const pp = M.postPos(pre, se, sp), pn = M.postNeg(pre, se, sp);
          const lp = M.lrPos(se, sp), ln = M.lrNeg(se, sp);
          // natural frequencies: smallest power of ten >= 1000 giving >= 10 diseased people
          let N = 1000; while (N * pre < 10 && N < 1e8 && pre > 0) N *= 10;
          const dis = N * pre, nod = N - dis;
          const TP = dis * se, FN = dis - TP, TN = nod * sp, FP = nod - TN;
          const posn = TP + FP, negn = FN + TN;
          html += `<div class="c4-stats">
            <div class="c4-stat"><b>${pct(pp)}</b><span>Posttest probability after a <u>positive</u> test</span></div>
            <div class="c4-stat"><b>${pct(pn)}</b><span>Posttest probability after a <u>negative</u> test</span></div>
            <div class="c4-stat"><b>${fmtLR(lp)}</b><span>LR+ = sens ÷ (1 – spec)</span></div>
            <div class="c4-stat"><b>${fmtLR(ln)}</b><span>LR– = (1 – sens) ÷ spec</span></div></div>`;
          html += `<p class="w-note"><b>In ${N.toLocaleString('en-US')} people with these numbers:</b></p>
            <table class="c4-2x2"><thead><tr><th></th><th>Disease present</th><th>Disease absent</th><th>Total</th></tr></thead><tbody>
            <tr><th>Test positive</th><td class="hl">${fmtN(TP)}<br><small>true +</small></td><td class="hl">${fmtN(FP)}<br><small>false +</small></td><td>${fmtN(posn)}</td></tr>
            <tr><th>Test negative</th><td>${fmtN(FN)}<br><small>false –</small></td><td>${fmtN(TN)}<br><small>true –</small></td><td>${fmtN(negn)}</td></tr>
            <tr><th>Total</th><td>${fmtN(dis)}</td><td>${fmtN(nod)}</td><td>${fmtN(N)}</td></tr></tbody></table>`;
          if (posn > 0) {
            html += `<p class="w-note" style="margin:0">Of the <b>${fmtN(posn)}</b> people who test positive, <b>${fmtN(TP)}</b> really have the disease: ${fmtN(TP)} ÷ ${fmtN(posn)} = <b>${pct(pp)}</b>.</p>
              <div class="c4-bar" role="img" aria-label="Share of positive tests that are true positives: ${pct(pp)}"><i class="t" style="width:${Math.max(0, pp * 100)}%"></i><i class="f" style="width:${Math.max(0, (1 - pp) * 100)}%"></i></div>
              <p class="w-note" style="margin:0 0 10px"><span style="color:var(--coral)">■</span> true positives &nbsp; <span style="color:var(--blue)">■</span> false positives</p>`;
          }
          const a = f4(pre), b = f4(se), c = f4(1 - sp);
          html += `<div class="c4-formula" tabindex="0" aria-label="Worked formula">Posttest (positive) = (${a} × ${b}) ÷ [(${a} × ${b}) + (1 – ${a}) × (${c})] = ${isFinite(pp) ? pp.toFixed(3) : 'undefined'}</div>`;
          if (isFinite(lp) && pre > 0 && pre < 1) {
            const po = M.odds(pre);
            html += `<p class="c4-src"><b>Same answer through odds:</b> pretest odds ${po.toFixed(3)} × LR+ ${fmtLR(lp)} = posttest odds ${(po * lp).toFixed(3)} → probability ${pct(M.postFromLR(pre, lp), 1)}.</p>`;
          }
        } else {
          const lr = st.lr;
          const po = pre > 0 && pre < 1 ? M.odds(pre) : NaN;
          const post = M.postFromLR(pre, lr);
          html += `<div class="c4-stats">
            <div class="c4-stat"><b>${pct(pre)}</b><span>Pretest probability</span></div>
            <div class="c4-stat"><b>${fmtLR(lr)}</b><span>Likelihood ratio</span></div>
            <div class="c4-stat"><b>${pct(post)}</b><span>Posttest probability</span></div></div>
            <div class="c4-formula" tabindex="0" aria-label="Odds calculation">Pretest odds = ${f4(pre)} ÷ (1 – ${f4(pre)}) = ${isFinite(po) ? po.toFixed(3) : '—'}<br>Posttest odds = ${isFinite(po) ? po.toFixed(3) : '—'} × ${fmtLR(lr)} = ${isFinite(po) ? (po * lr).toFixed(3) : '—'}<br>Posttest probability = odds ÷ (1 + odds) = ${pct(post)}</div>
            <p class="c4-src">An LR above 1 raises the probability of disease (most tests in medicine have an LR+ between 1.5 and 20; above 10 usually means high specificity). An LR below 1 lowers it (below 0.10 usually means high sensitivity). Switch to “Sensitivity &amp; specificity” to see where LR+ = sensitivity ÷ (1 – specificity) and LR– = (1 – sensitivity) ÷ specificity come from.</p>`;
        }
        if (st.note) html += `<p class="c4-src"><b>Note:</b> ${esc(st.note)}</p>`;
        html += `<p class="c4-src">Take-home from the chapter: the same test result means very different things at different pretest probabilities. With a low pretest probability, even an accurate test’s positive result may not move the probability high enough to rule in disease; with a high pretest probability, a negative result may not rule disease out if the test is not sensitive enough.</p>`;
        result.innerHTML = html;
      }
      render();
    })();

    /* ================================================================
     * 5. w-nomo — live nomogram
     * ================================================================ */
    (function nomo() {
      const root = document.querySelector('#w-nomo .w-body');
      if (!root) return;
      const st = { pre: 50, lrLog: Math.log10(9) };
      const LRP = [
        ['Treadmill, LR 4 (Fig. 4-2)', 4], ['SPECT, LR 9 (Fig. 4-2)', 9], ['Treadmill text, LR 2.4', 2.4],
        ['Se 90 / Sp 55, LR+ 2.0', 2], ['Se = Sp = 0.9, negative result, LR– 0.11', 0.1 / 0.9], ['LR 1 (no information)', 1]
      ];
      const PREP = [['10% (41-year-old man)', 10], ['50% (70-year-old woman)', 50], ['80% (60-year-old man)', 80]];
      root.innerHTML = '';
      const lrHost = el('div', 'c4-lrs'); lrHost.setAttribute('role', 'group'); lrHost.setAttribute('aria-label', 'Likelihood ratio examples');
      const preHost = el('div', 'c4-lrs'); preHost.setAttribute('role', 'group'); preHost.setAttribute('aria-label', 'Pretest probability examples');
      LRP.forEach(([t, v]) => { const b = el('button', 'btn', t); b.type = 'button'; b.style.whiteSpace = 'normal'; b.style.textAlign = 'left'; b.addEventListener('click', () => { st.lrLog = Math.log10(v); sync(); render(); }); lrHost.appendChild(b); });
      PREP.forEach(([t, v]) => { const b = el('button', 'btn', t); b.type = 'button'; b.style.whiteSpace = 'normal'; b.style.textAlign = 'left'; b.addEventListener('click', () => { st.pre = v; sync(); render(); }); preHost.appendChild(b); });
      const r1 = el('div', 'w-row'); const l1 = el('label', null, 'Pretest probability'); l1.htmlFor = 'c4-nomo-pre';
      const o1 = el('output'); const s1 = mkSlider(0.1, 99.9, 0.1, st.pre, 'Pretest probability'); s1.id = 'c4-nomo-pre'; r1.append(l1, o1, s1);
      const r2 = el('div', 'w-row'); const l2 = el('label', null, 'Likelihood ratio (log scale)'); l2.htmlFor = 'c4-nomo-lr';
      const o2 = el('output'); const s2 = mkSlider(-2, Math.log10(50), 0.01, st.lrLog, 'Likelihood ratio, log scale'); s2.id = 'c4-nomo-lr'; r2.append(l2, o2, s2);
      const grid = el('div', 'w-grid');
      const A = el('div'), B = el('div');
      const svg = sv('svg', { viewBox: '0 0 360 410', class: 'w-svg', role: 'img', 'aria-label': 'Nomogram: a straight line from the pretest probability scale through the likelihood ratio scale to the posttest probability scale' }, A);
      const svg2 = sv('svg', { viewBox: '0 0 360 290', class: 'w-svg', role: 'img', 'aria-label': 'Posttest probability against pretest probability for the chosen likelihood ratio, with the 30 to 70 percent band shaded' }, B);
      grid.append(A, B);
      const stats = el('div', 'c4-stats');
      const msg = el('div', 'w-out'); msg.setAttribute('aria-live', 'polite');
      root.append(el('p', 'w-note', 'Pick a likelihood ratio and a pretest probability; the line you would draw with a straightedge on Fig. 4-2 is drawn for you. Likelihood ratios above 1 raise the probability; below 1 they lower it.'),
        el('p', 'w-note', 'Likelihood ratio'), lrHost, el('p', 'w-note', 'Pretest probability'), preHost, r1, r2, grid, stats, msg);
      const sync = () => { s1.value = st.pre; s2.value = st.lrLog; };

      // geometry: log-odds scale; LR scale at half spacing so that a straight line works
      const K = 26, Y0 = 205, XP = 70, XL = 180, XQ = 290;
      const yOdds = (p) => Y0 - K * Math.log(p / (1 - p));
      const yLR = (lr) => Y0 - (K / 2) * Math.log(lr);
      const PT = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 98, 99];
      const LT = [0.01, 0.05, 0.1, 0.2, 0.5, 1, 2, 4, 9, 20, 50];
      const gS = sv('g', {}, svg);
      sv('line', { class: 'scale', x1: XP, y1: yOdds(0.001), x2: XP, y2: yOdds(0.999) }, gS);
      sv('line', { class: 'scale', x1: XQ, y1: yOdds(0.001), x2: XQ, y2: yOdds(0.999) }, gS);
      sv('line', { class: 'lrscale', x1: XL, y1: yLR(0.01), x2: XL, y2: yLR(50) }, gS);
      PT.forEach((p) => {
        const y = yOdds(p / 100);
        sv('line', { class: 'scale', x1: XP - 5, y1: y, x2: XP, y2: y }, gS);
        sv('line', { class: 'scale', x1: XQ, y1: y, x2: XQ + 5, y2: y }, gS);
        const a = sv('text', { x: XP - 8, y: y + 3.5, 'text-anchor': 'end' }, gS); a.textContent = p;
        const b = sv('text', { x: XQ + 8, y: y + 3.5 }, gS); b.textContent = p;
      });
      LT.forEach((v) => {
        const y = yLR(v);
        sv('line', { class: 'lrscale', x1: XL - 4, y1: y, x2: XL + 4, y2: y }, gS);
        const t = sv('text', { x: XL + 8, y: y + 3.2, style: 'font-size:10px' }, gS); t.textContent = v;
      });
      [[XP, 'Pretest (%)'], [XL, 'Likelihood ratio'], [XQ, 'Posttest (%)']].forEach(([x, t], i) => {
        const e = sv('text', { class: 'lbl', x, y: 14, 'text-anchor': 'middle' }, gS); e.textContent = t;
      });
      const gL = sv('g', {}, svg);

      // second plot
      const PX0 = 44, PX1 = 340, PY0 = 242, PY1 = 14;
      const px = (p) => PX0 + p * (PX1 - PX0), py = (p) => PY0 - p * (PY0 - PY1);
      sv('rect', { class: 'band', x: px(0.3), y: PY1, width: px(0.7) - px(0.3), height: PY0 - PY1 }, svg2);
      for (let i = 0; i <= 4; i++) {
        sv('line', { class: 'grid', x1: px(i / 4), y1: PY0, x2: px(i / 4), y2: PY1 }, svg2);
        sv('line', { class: 'grid', x1: PX0, y1: py(i / 4), x2: PX1, y2: py(i / 4) }, svg2);
        const a = sv('text', { x: px(i / 4), y: PY0 + 14, 'text-anchor': 'middle', style: 'font-size:10.5px' }, svg2); a.textContent = i * 25;
        const b = sv('text', { x: PX0 - 6, y: py(i / 4) + 3.5, 'text-anchor': 'end', style: 'font-size:10.5px' }, svg2); b.textContent = i * 25;
      }
      sv('rect', { class: 'ax', x: PX0, y: PY1, width: PX1 - PX0, height: PY0 - PY1 }, svg2);
      sv('line', { class: 'diag', x1: px(0), y1: py(0), x2: px(1), y2: py(1) }, svg2);
      const bt = sv('text', { x: (px(0.3) + px(0.7)) / 2, y: PY1 + 12, 'text-anchor': 'middle', style: 'font-size:10.5px' }, svg2); bt.textContent = '30–70%: most uncertain';
      const xl = sv('text', { x: (PX0 + PX1) / 2, y: 284, 'text-anchor': 'middle', style: 'font-size:11px' }, svg2); xl.textContent = 'Pretest probability (%)';
      const yl = sv('text', { x: 11, y: (PY0 + PY1) / 2, 'text-anchor': 'middle', style: 'font-size:11px', transform: `rotate(-90 11 ${(PY0 + PY1) / 2})` }, svg2); yl.textContent = 'Posttest probability (%)';
      const g2 = sv('g', {}, svg2);

      function render() {
        const pre = st.pre / 100, lr = Math.pow(10, st.lrLog);
        const post = M.postFromLR(pre, lr);
        o1.textContent = st.pre.toFixed(1) + '%';
        o2.textContent = 'LR ' + fmtLR(lr);
        s1.setAttribute('aria-valuetext', `pretest probability ${st.pre.toFixed(1)} percent`);
        s2.setAttribute('aria-valuetext', `likelihood ratio ${fmtLR(lr)}`);
        gL.innerHTML = '';
        const yA = yOdds(pre), yB = yLR(lr), yC = yOdds(clamp(post, 1e-6, 1 - 1e-6));
        sv('line', { class: 'line', x1: XP, y1: yA, x2: XQ, y2: yC }, gL);
        sv('circle', { class: 'dot', cx: XP, cy: yA, r: 4.5 }, gL);
        sv('circle', { class: 'dot', cx: XL, cy: yB, r: 4.5, style: 'fill:var(--coral)' }, gL);
        sv('circle', { class: 'dot', cx: XQ, cy: yC, r: 4.5 }, gL);
        const t1 = sv('text', { class: 'lbl', x: XP - 30, y: clamp(yA + 4, 24, 400), 'text-anchor': 'end', style: 'fill:var(--accent)' }, gL); t1.textContent = st.pre.toFixed(1) + '%';
        const t3 = sv('text', { class: 'lbl', x: XQ + 30, y: clamp(yC + 4, 24, 400), style: 'fill:var(--accent)' }, gL); t3.textContent = pct(post);
        const t2 = sv('text', { class: 'lbl', x: XL - 9, y: yB + 4, 'text-anchor': 'end', style: 'fill:var(--coral)' }, gL); t2.textContent = 'LR ' + fmtLR(lr);

        g2.innerHTML = '';
        const pts = [];
        for (let i = 0; i <= 100; i++) { const p = i / 100; pts.push(px(p).toFixed(1) + ',' + py(M.postFromLR(p, lr)).toFixed(1)); }
        sv('polyline', { class: 'curve', points: pts.join(' ') }, g2);
        sv('line', { class: 'shift', x1: px(pre), y1: py(pre), x2: px(pre), y2: py(post) }, g2);
        sv('circle', { class: 'dot', cx: px(pre), cy: py(post), r: 4.5 }, g2);
        const lg = sv('text', { x: PX1 - 4, y: PY0 - 6, 'text-anchor': 'end', style: 'font-size:10.5px' }, g2); lg.textContent = 'curve for LR ' + fmtLR(lr) + ' · dashed = no change';

        const change = (post - pre) * 100;
        stats.innerHTML = '';
        [[pct(pre), 'Pretest probability'], [M.odds(pre).toFixed(2), 'Pretest odds'], [fmtLR(lr), 'Likelihood ratio'],
         [(M.odds(pre) * lr).toFixed(2), 'Posttest odds = pretest odds × LR'], [pct(post), 'Posttest probability'],
         [(change >= 0 ? '+' : '–') + Math.abs(change).toFixed(1), 'Change (percentage points)']].forEach(([v, l]) => stats.appendChild(el('div', 'c4-stat', `<b>${v}</b><span>${l}</span>`)));
        const inBand = st.pre >= 30 && st.pre <= 70;
        msg.innerHTML = `${inBand ? '<b>Pretest probability is in the 30–70% zone</b> — the clinician is most uncertain.' : '<b>Pretest probability is outside the 30–70% zone</b> — the clinician is already fairly certain one way or the other.'} The chapter’s point: the largest change in diagnostic likelihood after a test occurs when the clinician is most uncertain, and at the extremes even an accurate test often does not change management (e.g., SPECT at 80% pretest: 97%, versus 95% for the treadmill).`;
      }
      s1.addEventListener('input', () => { st.pre = parseFloat(s1.value); render(); });
      s2.addEventListener('input', () => { st.lrLog = parseFloat(s2.value); render(); });
      render();
    })();

    /* ================================================================
     * 6. w-wells — Wells score (Table 4-2)
     * ================================================================ */
    (function wells() {
      const root = document.querySelector('#w-wells .w-body');
      if (!root) return;
      const flags = M.WELLS.map(() => false);
      const MAX = M.wellsScore(M.WELLS.map(() => true)); // 12.5
      root.innerHTML = '';
      const list = el('div');
      const boxes = M.WELLS.map((w, i) => {
        const lab = el('label', 'w-check');
        const cb = el('input'); cb.type = 'checkbox';
        const tx = el('span', null, esc(w.label)); tx.style.flex = '1';
        const pt = el('span', 'c4-pts', (w.half / 2) + (w.half / 2 === 1 ? ' point' : ' points'));
        lab.append(cb, tx, pt); list.appendChild(lab);
        cb.addEventListener('change', () => { flags[i] = cb.checked; render(); });
        return cb;
      });
      const res = el('div', 'w-out'); res.setAttribute('aria-live', 'polite');
      const bar = el('div', 'c4-scale');
      const sLo = el('span', 'lo', 'Low'), sMid = el('span', 'mid', 'Intermediate'), sHi = el('span', 'hi', 'High');
      sLo.style.width = (2 / MAX * 100) + '%'; sMid.style.width = (4 / MAX * 100) + '%'; sHi.style.width = (6.5 / MAX * 100) + '%';
      const marker = el('i', 'c4-marker');
      bar.append(sLo, sMid, sHi, marker);
      const ticks = el('div', 'c4-ticks', '<span>0</span><span>max ' + MAX + '</span>');
      const nav = el('div', 'c4-nav'); nav.style.display = 'flex'; nav.style.gap = '8px'; nav.style.margin = '10px 0';
      const all = el('button', 'btn', 'Select all'); all.type = 'button';
      const none = el('button', 'btn', 'Clear'); none.type = 'button';
      all.addEventListener('click', () => { boxes.forEach((b, i) => { b.checked = true; flags[i] = true; }); render(); });
      none.addEventListener('click', () => { boxes.forEach((b, i) => { b.checked = false; flags[i] = false; }); render(); });
      nav.append(all, none);
      root.append(el('p', 'w-note', 'Tick the clinical features present. Points and interpretation follow Table 4-2 exactly.'), list, nav, res, bar, ticks,
        el('p', 'w-note', 'Interpretation (Table 4-2): score &gt;6.0 = High; 2.0–6.0 = Intermediate; &lt;2.0 = Low. The Wells criteria are the chapter’s example of one of the few prediction models validated sufficiently; independent validation in a population separate from the one used to develop a model cannot be overstated.'));
      function render() {
        const s = M.wellsScore(flags), cat = M.wellsCategory(s);
        const n = flags.filter(Boolean).length;
        res.innerHTML = `<p class="w-big">${s.toFixed(1)} <span style="font-size:.5em;font-weight:600">points</span></p><p style="margin:6px 0 0"><b>Interpretation: ${cat}</b> (${n} of ${flags.length} features ticked)</p>`;
        marker.style.left = (s / MAX * 100) + '%';
        res.className = 'w-out';
      }
      render();
    })();

    /* ================================================================
     * 7. w-nnt — NNT = 1 / ARR
     * ================================================================ */
    (function nntw() {
      const root = document.querySelector('#w-nnt .w-body');
      if (!root) return;
      const st = { ctl: 12, rrr: 100 / 3 };
      const PRESETS = [
        { t: 'Chapter: control 5-year mortality 12%', ctl: 12 },
        { t: 'Same therapy, lower-risk group: 6%', ctl: 6 }
      ];
      root.innerHTML = '';
      const pHost = el('div', 'c4-presets'); pHost.setAttribute('role', 'group'); pHost.setAttribute('aria-label', 'Chapter examples');
      PRESETS.forEach((p) => {
        const b = el('button', 'btn', p.t); b.type = 'button'; b.style.whiteSpace = 'normal'; b.style.textAlign = 'left';
        b.addEventListener('click', () => { st.ctl = p.ctl; st.rrr = 100 / 3; sync(); render(); });
        pHost.appendChild(b);
      });
      const r1 = el('div', 'w-row'); const l1 = el('label', null, 'Risk without treatment (control arm), e.g., 5-year mortality'); l1.htmlFor = 'c4-nnt-ctl';
      const o1 = el('output'); const s1 = mkSlider(0.5, 60, 0.5, st.ctl, 'Control-arm risk'); s1.id = 'c4-nnt-ctl'; r1.append(l1, o1, s1);
      const r2 = el('div', 'w-row'); const l2 = el('label', null, 'Relative benefit (relative risk reduction)'); l2.htmlFor = 'c4-nnt-rrr';
      const o2 = el('output'); const s2 = mkSlider(1, 90, 0.5, st.rrr, 'Relative risk reduction'); s2.id = 'c4-nnt-rrr'; r2.append(l2, o2, s2);
      const stats = el('div', 'c4-stats');
      const eq = el('div', 'c4-formula'); eq.style.cssText = 'font:500 14px/1.6 var(--mono);padding:10px 12px;border-radius:9px;background:var(--surface-2);border:1px dashed var(--line-strong);overflow-x:auto';
      const dots = el('div', 'c4-dots'); dots.setAttribute('role', 'img');
      const key = el('div', 'c4-key', '<span><i style="background:var(--coral)"></i>Event even with treatment</span><span><i style="background:var(--green)"></i>Event avoided because of treatment</span><span><i style="background:var(--surface-3);border:1px solid var(--line-strong)"></i>No event either way</span>');
      const note = el('div', 'w-out'); note.setAttribute('aria-live', 'polite'); note.style.marginTop = '12px';
      root.append(el('p', 'w-note', 'The relative benefit is fixed at one third (33%) as in the chapter’s example. Change the baseline risk, or set your own relative benefit, and watch the absolute benefit and the NNT.'),
        pHost, r1, r2, stats, eq, el('p', 'w-note', '100 patients given the treatment (dot positions are arbitrary: you cannot tell which individuals are the green ones):'), dots, key, note);
      const sync = () => { s1.value = st.ctl; s2.value = st.rrr; };

      // fixed pseudo-random order so colours look scattered but stay stable
      const order = (() => { const a = Array.from({ length: 100 }, (_, i) => i); let seed = 7; for (let i = 99; i > 0; i--) { seed = (seed * 48271) % 2147483647; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
      const dotEls = order.map(() => { const d = el('i'); dots.appendChild(d); return d; });

      function render() {
        const ctl = st.ctl / 100, rrr = st.rrr / 100;
        const r = M.nnt(ctl, rrr);
        o1.textContent = st.ctl.toFixed(1).replace(/\.0$/, '') + '%';
        o2.textContent = st.rrr.toFixed(1).replace(/\.0$/, '') + '%';
        const nn = r.nnt;
        const nnText = !isFinite(nn) ? '—' : (Math.abs(nn - Math.round(nn)) < 0.05 ? String(Math.round(nn)) : nn.toFixed(1));
        stats.innerHTML = '';
        [[pct(ctl), 'Control-arm risk'], [pct(r.treated), 'Treatment-arm risk'], [pct(r.arr), 'Absolute risk reduction (ARR)'], [nnText, 'Number needed to treat (NNT)']]
          .forEach(([v, l]) => stats.appendChild(el('div', 'c4-stat', `<b>${v}</b><span>${l}</span>`)));
        eq.innerHTML = `ARR = ${(ctl * 100).toFixed(1).replace(/\.0$/, '')}% – ${(r.treated * 100).toFixed(1).replace(/\.0$/, '')}% = ${(r.arr * 100).toFixed(1).replace(/\.0$/, '')}% &nbsp;→&nbsp; NNT = 1 ÷ ${r.arr.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} = ${nnText}`;
        const cEv = Math.round(ctl * 100), tEv = Math.round(r.treated * 100), avoid = Math.max(0, cEv - tEv);
        dotEls.forEach((d, i) => { const rank = order[i]; d.className = rank < tEv ? 'ev' : rank < tEv + avoid ? 'sv' : ''; });
        dots.setAttribute('aria-label', `100 patients: ${tEv} have an event despite treatment, ${avoid} avoid an event because of treatment, ${100 - tEv - avoid} have no event either way`);
        note.innerHTML = isFinite(nn)
          ? `<b>About ${nnText} patients must be treated (for the follow-up period) to prevent one event.</b> With the same relative benefit, a risk of ${st.ctl}% gives an ARR of ${(r.arr * 100).toFixed(1).replace(/\.0$/, '')}%. The chapter’s two examples: 12% → 8% is an ARR of 4% (NNT = 1/0.04 = 25); in a population with 6% mortality, the same 33% relative benefit gives an ARR of 2% (6% → 4%) and an NNT of 50.<br><span class="w-note">Do not read the NNT literally: an NNT of 25 does not mean that 1 patient benefits and 24 do not. It is an informal measure of treatment efficiency, assumes homogeneity of response, depends on follow-up duration, and is simply another way of summarizing the absolute treatment difference.</span>`
          : 'No absolute risk reduction, so no number needed to treat.';
      }
      s1.addEventListener('input', () => { st.ctl = parseFloat(s1.value); render(); });
      s2.addEventListener('input', () => { st.rrr = parseFloat(s2.value); render(); });
      render();
    })();
  });
})();
