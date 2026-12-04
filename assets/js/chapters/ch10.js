/* Chapter 10 · Diagnosis: Reducing Errors and Improving Quality — widgets */
P1.ready(() => {
  'use strict';
  const { h } = P1;
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };
  const shuffle = (a) => {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };

  /* ------------------------------------------------ 1. Venn diagram explorer */
  (function venn() {
    const root = document.querySelector('#w-venn .w-body');
    if (!root) return;
    // Geometry traced from Fig. 10-1 (594 × 435 artwork)
    const C = {
      P: { cx: 368, cy: 190, rx: 215, ry: 185, cls: 'c-proc', name: 'Diagnostic process failure' },
      D: { cx: 148, cy: 300, rx: 136, ry: 126, cls: 'c-dx', name: 'Delayed, missed or wrong diagnosis' },
      H: { cx: 126, cy: 150, rx: 88, ry: 74, cls: 'c-harm', name: 'Adverse outcome' }
    };
    const inside = (c, x, y) => ((x - c.cx) / c.rx) ** 2 + ((y - c.cy) / c.ry) ** 2 <= 1;
    const REG = [
      { id: 'P', mk: [470, 280], title: 'Process failure only',
        text: 'Something went wrong in the diagnostic process (an important history question not asked, an exam sign overlooked, a lab specimen switched between two patients, an x-ray not followed up), yet the diagnosis was right and the patient was not harmed. The chapter notes this is the <b>usual</b> result of a process failure: most do not lead to a wrong diagnosis or harm.' },
      { id: 'D', mk: [95, 350], title: 'Wrong diagnosis only',
        text: 'The patient was <b>misdiagnosed but unharmed</b>, and no identifiable error can be found in the care they received.' },
      { id: 'H', mk: [82, 122], title: 'Adverse outcome only',
        text: 'The patient had a bad outcome, but there was neither a diagnostic process failure nor a delayed, missed or wrong diagnosis. (The chapter shows this region in the figure but does not discuss it further.)' },
      { id: 'PD', mk: [240, 300], title: 'Process failure + wrong/delayed diagnosis, no harm',
        text: 'A process failure contributed to a delayed, missed or wrong diagnosis, but the patient escaped harm. Such cases are still worth learning from: the NAM recommends ways to <b>identify, learn from and reduce diagnostic errors and near misses</b> (Table 10-1, recommendations 4 and 6).' },
      { id: 'PH', mk: [192, 104], title: 'Process failure + harm, diagnosis not wrong',
        text: 'Something went wrong in the process and the patient had an adverse outcome, but the diagnosis itself was not delayed, missed or wrong. This overlap lies outside the “wrong diagnosis” circle. (The chapter does not discuss this region separately.)' },
      { id: 'DH', mk: [92, 200], title: 'Wrong diagnosis + harm, no identifiable process failure',
        text: 'The diagnosis was delayed, missed or wrong and the patient was harmed, but no specific process failure can be identified.' },
      { id: 'PDH', mk: [176, 196], title: 'All three: the greatest concern',
        text: 'A process failure led to a delayed, missed or wrong diagnosis <b>and</b> the patient was harmed. This intersection is the chapter’s greatest concern: conservative estimates suggest <b>40,000–80,000 patients die each year in U.S. hospitals alone</b> from diagnostic errors.' }
    ];
    const regionAt = (x, y) => {
      const key = ['P', 'D', 'H'].filter((k) => inside(C[k], x, y)).join('');
      return REG.find((r) => r.id === key) || null;
    };

    const svg = sv('svg', { viewBox: '0 0 594 435', class: 'w-svg', role: 'img', 'aria-label': 'Interactive Venn diagram of diagnostic process failures, delayed, missed or wrong diagnosis, and adverse outcomes' });
    const defs = sv('defs');
    for (const [k, c] of Object.entries(C)) {
      const cp = sv('clipPath', { id: 'v10-clip-' + k });
      cp.appendChild(sv('ellipse', { cx: c.cx, cy: c.cy, rx: c.rx, ry: c.ry }));
      defs.appendChild(cp);
    }
    svg.appendChild(defs);
    const hlLayer = sv('g');
    svg.appendChild(hlLayer);
    for (const c of Object.values(C)) svg.appendChild(sv('ellipse', { cx: c.cx, cy: c.cy, rx: c.rx, ry: c.ry, class: c.cls }));
    const addText = (x, y, lines) => {
      const t = sv('text', { x, y, class: 'lab', 'text-anchor': 'middle' });
      lines.forEach((ln, i) => { const ts = sv('tspan', { x, dy: i ? '1.15em' : 0 }); ts.textContent = ln; t.appendChild(ts); });
      t.style.pointerEvents = 'none';
      svg.appendChild(t);
    };
    addText(430, 150, ['Diagnostic', 'Process', 'Failures']);
    addText(150, 395, ['Delayed, Missed,', 'or Wrong Diagnosis']);
    addText(80, 70, ['Adverse', 'Outcomes']);
    const mkEls = {};
    REG.forEach((r, i) => {
      const g = sv('g', { class: 'mk' });
      g.appendChild(sv('circle', { cx: r.mk[0], cy: r.mk[1], r: 14 }));
      const t = sv('text', { x: r.mk[0], y: r.mk[1] }); t.textContent = String(i + 1);
      g.appendChild(t);
      svg.appendChild(g);
      mkEls[r.id] = g;
    });

    const drawHighlight = (r) => {
      while (hlLayer.firstChild) hlLayer.removeChild(hlLayer.firstChild);
      if (!r) return;
      const incl = r.id.split('');
      const excl = ['P', 'D', 'H'].filter((k) => !incl.includes(k));
      // mask removes excluded circles; nested clip-paths intersect included circles
      const maskId = 'v10-mask-' + r.id;
      let mask = svg.querySelector('#' + maskId);
      if (!mask) {
        mask = sv('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 594, height: 435 });
        mask.appendChild(sv('rect', { x: 0, y: 0, width: 594, height: 435, fill: '#fff' }));
        excl.forEach((k) => { const c = C[k]; mask.appendChild(sv('ellipse', { cx: c.cx, cy: c.cy, rx: c.rx, ry: c.ry, fill: '#000' })); });
        defs.appendChild(mask);
      }
      let node = sv('rect', { x: 0, y: 0, width: 594, height: 435, class: 'hl' });
      incl.forEach((k) => { const g = sv('g', { 'clip-path': `url(#v10-clip-${k})` }); g.appendChild(node); node = g; });
      const outer = sv('g', { mask: `url(#${maskId})` });
      outer.appendChild(node);
      hlLayer.appendChild(outer);
    };

    const panel = h('div', { class: 'w-out venn-panel', 'aria-live': 'polite' });
    const btns = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Regions of the diagram' });
    const btnEls = {};
    REG.forEach((r, i) => {
      const b = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => select(r) }, `${i + 1}. ${r.title}`);
      btnEls[r.id] = b; btns.appendChild(b);
    });
    const tag = (on, label) => h('span', { class: on ? 'y' : 'n' }, (on ? '✓ ' : '✗ ') + label);

    function select(r) {
      REG.forEach((x) => { btnEls[x.id].setAttribute('aria-pressed', String(x === r)); mkEls[x.id].classList.toggle('on', x === r); });
      drawHighlight(r);
      panel.innerHTML = '';
      if (!r) { panel.appendChild(h('p', { class: 'w-note' }, 'Tap any region of the diagram, or a numbered button.')); return; }
      panel.append(
        h('h5', {}, r.title),
        h('div', { class: 'venn-tags' }, tag(r.id.includes('P'), 'Process failure'), tag(r.id.includes('D'), 'Wrong / delayed diagnosis'), tag(r.id.includes('H'), 'Adverse outcome')),
        h('p', { html: r.text })
      );
    }

    svg.addEventListener('click', (e) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const m = svg.getScreenCTM(); if (!m) return;
      const p = pt.matrixTransform(m.inverse());
      const r = regionAt(p.x, p.y);
      if (r) select(r);
    });

    const left = h('div'); left.appendChild(svg);
    const right = h('div', {}, btns, panel);
    root.appendChild(h('div', { class: 'venn-wrap' }, left, right));
    select(REG[6]);
  })();

  /* ------------------------------------------------ shared quiz-runner for bias + pitfall */
  function runner(rootSel, items, allOptions, nOpts, label) {
    const root = document.querySelector(rootSel);
    if (!root) return;
    let order = shuffle(items), idx = 0, score = 0, answered = 0;
    const top = h('div', { class: label + '-top' });
    const vig = h('p', { class: label + '-vig' });
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Answer options' });
    const fb = h('div', { class: 'w-feedback', hidden: true, 'aria-live': 'polite' });
    const next = h('button', { type: 'button', class: 'btn primary', onclick: () => { idx++; render(); } }, 'Next case →');
    const restart = h('button', { type: 'button', class: 'btn', onclick: () => { order = shuffle(items); idx = 0; score = 0; answered = 0; render(); } }, 'Restart');
    const nav = h('div', { class: 'nav' }, next, restart);
    root.append(top, vig, choices, fb, nav);

    function render() {
      choices.innerHTML = ''; fb.hidden = true; fb.className = 'w-feedback';
      if (idx >= order.length) {
        top.innerHTML = '';
        vig.innerHTML = `<b>Finished:</b> ${score} of ${order.length} correct on first try.`;
        next.hidden = true;
        return;
      }
      next.hidden = false; next.disabled = true;
      const it = order[idx];
      const pct = Math.round((idx / order.length) * 100);
      top.innerHTML = '';
      top.append(h('span', {}, `Case ${idx + 1} of ${order.length}`), h('span', {}, `Score ${score}/${answered}`), h('div', { class: 'meter', 'aria-hidden': 'true' }, h('i', { style: `width:${pct}%` })));
      vig.innerHTML = it.v;
      const distract = shuffle(allOptions.filter((o) => o !== it.a)).slice(0, nOpts - 1);
      const opts = shuffle([it.a, ...distract]);
      let first = true;
      opts.forEach((o) => {
        const b = h('button', { type: 'button', 'aria-pressed': 'false' }, o);
        b.addEventListener('click', () => {
          const ok = o === it.a;
          if (first) { answered++; if (ok) score++; first = false; }
          b.classList.add(ok ? 'right' : 'wrong'); b.setAttribute('aria-pressed', 'true');
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.innerHTML = (ok ? '<b>Correct.</b> ' : '<b>Not quite. Try again.</b> ') + (ok ? it.why : '');
          if (ok) {
            [...choices.children].forEach((c) => { c.disabled = true; });
            next.disabled = false;
            top.children[1].textContent = `Score ${score}/${answered}`;
            next.focus();
          } else b.disabled = true;
        });
        choices.appendChild(b);
      });
    }
    render();
  }

  /* ------------------------------------------------ 2. Name that bias */
  const BIASES = ['Premature closure', 'Anchoring', 'Confirmation bias', 'Search satisficing', 'Availability bias', 'Base-rate neglect', 'Knowledge deficit', 'Framing bias', 'Social/demographic/stereotype bias'];
  const BIAS_ITEMS = [
    { a: 'Premature closure', v: 'The emergency department note gives a working diagnosis. The admitting team copies it forward as the final diagnosis and stops evaluating, although nothing has yet confirmed it.',
      why: 'Accepting a diagnosis <b>before it has been fully verified</b> is premature closure. The chapter’s first patient question, “What else might this be?”, forces a differential diagnosis.' },
    { a: 'Anchoring', v: 'In the first minute of the visit the clinician fixes on the first symptom the patient mentions. Later details point elsewhere, but the clinician’s thinking never moves from that starting point.',
      why: 'Anchoring is fixing on one symptom or piece of information <b>early</b> and then <b>failing to adjust</b> as new information arrives.' },
    { a: 'Confirmation bias', v: 'Already convinced the patient has depression, the clinician asks only questions whose answers would support it and never the ones that could refute it. (Table 10-5 notes bipolar disorder is often misdiagnosed as depression.)',
      why: 'Seeking <b>confirming</b> rather than <b>disconfirming</b> evidence is confirmation bias. The chapter’s question “What doesn’t fit?” makes sure unexplained abnormal findings are not dismissed.' },
    { a: 'Search satisficing', v: 'A chest film shows one finding that could explain the symptoms. Satisfied, the clinician stops reviewing the film and does not look for anything else.',
      why: 'Calling off the search once a presumed explanation turns up, without looking for <b>additional findings or diagnoses</b>, is search satisficing.' },
    { a: 'Availability bias', v: 'Last week the team saw a dramatic, memorable case. Now every patient with vaguely similar symptoms gets that diagnosis at the top of the list.',
      why: 'Giving too much weight to diagnoses that <b>come readily to mind</b> (e.g., a <b>recent dramatic case</b>) is availability bias.' },
    { a: 'Base-rate neglect', v: 'A screening test with a 5% false-positive rate is used in a population where the disease is rare. A positive result is reported to the patient as proof they have the disease.',
      why: 'This is the chapter’s own example of base-rate neglect: <b>ignoring prevalence</b> when interpreting a positive test in a low-prevalence population.' },
    { a: 'Knowledge deficit', v: 'A patient has apathetic hyperthyroidism. The clinician has never learned about this presentation and does not realize that they do not know it.',
      why: 'A <b>knowledge deficit on the provider’s part, with lack of awareness of it</b>. (Apathetic hyperthyroidism appears in Table 10-5 as an atypical presentation.)' },
    { a: 'Framing bias', v: 'The referral letter describes the patient as “a frequent attender with health anxiety.” The consultant’s whole assessment is coloured by that one phrase.',
      why: 'Judgment overly influenced by <b>how the problem was presented</b> (the words, setting or situation) is framing bias.' },
    { a: 'Social/demographic/stereotype bias', v: 'A clinician’s assessment of a patient’s symptoms is shaped by personal beliefs about the patient’s gender, race or sexual identity rather than by the clinical findings.',
      why: 'Biases from <b>personal or cultural beliefs</b> about women, historically marginalized populations, people with differing sexual identities or other groups can <b>distort diagnostic assessment</b>.' }
  ];
  runner('#w-bias .w-body', BIAS_ITEMS, BIASES, 4, 'bias');

  /* ------------------------------------------------ 3. Pitfall spotter */
  const PITFALLS = [
    'Disease A mistaken for disease B',
    'Misinterpretation of test result(s)',
    'Failure to recognize atypical presentation',
    'Failure to assess urgency of diagnosis',
    'Intermittent symptoms or misleading evolution',
    'Masking by empiric treatment',
    'Chronic disease/comorbidity presumed to explain new symptoms',
    'Rare diagnosis: failure to consider or know',
    'Drug or environmental factor overlooked',
    'Failure to appreciate risk factors',
    'Limitations of the physical exam'
  ];
  const PF_ITEMS = [
    { a: 'Misinterpretation of test result(s)', v: 'A woman with a palpable breast lump has a normal mammogram and is told cancer has been “ruled out.”',
      why: 'A false-negative result, with the test’s limitations not recognized. Any unexplained palpable mass needs further assessment, including testing and biopsy where warranted.' },
    { a: 'Misinterpretation of test result(s)', v: 'A patient’s COVID-19 test, taken very early in the illness, is negative, and COVID-19 is crossed off the list.',
      why: 'Table 10-5: a negative COVID-19 test early or late in the course is an example of misreading a result without recognizing the test’s limits.' },
    { a: 'Disease A mistaken for disease B', v: 'A patient with severe chest pain is treated for acute myocardial infarction; the actual diagnosis is aortic dissection.',
      why: 'Some diseases are often mistaken for each other. Aortic dissection misdiagnosed as acute MI is the chapter’s first example.' },
    { a: 'Failure to recognize atypical presentation', v: 'An elderly patient with infection is not febrile (actually slightly hypothermic), so sepsis is not considered.',
      why: 'Sepsis in an elderly patient who is afebrile or hypothermic is the chapter’s example of an atypical presentation.' },
    { a: 'Failure to assess urgency of diagnosis', v: 'A tension pneumothorax is recognized, but its urgency is underestimated and definitive management is delayed.',
      why: 'Failing to appreciate the urgency of the situation delays a critical diagnosis. Examples: compartment syndrome, pericardial tamponade, tension pneumothorax.' },
    { a: 'Intermittent symptoms or misleading evolution', v: 'A patient reports episodes of palpitations; the ECG in clinic is normal, so the complaint is dismissed.',
      why: 'Intermittent symptoms dismissed because findings were normal when first seen. Paroxysmal arrhythmias are the chapter’s example (also the lucid interval of epidural hematoma, and Bruns’ syndrome).' },
    { a: 'Intermittent symptoms or misleading evolution', v: 'After head trauma a patient with a traumatic epidural hematoma is seen during a “lucid interval”, looks well, and is sent home on the strength of normal initial findings.',
      why: 'The “lucid interval” of traumatic epidural hematoma is a classic misleading evolution in Table 10-5.' },
    { a: 'Masking by empiric treatment', v: 'Uncertain of the diagnosis, the clinician starts steroids and pain medication; the patient feels better for a while, and a serious underlying diagnosis goes unrecognized.',
      why: 'Empiric steroids, PPIs, antibiotics or pain medication can mask a serious diagnosis. Table 10-3 urges conservative drug use for this reason.' },
    { a: 'Chronic disease/comorbidity presumed to explain new symptoms', v: 'A patient with dementia becomes more confused after a new medication is started; the change is put down to “progression of the dementia.”',
      why: 'A mental status change caused by infection or medication, misattributed to underlying dementia, is the chapter’s example, especially in medically complex patients.' },
    { a: 'Chronic disease/comorbidity presumed to explain new symptoms', v: 'A patient with chronic rheumatoid arthritis develops signs of a septic joint; they are put down to the arthritis.',
      why: 'Signs of a septic joint misattributed to chronic rheumatoid arthritis is a Table 10-5 example.' },
    { a: 'Drug or environmental factor overlooked', v: 'A patient develops a ventricular arrhythmia; nobody reviews the medication list, which includes a QT-prolonging drug.',
      why: 'An underlying drug cause not sought. Ventricular arrhythmia related to a QT-prolonging drug is the chapter’s example.' },
    { a: 'Drug or environmental factor overlooked', v: 'A patient recently treated with a quinolone ruptures an Achilles tendon; the drug link is never considered.',
      why: 'Achilles tendon rupture related to a quinolone is the chapter’s second drug example.' },
    { a: 'Failure to appreciate risk factors', v: 'A patient’s diagnostic evaluation and screening plan are worked out without anyone asking about family history; a parent had colorectal cancer.',
      why: 'A family history of breast or colorectal cancer that is not asked about and/or not weighed in evaluation or screening.' },
    { a: 'Limitations of the physical exam', v: 'A swollen leg is judged not to be a deep vein thrombosis because there is no tenderness.',
      why: 'Overweighing the absence of tenderness or swelling in DVT is the chapter’s example of overtrusting the physical exam.' },
    { a: 'Limitations of the physical exam', v: 'During a video visit for fatigue, the clinician does not notice a pill-rolling tremor.',
      why: 'With more telemedicine, the physical exam may be limited or missed entirely. A pill-rolling tremor missed on a telemedicine visit is the example.' },
    { a: 'Rare diagnosis: failure to consider or know', v: 'An uncommon but urgent and treatable condition is never put on the differential because the clinician did not think of it.',
      why: 'Rare diagnoses are, by definition, rare, but still warrant consideration, especially if urgent or treatable.' }
  ];
  runner('#w-pitfall .w-body', PF_ITEMS, PITFALLS, 4, 'pf');

  /* ------------------------------------------------ 4. Six questions pocket card */
  (function questions() {
    const root = document.querySelector('#w-questions');
    if (!root) return;
    const boxes = [...root.querySelectorAll('input[type="checkbox"]')];
    const status = root.querySelector('#w-questions-status');
    const upd = () => {
      const n = boxes.filter((b) => b.checked).length;
      status.textContent = n === boxes.length
        ? 'All six asked. That covers reliability, timeliness and the system around the patient.'
        : `${n} of ${boxes.length} questions asked.`;
    };
    boxes.forEach((b) => b.addEventListener('change', upd));
  })();
});
