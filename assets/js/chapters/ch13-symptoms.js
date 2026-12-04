/* Chapter 13 (page 2 of 3) — Physical & psychological symptoms and their management.
   Widgets: #w-painflow (Figure 13-2 stepper), #w-titrate (opioid rescue / titration / rotation arithmetic),
            #w-finder (symptom -> drug/dose finder), #w-cases (bedside cases).
   All content comes from Harrison's 22e Chapter 13 (Fig. 13-2, Tables 13-5 to 13-7 and the text);
   the titration widget only applies the arithmetic of rules the chapter states. */
P1.ready(() => {
  'use strict';
  const { h } = P1;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}, ...kids) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(kid));
    return el;
  };

  /* ================================================================== 1. Pain flow chart (Figure 13-2) */
  (function painflow() {
    const root = document.querySelector('#w-painflow .w-body');
    if (!root) return;

    const STEPS = [
      { key: 'mild', title: 'Mild pain', sub: ['Acetaminophen · Ibuprofen'],
        drugs: [['Acetaminophen', '500 mg 2 tablets every 4–6 h'], ['Ibuprofen', '400 mg every 6 h; max 8 tablets per day (2400 mg/d qid)']],
        add: '',
        why: ['Nonopioid analgesics, especially NSAIDs, are the initial treatments for mild pain; NSAIDs have a <b>ceiling effect</b>.',
          'Ibuprofen up to 2400 mg/d qid has a minimal risk of bleeding and renal impairment and is a good initial choice — but avoid it with a history of severe GI or other bleeding (acetaminophen is the alternative, up to 4 g/d qid; reduce with liver dysfunction or heavy alcohol use; up to 2 g/d with cirrhosis).'],
        next: 'Pain persists or increases' },
      { key: 'moderate', title: 'Moderate pain', sub: ['Codeine · Tramadol', '(add to acetaminophen, NSAIDs)'],
        drugs: [['Codeine', '30–60 mg every 4–8 h; maximum daily dose for pain 240 mg'], ['Tramadol', '25 mg PO every 6 h; max 400 mg/d']],
        add: 'Add to acetaminophen, NSAIDs',
        why: ['The nonopioid is <b>continued, not replaced</b> — the box says “add to acetaminophen, NSAIDs”; nonopioids potentiate opioids.',
          'The traditional split between “weak” and “strong” opioids is no longer commonly accepted: smaller doses of “stronger” opioids are frequently preferred over similar or larger doses of “weaker” ones.'],
        next: 'Pain persists or increases' },
      { key: 'severe', title: 'Severe pain', sub: ['Morphine · Hydromorphone', 'Fentanyl patch · Hydrocodone'],
        drugs: [['Morphine', '2.5–5 mg every 3–6 h orally'], ['Hydromorphone', '1–2 mg every 3–6 h orally'], ['Fentanyl transdermal', '1000-µg patch for 72 h (as printed in the figure)'], ['Hydrocodone', '5–10 mg every 3–6 h orally']],
        add: 'Add to acetaminophen, NSAIDs',
        why: ['For continuous pain give opioids <b>around the clock</b>, with rescue medication (generally 20% of the baseline dose); opioids have <b>no ceiling effect</b> and no maximum dose — the right dose is the one that relieves pain.',
          'Start with short-acting preparations; switch to extended-release once pain relief is obtained.'],
        next: 'Difficult to control pain' },
      { key: 'specialist', title: 'Specialist consultation', sub: ['Consider surgical procedures', 'such as nerve blocks'],
        drugs: [],
        add: '',
        why: ['If pain medications are failing and nonpharmacologic interventions are required — including <b>radiotherapy</b> and anesthetic or neurosurgical procedures such as <b>peripheral nerve blocks or epidural medications</b> — a pain consultation is appropriate.'],
        next: '' }
    ];
    const TYPES = {
      nociceptive: { label: 'Nociceptive pain', desc: 'cramping, throbbing, aching, sharp, prickling, stabbing, deep and constant, dull and gnawing',
        eg: 'pancreatitis, bone metastases, tumor invasion, obstruction (of ureters, colon, gastric outlet, gallbladder, etc.)',
        tx: 'NSAIDs or acetaminophen with opioids' },
      neuropathic: { label: 'Neuropathic pain', desc: 'burning, electrical, shock-like',
        eg: 'poststroke pain, tumor invasion of brachial plexus, herpetic neuralgia',
        tx: 'Gabapentin: 100–300 mg bid or tid, with 50–100% dose increments every 3 days; 3600 mg/d in 2 or 3 days (figure wording). The text adds that usually 900–3600 mg/d in two or three doses is effective.' }
    };

    let step = 0, type = 'nociceptive';
    const svgEl = svg('svg', { class: 'w-svg', viewBox: '0 0 320 400', role: 'group', 'aria-label': 'Figure 13-2 steps: mild, moderate, severe pain, then specialist consultation' });
    const card = h('div', { class: 'pf-card', 'aria-live': 'polite' });
    const typeBox = h('div', { class: 'pf-type' });
    const why = h('ul', { class: 'pf-why' });
    const btns = h('div', { class: 'pf-btns' });
    const typeChoices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Type of pain', style: 'margin-top:12px' });
    const status = h('p', { class: 'w-note', 'aria-live': 'polite' });

    const Y = [8, 108, 208, 308], NH = 64, NW = 300;
    const nodes = STEPS.map((s, i) => {
      const g = svg('g', { class: 'pf-node', tabindex: '0', role: 'button', 'aria-label': s.title + ' — show its box' },
        svg('rect', { x: 10, y: Y[i], width: NW, height: NH, rx: 8 }),
        svg('text', { x: 22, y: Y[i] + 24 }, s.title.toUpperCase()),
        ...s.sub.map((t, j) => svg('text', { class: 's', x: 22, y: Y[i] + 42 + j * 15, style: 'font-size:13.5px' }, t)));
      g.addEventListener('click', () => { step = i; render(); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step = i; render(); } });
      svgEl.append(g);
      return g;
    });
    const arrows = ['Pain persists or increases', 'Pain persists or increases', 'Difficult to control pain'];
    arrows.forEach((t, i) => {
      const y1 = Y[i] + NH, y2 = Y[i + 1];
      svgEl.append(svg('line', { class: 'pf-arrow', x1: 40, y1: y1 + 1, x2: 40, y2: y2 - 7 }),
        svg('path', { class: 'pf-arrow-head', d: 'M34 ' + (y2 - 8) + ' L46 ' + (y2 - 8) + ' L40 ' + (y2 - 1) + ' Z' }),
        svg('text', { class: 'pf-lab', x: 54, y: (y1 + y2) / 2 + 4, style: 'font-size:13px' }, t));
    });

    Object.entries(TYPES).forEach(([k, t]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(k === type) }, t.label);
      b.addEventListener('click', () => { type = k; render(); });
      typeChoices.append(b);
    });

    const bBack = h('button', { type: 'button', class: 'btn' }, '← Back');
    const bNext = h('button', { type: 'button', class: 'btn primary' });
    const bReset = h('button', { type: 'button', class: 'btn' }, '↺ Start over');
    bBack.addEventListener('click', () => { if (step > 0) { step--; render(); } });
    bNext.addEventListener('click', () => { if (step < STEPS.length - 1) { step++; render(); } });
    bReset.addEventListener('click', () => { step = 0; render(); });
    btns.append(bBack, bNext, bReset);

    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: Figure 13-2 has two parallel questions — how severe is the pain (left column: step up each time pain persists or increases) and what type is it (right column: nociceptive vs neuropathic). Tap a box or use the buttons.'),
      h('div', { class: 'pf-wrap' },
        h('div', {}, svgEl),
        h('div', {}, card, why, btns, h('h5', { style: 'margin:16px 0 0;font:700 13px/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--accent)' }, 'Right-hand column: what type of pain?'), typeChoices, typeBox, status))
    );

    function render() {
      const s = STEPS[step];
      nodes.forEach((g, i) => { g.classList.toggle('on', i === step); g.classList.toggle('done', i < step); g.setAttribute('aria-pressed', String(i === step)); });
      card.innerHTML = '<h5>' + esc(s.title) + '</h5>' +
        (s.drugs.length ? '<ul>' + s.drugs.map((d) => '<li><b>' + esc(d[0]) + ':</b> ' + esc(d[1]) + '</li>').join('') + '</ul>' : '<p style="margin:0 0 8px">Consideration of surgical procedures such as nerve blocks.</p>') +
        (s.add ? '<p class="w-note" style="margin:0"><i>' + esc(s.add) + '</i></p>' : '');
      why.innerHTML = s.why.map((w) => '<li>' + w + '</li>').join('');
      bBack.disabled = step === 0;
      bNext.hidden = !s.next;
      bNext.textContent = s.next ? s.next + ' →' : '';
      const t = TYPES[type];
      typeChoices.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(TYPES)[i] === type)));
      typeBox.innerHTML = '<h5>' + esc(t.label) + '</h5><p style="margin:0 0 6px">' + esc(t.desc) + '</p><p style="margin:0 0 6px"><i>e.g.,</i> ' + esc(t.eg) + '</p><p style="margin:0"><i>Treatment:</i> <b>' + esc(t.tx) + '</b></p>';
      status.textContent = 'Step ' + (step + 1) + ' of ' + STEPS.length + ' on the left-hand column of Figure 13-2.';
    }
    render();
  })();

  /* ================================================================== 2. Opioid arithmetic */
  (function titrate() {
    const root = document.querySelector('#w-titrate .w-body');
    if (!root) return;
    const MODES = [
      ['rescue', 'Rescue dose'],
      ['titrate', 'Titrate after 24 h'],
      ['switch', 'Switch opioid'],
      ['eod', 'End-of-dose failure']
    ];
    let mode = 'rescue';
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Which rule?' });
    const left = h('div'), right = h('div', { class: 'tt-res', 'aria-live': 'polite' });
    MODES.forEach(([k, t]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(k === mode), 'data-m': k }, t);
      b.addEventListener('click', () => { mode = k; choices.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.m === mode))); build(); });
      choices.append(b);
    });
    root.append(
      h('p', { class: 'w-note' }, 'This applies only the arithmetic of rules the chapter states. The chapter gives no opioid conversion table, so doses are entered by you; nothing here is a prescription.'),
      choices,
      h('div', { class: 'tt-wrap' }, left, right)
    );

    const num = (id, label, val, min, step, hint) => {
      const inp = h('input', { class: 'w-input', type: 'number', id, min: String(min), step: String(step), value: String(val), inputmode: 'decimal' });
      return h('div', { class: 'fld' }, h('label', { class: 'f', for: id }, label), inp, hint ? h('div', { class: 'w-note', style: 'margin-top:4px' }, hint) : null);
    };
    const val = (id) => { const e = document.getElementById(id); const v = e ? parseFloat(e.value) : NaN; return v; };
    const out = (html, cls) => h('div', { class: 'w-out' + (cls ? ' ' + cls : ''), html });
    const bad = () => right.replaceChildren(out('<p class="w-note" style="margin:0">Enter a number greater than 0 to see the result.</p>'));

    function build() {
      left.replaceChildren();
      if (mode === 'rescue') {
        left.append(num('tt-base', 'Baseline opioid dose (mg)', 30, 0, 0.5, 'The chapter says rescue medication, such as liquid morphine, is generally 20% of the baseline dose.'));
      } else if (mode === 'titrate') {
        const sev = h('select', { class: 'w-select', id: 'tt-sev' }, h('option', { value: 'moderate' }, 'Moderate pain'), h('option', { value: 'severe' }, 'Severe pain'));
        const chk = h('input', { type: 'checkbox', id: 'tt-unc', checked: true });
        left.append(
          num('tt-daily', 'Standing opioid daily dose (mg)', 60, 0, 1),
          num('tt-resc', 'Total rescue medication used by the patient (mg)', 24, 0, 1),
          h('div', { class: 'fld' }, h('label', { class: 'f', for: 'tt-sev' }, 'Pain severity'), sev),
          h('label', { class: 'w-check' }, chk, h('span', {}, 'Pain remained uncontrolled after 24 h and recurred before the next dose, requiring rescue medication')));
        sev.addEventListener('change', calc); chk.addEventListener('change', calc);
      } else if (mode === 'switch') {
        left.append(num('tt-eq', 'Published equianalgesic dose of the NEW opioid (mg)', 100, 0, 1, 'Take this from your own equianalgesic reference — the chapter does not give a conversion table.'));
      } else {
        const sl = h('input', { type: 'range', id: 'tt-hr', min: '2', max: '12', step: '1', value: '8' });
        const o = h('output', { for: 'tt-hr', id: 'tt-hro' }, '8 h');
        sl.addEventListener('input', () => { o.textContent = sl.value + ' h'; calc(); });
        left.append(
          h('p', {}, 'A patient is on a long-acting opioid prescribed every 12 h. After a dose, how many hours pass before pain returns?'),
          h('div', { class: 'w-row' }, h('label', { for: 'tt-hr' }, 'Hours until pain returns'), o, sl));
      }
      left.querySelectorAll('input[type=number]').forEach((i) => i.addEventListener('input', calc));
      calc();
    }

    function calc() {
      if (mode === 'rescue') {
        const b = val('tt-base');
        if (!(b > 0)) return bad();
        right.replaceChildren(
          out('<div class="w-note" style="margin:0 0 4px">Rescue dose (20% of baseline)</div><div class="w-big">' + fmt(b * 0.2) + ' mg</div>'),
          out('<ul style="margin:0;padding-left:1.1em"><li>Give <b>rescue medication for breakthrough pain</b> in addition to around-the-clock dosing.</li><li>Tell the patient that using rescue medication <b>does not obviate the need to take the next standard dose</b>.</li><li>Take a <b>short-acting</b> preparation before predictable incident pain (movement, dressing changes).</li></ul>'));
      } else if (mode === 'titrate') {
        const d = val('tt-daily'), r = val('tt-resc');
        const sev = document.getElementById('tt-sev').value, unc = document.getElementById('tt-unc').checked;
        if (!(d > 0) || !(r >= 0)) return bad();
        if (!unc) {
          right.replaceChildren(out('<p style="margin:0"><b>The chapter’s titration rule does not apply yet.</b> It is for pain that remains uncontrolled after 24 h and recurs before the next dose, requiring rescue medication. Keep dosing around the clock, ahead of the previous dose wearing off, and reassess.</p>'));
          return;
        }
        const pct = sev === 'severe' ? 100 : 50;
        right.replaceChildren(
          out('<div class="w-note" style="margin:0 0 4px">Either increase (the chapter offers both ways)</div>' +
            '<p style="margin:0 0 4px"><b>A.</b> by the <b>total rescue dose used</b>: ' + fmt(d) + ' + ' + fmt(r) + ' = <span class="w-big" style="font-size:1.5rem">' + fmt(d + r) + ' mg/day</span></p>' +
            '<p style="margin:0"><b>B.</b> by <b>' + pct + '%</b> of the standing daily dose (' + (sev === 'severe' ? 'severe' : 'moderate') + ' pain): ' + fmt(d) + ' + ' + fmt(d * pct / 100) + ' = <span class="w-big" style="font-size:1.5rem">' + fmt(d + d * pct / 100) + ' mg/day</span></p>'),
          out('<p style="margin:0">Opioids have <b>no ceiling effect</b> — there is no maximum dose; the appropriate dose is the dose needed to achieve pain relief. Fear of addiction or excessive respiratory depression (extremely unlikely in the terminally ill) should not prevent escalation or justify opioid antagonists.</p>'));
      } else if (mode === 'switch') {
        const e = val('tt-eq');
        if (!(e > 0)) return bad();
        right.replaceChildren(
          out('<div class="w-note" style="margin:0 0 4px">Starting dose of the new opioid (50–75% of the published equianalgesic dose)</div><div class="w-big">' + fmt(e * 0.5) + ' – ' + fmt(e * 0.75) + ' mg</div>'),
          out('<p style="margin:0"><b>Why switch?</b> Cross-tolerance among opioids is incomplete because of differences in opioid receptors, and patients may have different side effects with different opioids. If a patient is not getting pain relief or has too many side effects, a change to another opioid is appropriate.</p>'));
      } else {
        const hr = parseInt(document.getElementById('tt-hr').value, 10);
        let html;
        if (hr >= 12) html = '<p style="margin:0">Pain does not return before the next every-12-h dose — no end-of-dose failure.</p>';
        else if (hr === 8) html = '<p style="margin:0"><b>End-of-dose failure</b> — the chapter’s example: pain develops after 8 h with an every-12-h medication. A <b>trial of giving the every-12-h medication every 8 h</b> is appropriate.</p>';
        else html = '<p style="margin:0">Pain returns well before the next every-12-h dose. The chapter’s worked example of end-of-dose failure is pain after <b>8 h</b> (trial of dosing every 8 h). If pain recurs before the next dose and rescue medication is needed, also see the 24-h titration rule.</p>';
        right.replaceChildren(out(html), out('<p class="w-note" style="margin:0">The chapter notes that end-of-dose failure is less common.</p>'));
      }
    }
    build();
  })();

  /* ================================================================== 3. Symptom -> treatment finder */
  (function finder() {
    const root = document.querySelector('#w-finder .w-body');
    if (!root) return;
    const NODOSE = 'No dose given in the chapter';
    const G = {
      pain: 'Pain: ladder (Fig. 13-2)', opi: 'Opioid rules & cautions', adj: 'Neuropathic pain & adjuvants', bone: 'Bone pain', side: 'Opioid side effects',
      con: 'Constipation', nau: 'Nausea', dys: 'Dyspnea', fat: 'Fatigue', sed: 'Palliative sedation', dep: 'Depression', del: 'Delirium', ins: 'Insomnia'
    };
    // [group, drug, dose, note/source, warn?]
    const D = [
      ['pain', 'Acetaminophen', '500 mg 2 tablets every 4–6 h', 'Mild pain, Fig. 13-2. Text: safe up to 4 g/d qid; reduce with liver dysfunction or heavy alcohol use; up to 2 g/d with cirrhosis.'],
      ['pain', 'Ibuprofen', '400 mg every 6 h; max 8 tablets per day (2400 mg/d qid)', 'Mild pain, Fig. 13-2. Avoid with a history of severe GI or other bleeding; with mild gastritis/GERD use acid-lowering therapy such as a PPI.'],
      ['pain', 'Codeine', '30–60 mg every 4–8 h; maximum daily dose for pain 240 mg', 'Moderate pain, Fig. 13-2. Add to acetaminophen, NSAIDs.'],
      ['pain', 'Tramadol', '25 mg PO every 6 h; max 400 mg/d', 'Moderate pain, Fig. 13-2. Add to acetaminophen, NSAIDs.'],
      ['pain', 'Morphine', '2.5–5 mg every 3–6 h orally', 'Severe pain, Fig. 13-2. Add to acetaminophen, NSAIDs.'],
      ['pain', 'Hydromorphone', '1–2 mg every 3–6 h orally', 'Severe pain, Fig. 13-2. Add to acetaminophen, NSAIDs.'],
      ['pain', 'Fentanyl transdermal', '1000-µg patch for 72 h (as printed)', 'Severe pain, Fig. 13-2. Add to acetaminophen, NSAIDs.'],
      ['pain', 'Hydrocodone', '5–10 mg every 3–6 h orally', 'Severe pain, Fig. 13-2. Add to acetaminophen, NSAIDs.'],
      ['opi', 'Rescue medication (e.g., liquid morphine)', 'Generally 20% of the baseline dose', 'For breakthrough pain; does not obviate the next standard dose.'],
      ['opi', 'Opioid dose escalation after 24 h', 'Increase daily dose by total rescue used, or by 50% (moderate pain) / 100% (severe pain) of the standing daily dose', 'If pain uncontrolled after 24 h and recurs before the next dose.'],
      ['opi', 'Switching opioids', 'Begin at 50–75% of the published equianalgesic dose of the new opioid', 'Cross-tolerance is incomplete.'],
      ['opi', 'End-of-dose failure', 'Give an every-12-h medication every 8 h (trial)', 'Pain after 8 h with an every-12-h long-acting opioid.'],
      ['opi', 'Extended-release preparations', 'Do not start with them', 'Use short-acting for the first 24–48 h, then switch.', true],
      ['opi', 'Buprenorphine', NODOSE, 'Partial agonist: ceiling effect, lower abuse potential. Useful for postacute pain but should NOT be used for chronic pain in end-of-life care.', true],
      ['opi', 'Methadone', NODOSE, 'Carefully dosed (unpredictable half-life); NMDA receptor activity; useful for complex pain syndromes and neuropathic pain. Reserved for when morphine, oxycodone or hydromorphone are ineffective or unavailable. Also longer duration and lower street value for high-risk patients.'],
      ['opi', 'Opioid antagonists (naloxone, methylnaltrexone)', NODOSE, 'Pure antagonists reverse opioid effects. Fear of addiction or respiratory depression should not justify using antagonists in the terminally ill.', true],
      ['adj', 'Gabapentin', 'Begin 100–300 mg bid or tid; 50–100% dose increments every 3 days; usually 900–3600 mg/d in two or three doses', 'First-line for neuropathic pain. Confusion and drowsiness, especially in the elderly. Gabapentin + nortriptyline may be more effective than gabapentin alone. (Fig. 13-2 prints “3600 mg/d in 2 or 3 days”.)'],
      ['adj', 'Pregabalin', NODOSE, 'Same mechanism as gabapentin; absorbed more efficiently from the GI tract.'],
      ['adj', 'Duloxetine, venlafaxine, nortriptyline, amitriptyline', NODOSE, 'Antidepressants shown to be beneficial for neuropathic pain.'],
      ['adj', 'Capsaicin cream; lidocaine patches', NODOSE, 'Second-line topical medications.'],
      ['adj', 'Lamotrigine', 'Begin 25–50 mg/d, increasing to 100 mg/d', 'Mechanism of action unknown but shown to be effective.'],
      ['adj', 'Carbamazepine', NODOSE, 'First-generation agent; proven effective in randomized trials for neuropathic pain.'],
      ['adj', 'Topiramate', '25–50 mg qd or bid, rising to 100–300 mg/d', 'Other potentially effective anticonvulsant adjuvant.'],
      ['adj', 'Oxcarbazepine', '75–300 mg bid, rising to 1200 mg bid', 'Other potentially effective anticonvulsant adjuvant.'],
      ['adj', 'Dexamethasone (glucocorticoid)', 'Given once a day (no dose in the pain section)', 'Reduces inflammatory pain; elevates mood, energy, appetite. Side effects: confusion, sleep difficulties, fluid retention. Especially effective for bone pain and abdominal pain from GI-tract or liver distention.'],
      ['adj', 'Clonidine; baclofen', NODOSE, 'Can be effective for pain relief. Adjuvants are used in conjunction with — not instead of — opioids.'],
      ['bone', 'Radiation therapy', '—', 'Bone pain from single metastatic lesions.'],
      ['bone', 'Strontium-89; samarium-153', NODOSE, 'Radiopharmaceuticals for bone pain from multiple metastases.'],
      ['bone', 'Pamidronate', '90 mg every 4 weeks', 'Bisphosphonate; multiday onset of action.'],
      ['bone', 'Calcitonin', '200 IU intranasally once or twice a day', 'Multiday onset of action.'],
      ['side', 'Psyllium (bulk-forming)', '1 tbsp qd', 'First-line prevention of opioid constipation (pain section). The constipation section states fiber is contraindicated with opioid use.', true],
      ['side', 'Polyethylene glycol (osmotic)', '1 tbsp qd', 'First-line prevention of opioid constipation.'],
      ['side', 'Senna (stimulant)', '2 tbsp qhs', 'First-line prevention of opioid constipation.'],
      ['side', 'Lubiprostone', NODOSE, 'Refractory opioid-induced constipation (or an opioid antagonist).'],
      ['side', 'Methylnaltrexone', NODOSE, 'Best-studied opioid antagonist for refractory opioid-induced constipation; blocks peripheral, not central, receptors; laxation within 24 h. About a third have nausea and vomiting.'],
      ['side', 'Metoclopramide or a serotonin antagonist', NODOSE, 'Often prescribed prophylactically when starting opioids; stopped after 1 week (nausea tolerance usually develops within a week).'],
      ['side', 'Olanzapine', NODOSE, 'Antinausea; can counter delirium or anxiety; some weight gain.'],
      ['side', 'Dextroamphetamine, methylphenidate, modafinil', NODOSE, 'For refractory or severe opioid drowsiness (usually abates within a week); evidence of efficacy is weak. Modafinil is once daily; methylphenidate twice daily.'],
      ['con', 'Prune juice', '120–240 mL/d', 'Stimulant laxative. Works in 6–12 h. (Table 13-5)'],
      ['con', 'Senna (Senokot)', '2–8 tablets PO bid', 'Stimulant laxative. (Table 13-5)'],
      ['con', 'Bisacodyl (oral/rectal)', '5–15 mg/d PO, PR', 'Stimulant laxative. (Table 13-5)'],
      ['con', 'Lactulose', '15–30 mL PO q4–8h', 'Osmotic laxative; may cause flatulence and bloating; works in 1 day. (Table 13-5)'],
      ['con', 'Magnesium hydroxide (Milk of Magnesia)', '15–30 mL/d PO', 'Osmotic laxative; magnesium products work in 6 h. (Table 13-5)'],
      ['con', 'Magnesium citrate', '125–250 mL/d PO', 'Osmotic laxative. (Table 13-5)'],
      ['con', 'Sodium docusate (Colace)', '300–600 mg/d PO', 'Stool softener; works in 1–3 days. (Table 13-5)'],
      ['con', 'Calcium docusate', '300–600 mg/d PO', 'Stool softener. (Table 13-5)'],
      ['con', 'Bisacodyl suppository', '10–15 PR qd', 'Suppositories and enemas. (Table 13-5, printed without a unit)'],
      ['con', 'Sodium phosphate enema', 'PR qd', 'Fixed dose, 4.5 oz, Fleet’s. (Table 13-5)'],
      ['con', 'Laxative + stool softener (senna and docusate)', NODOSE, 'To prevent constipation from opioids and other medications. No bowel movement after several days: rectal examination to remove impacted stool and place a suppository.'],
      ['con', 'Octreotide', NODOSE, 'Impending bowel obstruction or gastric stasis (reduces secretions).'],
      ['con', 'Metoclopramide', NODOSE, 'Suspected dysmotility.'],
      ['nau', 'Metoclopramide', NODOSE, 'No specific cause identified, or decreased motility suspected.'],
      ['nau', '5-HT3 antagonists: ondansetron, granisetron, palonosetron, dolasetron, tropisetron, ramosetron', NODOSE, 'No specific cause identified; also for nausea after chemotherapy and radiation therapy.'],
      ['nau', 'Dopamine antagonists: chlorpromazine, haloperidol, prochlorperazine', NODOSE, 'No specific cause identified.'],
      ['nau', 'Dexamethasone (glucocorticoid)', NODOSE, 'Suspected inflammation of the GI tract.'],
      ['nau', 'Aprepitant; fosaprepitant (neurokinin-1 antagonists)', NODOSE, 'Nausea following chemotherapy and radiation therapy; prevention is preferred.'],
      ['nau', 'Meclizine (antihistamine)', NODOSE, 'Vestibular cause (motion sickness, labyrinthitis); primary side effect drowsiness.'],
      ['nau', 'Scopolamine (anticholinergic)', NODOSE, 'Vestibular cause.'],
      ['nau', 'Lorazepam (benzodiazepine)', NODOSE, 'Anticipatory nausea (most common drug); drowsiness and confusion. Nonpharmacologic: biofeedback, hypnosis.'],
      ['nau', 'Medical marijuana / oral cannabinoids', NODOSE, 'Controversial: no controlled trials at the end of life; not as good as 5-HT3 antagonists; can cause cannabis hyperemesis syndrome; poorly tolerated by older patients.', true],
      ['dys', 'Codeine (or codeine with 325 mg acetaminophen)', '30 mg PO q4h', 'Weak opioid, mild dyspnea; for opioid-naïve patients. (Table 13-6)'],
      ['dys', 'Hydrocodone', '5 mg PO q4h', 'Weak opioid, mild dyspnea. (Table 13-6)'],
      ['dys', 'Morphine', '5–10 mg PO q4h', 'Strong opioid for opioid-naïve patients with moderate to severe dyspnea. (Table 13-6)'],
      ['dys', 'Morphine (already taking opioids)', '30–50% of baseline opioid dose q4h', 'For patients already taking opioids for pain or other symptoms. (Table 13-6)'],
      ['dys', 'Oxycodone', '5–10 mg PO q4h', 'Strong opioid. (Table 13-6)'],
      ['dys', 'Hydromorphone', '1–2 mg PO q4h', 'Strong opioid. (Table 13-6)'],
      ['dys', 'Lorazepam', '0.5–2.0 mg PO/SL/IV qh then q4–6h', 'Anxiolytic: dose every hour until relaxed, then maintenance. Benzodiazepines help only if anxiety is present. (Table 13-6)'],
      ['dys', 'Clonazepam', '0.25–2.0 mg PO q12h', 'Anxiolytic. (Table 13-6)'],
      ['dys', 'Midazolam', '0.5 mg IV q15min', 'Anxiolytic. (Table 13-6)'],
      ['dys', 'Phenothiazines; chlorpromazine', NODOSE, 'May be helpful when combined with opioids.'],
      ['dys', 'Inhaled bronchodilators and glucocorticoids', NODOSE, 'History of COPD or asthma.'],
      ['dys', 'Furosemide (diuresis)', NODOSE, 'Pulmonary edema due to heart failure.'],
      ['dys', 'Scopolamine', NODOSE, 'Excess secretions: dried transdermally or intravenously.'],
      ['dys', 'Supplemental oxygen', '—', 'Does not appear to be effective; may be no more than an expensive placebo.', true],
      ['dys', 'Nebulized opioids', '—', 'Not supported by controlled trials for dyspnea at the end of life.', true],
      ['fat', 'Dexamethasone', '8 mg/d', 'Preferred glucocorticoid: once-a-day dosing, minimal mineralocorticoid activity; benefit, if any, within the first month.'],
      ['fat', 'Megestrol', '480–800 mg', 'Fatigue related to anorexia.'],
      ['fat', 'Dextroamphetamine', '5–10 mg PO', 'Morning and noon (to avoid insomnia); controlled trials have not shown effectiveness for fatigue induced by mild to moderate cancer.'],
      ['fat', 'Methylphenidate', '2.5–5 mg PO', 'Morning and noon; same caveat as above.'],
      ['fat', 'Modafinil; armodafinil', NODOSE, 'Developed for narcolepsy; mixed results; once-daily dosing; may be worth trying if other interventions are not beneficial.'],
      ['sed', 'Opioids', 'Significantly increase doses until unconscious, then continuous infusion', 'Palliative sedation.'],
      ['sed', 'Midazolam', '1–5 mg IV every 5–15 min to calm the patient, then continuous IV or subcutaneous infusion of 1 mg/h', 'Another commonly used medication for palliative sedation.'],
      ['sed', 'Propofol', 'Continuous infusion of 5 μg/kg per min', 'In hospital settings.'],
      ['sed', 'Levomepromazine, chlorpromazine, phenobarbital', NODOSE, 'Less commonly used.'],
      ['dep', 'Dextroamphetamine or methylphenidate', 'Start 2.5–5.0 mg in the morning and at noon; can escalate up to 15 mg bid', 'Psychostimulants act in a few days; preferred with poor prognosis, fatigue or opioid-induced somnolence. Side effects: initial anxiety, insomnia, rarely paranoia.'],
      ['dep', 'Modafinil', 'Start 100 mg qd; increase to 200 mg if no effect', 'Psychostimulant.'],
      ['dep', 'Pemoline', 'Start 18.75 mg in the morning and at noon', 'Nonamphetamine psychostimulant, minimal abuse potential; absorbed buccally (intestinal obstruction, dysphagia); monitor liver function with prolonged use.'],
      ['dep', 'Mirtazapine', 'Start 7.5 mg before bed; titrate no more than once every 1–2 weeks to max 45 mg/d', 'Sedating, antiemetic, anxiolytic; few interactions; weight gain may be beneficial; orally disintegrating tablets.'],
      ['dep', 'SSRIs (fluoxetine, sertraline, paroxetine, escitalopram, citalopram) and SNRIs (venlafaxine, duloxetine)', 'Half the usual starting dose; fluoxetine starts at 10 mg once a day', 'For prognosis of several months or longer; up to 4 weeks to work. Activating (fluoxetine) if fatigue; sedating (paroxetine) if anxiety and sleeplessness.'],
      ['dep', 'Trazodone', 'Starting at 25 mg (before bed)', 'Sedating; orthostatic hypotension, occasionally priapism; used when a sedating effect is desired, often for insomnia.'],
      ['dep', 'Bupropion', NODOSE, 'Energizing (useful with fatigue) but can cause seizures — avoid with risk of CNS neoplasms or terminal delirium.', true],
      ['dep', 'Alprazolam', 'Starting 0.25–1.0 mg tid', 'Combined anxiety and depression; many drug interactions; may cause delirium in very ill patients.'],
      ['dep', 'Psilocybin (spelled “psylocibin” in the chapter)', 'A single dose of 25 mg', 'Effective in up to 70% in smaller trials; onset within 1 week, lasting months; not FDA approved for general clinical use.'],
      ['dep', 'Tricyclic antidepressants; MAO inhibitors', '—', 'Not recommended (TCAs are acceptable as adjuvants for pain).', true],
      ['del', 'Haloperidol', 'Table 13-7: 0.5–5 mg q2–12h, PO/IV/SC/IM. Text: usual 1–3 mg/d given every 6 h, up to 20 mg/d', 'First-line. Give PO, SC or IV; IM injections should not be used except when it is the only way.'],
      ['del', 'Thioridazine', '10–75 mg q4–8h, PO', 'Neuroleptic. (Table 13-7)'],
      ['del', 'Chlorpromazine', 'Table 13-7: 12.5–50 mg q4–12h, PO/IV/IM. Text: 10–25 mg every 4–6 h', 'Useful if sedation is desired; IV or PR as well as PO.'],
      ['del', 'Olanzapine', 'Table 13-7: 2.5–5 mg qd or bid, PO. Text: 2.5–5 mg PO bid', 'Atypical neuroleptic; only oral; a week to steady state; usable in hepatic/renal dysfunction; less dysphoria and fewer dystonic reactions.'],
      ['del', 'Risperidone', '1–3 mg q12h, PO', 'Atypical neuroleptic. (Table 13-7)'],
      ['del', 'Lorazepam', '0.5–2 mg q1–4h, PO/IV/IM', 'Anxiolytic; combined with neuroleptics for delirium from alcohol or sedative withdrawal. (Table 13-7)'],
      ['del', 'Midazolam', '1–5 mg/h continuous infusion, IV/SC', 'Anxiolytic; sedation if no improvement after a second neuroleptic. (Table 13-7)'],
      ['del', 'Propofol', '0.3–2.0 mg/h continuous infusion, IV', 'Anesthetic; sedation if no improvement after a second neuroleptic. (Table 13-7)'],
      ['del', 'Benztropine', NODOSE, 'For dystonic reactions to neuroleptics.'],
      ['ins', 'Trazodone (elderly)', 'Beginning at 25 mg at nighttime', 'Effective sleep aid at doses lower than those causing its antidepressant effect.'],
      ['ins', 'Mirtazapine', NODOSE, 'Sedating antidepressant for depression with insomnia and anxiety.'],
      ['ins', 'Zolpidem', NODOSE, 'May have a decreased incidence of delirium vs. traditional benzodiazepines — not clearly established.'],
      ['ins', 'Benzodiazepines', NODOSE, 'Short-acting (lorazepam) favored over longer-acting (diazepam); watch for increased confusion and delirium.']
    ];

    const sel = h('select', { class: 'w-select', id: 'fd-sel', 'aria-label': 'Symptom or topic' }, h('option', { value: '' }, 'All symptoms / topics'),
      Object.entries(G).map(([k, t]) => h('option', { value: k }, t)));
    const q = h('input', { class: 'w-input', type: 'search', id: 'fd-q', placeholder: 'Search drug, dose or note…', 'aria-label': 'Search drugs, doses and notes', autocomplete: 'off' });
    const count = h('p', { class: 'fd-count', 'aria-live': 'polite' });
    const list = h('div', { class: 'fd-list' });
    root.append(
      h('p', { class: 'w-note' }, 'Every entry comes from Figure 13-2, Tables 13-5 to 13-7 or the text of this page. “No dose given” means the chapter names the drug without a dose. Red-edged cards carry a caution from the chapter.'),
      h('div', { class: 'fd-controls' }, sel, q), count, list);

    function render() {
      const g = sel.value, t = q.value.trim().toLowerCase();
      const rows = D.filter((r) => (!g || r[0] === g) && (!t || (r[1] + ' ' + r[2] + ' ' + r[3] + ' ' + G[r[0]]).toLowerCase().includes(t)));
      list.replaceChildren(...rows.map((r) => h('div', { class: 'fd-item' + (r[4] ? ' warn' : '') },
        h('h5', {}, r[1]), h('div', { class: 'meta' }, G[r[0]]), h('div', { class: 'dose' }, r[2]), h('div', {}, r[3]))));
      count.textContent = rows.length ? rows.length + ' of ' + D.length + ' entries' : 'No entries match.';
    }
    sel.addEventListener('change', render);
    q.addEventListener('input', render);
    render();
  })();

  /* ================================================================== 4. Bedside cases */
  (function cases() {
    const root = document.querySelector('#w-cases .w-body');
    if (!root) return;
    // options: [text, correct?, hint-if-wrong]
    const C = [
      { topic: 'Starting opioids',
        stem: 'A patient with continuous severe cancer pain who has never taken opioids is about to start. Which plan follows the chapter?',
        opts: [
          ['Short-acting opioid on a regular around-the-clock schedule with a rescue dose; use the first 24–48 h to find the requirement, then switch to extended-release', true],
          ['Start an extended-release preparation at once so the patient has fewer doses', false, 'The chapter calls starting with extended-release preparations inappropriate.'],
          ['Give the opioid only when the patient asks for it', false, 'For continuous pain, opioids are given around the clock, before the previous dose wears off.'],
          ['Set a maximum daily dose and do not exceed it', false, 'Opioids have no ceiling effect; there is no maximum dose.']
        ],
        why: 'Short-acting preparations over the first 24–48 h determine how much is needed; once relief is obtained, switch to extended-release. Rescue is generally 20% of the baseline dose.' },
      { topic: 'Family withholding opioids',
        stem: 'A patient’s son says, “If Mom keeps taking morphine she’ll turn into an addict,” and the family has been skipping doses. What does the chapter advise?',
        opts: [
          ['Reassure them she will not become addicted when opioids are used as prescribed for pain relief, keep dosing around the clock, and advise secure storage', true],
          ['Agree to give the morphine only when she cries out', false, 'Fear of addiction should not prevent taking the medication around the clock.'],
          ['Add an opioid antagonist so she is protected from addiction', false, 'Fear of addiction should not justify using opioid antagonists.'],
          ['Stop morphine because suspected addiction is a reason to withhold it', false, 'Suspicion of addiction should not be a reason to withhold pain medication from terminally ill patients.']
        ],
        why: 'Seriously ill patients who need chronic pain relief rarely become addicted. Diversion can occur, so advise patient and caregiver about secure storage; contract writing can help, and transfer to a safe facility if that fails.' },
      { topic: 'Neuropathic pain',
        stem: 'A patient on opioids has burning, shock-like arm pain from tumor invasion of the brachial plexus that persists. What is the chapter’s first-line adjuvant and how is it begun?',
        opts: [
          ['Gabapentin, begun at 100–300 mg bid or tid, with 50–100% dose increments every 3 days — added to the opioid', true],
          ['Replace the opioid with gabapentin', false, 'Adjuvants generally should be used in conjunction with — not instead of — opioids.'],
          ['Methadone as first choice', false, 'Methadone is generally reserved for when first-line opioids are ineffective or unavailable.'],
          ['Capsaicin cream as the first-line agent', false, 'Topical agents such as capsaicin cream and lidocaine patches are second-line.']
        ],
        why: 'Gabapentin is now the first-line treatment for neuropathic pain from a variety of causes; usually 900–3600 mg/d in two or three doses is effective. Watch for confusion and drowsiness, especially in the elderly.' },
      { topic: 'Preventing constipation',
        stem: 'You are starting regular opioids in a bedbound patient. Which approach to constipation matches the chapter?',
        opts: [
          ['Treat preemptively: a laxative plus a stool softener (such as senna and docusate) from the start', true],
          ['Wait until the patient has gone a week without a bowel movement', false, 'Preemptive treatment should be instituted whenever opioids are used; prevention is preferred.'],
          ['Order advanced imaging first to look for obstruction', false, 'Radiographs beyond a simple flat plate are rarely necessary.'],
          ['Give nothing now; constipation usually abates within a week like nausea and drowsiness', false, 'Nearly all patients on opioids become constipated; failure to prevent it often leads to noncompliance.']
        ],
        why: 'If after several days of treatment a bowel movement has not occurred, do a rectal examination to remove impacted stool and place a suppository. Methylnaltrexone is the best-studied option for refractory opioid-induced constipation.' },
      { topic: 'Dyspnea',
        stem: 'A dying patient with lung metastases is distressed by breathlessness; oxygen saturation looks acceptable. Which step is supported by the chapter?',
        opts: [
          ['Low-dose opioids, which reduce the sensitivity of the central respiratory center; add a benzodiazepine only if anxiety is present', true],
          ['Supplemental oxygen as the mainstay', false, 'Oxygen has not shown consistent benefit over air; it may be no more than an expensive placebo.'],
          ['Nebulized opioids', false, 'Controlled trials do not support nebulized opioids for dyspnea at the end of life.'],
          ['A benzodiazepine as first-line therapy even without anxiety', false, 'Benzodiazepines should not be first-line, or used if there is no anxiety.']
        ],
        why: 'Dyspnea is subjective and may not correlate with PO2, PCO2 or respiratory rate, so oximetry and blood gases are rarely helpful. Also sit the patient upright, remove irritants, ensure fresh humid air and minimize anxiety.' },
      { topic: 'Anticipatory nausea',
        stem: 'Before each chemotherapy dose a patient becomes nauseated just from arriving at the infusion room. Which cause and treatment fit the chapter?',
        opts: [
          ['Cortex-mediated anticipatory nausea: biofeedback and hypnosis; the most common drug is a benzodiazepine such as lorazepam', true],
          ['Vestibular nausea: meclizine or scopolamine', false, 'Antihistamines and anticholinergics are for suspected vestibular causes such as motion sickness or labyrinthitis.'],
          ['GI-tract inflammation: dexamethasone', false, 'Glucocorticoids are for suspected inflammation of the GI tract.'],
          ['Decreased motility: metoclopramide', false, 'Metoclopramide is for suspected decreased motility, not anticipatory nausea.']
        ],
        why: 'Anticipatory nausea before chemotherapy is the chapter’s example of nausea most likely mediated by the cerebral cortex; drowsiness and confusion are the main side effects of lorazepam.' },
      { topic: 'Delirium at home',
        stem: 'A patient dying at home has day-night reversal, new hallucinations and agitation. Medications have been reviewed. What does the chapter support?',
        opts: [
          ['Tell the family it is time to say what they want to say; use familiar-environment measures and haloperidol (first-line), avoiding IM injection unless it is the only way', true],
          ['Lumbar puncture and neuroimaging to find the cause', false, 'Extensive diagnostic evaluations such as lumbar punctures and neuroradiologic examinations are inappropriate.'],
          ['Lorazepam alone as first-line therapy', false, 'Haloperidol remains first-line; lorazepam is combined with neuroleptics for withdrawal-related delirium.'],
          ['Physical restraints at the first sign of agitation', false, 'Restraints should be used with great reluctance, only when violence threatens the patient or others.']
        ],
        why: 'Terminal delirium should be treated aggressively because witnessing a difficult death is a strong determinant of bereavement difficulties. Usual haloperidol dose is 1–3 mg/d given every 6 h (some need up to 20 mg/d).' },
      { topic: 'Depression with a short prognosis',
        stem: 'A depressed, exhausted patient has a poor prognosis of a few weeks. Which treatment fits the chapter best?',
        opts: [
          ['A psychostimulant such as methylphenidate or dextroamphetamine, 2.5–5.0 mg in the morning and at noon', true],
          ['An SSRI, expecting full effect within days', false, 'SSRIs can take up to 4 weeks; they are preferred when prognosis is several months or longer.'],
          ['A tricyclic antidepressant', false, 'Tricyclics are not recommended unless used as adjuvants for pain.'],
          ['An MAO inhibitor', false, 'MAO inhibitors are not recommended because of side effects and dangerous interactions.']
        ],
        why: 'Psychostimulants are comparatively fast-acting (a few days) and are preferred with a poor prognosis, fatigue or opioid-induced somnolence. They can be combined with a traditional antidepressant while waiting for it to work.' },
      { topic: 'Palliative sedation',
        stem: 'A patient’s dyspnea remains severe despite every conventional intervention. The patient wants relief, and the patient and family have said their goodbyes. What does the chapter allow?',
        opts: [
          ['Palliative sedation as a last resort — e.g., midazolam 1–5 mg IV every 5–15 min, then 1 mg/h IV or subcutaneously', true],
          ['Refuse: palliative sedation always hastens death', false, 'The chapter says it can be abused to hasten death, but usually does not hasten it.'],
          ['Sedate before trying other interventions because the family asks', false, 'It is abusable when done at the family’s request rather than the patient’s wishes, or when other interventions could still be tried.'],
          ['Increase supplemental oxygen as the definitive treatment', false, 'Supplemental oxygen does not appear to be effective for dyspnea at the end of life.']
        ],
        why: 'In hospital, a continuous propofol infusion of 5 μg/kg per min can be used. Sedation can also be achieved by increasing opioid doses until unconsciousness, followed by continuous infusion.' }
    ];

    let order, i, score, answered, finished = false;
    const tag = h('p', { class: 'cs-tag' });
    const stem = h('p', { class: 'cs-stem' });
    const opts = h('ul', { class: 'cs-opts' });
    const fb = h('div', { class: 'w-feedback', hidden: true, 'aria-live': 'polite', role: 'status' });
    const nextBtn = h('button', { type: 'button', class: 'btn primary', hidden: true });
    const tally = h('span', { class: 'w-note grow' });
    const meter = h('div', { class: 'meter', 'aria-hidden': 'true' }, h('i'));
    const nav = h('div', { class: 'cs-nav' }, tally, nextBtn);
    root.append(h('p', { class: 'w-note' }, 'Choose the next step the chapter recommends. Options are shuffled each time; feedback quotes the rule from the text.'), tag, meter, stem, opts, fb, nav);

    function start() { order = shuffle(C.map((_, k) => k)); i = 0; score = 0; answered = 0; show(); }
    function show() {
      if (i >= order.length) return done();
      const c = C[order[i]];
      tag.textContent = 'Case ' + (i + 1) + ' of ' + C.length + ' · ' + c.topic;
      stem.textContent = c.stem;
      fb.hidden = true; fb.className = 'w-feedback'; nextBtn.hidden = true;
      meter.firstChild.style.width = Math.max(0, Math.min(100, (i / C.length) * 100)) + '%';
      tally.textContent = 'Score: ' + score + ' / ' + answered;
      opts.replaceChildren(...shuffle(c.opts).map((o) => {
        const b = h('button', { type: 'button' }, o[0]);
        b.addEventListener('click', () => pick(b, o, c));
        return h('li', {}, b);
      }));
    }
    function pick(btn, o, c) {
      answered++;
      const all = opts.querySelectorAll('button');
      all.forEach((b) => { b.disabled = true; });
      const ok = !!o[1];
      if (ok) score++;
      btn.classList.add(ok ? 'correct' : 'wrong');
      if (!ok) all.forEach((b) => { const m = c.opts.find((x) => x[0] === b.textContent); if (m && m[1]) b.classList.add('correct'); });
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? 'Correct.' : 'Not quite.') + '</b> ' + (ok ? '' : esc(o[2] || '') + ' ') + esc(c.why);
      fb.hidden = false;
      tally.textContent = 'Score: ' + score + ' / ' + answered;
      nextBtn.textContent = i + 1 >= order.length ? 'See result' : 'Next case →';
      nextBtn.hidden = false; nextBtn.focus();
    }
    nextBtn.addEventListener('click', () => { if (finished) { finished = false; start(); } else { i++; show(); } });
    function done() {
      tag.textContent = 'Finished';
      stem.textContent = 'You chose the chapter’s recommended step in ' + score + ' of ' + C.length + ' cases.';
      opts.replaceChildren();
      fb.className = 'w-feedback ' + (score === C.length ? 'ok' : 'no');
      fb.textContent = score === C.length ? 'All cases correct.' : 'Revisit the sections for the cases you missed, then try again — options reshuffle.';
      fb.hidden = false;
      meter.firstChild.style.width = '100%';
      nextBtn.textContent = '↺ Try again'; nextBtn.hidden = false;
      finished = true;
      tally.textContent = '';
    }
    start();
  })();
});
