/* Chapter 9 · Physician Well-Being — chapter widgets.
   All content is taken from Harrison's 22e, Chapter 9 (text and Figs. 9-1, 9-2). */
P1.ready(() => {
  const { h } = P1;

  /* ------------------------------------------------------------------
     1. Duty-hour checker: 1989 New York regulations
     ------------------------------------------------------------------ */
  (function duty() {
    const root = document.querySelector('#w-duty .w-body');
    if (!root) return;
    const state = { week: 80, cont: 24, free: 24 };
    const mk = (key, label, min, max, unit) => {
      const out = h('output', { for: 'du-' + key }, state[key] + ' ' + unit);
      const inp = h('input', { type: 'range', id: 'du-' + key, min, max, step: 1, value: state[key] });
      inp.addEventListener('input', () => { state[key] = Number(inp.value); out.textContent = inp.value + ' ' + unit; render(); });
      return { row: h('div', { class: 'w-row' }, h('label', { for: 'du-' + key }, label), out, inp), inp, out, unit };
    };
    const ctl = {
      week: mk('week', 'Average duty hours per week', 40, 130, 'h'),
      cont: mk('cont', 'Longest stretch of continuous duty', 8, 40, 'h'),
      free: mk('free', 'Longest block free from clinical duties in the week', 0, 72, 'h')
    };
    const set = (v) => { Object.entries(v).forEach(([k, x]) => { state[k] = x; ctl[k].inp.value = x; ctl[k].out.textContent = x + ' ' + ctl[k].unit; }); render(); };
    const presets = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Presets' },
      h('button', { type: 'button', onclick: () => set({ week: 100, cont: 36, free: 12 }) }, 'Pre-reform pattern'),
      h('button', { type: 'button', onclick: () => set({ week: 80, cont: 24, free: 24 }) }, 'Exactly at the limits'),
      h('button', { type: 'button', onclick: () => set({ week: 84, cont: 24, free: 24 }) }, '84 h, otherwise compliant'));
    const list = h('ul', { class: 'du-rules', 'aria-live': 'polite' });
    const verdict = h('p', { class: 'w-feedback' });
    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: the first state duty-hour law (New York, 1989) had three separate limits — a week can fail on any one of them. Slide the values or try a preset.'),
      presets, ctl.week.row, ctl.cont.row, ctl.free.row, list, verdict,
      h('p', { class: 'w-note' }, 'The “pre-reform” preset is illustrative, built from the chapter’s description (36 hours every other night, often exceeding 100 hours per week); the free-time value is an assumption. The chapter does not list the numbers in the ACGME’s 2003 national standards, so only the 1989 New York rules are checked here.'));
    function render() {
      const rules = [
        [state.week <= 80, `Average weekly duty hours ≤ 80 — you have ${state.week} h`],
        [state.cont <= 24, `Continuous duty ≤ 24 h — you have ${state.cont} h`],
        [state.free >= 24, `At least 24 h free from clinical duties weekly — you have ${state.free} h`]
      ];
      list.replaceChildren(...rules.map(([ok, t]) => h('li', { class: ok ? 'ok' : 'no' }, (ok ? '✓ ' : '✗ ') + t)));
      const fails = rules.filter((r) => !r[0]).length;
      verdict.className = 'w-feedback ' + (fails ? 'no' : 'ok');
      verdict.textContent = fails
        ? `Fails ${fails} of 3 limits. Before regulation, schedules like 36 hours every other night (often >100 h/week) were the norm — the era in which concerns about resident fatigue and patient care mounted.`
        : 'Within all three 1989 New York limits.';
    }
    render();
  })();

  /* ------------------------------------------------------------------
     2. Burnout drivers map (Fig. 9-1) — explore + sorting challenge
     ------------------------------------------------------------------ */
  const LEVELS = [
    { id: 'soc', name: 'Societal and Cultural', w: '100%', blurb: 'The widest band: forces in society at large.' },
    { id: 'sys', name: 'Health Care System', w: '88%', blurb: 'How care is regulated, paid for and organized nationally.' },
    { id: 'org', name: 'Organizational', w: '76%', blurb: 'Decisions and structures of the employing institution.' },
    { id: 'wrk', name: 'Workplace and Learning Environment', w: '64%', blurb: 'The immediate team, unit or training setting.' }
  ];
  // r: where the chapter responds (each item: [text, section id]); empty → figure only
  const FACTORS = [
    { l: 'soc', t: 'Politicization of science and public health', r: [] },
    { l: 'soc', t: 'Structural racism and health inequities', r: [
      ['Organizations must support inclusion and equitable access to policies and programs (e.g., paid leave, career advancement) to address microaggressions, implicit bias, discrimination and racism.', 'protection'],
      ['Renewed efforts to increase and diversify the workforce for more culturally appropriate care; equitable pathways via scholarships and tuition support.', 'workforce'],
      ['Surveys show widening gender and racial gaps, especially among female physicians and groups underrepresented in medicine.', 'harms']] },
    { l: 'soc', t: 'Health misinformation', r: [] },
    { l: 'soc', t: 'Mental health stigma', r: [
      ['End stigma and policies that deter care; remove intrusive, stigmatizing questions on applications and forms (The Joint Commission, 2020).', 'protection'],
      ['Leaders must normalize conversations about physical and mental health, without fear of repercussions on licensing, credentialing or careers — beginning early in training.', 'culture']] },
    { l: 'soc', t: 'Unrealistic expectations of health workers', r: [
      ['Historically, residents were expected to work 36 hours every other night, often over 100 h/week, with personal sacrifice taken as the norm.', 'history'],
      ['The chapter’s closing hope: a future where physicians’ dedication is not taken for granted.', 'future']] },
    { l: 'sys', t: 'Limitations from national and state regulation', r: [
      ['Insurance and regulatory requirements are among the changes that eroded physician autonomy and time for patient care.', 'admin'],
      ['Outpatient E/M visit-code documentation guidelines were updated in 2021 to align with current practice.', 'admin']] },
    { l: 'sys', t: 'Misaligned reimbursement policies', r: [
      ['New payment options are listed among the ecosystem changes that reduced autonomy and time for patients.', 'admin'],
      ['94% of physicians (2022) said prior authorizations from insurers delayed necessary care; eliminate unnecessary ones.', 'admin']] },
    { l: 'sys', t: 'Burdensome administrative paperwork', r: [
      ['Streamline documentation, inbox notifications and prior authorizations; AMA Saving Time and EHR Playbooks; the GROSS (“Getting Rid of Stupid Stuff”) model.', 'admin']] },
    { l: 'sys', t: 'Poor care coordination', r: [] },
    { l: 'sys', t: 'Lack of human-centered technology', r: [
      ['Implement technology in a physician- and patient-centered way; trustworthy AI for previsit planning, documentation, prior authorizations and follow-up.', 'admin'],
      ['EHR companies must optimize usability; tech companies must work with physicians and not add burden.', 'admin']] },
    { l: 'org', t: 'Lack of leadership support', r: [
      ['Leadership is critical; establish a chief well-being officer with dedicated resources and decision-making authority.', 'culture']] },
    { l: 'org', t: 'Disconnect between values and key decisions', r: [
      ['Operationalize well-being as an organizational value and integrate it into strategic plans, performance indicators and training; evaluate how policy changes affect physicians.', 'culture']] },
    { l: 'org', t: 'Excessive workload and work hours', r: [
      ['Ensure sufficient staffing, shift coverage and rest.', 'protection'],
      ['The duty-hour story: New York’s 1989 limits and the ACGME’s 2003 national standards.', 'history'],
      ['Shortages compound the vicious cycle of rising work demands that lead to burnout.', 'harms']] },
    { l: 'org', t: 'Biased and discriminatory structures and practices', r: [
      ['Explicitly support inclusion and equitable access to policies and programs (e.g., paid leave, career advancement).', 'protection']] },
    { l: 'org', t: 'Barriers to mental health and substance use care', r: [
      ['Increase access to quality mental health care — on-site or telehealth: peer support groups, confidential physician health programs, EAP services; make access convenient.', 'protection'],
      ['Voluntary, anonymous suicide screening with tailored referrals and follow-up care.', 'protection']] },
    { l: 'wrk', t: 'Limited flexibility, autonomy, and voice', r: [
      ['With market consolidation and corporate privatization of practices, many physicians feel their voices, decision-making and sense of value have diminished.', 'admin'],
      ['The chief well-being officer should proactively engage physician and other health worker representatives.', 'culture']] },
    { l: 'wrk', t: 'Lack of culture of collaboration and vulnerability', r: [
      ['Teamwork and team-based care, peer support groups, informal learning networks, mentoring and coaching.', 'connection'],
      ['Normalize open, honest conversations about mental health challenges with support and validation.', 'culture']] },
    { l: 'wrk', t: 'Limited time with patients and colleagues', r: [
      ['Reduce administrative burdens to give physicians time back for patients.', 'admin'],
      ['Build protected time for connection into core working hours.', 'connection']] },
    { l: 'wrk', t: 'Absence of focus on health worker well-being', r: [
      ['The Quadruple Aim (2014) added health workforce well-being as a fourth goal of health care.', 'scale'],
      ['Transform the culture of medicine to center on physician health and well-being.', 'culture']] },
    { l: 'wrk', t: 'Harassment, violence, and discrimination', r: [
      ['Clearly communicated policies protecting physicians from harassment, intimidation and violence at work and in their communities; The Joint Commission’s 2021 workplace violence prevention standards.', 'protection']] }
  ];
  const SECTION_NAMES = { history: 'Historical perspective', harms: 'Why it matters', scale: 'A crisis in numbers', protection: 'Protection from harm', admin: 'Reduce administrative burdens', connection: 'Build connection and community', workforce: 'Bolster the health workforce', culture: 'Foster a culture of well-being', future: 'The future' };

  (function drivers() {
    const root = document.querySelector('#w-drivers .w-body');
    if (!root) return;
    let mode = 'explore';
    let level = null;
    let deck = [];
    let cur = null;
    let score = { right: 0, done: 0 };

    const modeBar = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Mode' });
    const bExplore = h('button', { type: 'button', 'aria-pressed': 'true', onclick: () => setMode('explore') }, 'Explore the levels');
    const bSort = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => setMode('sort') }, 'Sorting challenge');
    modeBar.append(bExplore, bSort);

    const funnel = h('div', { class: 'dr-funnel', role: 'group', 'aria-label': 'Levels of Fig. 9-1, widest to narrowest' });
    const bands = LEVELS.map((L) => {
      const b = h('button', { type: 'button', class: 'dr-band', style: `--w:${L.w}`, 'aria-pressed': 'false', 'data-l': L.id, onclick: () => onBand(L.id) },
        L.name, h('small', {}, '5 factors'));
      funnel.append(b);
      return b;
    });
    const worker = h('p', { class: 'dr-worker', 'aria-hidden': 'true' }, '↓  the individual health worker: “This is beyond my control…”');
    const panel = h('div', { class: 'w-out dr-detail', 'aria-live': 'polite' });

    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: all 20 drivers in Fig. 9-1 sit above the individual. Explore a level, tap a factor to see where the chapter responds to it (the links to sections are a study aid, not part of the figure) — then test yourself by sorting factors into their levels.'),
      modeBar, funnel, worker, panel);

    function setMode(m) {
      mode = m;
      bExplore.setAttribute('aria-pressed', String(m === 'explore'));
      bSort.setAttribute('aria-pressed', String(m === 'sort'));
      bands.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      if (m === 'sort') { score = { right: 0, done: 0 }; deck = shuffle(FACTORS.slice()); next(); }
      else { level = null; intro(); }
    }
    function intro() {
      panel.replaceChildren(h('p', {}, 'Tap a band of the funnel to list its factors.'));
    }
    function onBand(id) {
      if (mode === 'explore') return showLevel(id);
      if (!cur) return;
      const ok = cur.l === id;
      score.done++; if (ok) score.right++;
      const L = LEVELS.find((x) => x.id === cur.l);
      const fb = h('p', { class: 'w-feedback ' + (ok ? 'ok' : 'no') },
        (ok ? 'Correct — ' : 'Not quite — ') + `“${cur.t}” sits at the ${L.name} level.`);
      const nextBtn = h('button', { type: 'button', class: 'btn primary', onclick: next }, deck.length ? 'Next factor' : 'See score');
      panel.replaceChildren(prompt(cur), fb, responses(cur), nextBtn);
      cur = null;
      nextBtn.focus({ preventScroll: true });
    }
    function prompt(f) {
      return h('div', {},
        h('p', { class: 'dr-score' }, `Score ${score.right}/${score.done} · ${deck.length} left`),
        h('p', { class: 'dr-prompt' }, f.t));
    }
    function next() {
      if (!deck.length) {
        panel.replaceChildren(
          h('p', { class: 'dr-prompt' }, `Done: ${score.right} of ${score.done} placed correctly.`),
          h('p', {}, 'Tip: system-level items are about regulation and payment; organizational items are institutional choices (leadership, workload, policies); workplace items are what you feel on the unit (time, voice, collaboration, harassment).'),
          h('button', { type: 'button', class: 'btn primary', onclick: () => setMode('sort') }, 'Play again'));
        return;
      }
      cur = deck.pop();
      panel.replaceChildren(prompt(cur), h('p', { class: 'w-note' }, 'Which level of the funnel does this factor belong to? Tap a band above.'));
    }
    function responses(f) {
      if (!f.r.length) return h('p', { class: 'dr-where' }, 'Named in Fig. 9-1; the chapter text does not discuss this factor further.');
      return h('div', {}, h('p', { class: 'dr-where' }, 'Where the chapter responds:'),
        h('ul', {}, f.r.map(([t, s]) => h('li', {}, t + ' ', h('a', { href: '#' + s }, '→ ' + SECTION_NAMES[s])))));
    }
    function showLevel(id) {
      level = id;
      bands.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === id)));
      const L = LEVELS.find((x) => x.id === id);
      const detail = h('div', {});
      const chips = h('div', { class: 'dr-factors', role: 'group', 'aria-label': 'Factors' });
      const list = FACTORS.filter((f) => f.l === id);
      list.forEach((f) => {
        const c = h('button', { type: 'button', class: 'w-chip', 'aria-pressed': 'false', onclick: () => {
          chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
          detail.replaceChildren(h('h4', {}, f.t), responses(f));
        } }, f.t);
        chips.append(c);
      });
      panel.replaceChildren(h('h4', {}, L.name), h('p', { class: 'w-note' }, L.blurb + ' Tap a factor:'), chips, detail);
    }
    function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    intro();
  })();

  /* ------------------------------------------------------------------
     3. Solutions tree explorer (Fig. 9-2)
     ------------------------------------------------------------------ */
  (function tree() {
    const root = document.querySelector('#w-tree .w-body');
    if (!root) return;
    const LEAVES = [
      { t: 'Diverse and empowered health workforce', s: 'workforce', p: [
        'Expand investments that bolster the workforce; shortages harm timely access, quality and patient safety.',
        'U.S. physician workforce is 20% larger than a decade ago; new schools and programs are opening at an unprecedented rate.',
        'Increase and diversify the workforce for more culturally appropriate care; encourage practice in shortage specialties and rural and underserved communities.',
        'Equitable pathways (scholarships, tuition support); career advancement, faculty salary support and apprenticeship programs to retain instructors, preceptors and mentors.'] },
      { t: 'Leadership commitment and organizational values', s: 'culture', p: [
        'Operationalize well-being as an organizational value; integrate it into strategic plans, performance indicators and training.',
        'Establish a chief well-being officer with dedicated resources and decision-making authority.',
        'Leaders model and create environments where conversations about physical and mental health are normalized.'] },
      { t: 'Reduced administrative burdens', s: 'admin', p: [
        'Streamline workflow: documentation requirements, inbox notifications, prior authorizations.',
        '2021 update to outpatient E/M documentation guidelines; AMA Saving Time and EHR Playbooks; the GROSS model.',
        'Eliminate unnecessary and inefficient prior authorizations (94% of physicians said they delayed necessary care, 2022).'] },
      { t: 'Accessible mental health and substance use care', s: 'protection', p: [
        'Quality mental health care for all physicians, including residents and students, on-site or by telehealth.',
        'Peer support groups, confidential physician health programs, EAP services (counseling, referrals, caregiver support) — convenient and fitted to work schedules.',
        'Voluntary, anonymous suicide screening with tailored referral and follow-up; remove stigmatizing questions from forms.'] },
      { t: 'Culture of healing, community and connection', s: 'connection', p: [
        'Acknowledge loneliness and isolation at every career stage.',
        'Team-based care, peer support groups, informal learning networks, the modern-day doctors’ lounge, mentoring and coaching.',
        'Protected time and infrastructure within core working hours and the physical environment.'] },
      { t: 'Safe and inclusive environments', s: 'protection', p: [
        'Adequate PPE during and outside public health emergencies; sufficient staffing, shift coverage and rest.',
        'Clear policies against harassment, intimidation and violence at work and in the community (The Joint Commission workplace violence prevention standards, 2021).',
        'Inclusion and equitable access to policies and programs (e.g., paid leave, career advancement).'] },
      { t: 'Human-centered technology', s: 'admin', p: [
        'Implement technology in a physician- and patient-centered way; the physician remains indispensable.',
        'Trustworthy AI and automation for previsit planning, encounter documentation, prior authorizations and follow-up communication.',
        'AI companies: safety, privacy, less clinical harm, better quality. EHR companies: usability as clinical decision support. Tech companies: accessible, meaningful, unbiased processes and data, without added burden.'] },
      { t: 'Community partnership', s: 'workforce', p: [
        'Sustain and increase investment in unmet social needs — housing, food, transportation — reducing upstream demand and physicians’ moral distress.',
        'Health systems, together with community leaders in public health, focus on prevention and whole-person care.'] }
    ];
    const TRUNK = { t: 'Trust', s: 'connection', p: [
      'Trust is the trunk that carries every solution in Fig. 9-2.',
      'In the text, connection efforts help physicians build trusting relationships with one another and promote a culture that values connection.',
      'The chapter also asks for trustworthy AI, and for policies that let physicians seek care without fear for their license or credentials.'] };
    const ROOTS = [
      { t: 'Federal, State, Local, Tribal Governments', p: [
        'Policymakers at all levels can review and remove intrusive, stigmatizing questions on applications and forms.',
        'Many policymakers exempt clinicians from prior authorization requirements if they meet specific performance measures.',
        'History: New York became the first state to regulate resident duty hours (1989); residents petitioned the Occupational Safety and Health Administration (2001).',
        'The National Institute for Occupational Safety and Health offers tools to support well-being communication and programming.'] },
      { t: 'Health Care Organizations', p: [
        'Provide PPE, staffing, shift coverage and rest; clear anti-harassment and anti-violence policies; inclusion and equitable access to policies.',
        'Offer convenient mental health care; remove stigmatizing questions from forms.',
        'Streamline workflow and adopt human-centered technology; leaders foster connection with protected time.',
        'Make well-being an organizational value; appoint a chief well-being officer; health systems partner with public health leaders.'] },
      { t: 'Health Insurers and Payers', p: [
        'Prior authorizations from insurers delayed access to necessary care for 94% of physicians surveyed (2022), and caused treatment abandonment.',
        'Eliminate unnecessary and inefficient prior authorizations; exemption programs exist, though evidence on them is mixed.',
        'Fig. 9-1 names misaligned reimbursement policies as a health-care-system driver.'] },
      { t: 'Academic Institutions', p: [
        'Mental health access must include residents and students; academic institutions can remove stigmatizing questions on forms.',
        'Academic institution leaders, with peers and faculty, model and foster social connection.',
        'Address the hidden curriculum (ACP 2018 position paper); normalizing mental health conversations must begin early in training.'] },
      { t: 'Licensing and Accreditation Bodies', p: [
        'The Joint Commission: workplace violence prevention standards (2021) and national recommendations on application questions (2020).',
        'The ACGME set national resident duty-hour standards by 2003.',
        'Fear of repercussions on license and hospital credentials keeps physicians from seeking mental health care.'] },
      { t: 'Researchers', p: [
        'Decades of research show the harms of chronic work stress and burnout.',
        'Researchers documented measurable reductions in unnecessary documentation when leaders visibly apply the GROSS model.',
        'Evidence on prior-authorization exemptions is still mixed — a gap for research. NAM offers validated tools for measuring well-being and benchmarking.'] },
      { t: 'Family Members, Friends, and Communities', p: [
        'Chronic work stress is associated with isolation and relationship conflict; historically residents had little time with their families.',
        'During COVID-19, physicians had to choose between caring for patients and keeping their families safe.',
        'Protection from harassment and violence extends to physicians’ communities; community leaders in public health partner with health systems.'] }
    ];

    const detail = h('div', { class: 'w-out tr-detail', 'aria-live': 'polite' }, h('p', {}, 'Tap a leaf (a solution), the trunk, or a root (who can act).'));
    const all = [];
    const pick = (btn, title, items, sec, kind) => {
      all.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const kids = [h('p', { class: 'w-note' }, kind), h('h4', {}, title), h('ul', {}, items.map((x) => h('li', {}, x)))];
      if (sec) kids.push(h('p', {}, h('a', { href: '#' + sec }, 'Read the full section →')));
      detail.replaceChildren(...kids);
    };
    const canopy = h('div', { class: 'tr-canopy', role: 'group', 'aria-label': 'Canopy: solutions' }, LEAVES.map((L) => {
      const b = h('button', { type: 'button', class: 'tr-leaf', 'aria-pressed': 'false' }, L.t);
      b.addEventListener('click', () => pick(b, L.t, L.p, L.s, 'Solution (canopy) — what the chapter recommends'));
      all.push(b); return b;
    }));
    const trunk = h('button', { type: 'button', class: 'tr-trunk', 'aria-pressed': 'false' }, 'Trust');
    trunk.addEventListener('click', () => pick(trunk, TRUNK.t, TRUNK.p, TRUNK.s, 'Trunk'));
    all.push(trunk);
    const roots = h('div', { class: 'tr-roots', role: 'group', 'aria-label': 'Roots: who can act' }, ROOTS.map((R) => {
      const b = h('button', { type: 'button', class: 'tr-root', 'aria-pressed': 'false' }, R.t);
      b.addEventListener('click', () => pick(b, R.t, R.p, null, 'Root (actor) — what the chapter says about this group'));
      all.push(b); return b;
    }));
    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: “We must shift burnout from a ‘me’ problem to a ‘we’ problem.” Each leaf links a solution to the chapter’s concrete actions; each root shows what the chapter says that group does or must do. (The figure itself does not link roots to particular leaves; the root notes are drawn from the chapter text.)'),
      h('p', { class: 'tr-label' }, 'Canopy · solutions'), canopy,
      h('p', { class: 'tr-label' }, 'Trunk'), trunk,
      h('div', { class: 'tr-soil' }, h('p', { class: 'tr-label' }, 'Roots · who acts'), roots),
      detail);
  })();

  /* ------------------------------------------------------------------
     4. Reflection checklist (no scoring, nothing stored)
     ------------------------------------------------------------------ */
  (function reflect() {
    const root = document.querySelector('#w-reflect .w-body');
    if (!root) return;
    const GROUPS = [
      { g: 'Features of burnout (the chapter’s definition)', key: 'core', items: ['I feel a high degree of emotional exhaustion from work', 'I notice depersonalization — e.g., growing cynicism about my job', 'I have a low sense of personal achievement at work'] },
      { g: 'Associated with chronic work stress', key: 'stress', items: ['Difficulty with concentration or thinking (impaired cognitive function)', 'Sleep disruptions', 'Feeling isolated', 'Conflict in my relationships', 'Increased substance use or misuse'] },
      { g: 'Mental health challenges associated with burnout', key: 'mh', items: ['Anxiety', 'Depression', 'Thoughts of suicide'] },
      { g: 'Career signals the chapter links to burnout', key: 'career', items: ['Wanting to reduce my working hours', 'Intending to leave my job, training program or medical school', 'Thinking of leaving medicine altogether'] }
    ];
    const boxes = [];
    const out = h('div', { class: 'w-feedback', 'aria-live': 'polite', hidden: true });
    const sets = GROUPS.map((G) => h('fieldset', {}, h('legend', {}, G.g), G.items.map((t, i) => {
      const cb = h('input', { type: 'checkbox', 'data-g': G.key, 'data-i': i });
      cb.addEventListener('change', render);
      boxes.push(cb);
      return h('label', { class: 'w-check' }, cb, h('span', {}, t));
    })));
    const clear = h('button', { type: 'button', class: 'btn', onclick: () => { boxes.forEach((b) => (b.checked = false)); render(); } }, 'Clear');
    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: recognize, in yourself and colleagues, the features and harms the chapter lists. This is a private reflection aid, not a diagnostic or screening tool — there is no score, and nothing you tick is saved or sent anywhere.'),
      ...sets, clear, out);
    function render() {
      const on = (g) => boxes.filter((b) => b.checked && b.dataset.g === g);
      const any = boxes.some((b) => b.checked);
      out.hidden = !any;
      if (!any) return;
      const suicidal = boxes.find((b) => b.dataset.g === 'mh' && b.dataset.i === '2').checked;
      const parts = [];
      if (suicidal) {
        out.className = 'w-feedback no rf-urgent';
        parts.push(h('p', {}, h('b', {}, 'Please reach out today. '), 'Talk to someone you trust — a colleague, mentor, your physician health program or employee assistance program — and if you are in immediate danger, contact local emergency services. The chapter notes that more than half of physicians know a colleague who has considered, attempted or died by suicide: you are not alone, and asking for help is what the profession is working to make safe.'));
      } else {
        out.className = 'w-feedback ok';
      }
      if (on('core').length) parts.push(h('p', {}, 'You ticked features from the chapter’s definition of burnout. Remember the framing: burnout is an occupational syndrome driven mainly by work systems (Fig. 9-1), not a personal failing.'));
      if (on('stress').length || on('mh').length) parts.push(h('p', {}, 'The chapter calls for convenient, confidential support: peer support groups, confidential physician health programs, and employee assistance program services (counseling, referrals, caregiver support), on-site or by telehealth.'));
      if (on('career').length) parts.push(h('p', {}, 'Intent to reduce hours or leave is one of the workforce consequences the chapter describes (1 in 5 physicians). Connection — mentoring, coaching, peer networks — is one of its core remedies.'));
      parts.push(h('p', { class: 'w-note' }, 'See: ', h('a', { href: '#protection' }, 'Protection from harm'), ' · ', h('a', { href: '#connection' }, 'Connection and community')));
      out.replaceChildren(...parts);
    }
  })();
});
