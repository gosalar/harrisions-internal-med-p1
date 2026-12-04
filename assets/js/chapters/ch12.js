/* Chapter 12 · Ethical Issues in Clinical Medicine — chapter widgets.
   1. #w-sorter  Principles sorter (respect / beneficence / justice)
   2. #w-tests   Three ethical tests: confidentiality (ALL), gatekeeper (ANY), surrogate override (ANY)
   3. #w-cases   Ethics case navigator
   All content is drawn from the chapter text. */
P1.ready(() => {
  const { h } = P1;

  const shuffle = (a) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };

  /* ---------------------------------------------------------------- 1. Sorter */
  (function sorter() {
    const root = document.querySelector('#w-sorter .w-body');
    if (!root) return;
    const BINS = {
      respect: 'Respecting patients',
      benef: 'Beneficence (best interests)',
      justice: 'Acting justly'
    };
    const ITEMS = [
      { t: 'Obtaining informed and voluntary consent', p: 'respect', why: 'Listed in the chapter as part of what respecting patients entails.' },
      { t: 'Protecting confidentiality', p: 'respect', why: 'Respect entails protecting confidentiality; confidentiality is “essential to respecting patients’ autonomy and privacy.”' },
      { t: 'Giving honest information about a serious diagnosis instead of ambiguous terms', p: 'respect', why: 'Discussed under respecting patients (goals and treatment decisions): honest information promotes autonomy and trust.' },
      { t: 'Accepting a competent, informed patient’s choice among reasonable alternatives', p: 'respect', why: 'Respecting informed refusals: competent, informed patients may refuse recommended interventions and choose among reasonable alternatives.' },
      { t: 'Using a decision aid to help a patient clarify values and goals', p: 'respect', why: 'Shared decision-making and informed consent are discussed under respecting patients.' },
      { t: 'Postponing a decision until a patient with reversible delirium regains capacity', p: 'respect', why: 'Capacity and surrogate decisions are discussed under respecting patients: decisions should be postponed if possible and revisited.' },
      { t: 'A fiduciary duty that prevails over the interests of hospitals or insurers', p: 'benef', why: 'Beneficence: physicians have a fiduciary duty to act in patients’ best interests, prevailing over self-interest and third parties.' },
      { t: 'Never providing known ineffective interventions', p: 'benef', why: '“First do no harm,” the principle related to beneficence, forbids known ineffective interventions or acting without due care.' },
      { t: 'Trying to persuade a young asthmatic to accept ventilation for reversible respiratory failure', p: 'benef', why: 'Under influences on patients’ best interests: simply accepting the refusal is “morally constricted.”' },
      { t: 'Following up unfilled prescriptions to see whether cost is the obstacle', p: 'benef', why: 'Drug costs “may compromise care in the patients’ best interests” — discussed under beneficence.' },
      { t: 'Advocating for a reasonable exception to a practice guideline', p: 'benef', why: 'Guidelines may not serve an individual patient when another plan gives substantially greater benefit — a best-interests duty.' },
      { t: 'Regular team communication to avoid diffusion of responsibility', p: 'benef', why: 'Interdisciplinary teamwork and accountability are discussed under beneficence.' },
      { t: 'Deciding how to divide your time among critically ill patients', p: 'justice', why: 'Justice guides decisions about allocating important resources, “including their own time.”' },
      { t: 'Treating patients who are similar in ethically relevant ways similarly', p: 'justice', why: 'Justice entails similar treatment of similar people to avoid arbitrary, biased and unfair decisions.' },
      { t: 'Ignoring insurance status and wealth when allocating a scarce drug', p: 'justice', why: 'To avoid discrimination, allocation should not consider race, gender, disability, insurance status or wealth.' },
      { t: 'Distributing a limited resource by need or probability of benefit', p: 'justice', why: 'Distributive justice: distribute equally or according to relevant moral considerations such as need or probability of benefit.' },
      { t: 'Rejecting first-come, first-served during a medication shortage', p: 'justice', why: 'First-come, first-served is often not fair because it disadvantages patients facing barriers to care.' },
      { t: 'Refusing to discriminate on the basis of religion, sexual orientation or age', p: 'justice', why: 'Justice forbids discrimination based on race, religion, gender, sexual orientation, disability, age or other characteristics.' }
    ];

    let order, idx, answers;
    const top = h('div', { class: 's-top' });
    const item = h('div', { class: 's-item', 'aria-live': 'polite' });
    const bins = h('div', { class: 's-bins', role: 'group', 'aria-label': 'Choose the principle' });
    const fb = h('div', { class: 'w-feedback', hidden: true, 'aria-live': 'polite' });
    const nav = h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' });
    const tally = h('div');
    const meter = h('div', { class: 'meter', 'aria-hidden': 'true' }, h('i'));

    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: the chapter’s three principles each do different work. Sort each statement into the principle under which the chapter discusses it. (They overlap in practice — the feedback explains the chapter’s placement.)'),
      top, meter, item, bins, fb, nav, tally
    );

    const binBtns = Object.entries(BINS).map(([k, label]) => {
      const b = h('button', { class: 'btn', type: 'button', 'data-k': k }, label);
      b.addEventListener('click', () => choose(k));
      bins.append(b);
      return b;
    });

    function start() {
      order = shuffle(ITEMS);
      idx = 0;
      answers = [];
      tally.innerHTML = '';
      render();
    }
    function render() {
      nav.innerHTML = '';
      fb.hidden = true;
      const score = answers.filter((a) => a.ok).length;
      top.textContent = '';
      top.append(h('span', {}, `Statement ${Math.min(idx + 1, order.length)} of ${order.length}`), h('span', {}, `Score: ${score}/${answers.length}`));
      meter.firstChild.style.width = Math.max(0, Math.min(100, (answers.length / order.length) * 100)) + '%';
      if (idx >= order.length) return finish();
      item.textContent = '“' + order[idx].t + '”';
      binBtns.forEach((b) => { b.disabled = false; b.className = 'btn'; });
      bins.hidden = false;
    }
    function choose(k) {
      const it = order[idx];
      const ok = k === it.p;
      answers.push({ it, k, ok });
      binBtns.forEach((b) => {
        b.disabled = true;
        if (b.dataset.k === it.p) b.className = 'btn good';
        else if (b.dataset.k === k) b.className = 'btn bad';
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '';
      fb.append(h('b', {}, ok ? 'Correct — ' : `Not quite — the chapter places this under ${BINS[it.p]}. `), it.why);
      const next = h('button', { class: 'btn primary', type: 'button' }, idx + 1 < order.length ? 'Next statement →' : 'See summary');
      next.addEventListener('click', () => { idx++; render(); });
      nav.innerHTML = '';
      nav.append(next);
      const score = answers.filter((a) => a.ok).length;
      top.lastChild.textContent = `Score: ${score}/${answers.length}`;
      meter.firstChild.style.width = Math.max(0, Math.min(100, (answers.length / order.length) * 100)) + '%';
      next.focus();
    }
    function finish() {
      const score = answers.filter((a) => a.ok).length;
      item.textContent = `Done: ${score} of ${order.length} placed as the chapter does.`;
      bins.hidden = true;
      const grid = h('div', { class: 's-tally' });
      Object.entries(BINS).forEach(([k, label]) => {
        const ul = h('ul');
        answers.filter((a) => a.it.p === k).forEach((a) => ul.append(h('li', { class: a.ok ? '' : 'miss' }, a.it.t + (a.ok ? '' : ' (missed)'))));
        grid.append(h('div', {}, h('h5', {}, label), ul));
      });
      tally.innerHTML = '';
      tally.append(grid);
      const again = h('button', { class: 'btn', type: 'button' }, 'Shuffle and start again');
      again.addEventListener('click', start);
      nav.innerHTML = '';
      nav.append(again);
    }
    start();
  })();

  /* ---------------------------------------------------------------- 2. Tests */
  (function tests() {
    const root = document.querySelector('#w-tests .w-body');
    if (!root) return;
    const MODES = [
      {
        id: 'conf', label: 'Override confidentiality?', logic: 'all',
        rule: 'Rule: ALL three conditions must hold (chapter: “Maintaining confidentiality”).',
        crit: [
          'The risk (to third parties or to the patient) is serious and probable',
          'No less restrictive measures can avert the risk',
          'The adverse effects of overriding confidentiality are minimized and deemed acceptable by society'
        ],
        yes: 'Exception justified: confidentiality may be overridden to prevent serious harm. The chapter’s examples are legal duties to report tuberculosis, sexually transmitted infections, elder or child abuse, and domestic violence.',
        no: (missing) => 'Not justified yet. Confidentiality is essential to autonomy and privacy and encourages patients to seek care and speak candidly. Still missing: ' + missing.join('; ') + '.'
      },
      {
        id: 'gate', label: 'Decline a request?', logic: 'any',
        rule: 'Rule: ANY one of these is enough to decline — but first understand the patient’s (or parent’s) reasons, some of which might be legitimate, and weigh effects on other patients, societal values and public trust (chapter: “Physician as gatekeeper”).',
        crit: [
          'Fulfilling the request requires deception',
          'It is unfair',
          'It jeopardizes professional responsibilities',
          'It could undermine the physician’s credibility or trustworthiness',
          'It is inconsistent with the patient’s best medical interests'
        ],
        yes: 'Decline — and explain the reasons to the patient.',
        none: 'None of the chapter’s grounds for declining applies. Having understood the reasons and weighed risks, benefits, other patients, societal values and public trust, there is no basis here to refuse.'
      },
      {
        id: 'surr', label: 'Override earlier preferences?', logic: 'any',
        rule: 'Context: the patient lacks capacity and a surrogate is deciding. Default: the patient’s values, goals and previously expressed preferences guide the decision. Rule: the patient’s current best interests MAY justify overriding earlier preferences if ANY of these holds (chapter: “Caring for patients who lack decision-making capacity”).',
        crit: [
          'The intervention is likely to provide significant benefit',
          'Previous statements do not fit the situation well',
          'The patient gave the surrogate leeway in decisions'
        ],
        yes: 'Overriding earlier preferences in favour of current best interests may be justified — the chapter says “may sometimes,” so this is a judgment, not an automatic rule.',
        none: 'Follow the patient’s values, goals and previously expressed preferences — they should guide the surrogate’s decision.'
      }
    ];
    let mode = MODES[0];
    const tabs = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose a test' });
    const body = h('div');
    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: some of the chapter’s tests are conjunctive (every condition required) and some are disjunctive (any one suffices). Tick what is true in your scenario and watch the verdict.'),
      tabs, body
    );
    const tabBtns = MODES.map((m) => {
      const b = h('button', { type: 'button', 'aria-pressed': m === mode ? 'true' : 'false' }, m.label);
      b.addEventListener('click', () => { mode = m; tabBtns.forEach((x, i) => x.setAttribute('aria-pressed', MODES[i] === m ? 'true' : 'false')); draw(); });
      tabs.append(b);
      return b;
    });
    function draw() {
      body.innerHTML = '';
      const verdict = h('div', { class: 't-verdict', 'aria-live': 'polite' });
      const boxes = mode.crit.map((c) => {
        const inp = h('input', { type: 'checkbox' });
        inp.addEventListener('change', update);
        body.append(h('label', { class: 'w-check t-crit' }, inp, h('span', {}, c)));
        return inp;
      });
      body.prepend(h('p', { class: 't-rule' }, mode.rule));
      body.append(verdict);
      function update() {
        const on = boxes.map((b) => b.checked);
        const n = on.filter(Boolean).length;
        if (mode.logic === 'all') {
          if (n === boxes.length) { verdict.className = 't-verdict ok'; verdict.textContent = mode.yes; }
          else { verdict.className = 't-verdict ' + (n ? 'mid' : 'no'); verdict.textContent = mode.no(mode.crit.filter((_, i) => !on[i])); }
        } else if (n > 0) { verdict.className = 't-verdict ok'; verdict.textContent = mode.yes; }
        else { verdict.className = 't-verdict mid'; verdict.textContent = mode.none; }
      }
      update();
    }
    draw();
  })();

  /* ---------------------------------------------------------------- 3. Cases */
  (function cases() {
    const root = document.querySelector('#w-cases .w-body');
    if (!root) return;
    const CASES = [
      {
        title: 'The refusing asthmatic', tag: 'Autonomy vs beneficence',
        vig: 'A <b>young adult with asthma</b>, alert and conversing, is in <b>readily reversible respiratory failure</b>. He refuses mechanical ventilation.',
        steps: [
          { q: 'What does his refusal tell you about his decision-making capacity?', opts: [
            { t: 'He must lack capacity — no one sensible would refuse.', fb: 'The chapter: patients who disagree with recommendations or refuse treatment “should not be assumed to lack capacity.”' },
            { t: 'Nothing by itself — but the refusal should be probed to make sure it is not based on misunderstandings.', ok: 1, fb: 'Right. Refusal is not incapacity, but such decisions “should be probed” to ensure the patient is not deciding on misunderstandings and can make an informed decision.' },
            { t: 'It settles the matter: autonomy means accepting it at once.', fb: 'Simply accepting this refusal “in the name of respecting autonomy, is morally constricted.”' },
            { t: 'Ventilate now under the emergency exception.', fb: 'The emergency exception applies when patients cannot give their own consent. He can.' }
          ] },
          { q: 'He has capacity but fears “being kept on a machine forever.” What next?', opts: [
            { t: 'Document the refusal and stop discussing it.', fb: 'Beneficence asks more: elicit concerns, correct misunderstandings and try to persuade.' },
            { t: 'Ask his family to decide instead.', fb: 'A capacitated patient decides for himself; surrogates are for patients who lack capacity.' },
            { t: 'Elicit his expectations and concerns, correct misunderstandings (the failure is readily reversible) and try to persuade him.', ok: 1, fb: 'Exactly what the chapter recommends: elicit expectations and concerns, correct misunderstandings, and try to persuade patients to accept beneficial therapies.' },
            { t: 'Tell him he has no choice.', fb: 'Competent, informed patients may refuse recommended interventions.' }
          ] },
          { q: 'Despite your efforts he still refuses. Now what?', opts: [
            { t: 'Override him: beneficence outweighs autonomy in a young patient.', fb: 'The chapter is explicit that the patient’s informed choices and views of his own best interests should prevail.' },
            { t: 'Call on institutional resources (e.g., ethics consultation) — but his informed choice prevails.', ok: 1, fb: 'Correct: “If disagreements persist after such efforts, physicians should call on institutional resources for assistance, but patients’ informed choices and views of their own best interests should prevail.”' },
            { t: 'Seek a court declaration of incompetence.', fb: 'He has capacity; courts are not the route here. The chapter points to institutional resources.' }
          ] }
        ],
        lesson: 'Refusal ≠ incapacity. Probe, persuade, get institutional help — then respect the informed choice.'
      },
      {
        title: 'Delirium and a non-urgent decision', tag: 'Capacity',
        vig: 'An older woman with <b>delirium from a urinary infection</b> fluctuates between lucid and confused. She must decide about an <b>elective, non-urgent</b> procedure.',
        steps: [
          { q: 'Who usually determines whether she has capacity for this decision?', opts: [
            { t: 'A court, which must declare her incompetent first.', fb: 'Courts determine legal incompetence, but physicians usually determine capacity for particular decisions without involving courts.' },
            { t: 'Her physician, using validated tools, psychiatry or ethics consultation and clinical judgment.', ok: 1, fb: 'Yes — physicians use validated assessment tools, resources such as psychiatry or ethics consultation, and clinical judgment, and usually decide capacity for a particular decision.' },
            { t: 'Her eldest child.', fb: 'Family may serve as surrogates, but they do not determine capacity.' }
          ] },
          { q: 'She currently lacks capacity, but the delirium is expected to clear. What should happen to the decision?', opts: [
            { t: 'Ask a surrogate to decide today.', fb: 'Not the first choice here: when impairments are fluctuating or reversible, decisions should be postponed if possible.' },
            { t: 'Postpone it if possible and revisit when she recovers capacity.', ok: 1, fb: 'Correct: “When impairments are fluctuating or reversible, decisions should be postponed if possible and revisited when the patient recovers decision-making capacity.”' },
            { t: 'Proceed — she nodded during a lucid moment.', fb: 'Capacity requires appreciating the situation, risks, benefits and consequences of alternatives; a nod is not informed consent.' },
            { t: 'Cancel the procedure permanently.', fb: 'Nothing in the chapter supports abandoning a decision; it supports postponing and revisiting it.' }
          ] }
        ],
        lesson: 'Capacity is decision-specific and usually judged by physicians; with reversible impairment, wait if you can.'
      },
      {
        title: 'Who speaks for him?', tag: 'Surrogates',
        vig: 'A man with <b>advanced dementia</b> lacks decision-making capacity. A treatment decision is needed.',
        steps: [
          { q: 'Who should you look to first?', opts: [
            { t: 'The relative highest on the state’s statutory list, regardless of any proxy.', fb: 'Statutory priority lists apply to patients who have not designated a proxy.' },
            { t: 'A health care proxy he designated through a POLST or advance directive.', ok: 1, fb: 'Correct: patients may designate a health care proxy through a POLST or advance directive, and “such choices should be respected.”' },
            { t: 'The attending physician alone.', fb: 'Physicians seek an appropriate surrogate; they do not replace one.' }
          ] },
          { q: 'Suppose he designated no proxy and no relatives or friends can be found. How should decisions be made?', opts: [
            { t: 'By whichever physician is on call.', fb: 'Decisions for unrepresented patients should not be left to an individual.' },
            { t: 'Withhold all treatment until someone is found.', fb: 'The chapter does not recommend this; it calls for a fair process.' },
            { t: 'Through a fair and careful institutional or legal process.', ok: 1, fb: 'Correct: for unrepresented patients, decisions “present difficult dilemmas and should follow a fair and careful institutional or legal process.”' }
          ] },
          { q: 'Now suppose his niece is the surrogate. What should guide her decision?', opts: [
            { t: 'What she herself would want in his place.', fb: 'The surrogate’s own preferences are not the standard.' },
            { t: 'His values, goals and previously expressed preferences, when known.', ok: 1, fb: 'Correct. His current best interests may sometimes justify overriding earlier preferences — if significant benefit is likely, prior statements do not fit, or he gave her leeway. Try the “Override earlier preferences?” test above.' },
            { t: 'Whatever minimizes cost to the hospital.', fb: 'Third-party interests do not prevail over the patient’s best interests.' }
          ] }
        ],
        lesson: 'Proxy → family (statutory order) → fair process for the unrepresented; decide by the patient’s values.'
      },
      {
        title: 'Unconscious in the emergency department', tag: 'Emergency exception',
        vig: 'A woman is brought in <b>unconscious</b> with a life-threatening condition. Delay to locate her family would <b>jeopardize her life</b>.',
        steps: [
          { q: 'May you treat without informed consent?', opts: [
            { t: 'No — consent is always required.', fb: 'The chapter allows emergency treatment without consent when the patient cannot consent and delay would jeopardize life or health.' },
            { t: 'Yes — she cannot consent and delay would jeopardize her life; people are presumed to want such care.', ok: 1, fb: 'Correct: “People are presumed to want such emergency care unless they have previously indicated otherwise.”' },
            { t: 'Only after a court order.', fb: 'No court is needed; the emergency exception exists for exactly this.' }
          ] },
          { q: 'A paramedic then finds a POLST in her bag declining this treatment. What now?', opts: [
            { t: 'Ignore it — emergencies override everything.', fb: 'The presumption that people want emergency care holds “unless they have previously indicated otherwise, such as through a POLST.”' },
            { t: 'Respect it: she has previously indicated otherwise.', ok: 1, fb: 'Correct — the POLST rebuts the presumption that she wants such emergency care.' }
          ] }
        ],
        lesson: 'Emergency exception = cannot consent + delay is dangerous; it yields to a prior refusal such as a POLST.'
      },
      {
        title: 'Please don’t tell anyone', tag: 'Confidentiality',
        vig: 'A patient newly diagnosed with <b>tuberculosis</b> asks you not to tell anyone.',
        steps: [
          { q: 'What is your duty?', opts: [
            { t: 'Keep it secret — confidentiality is absolute.', fb: 'Confidentiality may be overridden to prevent serious harm to third parties or the patient; TB is legally reportable.' },
            { t: 'Report as the law requires; TB is one of the chapter’s examples of mandatory reporting.', ok: 1, fb: 'Correct: “laws require physicians to report cases of tuberculosis, sexually transmitted infections, elder or child abuse, and domestic violence.”' },
            { t: 'Tell his employer and neighbours so they can protect themselves.', fb: 'Overriding confidentiality must use the least restrictive measure and minimize adverse effects.' }
          ] },
          { q: 'In general, which combination justifies overriding confidentiality?', opts: [
            { t: 'Any risk to anyone, however small.', fb: 'The risk must be serious and probable.' },
            { t: 'Serious and probable risk; no less restrictive measure; adverse effects minimized and acceptable to society.', ok: 1, fb: 'Correct — all three conditions are needed.' },
            { t: 'A request from the patient’s family.', fb: 'Not a criterion in the chapter.' }
          ] }
        ],
        lesson: 'Confidentiality yields only to a serious, probable risk with no less restrictive option and minimized, socially acceptable harms.'
      },
      {
        title: 'The exam pill', tag: 'Gatekeeper',
        vig: 'A healthy student asks for a <b>cognitive enhancing medication</b> to temporarily boost performance in an upcoming exam.',
        steps: [
          { q: 'What is the chapter’s first step?', opts: [
            { t: 'Prescribe it — adults may choose.', fb: 'Respect does not entitle patients to insist on any treatment they want.' },
            { t: 'Refuse without discussion.', fb: 'The chapter asks you first to understand the reasons, some of which might be legitimate.' },
            { t: 'Work with the patient to understand the reasons for the request.', ok: 1, fb: 'Correct: the physician should work with the patient “to understand reasons for their requests, some of which might be legitimate.”' }
          ] },
          { q: 'Beyond risks and benefits to the student, what else should you weigh?', opts: [
            { t: 'Only whether the student will be upset.', fb: 'The chapter widens the frame beyond the individual.' },
            { t: 'Effects on other patients, societal values and public trust in the profession.', ok: 1, fb: 'Correct — the physician should consider how meeting the request might affect other patients, societal values and public trust.' },
            { t: 'Whether a colleague would prescribe it anyway.', fb: 'Not the chapter’s test.' }
          ] },
          { q: 'You conclude prescribing would be unfair and not in her best medical interests. What do you do?', opts: [
            { t: 'Decline and explain the reasons to the patient.', ok: 1, fb: 'Correct: if fulfilling the request requires deception, is unfair, jeopardizes professional responsibilities, undermines trustworthiness or is inconsistent with best medical interests, decline and explain.' },
            { t: 'Prescribe a smaller dose as a compromise.', fb: 'A compromise does not remove unfairness or the conflict with best interests.' },
            { t: 'Decline but give no reason.', fb: 'The chapter asks you to explain the reasons.' }
          ] }
        ],
        lesson: 'Understand → weigh patient and society → decline and explain if any of the five grounds applies.'
      },
      {
        title: 'My objection, her prescription', tag: 'Conscience',
        vig: 'A physician has a <b>legally protected conscientious objection</b> to prescribing <b>contraception</b>. A patient requests it.',
        steps: [
          { q: 'How should the objection be handled?', opts: [
            { t: 'Refuse and say nothing further.', fb: 'Patients need medically appropriate and timely care; institutions should accommodate objections while averting serious risks to patients.' },
            { t: 'Accommodate the objection while ensuring care — e.g., another professional provides it or a referral to another institution.', ok: 1, fb: 'Correct: institutions have a collective duty to provide care while accommodating objections, “when possible, by arranging for another professional… or by referral to another institution.”' },
            { t: 'Tell her she should stop using contraception.', fb: 'Health care workers may not insist that patients receive unwanted medical interventions; patients should always be treated with respect.' }
          ] },
          { q: 'When should patients learn about the objection?', opts: [
            { t: 'In advance, when they seek a relationship with the doctor or institution.', ok: 1, fb: 'Correct — because insurance often constrains choice of providers, switching after an illness is recognized can be problematic.' },
            { t: 'Only when they request the service.', fb: 'The chapter says patients should be notified in advance.' }
          ] },
          { q: 'Which refusal to treat is ethically inappropriate under any claim of conscience?', opts: [
            { t: 'Refusing to treat a patient because of sexual orientation, gender identity or immigration status.', ok: 1, fb: 'Correct — it “falls short of helping patients in need and respecting them as persons.” Illegal discrimination by race, ethnicity, disability, genetic information or diagnosis is also prohibited.' },
            { t: 'Declining to provide physician aid in dying where legally protected, with arrangements for the patient’s care.', fb: 'This is the kind of objection the chapter describes as legally protected, provided patients’ care is ensured.' }
          ] }
        ],
        lesson: 'Conscience is protected but bounded: notify in advance, ensure care, never discriminate.'
      },
      {
        title: 'The wrong dose', tag: 'Medical error',
        vig: 'A resident realizes that a <b>dosing error</b> caused a patient temporary harm. She fears it will damage her career.',
        steps: [
          { q: 'What do the chapter’s principles require toward the patient?', opts: [
            { t: 'Say nothing unless the patient asks.', fb: 'Respect for patients is shown by disclosing and explaining errors.' },
            { t: 'Disclose and explain, apologize, offer appropriate compensation, and use the error to improve care.', ok: 1, fb: 'Correct: those are the four ways physicians and institutions “show respect for patients.”' },
            { t: 'Tell the patient only if the harm is permanent.', fb: 'The chapter makes no such exception.' }
          ] },
          { q: 'How is the institution’s communication and resolution system likely to treat this error?', opts: [
            { t: 'As a reason for automatic dismissal.', fb: 'Discipline is reserved for gross incompetence, reckless behavior, impairment and boundary violations.' },
            { t: 'By shifting focus from individual blame to system redesign — most errors arise from lapses of attention or system flaws.', ok: 1, fb: 'Correct — and this approach is “more likely than a punitive approach to improve patient safety.”' }
          ] }
        ],
        lesson: 'Disclose, explain, apologize, compensate, improve; punish only gross incompetence, recklessness, impairment or boundary violations.'
      },
      {
        title: 'The colleague who smells of alcohol', tag: 'Impairment',
        vig: 'Before a procedure list, you notice a senior colleague <b>smells of alcohol</b> and seems unsteady.',
        steps: [
          { q: 'What should you do first?', opts: [
            { t: 'Nothing — it is not your place.', fb: 'Physicians may hesitate, but “society relies on physicians to regulate themselves.”' },
            { t: 'Protect patients and help the colleague, starting by reporting concerns to the clinical supervisor or director.', ok: 1, fb: 'Correct — and institutions should have programs in place for assessing physician competence.' },
            { t: 'Post a warning about the colleague on social media.', fb: 'Not supported by the chapter; it specifies reporting to the clinical supervisor or director.' }
          ] }
        ],
        lesson: 'Self-regulation: protect patients, help the colleague, report to the supervisor or director.'
      },
      {
        title: 'The stem cell clinic', tag: 'Emerging technology',
        vig: 'A patient shows you an advertisement for an expensive <b>stem cell “therapy”</b> claimed to cure her condition, an <b>unproven indication</b>.',
        steps: [
          { q: 'How should you respond?', opts: [
            { t: 'Encourage her: scientifically plausible innovations work.', fb: 'Even plausible innovations “still need to be evaluated in rigorous clinical studies for efficacy and safety.”' },
            { t: 'Help her distinguish approved therapies from unproven claims and refer her to well-designed clinical trials if interested.', ok: 1, fb: 'Correct: unproven stem cell or gene-based “therapies” pose significant health and financial risks without evidence of benefit.' },
            { t: 'Refuse to discuss it.', fb: 'Physicians should help patients understand the evidence and correct misunderstandings.' }
          ] }
        ],
        lesson: 'Approved ≠ advertised: separate evidence from claims; point to well-designed trials.'
      }
    ];

    let cur = 0, step = 0, trail = [];
    const list = h('div', { class: 'c-list w-choices', role: 'group', 'aria-label': 'Choose a case' });
    const stage = h('div');
    root.append(
      h('p', { class: 'w-note' }, 'Teaching point: the chapter’s rules (capacity, surrogates, emergency exception, confidentiality, gatekeeping, conscience, errors, impairment, unproven therapies) are decision procedures. Step through each case in order.'),
      list, stage
    );
    const caseBtns = CASES.map((c, i) => {
      const b = h('button', { type: 'button', 'aria-pressed': i === cur ? 'true' : 'false', title: c.tag }, `${i + 1}. ${c.title}`);
      b.addEventListener('click', () => open(i));
      list.append(b);
      return b;
    });
    const done = new Set();

    function open(i) {
      cur = i; step = 0; trail = [];
      caseBtns.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
      draw();
    }
    function draw() {
      const c = CASES[cur];
      stage.innerHTML = '';
      stage.append(h('div', { class: 'c-vig', html: `<span class="tag" style="display:block;font:700 12px/1.2 var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:6px">${c.tag}</span>${c.vig}` }));
      if (trail.length) {
        const ol = h('ol', { class: 'c-trail', 'aria-label': 'Steps completed' });
        trail.forEach((t) => ol.append(h('li', {}, t)));
        stage.append(ol);
      }
      if (step >= c.steps.length) {
        done.add(cur);
        caseBtns[cur].textContent = `${cur + 1}. ${c.title} ✓`;
        stage.append(h('div', { class: 'c-done' }, h('b', {}, 'Take-home: '), c.lesson));
        const nav = h('div', { class: 'c-nav' });
        const again = h('button', { class: 'btn', type: 'button' }, 'Replay this case');
        again.addEventListener('click', () => open(cur));
        nav.append(again);
        if (cur + 1 < CASES.length) {
          const nx = h('button', { class: 'btn primary', type: 'button' }, 'Next case →');
          nx.addEventListener('click', () => { open(cur + 1); caseBtns[cur].focus(); });
          nav.append(nx);
        } else {
          nav.append(h('span', { class: 'w-note', style: 'align-self:center' }, `Cases completed: ${done.size} of ${CASES.length}`));
        }
        stage.append(nav);
        return;
      }
      const s = c.steps[step];
      stage.append(h('p', { class: 'c-stepno' }, `Step ${step + 1} of ${c.steps.length}`), h('p', { class: 'c-q' }, s.q));
      const opts = h('div', { class: 'c-opts' });
      const fb = h('div', { class: 'w-feedback', hidden: true, 'aria-live': 'polite' });
      const nav = h('div', { class: 'c-nav' });
      s.opts.forEach((o) => {
        const b = h('button', { class: 'btn', type: 'button' }, o.t);
        b.addEventListener('click', () => {
          fb.hidden = false;
          fb.className = 'w-feedback ' + (o.ok ? 'ok' : 'no');
          fb.innerHTML = '';
          fb.append(h('b', {}, o.ok ? 'Yes. ' : 'Not this one. '), o.fb);
          if (o.ok) {
            Array.from(opts.children).forEach((x) => { x.disabled = true; });
            b.className = 'btn good';
            const nx = h('button', { class: 'btn primary', type: 'button' }, step + 1 < c.steps.length ? 'Next step →' : 'Finish case');
            nx.addEventListener('click', () => { trail.push(o.t); step++; draw(); });
            nav.append(nx);
            nx.focus();
          } else {
            b.className = 'btn bad';
            b.disabled = true;
          }
        });
        opts.append(b);
      });
      stage.append(opts, fb, nav);
    }
    draw();
  })();
});
