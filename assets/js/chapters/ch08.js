/* Chapter 8 — The Value of the Physical Examination in Modern Medicine: widgets
   Mounts: #w-bayes, #w-ruler, #w-stop, #w-glance
   All numbers come from Tables 8-2, 8-3, 8-4 and 8-5 of the chapter. */

/* ------------------------------------------------------------------
   Pure maths (odds form of Bayes) — kept outside P1.ready so it can be
   unit-tested with node (module.exports guard at the bottom).
   ------------------------------------------------------------------ */
const Ch8Math = (() => {
  const odds = (p) => p / (1 - p);
  const prob = (o) => o / (1 + o);
  // posttest probability (%) from a pretest probability (%) and a list of LRs
  function post(prePct, lrs) {
    if (prePct <= 0) return 0;
    if (prePct >= 100) return 100;
    let o = odds(prePct / 100);
    for (const lr of lrs) o *= lr;
    return prob(o) * 100;
  }
  // McGee's rule of thumb (chapter text): LR 2, 5, 10 -> +15, +30, +45; LR 0.5, 0.2, 0.1 -> -15, -30, -45
  const STEPS = [[10, 45], [5, 30], [2, 15], [1, 0], [0.5, -15], [0.2, -30], [0.1, -45]];
  function thumb(lr) {
    let best = STEPS[0], bd = Infinity;
    for (const s of STEPS) {
      const d = Math.abs(Math.log(lr / s[0]));
      if (d < bd) { bd = d; best = s; }
    }
    return best[1];
  }
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  return { odds, prob, post, thumb, clamp, STEPS };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Ch8Math;

if (typeof P1 !== 'undefined') P1.ready(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtP = (p) => (p < 10 || p > 90 ? (Math.round(p * 10) / 10).toString() : Math.round(p).toString());
  const fmtO = (o) => (o >= 100 ? o.toFixed(0) : o >= 10 ? o.toFixed(1) : o.toFixed(2));
  const fmtLR = (v) => (v === 'NS' ? 'NS' : Number.isInteger(v) && v >= 1 ? v.toFixed(1) : String(v));
  const lrNum = (v) => (v === 'NS' ? 1 : v);
  let uid = 0;
  const nid = (p) => p + '-' + (++uid);

  /* ==================================================================
     1. Bedside Bayes (Tables 8-2, 8-3, 8-4)
     ================================================================== */
  (function bayes() {
    const root = document.querySelector('#w-bayes .w-body');
    if (!root) return;

    // Findings: p = LR if present, a = LR if absent ('NS' = not significant).  rule = stop rule (Table 8-4), LR if satisfied.
    const DX = [
      { id: 'asc', setting: 'Abdominal distension', dx: 'Ascites', pre: 29, range: [24, 33], finds: [
        { n: 'Edema', p: 3.8, a: 0.2 }, { n: 'Flank dullness', p: 'NS', a: 0.3 },
        { n: 'Fluid wave', p: 5.0, a: 0.5 }, { n: 'Shifting dullness', p: 2.3, a: 0.4 }] },
      { id: 'hps', setting: 'Chronic liver disease', dx: 'Hepatopulmonary syndrome', pre: 25, range: [14, 37],
        note: 'Footnote a: the pretest probability is probably closer to 14% in primary care patients with liver disease and closer to 37% in hepatology patients.',
        finds: [{ n: 'Clubbing', p: 4.3, a: 0.6 }, { n: 'Cyanosis', p: 4.4, a: 0.7 },
          { n: 'Ascites', p: 'NS', a: 'NS' }, { n: 'Jaundice', p: 'NS', a: 'NS' }] },
      { id: 'pna', setting: 'Cough and fever', dx: 'Pneumonia', pre: 22, range: [15, 35], finds: [
        { n: 'Percussion dullness', p: 3.6, a: 'NS' }, { n: 'Egophony', p: 4.1, a: 'NS' },
        { n: 'Crackles', p: 2.8, a: 0.8 }, { n: 'Bronchial breath sounds', p: 3.3, a: 0.9 },
        { n: 'Heckerling score 0 or 1 (stop rule)', rule: 0.3 }] },
      { id: 'lhp', setting: 'Chest pain and dyspnea', dx: 'Elevated left heart filling pressure', pre: 50, range: null, custom: true,
        note: 'Table 8-2 gives no pretest probability for this diagnosis, so the starting value is your own estimate (set to 50% here only as a neutral start).',
        finds: [{ n: 'Heart rate >100 beats/min', p: 5.5, a: 'NS' }, { n: 'Crackles', p: 'NS', a: 'NS' },
          { n: 'Displaced apical impulse', p: 5.8, a: 'NS' }, { n: 'Positive abdominojugular test', p: 8.0, a: 0.3 },
          { n: 'S3 gallop', p: 3.9, a: 0.8 }] },
      { id: 'ank', setting: 'Ankle injury', dx: 'Ankle fracture', pre: 12, range: [10, 14], finds: [
        { n: 'Negative Ottawa ankle rule (stop rule)', rule: 0.1 }] },
      { id: 'dvt', setting: 'Acute calf pain or swelling', dx: 'Deep venous thrombosis', pre: 25, range: [6, 43],
        note: 'Table 8-4 footnote b: clinicians combine a Wells score of 0 or less with a negative quantitative D-dimer before stopping the workup.',
        finds: [{ n: 'Original Wells score 0 or less (stop rule)', rule: 0.2 }] },
      { id: 'ost', setting: 'Diabetic foot ulcer', dx: 'Osteomyelitis', pre: 65, range: [52, 68], finds: [
        { n: 'Negative probe-to-bone test (stop rule)', rule: 0.2 }] }
    ];

    const ids = { dx: nid('bx-dx'), pre: nid('bx-pre') };
    root.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row" style="grid-template-columns:minmax(0,1fr)">
            <label for="${ids.dx}">Clinical setting and diagnosis (Table 8-2)</label>
            <select class="w-select" id="${ids.dx}">${DX.map((d, i) => `<option value="${i}">${esc(d.setting)} → ${esc(d.dx)}</option>`).join('')}</select>
          </div>
          <div class="w-row">
            <label for="${ids.pre}">Pretest probability</label>
            <output for="${ids.pre}" class="bx-pre-out"></output>
            <input type="range" id="${ids.pre}" min="1" max="99" step="1" value="25">
          </div>
          <p class="w-note bx-src" style="margin:0 0 6px"></p>
          <div class="bx-presets"></div>
          <div class="bx-finds" role="group" aria-label="Findings"></div>
        </div>
        <div>
          <div class="w-out" aria-live="polite">
            <div class="bx-pair">
              <div><small>Pretest</small><span class="bx-thumb bx-pre-big"></span></div>
              <div><small>Posttest (exact, odds form)</small><span class="w-big bx-post-big"></span></div>
            </div>
            <svg class="w-svg bx-svg" viewBox="0 0 360 100" role="img" aria-label="Pretest and posttest probability on a 0 to 100 percent scale"></svg>
            <ul class="bx-steps"></ul>
            <p class="bx-thumb-line w-note" style="margin:8px 0 0"></p>
            <ul class="bx-tags"></ul>
          </div>
        </div>
      </div>
      <p class="w-note">Pretest probabilities are the Table 8-2 medians and ranges; LRs are from Table 8-3 (and the stop rules of Table 8-4). “NS” (not significant) is treated as an LR of 1.0. Multiplying LRs is valid only for findings that are independent (different pathogenesis); the chapter combines clubbing and cyanosis for that reason. The chapter’s rule of thumb is accurate to within 5–10% of the calculated posttest probability.</p>`;

    const $ = (s) => root.querySelector(s);
    const sel = $('#' + ids.dx), slider = $('#' + ids.pre), preOut = $('.bx-pre-out');
    const findsBox = $('.bx-finds'), presetBox = $('.bx-presets');
    let cur = DX[0];
    let state = []; // chosen option index per finding, -1 = not assessed

    function optsFor(f) {
      if (f.rule != null) return [{ label: 'Rule satisfied', lr: f.rule }];
      return [{ label: 'Present', lr: f.p }, { label: 'Absent', lr: f.a }];
    }

    function buildFinds() {
      findsBox.innerHTML = '';
      cur.finds.forEach((f, i) => {
        const row = document.createElement('div');
        row.className = 'bx-find';
        row.innerHTML = `<span class="nm">${esc(f.n)}</span><div class="w-choices"></div>`;
        const box = row.querySelector('.w-choices');
        optsFor(f).forEach((o, j) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-pressed', 'false');
          b.textContent = `${o.label} · LR ${fmtLR(o.lr)}`;
          b.addEventListener('click', () => { state[i] = state[i] === j ? -1 : j; update(); });
          box.append(b);
        });
        findsBox.append(row);
      });
    }

    function buildPresets() {
      presetBox.innerHTML = '';
      const add = (label, fn) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.textContent = label;
        b.addEventListener('click', fn);
        presetBox.append(b);
      };
      if (cur.range) {
        add(`Median ${cur.pre}%`, () => { slider.value = cur.pre; update(); });
        add(`Low end ${cur.range[0]}%`, () => { slider.value = cur.range[0]; update(); });
        add(`High end ${cur.range[1]}%`, () => { slider.value = cur.range[1]; update(); });
      }
      if (cur.id === 'hps') {
        add('Chapter example: 30%, clubbing + cyanosis', () => {
          slider.value = 30; state = [0, 0, -1, -1]; update();
        });
      }
      add('Clear findings', () => { state = cur.finds.map(() => -1); update(); });
    }

    function drawSvg(pre, post) {
      const svg = $('.bx-svg');
      svg.innerHTML = '';
      const X = (p) => 16 + (MathClamp(p) / 100) * 328;
      const MathClamp = (p) => Ch8Math.clamp(p, 0, 100);
      svg.append(svgEl('rect', { class: 'track', x: 16, y: 50, width: 328, height: 14, rx: 7 }));
      if (cur.range) {
        svg.append(svgEl('rect', { class: 'zone', x: X(cur.range[0]), y: 50, width: Math.max(0, X(cur.range[1]) - X(cur.range[0])), height: 14 }));
      }
      svg.append(svgEl('line', { class: 'axis', x1: 16, y1: 64, x2: 344, y2: 64 }));
      for (let p = 0; p <= 100; p += 20) {
        svg.append(svgEl('line', { class: 'tick', x1: X(p), y1: 64, x2: X(p), y2: 70 }));
        const t = svgEl('text', { x: X(p), y: 86, 'text-anchor': 'middle', 'font-size': 12 });
        t.textContent = p + '%';
        svg.append(t);
      }
      // arrow from pre to post
      if (Math.abs(post - pre) > 0.5) {
        const y = 40;
        svg.append(svgEl('line', { class: 'arrow', x1: X(pre), y1: y, x2: X(post) + (post > pre ? -7 : 7), y2: y }));
        const dir = post > pre ? -1 : 1;
        svg.append(svgEl('path', { class: 'arrow', d: `M${X(post) + dir * 8} ${y - 5} L${X(post)} ${y} L${X(post) + dir * 8} ${y + 5}` }));
      }
      const m1 = svgEl('circle', { class: 'pre', cx: X(pre), cy: 57, r: 7 });
      const m2 = svgEl('circle', { class: 'post', cx: X(post), cy: 57, r: 7 });
      svg.append(m2, m1);
      const anchor = (x) => (x < 50 ? 'start' : x > 310 ? 'end' : 'middle');
      const l1 = svgEl('text', { x: X(pre), y: 13, 'text-anchor': anchor(X(pre)), 'font-size': 13 });
      l1.textContent = 'pre ' + fmtP(pre) + '%';
      svg.append(l1);
      if (Math.abs(post - pre) > 0.5) {
        const l2 = svgEl('text', { x: X(post), y: 29, 'text-anchor': anchor(X(post)), 'font-size': 13, 'font-weight': 700 });
        l2.textContent = 'post ' + fmtP(post) + '%';
        svg.append(l2);
      }
    }

    function update() {
      const pre = +slider.value;
      preOut.textContent = pre + '%';
      slider.setAttribute('aria-valuetext', pre + ' percent');
      // button states
      findsBox.querySelectorAll('.bx-find').forEach((row, i) => {
        row.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', state[i] === j ? 'true' : 'false'));
      });
      const applied = [];
      cur.finds.forEach((f, i) => {
        if (state[i] >= 0) { const o = optsFor(f)[state[i]]; applied.push({ name: f.n.replace(/ \(stop rule\)/, ''), label: o.label.toLowerCase(), lr: o.lr }); }
      });
      const lrs = applied.map((a) => lrNum(a.lr));
      const post = Ch8Math.post(pre, lrs);

      $('.bx-pre-big').textContent = fmtP(pre) + '%';
      $('.bx-post-big').textContent = fmtP(post) + '%';

      // odds steps
      const steps = [];
      let o = Ch8Math.odds(pre / 100);
      steps.push(`<li>Pretest ${pre}% → odds ${(pre / 100).toFixed(2)} ÷ ${(1 - pre / 100).toFixed(2)} = <b>${fmtO(o)}</b></li>`);
      applied.forEach((a) => {
        const v = lrNum(a.lr);
        o *= v;
        steps.push(`<li>× ${fmtLR(a.lr)}${a.lr === 'NS' ? ' (NS = 1.0)' : ''} (${esc(a.name)} ${esc(a.label)}) → <b>${fmtO(o)}</b></li>`);
      });
      steps.push(`<li>Posttest odds ${fmtO(o)} → probability ${fmtO(o)} ÷ ${fmtO(1 + o)} = <b>${fmtP(post)}%</b></li>`);
      $('.bx-steps').innerHTML = steps.join('');

      // McGee rule of thumb
      const tl = $('.bx-thumb-line');
      if (applied.length) {
        const parts = applied.map((a) => Ch8Math.thumb(lrNum(a.lr)));
        const total = parts.reduce((s, x) => s + x, 0);
        const est = Ch8Math.clamp(pre + total, 0, 100);
        const sg = (x) => (x > 0 ? '+' + x : x < 0 ? '−' + Math.abs(x) : '0');
        tl.innerHTML = `Rule of thumb (nearest of LR 2, 5, 10 / 0.5, 0.2, 0.1 for each finding): ${parts.map(sg).join(' ')} = ${sg(total)}% → about <b>${fmtP(est)}%</b>. Compare with the exact ${fmtP(post)}%.`;
      } else {
        tl.textContent = 'Choose findings to see the posttest probability and the rule-of-thumb estimate.';
      }

      // usefulness tags
      $('.bx-tags').innerHTML = applied.map((a) => {
        const v = lrNum(a.lr);
        if (a.lr === 'NS') return `<li class="flat">${esc(a.name)} ${esc(a.label)}: NS, no effect (LR no different from 1.0)</li>`;
        if (v >= 3) return `<li class="up">${esc(a.name)} ${esc(a.label)}: LR ${a.lr} ≥ 3.0, useful (raises)</li>`;
        if (v <= 0.3) return `<li class="down">${esc(a.name)} ${esc(a.label)}: LR ${a.lr} ≤ 0.3, useful (lowers)</li>`;
        return `<li class="flat">${esc(a.name)} ${esc(a.label)}: LR ${a.lr} is between 0.3 and 3.0, the chapter says disregard</li>`;
      }).join('');

      drawSvg(pre, post);
    }

    function selectDx(i) {
      cur = DX[i];
      state = cur.finds.map(() => -1);
      slider.value = cur.pre;
      const src = $('.bx-src');
      src.textContent = cur.range
        ? `Table 8-2: ${cur.setting} → ${cur.dx}: median ${cur.pre}%, range ${cur.range[0]}–${cur.range[1]}%. ${cur.note || ''}`
        : (cur.note || '');
      buildFinds(); buildPresets(); update();
    }

    sel.addEventListener('change', () => selectDx(+sel.value));
    slider.addEventListener('input', update);
    selectDx(0);
  })();

  /* ==================================================================
     2. Build the ruler (Table 8-3 → Fig. 8-1)
     ================================================================== */
  (function ruler() {
    const root = document.querySelector('#w-ruler .w-body');
    if (!root) return;

    // [finding, state, LR]   (LR: number or 'NS')
    const SETS = [
      { id: 'asc', label: 'Ascites (abdominal distension)', items: [
        ['Edema', 'present', 3.8], ['Edema', 'absent', 0.2], ['Flank dullness', 'present', 'NS'], ['Flank dullness', 'absent', 0.3],
        ['Fluid wave', 'present', 5.0], ['Fluid wave', 'absent', 0.5], ['Shifting dullness', 'present', 2.3], ['Shifting dullness', 'absent', 0.4]] },
      { id: 'hps', label: 'Hepatopulmonary syndrome (chronic liver disease)', items: [
        ['Clubbing', 'present', 4.3], ['Clubbing', 'absent', 0.6], ['Cyanosis', 'present', 4.4], ['Cyanosis', 'absent', 0.7],
        ['Ascites', 'present', 'NS'], ['Ascites', 'absent', 'NS'], ['Jaundice', 'present', 'NS'], ['Jaundice', 'absent', 'NS']] },
      { id: 'pna', label: 'Pneumonia (cough and fever)', items: [
        ['Percussion dullness', 'present', 3.6], ['Percussion dullness', 'absent', 'NS'], ['Egophony', 'present', 4.1], ['Egophony', 'absent', 'NS'],
        ['Crackles', 'present', 2.8], ['Crackles', 'absent', 0.8], ['Bronchial breath sounds', 'present', 3.3], ['Bronchial breath sounds', 'absent', 0.9]] },
      { id: 'lhp', label: 'Elevated left heart filling pressure (chest pain and dyspnea)', items: [
        ['Heart rate >100 beats/min', 'present', 5.5], ['Heart rate >100 beats/min', 'absent', 'NS'], ['Crackles', 'present', 'NS'], ['Crackles', 'absent', 'NS'],
        ['Displaced apical impulse', 'present', 5.8], ['Displaced apical impulse', 'absent', 'NS'],
        ['Positive abdominojugular test', 'present', 8.0], ['Positive abdominojugular test', 'absent', 0.3],
        ['S3 gallop', 'present', 3.9], ['S3 gallop', 'absent', 0.8]] }
    ];
    const sideOf = (lr) => (lr === 'NS' ? 'none' : lr >= 3 ? 'right' : lr <= 0.3 ? 'left' : 'none');
    const SIDE_TXT = { right: 'Right end: raises probability', left: 'Left end: lowers probability', none: 'Not on the ruler' };
    const why = (lr, side) => {
      if (lr === 'NS') return 'NS (not significant): the LR is statistically no different from 1.0, so it is useless for this diagnosis and stays off the ruler.';
      if (side === 'right') return `LR ${lr} is 3.0 or more: it raises probability, so it sits at the right end of the ruler.`;
      if (side === 'left') return `LR ${lr} is 0.3 or less: it lowers probability, so it sits at the left end of the ruler.`;
      return `LR ${lr} lies between 0.3 and 3.0: it changes probability minimally or not at all, so it is left off the ruler.`;
    };

    root.innerHTML = `
      <p>For each finding in Table 8-3, decide where it would sit on a McGee ruler: the <b>right</b> end (LR ≥3, raises probability), the <b>left</b> end (LR ≤0.3, lowers probability), or <b>not shown</b> (0.3–3.0, or NS). Pick a condition, then answer; the LR is revealed after you choose.</p>
      <div class="w-choices rl-tabs" role="group" aria-label="Condition"></div>
      <div class="rl-list"></div>
      <div class="w-out" aria-live="polite" style="margin-top:10px"><span class="rl-score"></span></div>
      <div style="margin-top:10px"><button type="button" class="btn rl-reset">Reset this condition</button></div>
      <h5 style="margin:16px 0 4px">Figure 8-1: findings on the ruler for elevated left heart filling pressure</h5>
      <ul class="rl-legend">
        <li><b>Right (raise):</b> positive abdominojugular test, abnormal Valsalva response, displaced apical impulse, heart rate &gt;100/min at rest, S<sub>3</sub> gallop, elevated jugular venous pressure, bendopnea test</li>
        <li><b>Left (lower):</b> normal Valsalva response, pulse increment ≥10% during Valsalva, negative abdominojugular test</li>
      </ul>`;

    const tabs = root.querySelector('.rl-tabs'), list = root.querySelector('.rl-list'), score = root.querySelector('.rl-score');
    const answers = {}; // setId -> {idx: chosen side}
    SETS.forEach((s) => { answers[s.id] = {}; });
    let cur = SETS[0];

    SETS.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = s.label; b.setAttribute('aria-pressed', 'false'); b.dataset.id = s.id;
      b.addEventListener('click', () => { cur = s; render(); });
      tabs.append(b);
    });

    function render() {
      tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === cur.id ? 'true' : 'false'));
      list.innerHTML = '';
      const ans = answers[cur.id];
      cur.items.forEach((it, i) => {
        const [name, st, lr] = it;
        const truth = sideOf(lr);
        const row = document.createElement('div');
        row.className = 'rl-item';
        const chosen = ans[i];
        if (chosen) row.classList.add(chosen === truth ? 'ok' : 'no');
        row.innerHTML = `<span class="nm">${esc(name)} <span style="font-weight:400">${esc(st)}</span><span class="rl-mark">${chosen ? (chosen === truth ? '✓' : '✗') : ''}</span></span>
          <div class="w-choices"></div><span class="why"></span>`;
        const box = row.querySelector('.w-choices');
        ['right', 'left', 'none'].forEach((k) => {
          const b = document.createElement('button');
          b.type = 'button'; b.textContent = SIDE_TXT[k];
          b.setAttribute('aria-pressed', chosen === k ? 'true' : 'false');
          if (chosen) b.disabled = true;
          b.addEventListener('click', () => { ans[i] = k; render(); const nb = list.querySelectorAll('.rl-item')[i]; if (nb) nb.scrollIntoView({ block: 'nearest' }); });
          box.append(b);
        });
        if (chosen) row.querySelector('.why').textContent = `LR ${fmtLR(lr)}. ${why(lr, truth)}${chosen === truth ? '' : ' Correct answer: ' + SIDE_TXT[truth] + '.'}`;
        list.append(row);
      });
      const done = Object.keys(ans).length;
      const right = cur.items.filter((it, i) => ans[i] && ans[i] === sideOf(it[2])).length;
      score.textContent = done === cur.items.length
        ? `Finished: ${right} of ${cur.items.length} correct. Only the findings you placed at the ends of the ruler are worth eliciting.`
        : `Answered ${done} of ${cur.items.length} · correct so far: ${right}`;
    }
    root.querySelector('.rl-reset').addEventListener('click', () => { answers[cur.id] = {}; render(); });
    render();
  })();

  /* ==================================================================
     3. Stop-rule workout (Table 8-4)
     ================================================================== */
  (function stop() {
    const root = document.querySelector('#w-stop .w-body');
    if (!root) return;

    const RULES = ['Negative Ottawa ankle rule', 'Original Wells score 0 or less', 'HINTS peripheral', 'Alvarado score 4 or less', 'Heckerling score 0 or 1', 'Negative probe-to-bone test'];
    const SCN = [
      { cond: 'Ankle injury', dx: 'ankle fracture', rule: 0, lr: '0.1' },
      { cond: 'Acute calf pain and swelling', dx: 'deep venous thrombosis', rule: 1, lr: '0.2' },
      { cond: 'Acute sustained vertigo, nausea, and vomiting', dx: 'posterior circulation stroke', rule: 2, lr: '0.02' },
      { cond: 'Acute abdominal pain', dx: 'acute appendicitis', rule: 3, lr: '0.1' },
      { cond: 'Acute cough and fever', dx: 'pneumonia', rule: 4, lr: '0.3' },
      { cond: 'Diabetic foot ulcer', dx: 'osteomyelitis', rule: 5, lr: '0.2' }
    ];

    root.innerHTML = `
      <div class="st-part" style="border-top:0;margin-top:0;padding-top:0">
        <h5>A. Match the stop rule</h5>
        <p class="st-progress"></p>
        <div class="st-qs"></div>
      </div>
      <div class="st-part">
        <h5>B. Score the Heckerling rule (cough and fever)</h5>
        <p class="w-note" style="margin:0 0 6px">Tick each finding that is present; 1 point each.</p>
        <div class="st-heck"></div>
        <div class="w-out st-heck-out" aria-live="polite"></div>
      </div>
      <div class="st-part">
        <h5>C. Is it “HINTS peripheral”? (acute sustained vertigo, nausea, vomiting, in the emergency room)</h5>
        <div class="st-hints"></div>
        <div class="w-out st-hints-out" aria-live="polite"></div>
      </div>
      <div class="st-part">
        <h5>D. Can you stop the DVT workup? (acute calf pain and swelling)</h5>
        <div class="st-dvt"></div>
        <div class="w-out st-dvt-out" aria-live="polite"></div>
      </div>`;
    const $ = (s) => root.querySelector(s);

    /* --- A --- */
    const qs = $('.st-qs'), prog = $('.st-progress');
    const got = SCN.map(() => null);
    function renderA() {
      qs.innerHTML = '';
      SCN.forEach((sc, i) => {
        const fs = document.createElement('fieldset');
        const lg = document.createElement('legend');
        lg.textContent = `${i + 1}. ${sc.cond}: which bedside rule lets you stop the workup for ${sc.dx}?`;
        fs.append(lg);
        const box = document.createElement('div'); box.className = 'w-choices';
        RULES.forEach((r, k) => {
          const b = document.createElement('button');
          b.type = 'button'; b.textContent = r;
          b.setAttribute('aria-pressed', got[i] === k ? 'true' : 'false');
          if (got[i] !== null) b.disabled = true;
          b.addEventListener('click', () => { got[i] = k; renderA(); });
          box.append(b);
        });
        fs.append(box);
        if (got[i] !== null) {
          const ok = got[i] === sc.rule;
          const fb = document.createElement('div');
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.textContent = ok
            ? `Correct. ${RULES[sc.rule]} gives an LR of ${sc.lr} for ${sc.dx} when satisfied.`
            : `Not quite. Table 8-4 pairs ${sc.dx} with “${RULES[sc.rule]}” (LR ${sc.lr} if satisfied).`;
          fs.append(fb);
        }
        qs.append(fs);
      });
      const n = got.filter((g) => g !== null).length;
      const c = got.filter((g, i) => g === SCN[i].rule).length;
      prog.textContent = `Answered ${n} of ${SCN.length} · correct: ${c}`;
    }
    renderA();

    /* --- B Heckerling --- */
    const HECK = ['Temperature >37.8°C', 'Heart rate >100 beats/min', 'Crackles', 'Diminished breath sounds', 'Absence of asthma'];
    const hb = $('.st-heck'), ho = $('.st-heck-out');
    HECK.forEach((t) => {
      const lab = document.createElement('label'); lab.className = 'w-check';
      lab.innerHTML = `<input type="checkbox"><span>${esc(t)}</span>`;
      lab.querySelector('input').addEventListener('change', updB);
      hb.append(lab);
    });
    function updB() {
      const score = [...hb.querySelectorAll('input')].filter((i) => i.checked).length;
      const sat = score <= 1;
      const pre = 22; // Table 8-2 median for pneumonia with cough and fever
      let html = `<b>Heckerling score: ${score}</b> of 5. `;
      if (sat) {
        const post = Ch8Math.post(pre, [0.3]);
        html += `Score 0 or 1: the stop rule is <b>satisfied</b> (LR 0.3 for pneumonia). Applied to the Table 8-2 median pretest probability of 22%, the posttest probability falls to about <b>${fmtP(post)}%</b>.`;
      } else {
        html += `A score above 1: the stop rule is <b>not satisfied</b>, so it does not let you end the workup.`;
      }
      ho.innerHTML = html;
    }
    updB();

    /* --- C HINTS --- */
    const hi = $('.st-hints'), hout = $('.st-hints-out');
    const HQ = [
      { q: 'Head impulse test', opts: ['Positive', 'Negative'], good: 0 },
      { q: 'Direction-changing nystagmus', opts: ['Absent', 'Present'], good: 0 },
      { q: 'Skew deviation', opts: ['Absent', 'Present'], good: 0 }
    ];
    const hs = HQ.map(() => -1);
    function renderC() {
      hi.innerHTML = '';
      HQ.forEach((q, i) => {
        const fs = document.createElement('fieldset');
        fs.innerHTML = `<legend>${esc(q.q)}</legend>`;
        const box = document.createElement('div'); box.className = 'w-choices';
        q.opts.forEach((o, k) => {
          const b = document.createElement('button');
          b.type = 'button'; b.textContent = o; b.setAttribute('aria-pressed', hs[i] === k ? 'true' : 'false');
          b.addEventListener('click', () => { hs[i] = hs[i] === k ? -1 : k; renderC(); });
          box.append(b);
        });
        fs.append(box); hi.append(fs);
      });
      if (hs.some((v) => v < 0)) { hout.textContent = 'Set all three findings.'; return; }
      const sat = HQ.every((q, i) => hs[i] === q.good);
      hout.innerHTML = sat
        ? '<b>HINTS peripheral: stop rule satisfied.</b> A positive head impulse test, absence of direction-changing nystagmus and absence of skew deviation together markedly decrease the probability of posterior circulation stroke (LR = 0.02).'
        : '<b>Stop rule not satisfied.</b> The LR of 0.02 applies only to the combination of a positive head impulse test, no direction-changing nystagmus and no skew deviation; if any condition is not met, the workup cannot be ended on this rule.';
    }
    renderC();

    /* --- D DVT --- */
    const dv = $('.st-dvt'), dout = $('.st-dvt-out');
    dv.innerHTML = `<label class="w-check"><input type="checkbox" id="st-wells"><span>Original Wells score is 0 or less</span></label>
      <label class="w-check"><input type="checkbox" id="st-dd"><span>Quantitative D-dimer is negative</span></label>`;
    function updD() {
      const w = dv.querySelector('#st-wells').checked, d = dv.querySelector('#st-dd').checked;
      if (w && d) dout.innerHTML = '<b>You may stop.</b> The Wells rule (LR 0.2 for DVT when satisfied) is combined with a negative quantitative D-dimer before stopping the workup (Table 8-4, footnote b).';
      else if (w) dout.innerHTML = '<b>Not yet.</b> A Wells score of 0 or less alone is not enough: clinicians combine it with a negative quantitative D-dimer before stopping the workup.';
      else dout.innerHTML = '<b>Stop rule not satisfied.</b> Without an original Wells score of 0 or less, the rule does not lower the probability of DVT enough to stop.';
    }
    dv.querySelectorAll('input').forEach((i) => i.addEventListener('change', updD));
    updD();
  })();

  /* ==================================================================
     4. What does the glance tell you? (Table 8-5 and the gait text)
     ================================================================== */
  (function glance() {
    const root = document.querySelector('#w-glance .w-body');
    if (!root) return;

    const BANK = [
      // Odors
      { cat: 'Odor', clue: 'Grapelike odor', ans: 'Pseudomonas wound infection', why: 'Table 8-5, odors: grapelike odor of Pseudomonas wound infection.' },
      { cat: 'Odor', clue: 'Fetid breath', ans: 'Anaerobic lung abscess', why: 'Table 8-5, odors: fetid breath of anerobic lung abscess.' },
      { cat: 'Odor', clue: 'Uriniferous odor', ans: 'Renal failure', why: 'Table 8-5, odors: uriniferous odor in renal failure.' },
      { cat: 'Odor', clue: 'Ammoniacal, mousy odor', ans: 'Hepatic failure', why: 'Table 8-5, odors: ammoniacal mousy odor in hepatic failure.' },
      { cat: 'Odor', clue: 'Acetone-like, fruity odor', ans: 'Diabetic ketoacidosis', why: 'Table 8-5, odors: acetone-like fruity odor in diabetic ketoacidosis.' },
      { cat: 'Odor', clue: 'Fish odor', ans: 'Trimethylaminuria', why: 'Table 8-5, odors: fish odor in trimethylaminuria.' },
      { cat: 'Odor', clue: 'Bitter almond scent', ans: 'Cyanide poisoning', why: 'Table 8-5, odors: bitter almond scent with cyanide poisoning.' },
      // Clothing
      { cat: 'Clothing', clue: 'Untied shoelaces', ans: 'Edema', why: 'Table 8-5, clothing: untied shoelaces in edema.' },
      { cat: 'Clothing', clue: 'Toe of the shoe cut out', ans: 'Chronic gout', why: 'Table 8-5, clothing: toe of shoe cut out in chronic gout.' },
      { cat: 'Clothing', clue: 'Neglect of clothing or color mismatch', ans: 'Dementia or delirium', why: 'Table 8-5, clothing: neglect of clothing or color mismatch in dementia or delirium.' },
      // Gait
      { cat: 'Gait', clue: 'Trunk leans dramatically to the side (“lateral lurch”) when bearing weight', ans: 'Painful hip (coxalgic gait)', why: 'The coxalgic gait: the trunk leans dramatically to the side when bearing weight on a painful hip.' },
      { cat: 'Gait', clue: 'Less dramatic lateral lean over the hip with a drop of the contralateral pelvis', ans: 'Weak hip abductor, the gluteus medius (Trendelenburg gait)', why: 'The Trendelenburg gait is a sign of weakness of the hip abductor, the gluteus medius.' },
      { cat: 'Gait', clue: 'Foot swings in a small semicircle with each step, with reduced arm swing on the same side', ans: 'Past hemiplegia (circumduction)', why: 'Circumduction of the foot with reduced arm swing on the same side suggests past hemiplegia.' },
      { cat: 'Gait', clue: 'Short, shuffling steps, forward flexion, hurrying up (festination), absent arm swing', ans: 'Parkinson’s disease', why: 'Table 8-5, gait: Parkinson’s features are short shuffling steps, forward flexion, festination, hesitancy in turning, absent arm swing, tremor.' },
      { cat: 'Gait', clue: 'Broad-based “stamping” gait, striking the foot down hard, worse at night', ans: 'Sensory ataxia (peripheral neuropathy or posterior column disease)', why: 'Table 8-5, gait: peripheral neuropathy or posterior column disease cause sensory ataxia with a broad-based stamping gait, worse at night when visual cues are diminished.' },
      { cat: 'Gait', clue: '“Scissor gait” with ankles extended, toes pointed in, circumduction', ans: 'Diplegia (cerebral palsy)', why: 'Table 8-5, gait: hemiplegic and diplegic gait have circumduction with each step; “scissor gait” with diplegia (cerebral palsy).' },
      // Hands
      { cat: 'Hands', clue: 'Splinter hemorrhages, Osler’s nodes, Janeway lesions', ans: 'Endocarditis', why: 'Table 8-5, hands (cardiac conditions): splinter hemorrhages, Osler’s nodes, Janeway lesions in endocarditis.' },
      { cat: 'Hands', clue: 'Palmar erythema, spider angioma, white nails, asterixis', ans: 'Liver dysfunction', why: 'Table 8-5, hands: liver dysfunction.' },
      { cat: 'Hands', clue: 'Moist, warm, tremulous extremities with onycholysis', ans: 'Hyperthyroidism', why: 'Table 8-5, hands (endocrine): hyperthyroidism.' },
      { cat: 'Hands', clue: 'Myotonic grip', ans: 'Myotonic dystrophy', why: 'Table 8-5, hands (neurologic): myotonic grip with myotonic dystrophy.' },
      { cat: 'Hands', clue: 'Wrist drop', ans: 'Radial palsy', why: 'Table 8-5, hands (neurologic): wrist drop of radial palsy.' },
      { cat: 'Hands', clue: 'Claw hand', ans: 'Ulnar nerve palsy', why: 'Table 8-5, hands (neurologic): claw hand of ulnar nerve palsy.' },
      { cat: 'Hands', clue: 'Heberden’s and Bouchard’s nodes', ans: 'Osteoarthritis', why: 'Table 8-5, hands (rheumatology): Heberden’s and Bouchard’s nodes in osteoarthritis.' },
      { cat: 'Hands', clue: 'Swan neck deformity, subluxation and ulnar deviation of the fingers', ans: 'Rheumatoid arthritis and other chronic inflammatory arthritis', why: 'Table 8-5, hands (rheumatology): swan neck deformity, subluxation and ulnar deviation in rheumatoid arthritis and other chronic inflammatory arthritis.' },
      { cat: 'Hands', clue: 'Single transverse palmar crease', ans: 'Down’s syndrome', why: 'Table 8-5, hands (congenital/developmental): single transverse palmar crease in Down’s syndrome.' },
      { cat: 'Hands', clue: '“Fingerization of the thumb”', ans: 'Holt-Oram syndrome (with atrial septal defect)', why: 'Table 8-5, hands (cardiac): fingerization of the thumb in Holt-Oram syndrome.' },
      { cat: 'Hands', clue: 'Koilonychia', ans: 'Iron deficiency anemia, but not exclusively', why: 'Table 8-5, hands: koilonychia is associated with iron deficiency anemia but not exclusively.' },
      // Faces
      { cat: 'Face', clue: 'Blue pigmentation around the malar region', ans: 'Amiodarone', why: 'Table 8-5, faces: blue pigmentation around the malar region with amiodarone.' },
      { cat: 'Face', clue: '“Hatchet face” from temporal and facial muscle wasting, baldness in males, cataracts', ans: 'Myotonic dystrophy', why: 'Table 8-5, faces: myotonic dystrophy.' },
      { cat: 'Face', clue: 'Mucosal neuromas on the lips and tongue with a marfanoid habitus', ans: 'Multiple endocrine neoplasia 2b (MEN2b)', why: 'Table 8-5, faces: MEN2b.' },
      // Neck, eyelids, skin, stature
      { cat: 'Neck', clue: 'Diffuse enlargement of the thyroid', ans: 'Goiter or Graves’ disease', why: 'Text: noting diffuse enlargement of the thyroid (in goiter or Graves’ disease) presents the opportunity to intervene.' },
      { cat: 'Eyelids', clue: 'Xanthelasma', ans: 'Hypercholesterolemia', why: 'Text: xanthelasma (hypercholesterolemia).' },
      { cat: 'Skin', clue: 'Acanthosis nigricans', ans: 'Insulin resistance', why: 'Text: acanthosis nigricans (in insulin resistance).' },
      { cat: 'Stature', clue: 'Tall stature, arm span–to–height ratio >1.05, pectus carinatum, high-arched palate', ans: 'Marfan syndrome (Marfanoid habitus)', why: 'Table 8-5, stature: tall stature in Marfan syndrome and Marfanoid habitus; features include pectus carinatum, high-arched or “gothic” palate and ASHR >1.05.' },
      { cat: 'Stature', clue: 'Short stature', ans: 'Growth hormone deficiency or Turner’s syndrome', why: 'Table 8-5, stature: short stature (growth hormone deficiency, Turner’s syndrome).' }
    ];
    const ROUND = 10;

    root.innerHTML = `
      <p class="w-note" style="margin:0 0 6px">Each clue comes from Table 8-5 or the chapter text on gait. Choose what it points to.</p>
      <div class="gl-body" aria-live="polite"></div>
      <div class="gl-foot"><span class="gl-score"></span><span><button type="button" class="btn gl-next" hidden>Next clue</button> <button type="button" class="btn gl-new">New round</button></span></div>`;
    const body = root.querySelector('.gl-body'), scoreEl = root.querySelector('.gl-score');
    const nextBtn = root.querySelector('.gl-next'), newBtn = root.querySelector('.gl-new');
    let deck = [], pos = 0, right = 0, answered = false;

    function startRound() {
      deck = shuffle(BANK).slice(0, ROUND);
      pos = 0; right = 0;
      show();
    }
    function options(item) {
      const same = shuffle(BANK.filter((b) => b.cat === item.cat && b.ans !== item.ans).map((b) => b.ans));
      const other = shuffle(BANK.filter((b) => b.cat !== item.cat && b.ans !== item.ans).map((b) => b.ans));
      const wrong = [];
      for (const a of same.concat(other)) { if (!wrong.includes(a) && wrong.length < 3) wrong.push(a); }
      return shuffle([item.ans].concat(wrong));
    }
    function show() {
      answered = false;
      nextBtn.hidden = true;
      if (pos >= deck.length) {
        body.innerHTML = `<div class="w-out"><span class="w-big">${right} / ${deck.length}</span><p style="margin:6px 0 0">Round complete. Developing this clinical gaze takes conscious practice and alertness; start a new round for different clues.</p></div>`;
        scoreEl.textContent = `Score ${right} / ${deck.length}`;
        return;
      }
      const it = deck[pos];
      body.innerHTML = `<span class="gl-cat">${esc(it.cat)}</span><p class="gl-clue">${esc(it.clue)}</p><div class="gl-opts"></div><div class="w-feedback" hidden></div>`;
      const box = body.querySelector('.gl-opts'), fb = body.querySelector('.w-feedback');
      options(it).forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = o;
        b.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const ok = o === it.ans;
          if (ok) right++;
          box.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.textContent === it.ans) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          fb.hidden = false; fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.innerHTML = `<b>${ok ? 'Yes.' : 'Not quite.'}</b> ${esc(it.ans)}. ${esc(it.why)}`;
          nextBtn.hidden = false; nextBtn.textContent = pos + 1 >= deck.length ? 'See score' : 'Next clue';
          nextBtn.focus();
          scoreEl.textContent = `Clue ${pos + 1} of ${deck.length} · score ${right}`;
        });
        box.append(b);
      });
      scoreEl.textContent = `Clue ${pos + 1} of ${deck.length} · score ${right}`;
    }
    nextBtn.addEventListener('click', () => { pos++; show(); });
    newBtn.addEventListener('click', startRound);
    startRound();
  })();
});
