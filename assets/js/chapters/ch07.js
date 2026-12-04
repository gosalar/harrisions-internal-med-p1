/* Chapter 7 — The Safety and Quality of Health Care: widgets */
P1.ready(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ------------------------------------------------------------------
     1. Swiss cheese simulator (Fig. 7-1)
     ------------------------------------------------------------------ */
  (function swiss() {
    const root = document.querySelector('#w-swiss .w-body');
    if (!root) return;

    // Slice geometry in viewBox units
    const TOP = 40, BOT = 220, RAY_Y = 130, HOLE_H = 18; // hole half-height
    const LAYERS = [
      { name: 'Layer 1', kind: 'a', label: 'Active failure', note: 'An error at the sharp end, e.g. a slip. Moves from day to day.' },
      { name: 'Layer 2', kind: 'l', label: 'Latent condition', note: 'Book example: the unit is unusually busy. Stays put until the system is fixed.' },
      { name: 'Layer 3', kind: 'a', label: 'Active failure', note: 'Another person’s momentary lapse. Moves from day to day.' },
      { name: 'Layer 4', kind: 'l', label: 'Latent condition', note: 'Book example: the floor happens to be wet. Stays put until the system is fixed.' }
    ];
    const state = LAYERS.map((L, i) => ({ pos: [60, 130, 185, 128][i], fixed: false }));
    const X = [150, 270, 390, 510], W = 46;

    root.insertAdjacentHTML('beforeend', `
      <div style="overflow-x:auto"><svg class="w-svg" viewBox="0 0 640 260" style="min-width:480px" role="img" aria-labelledby="sc-title sc-desc">
        <title id="sc-title">Swiss cheese model</title>
        <desc id="sc-desc">Four slices representing layers of defence. A hazard arrow enters from the left and stops at the first slice whose hole does not line up with it.</desc>
        <g class="sc-g"></g>
      </svg></div>
      <div class="w-out" aria-live="polite"><span class="sc-msg"></span></div>
      <div class="sc-layers"></div>
      <div class="sc-btns">
        <button type="button" class="btn" data-act="day">Another day (shuffle active failures)</button>
        <button type="button" class="btn primary" data-act="sim">Run 1,000 days</button>
        <button type="button" class="btn" data-act="reset">Reset</button>
      </div>
      <div class="sc-tally" aria-live="polite"></div>
      <p class="w-note">Toy model for intuition only. Each active-failure hole lands at random within its slice each day, and the accident counts come from that simple assumption. They are <b>not</b> data from the chapter.</p>
    `);
    const g = root.querySelector('.sc-g');
    const msg = root.querySelector('.sc-msg');
    const layersBox = root.querySelector('.sc-layers');
    const tally = root.querySelector('.sc-tally');

    // Static drawing
    const ray = svgEl('line', { class: 'sc-ray', x1: 40, y1: RAY_Y, x2: 40, y2: RAY_Y });
    const stop = svgEl('circle', { class: 'sc-stop', r: 7, cx: -50, cy: RAY_Y });
    const hz = svgEl('text', { x: 8, y: RAY_Y - 14, class: 'sc-lab' }); hz.textContent = 'Hazards';
    const loss = svgEl('text', { x: 632, y: RAY_Y - 14, 'text-anchor': 'end', class: 'sc-lab' }); loss.textContent = 'Losses';
    g.append(hz, loss);
    const holes = [];
    X.forEach((x, i) => {
      g.append(svgEl('rect', { class: 'sc-slice', x, y: TOP, width: W, height: BOT - TOP, rx: 8 }));
      const hole = svgEl('ellipse', { class: 'sc-hole ' + (LAYERS[i].kind === 'a' ? 'active' : 'latent'), cx: x + W / 2, cy: state[i].pos, rx: 15, ry: HOLE_H });
      holes.push(hole);
      g.append(hole);
      const t = svgEl('text', { x: x + W / 2, y: BOT + 18, 'text-anchor': 'middle', class: 'sc-small' });
      t.textContent = LAYERS[i].kind === 'a' ? 'active' : 'latent';
      g.append(t);
      const n = svgEl('text', { x: x + W / 2, y: TOP - 8, 'text-anchor': 'middle', class: 'sc-small' });
      n.textContent = 'Layer ' + (i + 1);
      g.append(n);
    });
    g.append(ray, stop);
    const lossMark = svgEl('text', { x: 632, y: RAY_Y + 26, 'text-anchor': 'end', class: 'sc-loss' });
    g.append(lossMark);

    // Controls per layer
    const sliders = [], fixBtns = [];
    LAYERS.forEach((L, i) => {
      const box = document.createElement('div');
      box.className = 'sc-layer';
      box.innerHTML = `<h5>${L.name}</h5><span class="kind ${L.kind}">${L.label}</span>
        <label class="w-note" for="sc-r${i}">Hole position</label>
        <input type="range" id="sc-r${i}" min="${TOP + HOLE_H}" max="${BOT - HOLE_H}" step="1" value="${state[i].pos}">
        <p class="w-note" style="margin:4px 0 0">${L.note}</p>`;
      const r = box.querySelector('input');
      r.addEventListener('input', () => { state[i].pos = +r.value; draw(); });
      sliders.push(r);
      if (L.kind === 'l') {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'w-chip'; b.style.marginTop = '8px';
        b.setAttribute('aria-pressed', 'false');
        b.textContent = 'Fix this latent condition';
        b.addEventListener('click', () => {
          state[i].fixed = !state[i].fixed;
          b.setAttribute('aria-pressed', String(state[i].fixed));
          b.textContent = state[i].fixed ? 'Fixed (click to undo)' : 'Fix this latent condition';
          r.disabled = state[i].fixed;
          draw();
        });
        box.append(b);
        fixBtns.push(b);
      }
      layersBox.append(box);
    });

    const passes = (i, pos) => !state[i].fixed && Math.abs(pos - RAY_Y) < HOLE_H;

    function draw() {
      let blockedAt = -1;
      for (let i = 0; i < LAYERS.length; i++) {
        holes[i].setAttribute('cy', state[i].pos);
        holes[i].classList.toggle('fixed', state[i].fixed);
        if (blockedAt < 0 && !passes(i, state[i].pos)) blockedAt = i;
      }
      const endX = blockedAt < 0 ? 600 : X[blockedAt];
      ray.setAttribute('x2', Math.max(40, endX));
      ray.classList.toggle('hit', blockedAt < 0);
      stop.setAttribute('cx', blockedAt < 0 ? -50 : X[blockedAt] - 2);
      lossMark.textContent = blockedAt < 0 ? 'Patient harmed' : '';
      if (blockedAt < 0) {
        msg.innerHTML = '<b>All the holes lined up: the hazard reached the patient.</b> No single person caused this. Several small failures happened to align on the same day, which is how systems theory says most accidents occur.';
      } else {
        const aligned = blockedAt;
        msg.innerHTML = `<b>Stopped at layer ${blockedAt + 1}.</b> ` +
          (aligned ? `The hazard got through ${aligned} layer${aligned > 1 ? 's' : ''}; this was a close call. ` : '') +
          (state[blockedAt].fixed ? 'The latent condition you fixed held. ' : '') +
          'A single intact defence is enough to stop it.';
      }
    }

    const rand = () => TOP + HOLE_H + Math.random() * (BOT - TOP - 2 * HOLE_H);
    function newDay() {
      LAYERS.forEach((L, i) => {
        if (L.kind === 'a') { state[i].pos = Math.round(rand()); sliders[i].value = state[i].pos; }
      });
      draw();
    }

    function simulate() {
      const N = 1000;
      let acc = 0;
      for (let d = 0; d < N; d++) {
        let ok = true;
        for (let i = 0; i < LAYERS.length && ok; i++) {
          const pos = LAYERS[i].kind === 'a' ? rand() : state[i].pos;
          if (!passes(i, pos)) ok = false;
        }
        if (ok) acc++;
      }
      const latentOpen = LAYERS.filter((L, i) => L.kind === 'l' && !state[i].fixed && passes(i, state[i].pos)).length;
      const latentFixed = state.filter((s) => s.fixed).length;
      let why;
      if (latentFixed) why = 'With a latent condition fixed, that layer is solid, so however often people slip, the hazard cannot get through. This is the payoff of designing systems that make errors less likely.';
      else if (latentOpen === 2) why = 'Both latent holes already sit on the hazard’s path, like a busy unit with a wet floor. Now only the active failures have to line up, so accidents occur far more often than when a latent layer is solid, even though staff make errors no more often than before.';
      else if (latentOpen === 1) why = 'Only one latent hole sits on the hazard’s path. The other latent layer still blocks it every day, so no accident can happen until that hole lines up too.';
      else why = 'The latent holes are off the hazard’s path. Try sliding both latent holes onto the line (the middle of the slice), then run again.';
      tally.innerHTML = `
        <div class="w-out"><div class="w-big">${acc}</div><div class="w-note">accidents in ${N} simulated days</div></div>
        <div class="w-out"><div class="w-big">${latentOpen}</div><div class="w-note">latent holes on the hazard’s path</div></div>
        <div class="w-out" style="grid-column:1/-1"><p style="margin:0">${why}</p></div>`;
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-act]');
      if (!b) return;
      if (b.dataset.act === 'day') newDay();
      if (b.dataset.act === 'sim') simulate();
      if (b.dataset.act === 'reset') {
        [60, 130, 185, 128].forEach((p, i) => { state[i].pos = p; state[i].fixed = false; sliders[i].value = p; sliders[i].disabled = false; });
        fixBtns.forEach((fb) => { fb.setAttribute('aria-pressed', 'false'); fb.textContent = 'Fix this latent condition'; });
        tally.innerHTML = '';
        draw();
      }
    });
    draw();
  })();

  /* ------------------------------------------------------------------
     2. Sorter: slip vs mistake; structure / process / outcome
     ------------------------------------------------------------------ */
  (function sorter() {
    const root = document.querySelector('#w-sort .w-body');
    if (!root) return;
    const ROUNDS = {
      sm: {
        title: 'Slip or mistake?',
        cats: ['Slip', 'Mistake'],
        items: [
          { t: 'Driving home from the hospital, you mean to stop for milk but find yourself pulling into your driveway, unsure how you got there.', c: 0, e: 'The chapter’s own everyday example of a <b>slip</b>: low-level, semiautomatic behaviour on autopilot.' },
          { t: 'A physician has to choose the dose of a medication she has never prescribed before, and chooses wrongly.', c: 1, e: 'A <b>mistake</b>: a higher-level error made while consciously deciding in an unfamiliar (nonstereotypic) situation. This is the chapter’s example.' },
          { t: 'You intend to write an order, but another action has to be finished first, and the order never gets written.', c: 0, e: 'A <b>slip</b>. The chapter gives this as a common slip in care delivery.' },
          { t: 'Paged partway through entering a set of orders, a resident never comes back to complete them.', c: 0, e: 'A <b>slip</b>. The intention was correct, but a routine action was left unfinished after an interruption. The chapter suggests minimising interruptions and tools that define their urgency.' },
          { t: 'Faced with a clinical situation he has never met before, a resident reasons through a management plan and picks the wrong one.', c: 1, e: 'A <b>mistake</b>. The error is in a conscious decision in a new situation. The chapter notes that the strategies used to prevent slips and mistakes are often different.' },
          { t: 'Signing a familiar order set for the hundredth time, a doctor ticks the line next to the one she meant, out of habit.', c: 0, e: 'A <b>slip</b>: a semiautomatic action going astray during a routine she knows well.' }
        ]
      },
      spo: {
        title: 'Structure, process or outcome?',
        cats: ['Structure', 'Process', 'Outcome'],
        items: [
          { t: 'Whether a hospital has a catheterization laboratory.', c: 0, e: '<b>Structure</b>: whether a characteristic is present in the setting (the chapter’s example).' },
          { t: 'The mortality rate in myocardial infarction.', c: 2, e: '<b>Outcome</b>: what happens to patients (the chapter’s example).' },
          { t: 'Whether aspirin was given to a patient with suspected myocardial infarction.', c: 1, e: '<b>Process</b>: how care was delivered (the chapter’s example).' },
          { t: 'Whether a clinic uses an electronic health record.', c: 0, e: '<b>Structure</b>: a characteristic of the setting.' },
          { t: 'Whether a Pap smear was performed at the recommended interval.', c: 1, e: '<b>Process</b>. The chapter also notes there is strong evidence that performing Pap smears improves outcomes in patients who develop cervical cancer.' },
          { t: 'The HbA1c level achieved by a clinic’s patients with diabetes.', c: 2, e: '<b>Outcome</b>. The chapter stresses that outcomes like this are much harder to improve than processes.' },
          { t: 'Whether HbA1c was measured in a patient with diabetes.', c: 1, e: '<b>Process</b>. The chapter contrasts this process with the HbA1c level, which is an outcome.' },
          { t: 'Whether the head of the bed is elevated for ventilated ICU patients.', c: 1, e: '<b>Process</b>: one element of the five-measure ventilator-associated pneumonia bundle.' },
          { t: 'Whether a hospital has implemented computerized physician order entry.', c: 0, e: '<b>Structure</b>. Over 95% of U.S. hospitals had implemented CPOE as of 2019.' },
          { t: 'The rate of catheter-associated bloodstream infection in an ICU.', c: 2, e: '<b>Outcome</b>: what happened to patients. Checklists have had a major impact on it.' }
        ]
      }
    };
    let round = 'sm', idx = 0, score = 0, answered = false;

    root.insertAdjacentHTML('beforeend', `
      <div class="w-choices" role="group" aria-label="Choose a round">
        <button type="button" data-round="sm" aria-pressed="true">Round 1 · Slip or mistake</button>
        <button type="button" data-round="spo" aria-pressed="false">Round 2 · Structure / process / outcome</button>
      </div>
      <div class="so-bar"><span class="so-prog"></span><span class="so-score"></span></div>
      <div class="so-item" aria-live="polite"></div>
      <div class="w-choices so-answers" role="group" aria-label="Your classification"></div>
      <div class="w-feedback" hidden aria-live="polite"></div>
      <div class="sc-btns" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button type="button" class="btn primary so-next" hidden>Next item →</button>
      </div>`);
    const itemEl = root.querySelector('.so-item');
    const ansEl = root.querySelector('.so-answers');
    const fb = root.querySelector('.w-feedback');
    const nextBtn = root.querySelector('.so-next');
    const prog = root.querySelector('.so-prog');
    const scoreEl = root.querySelector('.so-score');

    function render() {
      const R = ROUNDS[round];
      answered = false;
      fb.hidden = true;
      nextBtn.hidden = true;
      if (idx >= R.items.length) {
        itemEl.innerHTML = `<b>Round complete: ${score} / ${R.items.length}.</b> ` +
          (round === 'sm' ? 'Remember that slips and mistakes need different prevention strategies.' : 'Remember that good structure and process do not always produce a good outcome.');
        ansEl.innerHTML = '';
        prog.textContent = R.title;
        scoreEl.textContent = '';
        nextBtn.hidden = false;
        nextBtn.textContent = 'Play again';
        return;
      }
      nextBtn.textContent = 'Next item →';
      const it = R.items[idx];
      prog.textContent = `${R.title} · item ${idx + 1} of ${R.items.length}`;
      scoreEl.textContent = `Score ${score}`;
      itemEl.textContent = it.t;
      ansEl.innerHTML = R.cats.map((c, i) => `<button type="button" data-c="${i}" aria-pressed="false">${esc(c)}</button>`).join('');
    }

    ansEl.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-c]');
      if (!b || answered) return;
      answered = true;
      const it = ROUNDS[round].items[idx];
      const pick = +b.dataset.c;
      b.setAttribute('aria-pressed', 'true');
      const ok = pick === it.c;
      if (ok) score++;
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>Correct.</b> ' : `<b>Not quite. It is ${esc(ROUNDS[round].cats[it.c])}.</b> `) + it.e;
      scoreEl.textContent = `Score ${score}`;
      ansEl.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      nextBtn.hidden = false;
      nextBtn.focus();
    });
    nextBtn.addEventListener('click', () => {
      if (idx >= ROUNDS[round].items.length) { idx = 0; score = 0; } else idx++;
      render();
    });
    root.querySelector('[role="group"]').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-round]');
      if (!b) return;
      round = b.dataset.round; idx = 0; score = 0;
      root.querySelectorAll('button[data-round]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
    });
    render();
  })();

  /* ------------------------------------------------------------------
     3. PDCA wheel (Fig. 7-2)
     ------------------------------------------------------------------ */
  (function pdca() {
    const root = document.querySelector('#w-pdca .w-body');
    if (!root) return;
    const PH = [
      { k: 'p', name: 'Plan', book: 'Planning is undertaken and <b>several potential improvement strategies are identified</b>.', ex: 'Define the process to improve: the time from a diagnosis of pneumonia to the first antibiotic dose. Map the steps and list several candidate changes that might shorten it.' },
      { k: 'd', name: 'Do', book: 'The strategies are <b>tried out in small “tests of change.”</b>', ex: 'Try one or two of the candidate changes on a small scale, such as one unit or one week, rather than redesigning the whole hospital at once.' },
      { k: 'c', name: 'Check', book: '<b>Measure whether the strategies appeared to make a difference.</b> Statistical tools such as <b>control charts</b> are often used to see whether progress is being made.', ex: 'Track the diagnosis-to-antibiotic interval before and after the change, for example on a control chart, to tell a real shift from ordinary variation.' },
      { k: 'a', name: 'Act', book: '<b>Act on the results:</b> adopt or abandon the strategies based on what was found.', ex: 'Keep the changes that shortened the interval, drop those that did not, and start the next cycle. This is continuous quality improvement: small changes, made over and over.' }
    ];
    let cur = 0, cycle = 1;
    const cx = 160, cy = 160, R1 = 130, R0 = 72;
    const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    // Plan at top-right, then clockwise: Do bottom-right, Check bottom-left, Act top-left
    const startAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    root.insertAdjacentHTML('beforeend', `
      <div class="w-grid">
        <svg class="w-svg" viewBox="0 0 320 320" style="max-width:340px;margin:auto" aria-label="Plan-Do-Check-Act cycle; choose a phase"></svg>
        <div class="pd-panel w-out" aria-live="polite"></div>
      </div>
      <div class="sc-btns" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button type="button" class="btn primary pd-next">Next step ↻</button>
      </div>`);
    const svg = root.querySelector('svg');
    const panel = root.querySelector('.pd-panel');
    const segs = [], labels = [];
    PH.forEach((p, i) => {
      const a0 = startAngles[i] + 0.03, a1 = startAngles[i] + Math.PI / 2 - 0.03;
      const [x0, y0] = pt(R1, a0), [x1, y1] = pt(R1, a1), [x2, y2] = pt(R0, a1), [x3, y3] = pt(R0, a0);
      const grp = svgEl('g', { role: 'button', tabindex: '0', 'aria-label': p.name });
      const path = svgEl('path', { class: 'pd-seg ' + p.k, d: `M${x0},${y0} A${R1},${R1} 0 0 1 ${x1},${y1} L${x2},${y2} A${R0},${R0} 0 0 0 ${x3},${y3} Z` });
      const am = (a0 + a1) / 2, [tx, ty] = pt((R0 + R1) / 2, am);
      const t = svgEl('text', { class: 'pd-txt', x: tx, y: ty + 6, 'text-anchor': 'middle' });
      t.textContent = p.name;
      grp.append(path, t);
      grp.addEventListener('click', () => { cur = i; render(); });
      grp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cur = i; render(); } });
      svg.append(grp);
      segs.push(path); labels.push(t);
    });
    const mid = svgEl('text', { class: 'pd-mid', x: cx, y: cy + 5, 'text-anchor': 'middle' });
    svg.append(mid);

    function render() {
      segs.forEach((s, i) => s.classList.toggle('on', i === cur));
      labels.forEach((s, i) => s.classList.toggle('on', i === cur));
      mid.textContent = 'Cycle ' + cycle;
      const p = PH[cur];
      panel.innerHTML = `<h5>${p.name}</h5><p><b>Chapter:</b> ${p.book}</p><p class="w-note"><b>Worked illustration (pneumonia → antibiotics):</b> ${esc(p.ex)}</p>`;
    }
    root.querySelector('.pd-next').addEventListener('click', () => {
      cur = (cur + 1) % 4;
      if (cur === 0) cycle++;
      render();
    });
    render();
  })();

  /* ------------------------------------------------------------------
     4. Chronic Care Model explorer (Fig. 7-3)
     ------------------------------------------------------------------ */
  (function ccm() {
    const root = document.querySelector('#w-ccm .w-body');
    if (!root) return;
    const N = [
      { id: 'comm', x: 10, y: 10, w: 140, h: 46, lines: ['Community', 'resources & policies'], t: 'Community', d: 'One of the two domains the model draws on: the community’s <b>resources and policies</b>. In the figure, <b>self-management support</b> sits under it.' },
      { id: 'hs', x: 170, y: 10, w: 270, h: 46, lines: ['Health system', 'organization of health care'], t: 'Health system', d: 'The second domain: how health care is <b>organised</b>. In the figure, delivery system design, decision support and clinical information systems sit under it.' },
      { id: 'sms', x: 10, y: 74, w: 140, h: 40, lines: ['Self-management', 'support'], t: 'Self-management support', d: 'One of the strategies the model says must be combined (with delivery system design, decision support and information systems). The model also requires that care <b>closely involve and engage the patient</b>.' },
      { id: 'dsd', x: 170, y: 74, w: 84, h: 40, lines: ['Delivery', 'system design'], t: 'Delivery system design', d: 'One of the strategies the model says must be combined. The model also holds that its strategies must be delivered by a <b>practice team of several providers, not just a physician</b>.' },
      { id: 'ds', x: 263, y: 74, w: 84, h: 40, lines: ['Decision', 'support'], t: 'Decision support', d: 'One of the four strategy types. Elsewhere the chapter shows clinical decision support at work in CPOE, for example suggesting doses tailored to renal function and age.' },
      { id: 'cis', x: 356, y: 74, w: 84, h: 40, lines: ['Clinical info', 'systems'], t: 'Clinical information systems', d: 'The model lists <b>information systems</b> among the strategies needed.' },
      { id: 'pt', x: 10, y: 150, w: 130, h: 52, ell: true, lines: ['Informed,', 'activated patient'], t: 'Informed, activated patient', d: 'The model insists that high-quality chronic care must <b>closely involve and engage the patient</b>. The chapter’s conclusions likewise call for <b>patients to be more involved in their own care</b>.' },
      { id: 'pi', x: 160, y: 156, w: 130, h: 40, lines: ['Productive', 'interactions'], t: 'Productive interactions', d: 'The model’s engine: productive interactions between the informed, activated patient and the prepared, proactive practice team.' },
      { id: 'team', x: 310, y: 150, w: 130, h: 52, ell: true, lines: ['Prepared, proactive', 'practice team'], t: 'Prepared, proactive practice team', d: '<b>Team care is essential.</b> The strategies must be delivered by a practice team of several providers, not just a physician.' },
      { id: 'out', x: 150, y: 228, w: 150, h: 40, ell: true, lines: ['Improved', 'outcomes'], t: 'Improved outcomes', d: 'The goal. In the diabetes meta-analysis the endpoint was the <b>HbA1c level</b>, an outcome, which is generally much harder to improve than a process (such as whether HbA1c was measured). A variety of strategies worked; team changes and a case manager worked best.' }
    ];
    root.insertAdjacentHTML('beforeend', `
      <div class="w-grid">
        <div style="overflow-x:auto"><svg class="w-svg" viewBox="0 0 450 280" style="min-width:420px" aria-label="Chronic Care Model; choose an element"></svg></div>
        <div class="cc-panel w-out" aria-live="polite"><p class="w-note" style="margin:0">Choose an element of the model.</p></div>
      </div>`);
    const svg = root.querySelector('svg');
    const panel = root.querySelector('.cc-panel');
    // arrows
    const defs = svgEl('defs');
    const mk = svgEl('marker', { id: 'cc-ah', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
    mk.append(svgEl('path', { d: 'M0,0 L10,5 L0,10 Z', class: 'cc-head' }));
    defs.append(mk);
    svg.append(defs);
    [['M80,116 L80,148'], ['M300,116 C300,135 375,130 375,148'], ['M142,176 L158,176', true], ['M292,176 L308,176', true], ['M225,198 L225,226']].forEach(([d, both]) => {
      const a = svgEl('path', { d, class: 'cc-arrow', 'marker-end': 'url(#cc-ah)' });
      if (both) a.setAttribute('marker-start', 'url(#cc-ah)');
      svg.append(a);
    });
    const nodes = [];
    N.forEach((n) => {
      const g = svgEl('g', { class: 'cc-node', role: 'button', tabindex: '0', 'aria-label': n.t });
      g.append(n.ell
        ? svgEl('ellipse', { cx: n.x + n.w / 2, cy: n.y + n.h / 2, rx: n.w / 2, ry: n.h / 2 })
        : svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 8 }));
      n.lines.forEach((ln, j) => {
        const t = svgEl('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + (j - (n.lines.length - 1) / 2) * 15 + 4, 'text-anchor': 'middle' });
        t.textContent = ln;
        g.append(t);
      });
      const pick = () => {
        nodes.forEach((x) => x.classList.toggle('on', x === g));
        panel.innerHTML = `<h5>${esc(n.t)}</h5><p style="margin:0">${n.d}</p>`;
      };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      svg.append(g);
      nodes.push(g);
    });
  })();
});
