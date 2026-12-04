/* Chapter 13 (page 1 of 3) — Foundations, communication & planning.
   Widgets: #w-sod (Figure 13-1 explorer), #w-assess (assessment-domain sorter),
   #w-spikes (P-SPIKES role-play, Table 13-2), #w-acp (Table 13-3 step sorter).
   All content comes from Harrison's 22e Chapter 13. Figure 13-1 values were read from the printed graph (approximate). */
P1.ready(() => {
  'use strict';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  /* ------------------------------------------------ 1. Figure 13-1 explorer */
  (function siteOfDeath() {
    const root = document.querySelector('#w-sod .w-body');
    if (!root) return;
    const Y0 = 1999, Y1 = 2019, N = Y1 - Y0;
    const S = [
      { id: 'home', name: 'Decedent’s home', color: 'var(--accent)', shape: 'sq',
        v: [38.1, 38.5, 38.4, 38.5, 38.9, 39.2, 39.2, 39.0, 38.7, 38.1, 38.5, 39.9, 40.1, 40.8, 41.6, 41.8, 42.3, 42.4, 42.7, 43.1, 42.9] },
      { id: 'inp', name: 'Inpatient', color: 'var(--coral)', shape: 'ci',
        v: [36.7, 35.9, 35.6, 35.0, 34.4, 33.3, 32.7, 32.3, 31.7, 30.3, 28.5, 28.1, 27.5, 26.4, 25.4, 25.1, 24.7, 24.7, 24.5, 24.3, 24.6] },
      { id: 'hos', name: 'Hospice facility', color: 'var(--gold)', shape: 'tr',
        v: [null, null, null, null, 0.5, 1.0, 2.9, 4.0, 5.2, 6.5, 6.9, 8.5, 9.5, 10.9, 10.9, 12.9, 13.9, 14.1, 14.2, 14.1, 14.1] }
    ];
    const show = { home: true, inp: true, hos: true };
    let year = Y1;

    const VW = 480, VH = 300, L = 46, R = 12, T = 12, B = 36;
    const PW = Math.max(0, VW - L - R), PH = Math.max(0, VH - T - B);
    const X = (i) => L + (PW * i) / N;
    const Yp = (v) => T + PH - (PH * v) / 50;
    const f1 = (v) => v.toFixed(1);

    root.insertAdjacentHTML('beforeend',
      '<div class="sod-legend" role="group" aria-label="Show or hide lines"></div>' +
      '<div class="w-row"><label for="sod-year">Year</label><output id="sod-out" for="sod-year"></output>' +
      '<input type="range" id="sod-year" min="' + Y0 + '" max="' + Y1 + '" step="1" value="' + year + '"></div>' +
      '<svg class="w-svg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="Line chart of cancer decedents by site of death, 1999 to 2019. Drag or tap to choose a year."></svg>' +
      '<div class="sod-read" aria-live="polite"></div>' +
      '<p class="sod-line"></p>');
    const legend = root.querySelector('.sod-legend');
    const slider = root.querySelector('#sod-year');
    const out = root.querySelector('#sod-out');
    const svg = root.querySelector('svg');
    const read = root.querySelector('.sod-read');
    const line = root.querySelector('.sod-line');

    S.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'true');
      b.innerHTML = '<i style="background:' + s.color + '"></i>' + esc(s.name);
      b.addEventListener('click', () => { show[s.id] = !show[s.id]; b.setAttribute('aria-pressed', String(show[s.id])); draw(); });
      legend.appendChild(b);
    });

    function marker(s, x, y, r) {
      if (s.shape === 'sq') return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '" fill="' + s.color + '"/>';
      if (s.shape === 'tr') return '<polygon points="' + x + ',' + (y - r - 1) + ' ' + (x - r - 1) + ',' + (y + r) + ' ' + (x + r + 1) + ',' + (y + r) + '" fill="' + s.color + '"/>';
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + s.color + '"/>';
    }

    function draw() {
      const i = year - Y0;
      let g = '';
      for (let v = 0; v <= 50; v += 10) {
        g += '<line x1="' + L + '" x2="' + (L + PW) + '" y1="' + Yp(v) + '" y2="' + Yp(v) + '" stroke="var(--line)" stroke-width="1"/>' +
          '<text x="' + (L - 6) + '" y="' + (Yp(v) + 4) + '" text-anchor="end" font-size="15">' + v + '</text>';
      }
      [0, 10, 20].forEach((k) => { g += '<text x="' + X(k) + '" y="' + (VH - 10) + '" text-anchor="' + (k === 20 ? 'end' : 'middle') + '" font-size="15">' + (Y0 + k) + '</text>'; });
      g += '<text x="12" y="' + (T + PH / 2) + '" font-size="13" text-anchor="middle" transform="rotate(-90 12 ' + (T + PH / 2) + ')">Decedents, %</text>';
      g += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="' + T + '" y2="' + (T + PH) + '" stroke="var(--ink-soft)" stroke-width="1.5" stroke-dasharray="4 3"/>';
      S.forEach((s) => {
        if (!show[s.id]) return;
        let d = '', pen = false;
        s.v.forEach((v, k) => {
          if (v == null) return;
          d += (pen ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Yp(v).toFixed(1) + ' ';
          pen = true;
        });
        g += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2.2" stroke-linejoin="round"/>';
        s.v.forEach((v, k) => { if (v != null && k !== i) g += marker(s, X(k), Yp(v), 2.6); });
        if (s.v[i] != null) {
          g += '<circle cx="' + X(i) + '" cy="' + Yp(s.v[i]) + '" r="8" fill="none" stroke="' + s.color + '" stroke-width="2"/>' + marker(s, X(i), Yp(s.v[i]), 4);
        }
      });
      svg.innerHTML = g;
      out.textContent = String(year);
      slider.value = String(year);
      slider.setAttribute('aria-valuetext', String(year));

      read.innerHTML = S.map((s) => {
        const v = s.v[i];
        return '<div class="w-out"><b style="color:' + s.color + '">' + (v == null ? '—' : f1(v) + '%') + '</b><span>' + esc(s.name) +
          (v == null ? ' (not plotted before 2003)' : '') + '</span></div>';
      }).join('');

      const home = S[0].v[i], inp = S[1].v[i], hos = S[2].v[i];
      let txt = 'In ' + year + ', roughly ' + f1(inp) + '% of U.S. cancer decedents died as inpatients and ' + f1(home) + '% died at home' +
        (hos == null ? '.' : ', and about ' + f1(hos) + '% died in a hospice facility.');
      if (year > Y0) {
        const dh = home - S[0].v[0], di = inp - S[1].v[0];
        txt += ' Since 1999: home ' + (dh >= 0 ? '+' : '−') + f1(Math.abs(dh)) + ' points, inpatient ' + (di >= 0 ? '+' : '−') + f1(Math.abs(di)) + ' points.';
      }
      if (year === Y1) txt += ' The inpatient share is the “closer to 25%” the chapter describes for hospital deaths today.';
      line.textContent = txt;
    }

    function setYear(y) { year = Math.min(Y1, Math.max(Y0, Math.round(y))); draw(); }
    slider.addEventListener('input', () => setYear(+slider.value));
    let dragging = false;
    function fromEvent(e) {
      const r = svg.getBoundingClientRect();
      if (!r.width) return;
      const x = ((e.clientX - r.left) / r.width) * VW;
      setYear(Y0 + ((x - L) / Math.max(1, PW)) * N);
    }
    svg.addEventListener('pointerdown', (e) => { dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } fromEvent(e); });
    svg.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
    const stop = () => { dragging = false; };
    svg.addEventListener('pointerup', stop);
    svg.addEventListener('pointercancel', stop);
    draw();
  })();

  /* ------------------------------------------------ generic one-at-a-time sorter */
  function sorter(root, cfg) {
    root.classList.add('sorter');
    const box = document.createElement('div');
    root.appendChild(box);
    let order = shuffle(cfg.items.map((_, k) => k)), pos = 0, score = 0, results = [];
    function render() {
      if (pos >= order.length) return summary();
      const it = cfg.items[order[pos]];
      box.innerHTML =
        '<div class="so-top"><span>' + esc(cfg.noun) + ' ' + (pos + 1) + ' of ' + order.length + ' · Score ' + score + '</span>' +
        '<div class="meter" aria-hidden="true"><i style="width:' + (100 * pos / order.length) + '%"></i></div></div>' +
        '<p class="so-card">' + esc(it.t) + '</p>' +
        '<div class="so-cats" role="group" aria-label="' + esc(cfg.groupLabel) + '">' +
        cfg.cats.map((c, k) => '<button type="button" data-k="' + k + '">' + esc(c.label) + '</button>').join('') + '</div>' +
        '<div class="w-feedback" hidden aria-live="polite"></div><div class="so-nav" style="margin-top:12px"></div>';
      const fb = box.querySelector('.w-feedback');
      let done = false;
      box.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
        if (done) return;
        done = true;
        const k = +b.dataset.k, ok = k === it.a;
        if (ok) score++;
        results.push({ i: order[pos], ok });
        box.querySelectorAll('[data-k]').forEach((x) => {
          const xk = +x.dataset.k;
          if (xk === it.a) x.classList.add('pick-ok'); else if (xk === k) x.classList.add('pick-no');
          x.disabled = true;
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
        fb.innerHTML = '<p style="margin:0"><b>' + (ok ? 'Correct — ' : 'Not quite — it belongs under ') + esc(cfg.cats[it.a].label) + '.</b> ' + esc(cfg.cats[it.a].desc) + (it.why ? ' ' + esc(it.why) : '') + '</p>';
        const nav = box.querySelector('.so-nav');
        nav.innerHTML = '<button type="button" class="btn primary">' + (pos < order.length - 1 ? 'Next →' : 'See results') + '</button>';
        const nb = nav.querySelector('button');
        nb.addEventListener('click', () => { pos++; render(); });
        nb.focus();
      }));
    }
    function summary() {
      const byCat = cfg.cats.map(() => []);
      results.forEach((r) => byCat[cfg.items[r.i].a].push(r));
      box.innerHTML =
        '<div class="w-out"><p class="w-big">' + score + ' / ' + order.length + '</p><p style="margin:0">' + esc(cfg.finish) + '</p></div>' +
        '<div class="so-sum">' + cfg.cats.map((c, k) => byCat[k].length
          ? '<h5>' + esc(c.label) + '</h5><ul>' + byCat[k].map((r) => '<li' + (r.ok ? '' : ' class="miss"') + '>' + esc(cfg.items[r.i].t) + (r.ok ? '' : ' (missed)') + '</li>').join('') + '</ul>' : '').join('') + '</div>' +
        '<p style="margin-top:12px"><button type="button" class="btn primary so-again">↺ Try again (new order)</button></p>';
      box.querySelector('.so-again').addEventListener('click', () => { order = shuffle(order); pos = 0; score = 0; results = []; render(); box.querySelector('[data-k]').focus(); });
    }
    render();
  }

  /* ------------------------------------------------ 2. Assessment-domain sorter */
  (function assess() {
    const root = document.querySelector('#w-assess .w-body');
    if (!root) return;
    sorter(root, {
      noun: 'Question', groupLabel: 'Domains', finish: 'Questions assigned to the right domain. If concern is detected in any of these areas, deeper evaluative questions are warranted.',
      cats: [
        { label: 'Social needs', desc: 'Social assessment covers the status of important relationships, financial burdens, caregiving needs and access to medical care.' },
        { label: 'Existential needs', desc: 'Existential assessment covers distress, the patient’s sense of emotional and existential well-being, and whether the patient has found purpose or meaning.' },
        { label: 'Perception of care', desc: 'These questions ask how the patient perceives their care.' }
      ],
      items: [
        { t: 'How often is there someone to feel close to?', a: 0 },
        { t: 'How has this illness been for your family?', a: 0 },
        { t: 'How has it affected your relationships?', a: 0 },
        { t: 'How much help do you need with things like getting meals and getting around?', a: 0 },
        { t: 'How much trouble do you have getting the medical care you need?', a: 0 },
        { t: 'How much are you able to find meaning since your illness began?', a: 1 },
        { t: 'What things are most important to you at this stage?', a: 1 },
        { t: 'How much do you feel your doctors and nurses respect you?', a: 2 },
        { t: 'How clear is the information from us about what to expect regarding your illness?', a: 2 },
        { t: 'How much do you feel that the medical care you are getting fits with your goals?', a: 2 }
      ]
    });
  })();

  /* ------------------------------------------------ 3. P-SPIKES role-play */
  (function spikes() {
    const root = document.querySelector('#w-spikes .w-body');
    if (!root) return;
    // Table 13-2 rows, read from the page so the “book says” box always matches the table.
    const rows = Array.from(document.querySelectorAll('#table-13-2 tbody tr')).map((tr) => {
      const c = tr.querySelectorAll('th, td');
      return { letter: c[0].textContent.trim(), step: c[1].textContent.trim(), aim: c[2].innerHTML, prep: c[3].innerHTML };
    });
    if (rows.length < 7) return;
    const STEPS = [
      { sit: 'You must tell a patient and her family that the tests show a poor prognosis. Before you walk into the room, what do you do?',
        opts: [
          ['Go in and improvise. You know the results well enough.', 'The aim of this step is to prepare mentally, and the table asks you to review what must be communicated, plan emotional support and rehearse key steps and phrases.'],
          ['Review what information needs to be communicated, plan how you will give emotional support, and rehearse key steps and phrases.', ''],
          ['Plan to read out every result in order, so that nothing is left out.', 'Table 13-2 warns against this at the Knowledge step: do not just dump the information on the patient and family.']
        ], a: 1 },
      { sit: 'You are ready to start the conversation. How do you arrange the setting?',
        opts: [
          ['Make sure the patient, family and appropriate social supports are present, set aside enough time, ensure privacy and prevent interruptions by people or beeper, and bring tissues.', ''],
          ['Talk at the bedside in a shared room between other tasks, keeping the beeper on.', 'The setting must suit a serious and potentially emotionally charged discussion: privacy, no interruptions by people or beeper, and sufficient time. The chapter notes that families care about the setting as well as your preparation (27% of ICU families wanted better, more private space).'],
          ['See the patient alone for a few minutes; the family can be told later.', 'Table 13-2 asks you to ensure that the patient, family and appropriate social supports are present.']
        ], a: 0 },
      { sit: 'The family is seated. How do you open?',
        opts: [
          ['Start with the test results, so everyone shares the same facts straight away.', 'Begin by establishing the baseline and whether they can grasp the information. Start with open-ended questions, and ease tension by having the patient and family contribute.'],
          ['“Do you know how serious this is?”', 'A yes/no question closes the discussion down. Table 13-2 says to start with open-ended questions to encourage participation.'],
          ['“What do you understand about your illness?”', '']
        ], a: 2 },
      { sit: 'You now want to find out how much information they want. What do you ask?',
        opts: [
          ['“If this condition turns out to be something serious, do you want to know? Would you like me to tell you all the details? If not, who would you like me to talk to?”', ''],
          ['Assume they want every detail, since they came for the results.', 'The aim is to discover what information needs the patient and/or family have, and what limits they want regarding the bad information.'],
          ['Ask the family alone how much the patient should be told.', 'The invitation step discovers the information needs and limits of the patient and/or family. The book’s own question offers a way to nominate someone else: “If not, who would you like me to talk to?”']
        ], a: 0 },
      { sit: 'The patient has invited you to share the news. How do you deliver it?',
        opts: [
          ['Read the whole report in one uninterrupted explanation, leaving no gaps.', 'Table 13-2: do not just dump the information on the patient and family.'],
          ['Say something like “I’m afraid the news is not good…”, give the information sensitively, and check for patient and family understanding.', ''],
          ['Move on to the treatment schedule straight away without pausing to see what they have taken in.', 'Table 13-2 asks you to check for patient and family understanding, and to provide the bad news sensitively.']
        ], a: 1 },
      { sit: 'The patient is tearful and her husband is silent. What do you do?',
        opts: [
          ['Move quickly on to next steps to avoid an awkward silence.', 'The aim is to identify the cause of the emotions, empathize with their feelings and explore with open-ended questions. Give them time to respond.'],
          ['Tell her there is no need to be so upset.', 'Table 13-2: strong feelings in reaction to bad news are normal. Acknowledge what they are feeling and remind them that such feelings are normal, even if frightening.'],
          ['Acknowledge their feelings (“I imagine this is very hard for you to hear.”), remind them such feelings are normal, give them time to respond, and remind them you won’t abandon them.', '']
        ], a: 2 },
      { sit: 'They are calmer. How do you close the conversation?',
        opts: [
          ['Say you will leave the next steps for another day so as not to burden them, with no plan to review.', 'Table 13-2: it is the unknown and uncertain that can increase anxiety. Delineate the next steps, including additional tests or interventions.'],
          ['Recommend a schedule with goals and landmarks, give your rationale for them to accept (or reject), and schedule a follow-up visit if they are not ready to discuss next steps.', ''],
          ['Tell them the plan is decided and move on, without asking for their view.', 'Table 13-2: provide your rationale for the patient and/or family to accept (or reject).']
        ], a: 1 }
    ];
    const st = STEPS.map(() => ({ pick: null }));
    let cur = 0;
    root.insertAdjacentHTML('beforeend', '<div class="sp-strip" role="group" aria-label="P-SPIKES steps"></div><div class="sp-stage"></div>');
    const strip = root.querySelector('.sp-strip');
    const stage = root.querySelector('.sp-stage');

    function renderStrip() {
      strip.innerHTML = '';
      STEPS.forEach((s, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = rows[k].letter;
        b.setAttribute('aria-label', 'Step ' + (k + 1) + ': ' + rows[k].step + (st[k].pick == null ? '' : (st[k].pick === s.a ? ' (answered correctly)' : ' (answered incorrectly)')));
        if (k === cur) b.setAttribute('aria-current', 'step');
        if (st[k].pick != null) b.classList.add(st[k].pick === s.a ? 'done-ok' : 'done-no');
        b.addEventListener('click', () => { cur = k; render(); });
        strip.appendChild(b);
      });
    }
    function render() {
      renderStrip();
      if (cur >= STEPS.length) return results();
      const s = STEPS[cur], r = rows[cur], p = st[cur].pick;
      let html = '<div class="sp-title"><span class="big">' + esc(r.letter) + '</span><h5>Step ' + (cur + 1) + ' of ' + STEPS.length + ': ' + esc(r.step) + '</h5></div>' +
        '<p class="sp-sit">' + esc(s.sit) + '</p><div class="sp-opts">' +
        s.opts.map((o, k) => '<button type="button" data-k="' + k + '"' + (p != null ? ' disabled' : '') +
          (p != null && k === s.a ? ' class="pick-ok"' : (p === k ? ' class="pick-no"' : '')) + '>' + esc(o[0]) + '</button>').join('') + '</div>';
      if (p != null) {
        const ok = p === s.a;
        html += '<div class="w-feedback ' + (ok ? 'ok' : 'no') + '" aria-live="polite"><p style="margin:0"><b>' + (ok ? 'Good choice.' : 'Not the best choice.') + '</b> ' +
          esc(ok ? 'This is the approach Table 13-2 describes.' : s.opts[p][1]) + '</p></div>' +
          '<div class="sp-book callout note" style="padding:12px 14px"><p class="callout-title">What Table 13-2 says</p><p style="margin:0"><b>Aim:</b> ' + r.aim + '</p><p style="margin:6px 0 0"><b>Preparations, questions, or phrases:</b><br>' + r.prep + '</p></div>';
      }
      html += '<div class="sp-nav"><button type="button" class="btn sp-prev"' + (cur === 0 ? ' disabled' : '') + '>← Back</button><button type="button" class="btn primary sp-next"' + (p == null ? ' disabled' : '') + '>' + (cur < STEPS.length - 1 ? 'Next step →' : 'See results') + '</button></div>';
      stage.innerHTML = html;
      stage.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
        if (st[cur].pick != null) return;
        st[cur].pick = +b.dataset.k;
        render();
        const nx = stage.querySelector('.sp-next');
        if (nx) nx.focus();
      }));
      stage.querySelector('.sp-prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); render(); });
      stage.querySelector('.sp-next').addEventListener('click', () => { cur++; render(); });
    }
    function results() {
      const good = st.filter((x, k) => x.pick === STEPS[k].a).length;
      const unanswered = st.filter((x) => x.pick == null).length;
      stage.innerHTML = '<div class="w-out"><p class="w-big">' + good + ' / ' + STEPS.length + '</p><p style="margin:0">Steps handled as Table 13-2 describes' +
        (unanswered ? ' (' + unanswered + ' step' + (unanswered > 1 ? 's' : '') + ' not yet answered: tap its letter above)' : '') + '. ' +
        'Remember the sequence: Preparation, Setting, Perception, Invitation, Knowledge, Empathy, Summary.</p></div>' +
        '<p style="margin-top:12px"><button type="button" class="btn primary sp-again">↺ Start again</button></p>';
      stage.querySelector('.sp-again').addEventListener('click', () => { st.forEach((x) => { x.pick = null; }); cur = 0; render(); });
    }
    render();
  })();

  /* ------------------------------------------------ 4. Advance care planning step sorter */
  (function acp() {
    const root = document.querySelector('#w-acp .w-body');
    if (!root) return;
    sorter(root, {
      noun: 'Task', groupLabel: 'Steps of advance care planning', finish: 'Tasks assigned to the right step of Table 13-3. The directive is applied only when the patient becomes unable to make medical decisions for themself.',
      cats: [
        { label: '1. Introduce advance care planning', desc: 'Table 13-3, step 1: introduce the topic, say you do it with all patients, and have the patient identify a proxy who should attend the next meeting.' },
        { label: '2. Have a structured discussion of scenarios', desc: 'Table 13-3, step 2: use a structured worksheet with typical scenarios, elicit goals and preferences, define the threshold for withdrawing and withholding interventions, and define the proxy’s role.' },
        { label: '3. Review the patient’s preferences', desc: 'Table 13-3, step 3: review the choices to ensure they are consistent and the proxy is aware of them.' },
        { label: '4. Document the patient’s preferences', desc: 'Table 13-3, step 4: formally complete the directive with a witness signature, give copies to the patient and proxy, and insert a copy in the medical record with a progress-note summary.' },
        { label: '5. Update the directive', desc: 'Table 13-3, step 5: review periodically, and with major changes in health status, and make any modifications.' },
        { label: '6. Apply the directive', desc: 'Table 13-3, step 6: the directive goes into effect only when the patient becomes unable to make medical decisions; reread it and discuss proposed actions with the proxy.' }
      ],
      items: [
        { t: 'Ask the patient what they know about advance care planning and whether they have already completed an advance care directive.', a: 0 },
        { t: 'Indicate that you try to perform advance care planning with all patients, regardless of prognosis.', a: 0 },
        { t: 'Recommend that the patient identify a proxy decision-maker who should attend the next meeting.', a: 0 },
        { t: 'Use a structured worksheet with typical scenarios, beginning with persistent vegetative state.', a: 1 },
        { t: 'Help the patient define the threshold for withdrawing and withholding interventions.', a: 1 },
        { t: 'Define the patient’s preference for the role of the proxy.', a: 1 },
        { t: 'After the patient has made choices about interventions, check that they are consistent and that the proxy is aware of them.', a: 2 },
        { t: 'Formally complete the advance care directive and have a witness sign it.', a: 3 },
        { t: 'Insert a copy into the patient’s medical record and summarize it in a progress note.', a: 3 },
        { t: 'Provide a copy for the patient and the proxy.', a: 3 },
        { t: 'Periodically, and after a major change in health status, review the directive with the patient and make any modifications.', a: 4 },
        { t: 'Reread the directive to be sure about its content, then discuss your proposed actions with the proxy.', a: 5 },
        { t: 'Recognize that the directive goes into effect only when the patient becomes unable to make medical decisions for themself.', a: 5 }
      ]
    });
  })();
});
