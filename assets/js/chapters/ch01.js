/* Chapter 1 — The Practice of Medicine: chapter widgets
 * Mounts: #w-journey, #w-scenarios, #w-omics
 * All content comes from the chapter text. */
P1.ready(() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ------------------------------------------------------------------
   * 1. Follow one patient through the system (handoffs)
   * ------------------------------------------------------------------ */
  (function journey() {
    const root = document.querySelector('#w-journey .w-body');
    if (!root) return;

    const SET = {
      out: {
        name: 'Outpatient care',
        who: 'Primary care physician and outpatient team',
        facts: [
          'The patient’s principal or primary physician has the duty to coordinate collaborations among the many providers and to provide cohesive guidance through an illness.',
          'Disease screening and chronic disease management are often carried out by nurses, physician assistants, or other allied health professionals.',
          'Many complex disorders are now managed as outpatients — driven by cost, new outpatient technologies (imaging, percutaneous infusion catheters for long-term antibiotics or nutrition, minimally invasive surgery) and evidence that outcomes often improve with less inpatient hospitalization.',
          'The evolving “medical home” combines team-based primary care with subspecialty care in a cohesive environment that ensures smooth transitions of care.'
        ]
      },
      floor: {
        name: 'Hospital: general medicine floor',
        who: 'Hospitalist (and consultants)',
        facts: [
          'Most hospitalists are board-certified internists who bear primary responsibility for hospitalized patients and whose work is limited entirely to the hospital setting.',
          'Shorter stays mean most patients receive only acute care in hospital; the complexity of inpatient medicine makes an internist with specific hospital training and experience extremely beneficial.',
          'Care may involve multiple consultants along with the primary admitting physician, plus physical therapists, pharmacists, respiratory therapists, radiology technicians, social workers, dieticians and transport personnel.',
          'Acute illness, an unfamiliar environment, multiple medications and sleep deprivation can lead to confusion or delirium, especially in older hospitalized patients.'
        ]
      },
      icu: {
        name: 'Critical care unit',
        who: 'Intensivist',
        facts: [
          'Intensivists are board-certified physicians further certified in critical care medicine who direct and provide care for very ill patients in critical care units.',
          'Emergency departments and critical care units have evolved to manage critically ill patients, allowing them to survive formerly fatal conditions.',
          'For the typical patient, ICUs are an intimidating and often frightening environment: tubes and wires, glaring lights, many team members. Information and reassurance should be clear, calm, consistent — and often repeated.'
        ]
      },
      surg: {
        name: 'Surgical service',
        who: 'Surgical team',
        facts: [
          'A move between a medical and a surgical service (and vice versa) is one of the handoffs the chapter names.',
          'Rates of surgical infection and wrong-site surgery can be reduced by standardized protocols and checklists.',
          'The patient’s principal physician still coordinates the collaboration and explains the specialists’ roles so that the patient feels in the hands of physicians best trained for the current illness.'
        ]
      },
      home: {
        name: '“Home hospital”',
        who: 'Home-hospital team',
        facts: [
          'A recently developed setting for select patients with adequate home support.',
          'Home-hospital care is an attempt to improve the patient experience during uncomplicated acute illness by providing care in the familiar surroundings of home — mitigating the stress of conventional hospitalization and shortening recovery times.',
          'Telehealth and remote monitoring tools can enhance connectivity with patients and reduce visits to the clinic or hospital.'
        ]
      }
    };

    /* Only the transitions the chapter names. */
    const MOVES = {
      out: [['floor', 'Outpatient to inpatient environment']],
      floor: [
        ['surg', 'Medical to surgical service'],
        ['home', 'Hospital to “home hospital” setting'],
        ['out', 'Hospital to outpatient environment']
      ],
      icu: [['floor', 'Critical care unit to a general medicine floor']],
      surg: [['floor', 'Surgical to medical service']],
      home: [['out', 'Home hospital to outpatient environment']]
    };
    const START = ['out', 'icu'];

    let path = [];      // setting keys
    let moves = [];     // transition labels between them

    function render() {
      const cur = path.length ? path[path.length - 1] : null;
      let html = '<div class="jr-settings" role="group" aria-label="Choose where the patient starts or goes next">';
      if (!cur) {
        html += START.map((k) => `<button type="button" class="jr-btn" data-go="${k}">${esc(SET[k].name)}<small>Start here</small></button>`).join('');
      } else {
        const nx = MOVES[cur];
        html += nx.map(([k, label]) => `<button type="button" class="jr-btn" data-go="${k}">${esc(SET[k].name)}<small>${esc(label)}</small></button>`).join('');
      }
      html += '</div>';

      html += '<div class="jr-path" aria-label="Path so far">';
      if (!path.length) html += '<span class="w-note" style="margin:0">Choose a starting point above.</span>';
      path.forEach((k, i) => {
        if (i) html += `<span class="jr-arrow" aria-hidden="true">▶</span><span class="sr-only"> handoff: ${esc(moves[i - 1])}. </span>`;
        html += `<span class="jr-node">${esc(SET[k].name)}</span>`;
      });
      html += '</div>';

      const handoffs = moves.length;
      const visited = new Set(path).size;
      html += `<div class="jr-stats">
        <span class="jr-stat risk"><b>${handoffs}</b>handoff${handoffs === 1 ? '' : 's'}</span>
        <span class="jr-stat"><b>${visited}</b>setting${visited === 1 ? '' : 's'} visited</span>
      </div>`;

      html += '<div class="jr-info" aria-live="polite">';
      if (cur) {
        const s = SET[cur];
        if (moves.length) {
          html += `<span class="jr-tag">Handoff ${handoffs}: ${esc(moves[handoffs - 1])}</span>
          <p>Each handoff must preserve continuity of communication and information flow. Communication through the medical record is necessary but not sufficient: physicians should optimally meet face-to-face or by phone, and the patient should hear consistent messages from the various providers. The primary physician coordinates.</p>`;
        }
        html += `<h5>${esc(s.name)} <span class="w-note">— ${esc(s.who)}</span></h5><ul>${s.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
      } else {
        html += '<p class="w-note">Pick a starting point to see what the chapter says about that setting. Every later move is one of the transitions the chapter lists as a “handoff.”</p>';
      }
      html += '</div>';

      html += '<div class="sc-nav" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">';
      html += `<button type="button" class="btn" data-act="undo" ${path.length ? '' : 'disabled'}>Undo last step</button>`;
      html += `<button type="button" class="btn" data-act="reset" ${path.length ? '' : 'disabled'}>Start over</button>`;
      html += '</div>';
      if (cur && cur === 'out' && path.length > 1) {
        html += '<div class="w-feedback ok"><b>Back in the community.</b> The loop closes with the transition from hospital or home hospital to the outpatient environment. Ensuring continuity of communication and information flow between hospital care and the primary care physician is the challenge the chapter names. You can keep going or start over.</div>';
      }

      let box = root.querySelector('.jr-app');
      if (!box) {
        box = document.createElement('div');
        box.className = 'jr-app';
        root.append(box);
      }
      box.innerHTML = html;
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !root.contains(b)) return;
      if (b.dataset.go) {
        const cur = path.length ? path[path.length - 1] : null;
        if (cur) {
          const m = MOVES[cur].find((x) => x[0] === b.dataset.go);
          moves.push(m ? m[1] : '');
        }
        path.push(b.dataset.go);
        render();
        const first = root.querySelector('.jr-btn:not([disabled])');
        if (first) first.focus();
      } else if (b.dataset.act === 'undo') {
        path.pop();
        moves.pop();
        render();
      } else if (b.dataset.act === 'reset') {
        path = []; moves = [];
        render();
        const first = root.querySelector('.jr-btn');
        if (first) first.focus();
      }
    });

    root.querySelector('noscript')?.remove();
    render();
  })();

  /* ------------------------------------------------------------------
   * 2. What would you do? Twelve situations
   * ------------------------------------------------------------------ */
  (function scenarios() {
    const root = document.querySelector('#w-scenarios .w-body');
    if (!root) return;

    // best = index of the option the chapter supports
    const S = [
      {
        topic: 'History-taking',
        stem: 'A patient with vague symptoms begins to tell you what has happened. Partway through, they mention an event that seems trivial and irrelevant. The clinic is behind schedule.',
        opts: [
          ['Redirect them to your checklist of questions so the visit stays on time.', 'The chapter wants patients given the chance to tell their own story “without frequent interruption.”'],
          ['Let them keep going and note the detail; any event, however trivial, may be the key.', 'Correct. “Any event related by a patient, however trivial or seemingly irrelevant, may provide the key to solving the medical problem.”'],
          ['Skip ahead to ordering a battery of tests, since the story is not helping.', 'An informative history involves more than an orderly list of symptoms, and an experienced clinician can usually build a differential from the history alone; tests narrow it, they do not replace it.'],
          ['Ask a family member to give the history instead.', 'History should be corroborated whenever possible, but the patient’s own account comes first; corroboration supplements it.']
        ],
        best: 1,
        quote: 'Any event related by a patient, however trivial or seemingly irrelevant, may provide the key to solving the medical problem.'
      },
      {
        topic: 'Diagnostic studies',
        stem: 'A well 45-year-old has a routine chemistry panel back. One value is slightly outside the normal range. There are no symptoms and no reason to suspect illness.',
        opts: [
          ['Start an extensive workup to be safe.', 'An in-depth workup after an isolated laboratory abnormality in an otherwise well person is “often wasteful and unproductive.”'],
          ['Repeat the test to rule out laboratory error; if it is confirmed, interpret it in the context of the patient and other results.', 'Correct. Abnormal results are ordinarily repeated to rule out laboratory error; if confirmed, consider the significance in context.'],
          ['Order whole-body imaging to look for a cause.', 'Imaging adds cost and burden, and investigating an unexpected finding may lead to an iatrogenic complication or an irrelevant, incidental diagnosis.'],
          ['Dismiss it and never recheck.', 'The chapter notes that one or two values slightly outside normal are not unusual, but abnormal results are still ordinarily repeated to rule out laboratory error.']
        ],
        best: 1,
        quote: 'Tests yielding abnormal results ordinarily are repeated to rule out laboratory error.'
      },
      {
        topic: 'Physical examination',
        stem: 'You are the consultant. The patient arrives after a series of diagnostic tests whose results are already known. A colleague says the examination is “just for show” now.',
        opts: [
          ['Rely on the tests; examining adds nothing when imaging is so sensitive.', 'Important clinical findings may have escaped detection by diagnostic tests, so the tests should not deter a thorough examination.'],
          ['Examine only the organ system the referral mentions.', 'Although the history often points to the diseased organ, the examination of a new patient must extend from head to toe.'],
          ['Do a thorough head-to-toe examination and record findings as you elicit them.', 'Correct. A thorough, thoughtful examination may even render a laboratory finding unimportant (e.g., certain echocardiographic regurgitant lesions), and the hands-on examination fosters communication and reassurance.'],
          ['Examine now but write it up at the end of the day.', 'Findings should be recorded at the time they are elicited, not hours later when they are subject to the distortions of memory.']
        ],
        best: 2,
        quote: 'The results of the examination … should be recorded at the time they are elicited — not hours later.'
      },
      {
        topic: 'Imaging',
        stem: 'A patient is stable and the likely diagnosis is clear, but imaging is quick and widely available, and it is tempting to order a battery of studies “to be thorough.”',
        opts: [
          ['Order the full battery; imaging has replaced older approaches and never harms.', 'Patients must endure each test, the cost of unnecessary testing is substantial, and a surprise finding can lead to an iatrogenic complication.'],
          ['Ask whether the result will alter management and benefit the patient before ordering.', 'Correct. “A skilled physician must learn to use these powerful diagnostic tools judiciously, always considering whether the results will alter management and benefit the patient.”'],
          ['Order everything now and decide later which results to read.', 'More tests raise the likelihood of an incidental finding unrelated to the problem at hand.'],
          ['Never order imaging because the physical examination is enough.', 'The chapter does not say that; imaging gives remarkably detailed information and can be pivotal. The point is judicious use.']
        ],
        best: 1,
        quote: 'Always considering whether the results will alter management and benefit the patient.'
      },
      {
        topic: 'Team-based care',
        stem: 'A hospitalized patient with complex problems has several consultants. The patient says each one told them something slightly different. A difficult decision about the plan is pending.',
        opts: [
          ['Rely on everyone writing clear notes in the medical record.', 'Communication through the record is “necessary but not sufficient,” especially for complex problems and difficult decisions.'],
          ['Let each consultant explain their own plan separately.', 'Patients often perceive different messages from different providers; attempts should be made to provide consistency.'],
          ['Meet face-to-face or by phone with the consultants, agree a plan, and outline it succinctly and clearly for the patient.', 'Correct. Physicians should optimally meet face-to-face or by phone, give the patient consistent messages, and outline management plans and options succinctly and clearly.'],
          ['Defer to the most senior consultant and stop communicating.', 'Effective communication is the most challenging aspect of team-based care; it needs continued effort, not less.']
        ],
        best: 2,
        quote: 'Communication through the medical record is necessary but not sufficient.'
      },
      {
        topic: 'Handoffs',
        stem: 'You are transferring a patient from your service to a colleague (for example, as duty-hour limits end your shift). The colleague is busy and nodding while they hurry to the next task.',
        opts: [
          ['Leave a brief note; the colleague will find what they need.', 'The chapter says transitions must be handled with care and thoroughness.'],
          ['Hand over quickly; handoffs are a minor administrative step.', 'Handoffs are an unavoidable by-product of fewer bedside hours and a real threat to continuity of care.'],
          ['Exchange all relevant information and make sure it is acknowledged.', 'Correct. “It is imperative that these transitions of responsibility be handled with care and thoroughness, with all relevant information exchanged and acknowledged.”'],
          ['Hand off only the new problems, since the older ones are already in the record.', 'The record alone is not sufficient; all relevant information should be exchanged and acknowledged.']
        ],
        best: 2,
        quote: 'With all relevant information exchanged and acknowledged.'
      },
      {
        topic: 'Acute illness',
        stem: 'A patient arrives with a myocardial infarction. The patient and their family are frightened and distraught, and the environment is full of monitors, lines and unfamiliar staff.',
        opts: [
          ['Explain everything once, quickly, so you can get on with treatment.', 'Often, information and reassurance need to be repeated.'],
          ['Give information in a clear, calm, consistent and reassuring manner, and repeat it as needed.', 'Correct. The physician and other providers can reduce the shock of life-changing events this way.'],
          ['Avoid discussing the diagnosis until the patient is stable and the family has calmed.', 'The chapter advises providing information, calmly and consistently, rather than withholding it.'],
          ['Leave the explanations to whichever team member is available.', 'Patients often perceive different messages from different providers; consistency is the goal.']
        ],
        best: 1,
        quote: 'A clear, calm, consistent, and reassuring manner.'
      },
      {
        topic: 'Hospital stress',
        stem: 'An older hospitalized patient who was clear yesterday is confused tonight. They have an acute illness, are on several medications, and have slept poorly in an unfamiliar room.',
        opts: [
          ['Assume this is just normal old age and take no action.', 'The chapter does not attribute it to age alone: the additive effects of illness, environment, medications and sleep loss can lead to confusion or delirium, “especially in older hospitalized patients.”'],
          ['Recognize that acute illness, an unfamiliar environment, multiple medications and sleep deprivation can combine to cause confusion or delirium.', 'Correct. These are the additive factors the chapter names; appreciating the hospital experience from the patient’s perspective helps the physician make it more tolerable.'],
          ['Attribute it to a single cause, the most recent medication.', 'The chapter stresses additive effects of several factors, not a single cause.'],
          ['Consider it unrelated to the hospital stay.', 'The chapter links delirium to the hospital environment and illness together.']
        ],
        best: 1,
        quote: 'The additive effects of an acute illness, unfamiliar environment, multiple medications, and sleep deprivation can lead to confusion or delirium.'
      },
      {
        topic: 'Guidelines',
        stem: 'A practice guideline recommends a particular approach. Your patient has features that the guideline does not address, and another professional group has issued a different recommendation.',
        opts: [
          ['Follow the guideline exactly; guidelines are the standard of care.', 'Guidelines tend to oversimplify and cannot account for the uniqueness of each individual and their illness.'],
          ['Ignore guidelines altogether because experts disagree.', 'Guidelines provide a useful framework and protect patients, caregivers and society; the chapter says to use them, not dismiss them.'],
          ['Use the useful recommendations without accepting them blindly or being inappropriately constrained, applying judgment to this patient.', 'Correct. Groups with different perspectives may diverge (e.g., mammography, PSA screening), and “the physician’s challenge is to integrate into clinical practice the useful recommendations offered by experts.”'],
          ['Pick whichever recommendation is cheaper.', 'Cost-effectiveness is one aim of guidelines, but the decision must be appropriate to this patient and situation.']
        ],
        best: 2,
        quote: 'Without accepting them blindly or being inappropriately constrained by them.'
      },
      {
        topic: 'Informed consent',
        stem: 'A patient has signed the consent form for a procedure, but their questions suggest they do not fully grasp the risks and alternatives. They seem anxious about an uncertain future.',
        opts: [
          ['The signature is enough; proceed.', 'The physician is responsible for ensuring the patient thoroughly understands the risks and benefits; a signed form alone does not do that.'],
          ['Hand them written material and leave.', 'Understanding is enhanced by repeatedly discussing the issues in an unthreatening, supportive way and answering new questions.'],
          ['Explain clearly, discuss the alternatives with the risks, benefits and likely consequences of each, encourage questions, and go over it again if needed.', 'Correct. “It may be necessary to go over certain issues with the patient more than once. This is the very definition of informed consent.”'],
          ['Ask the family to explain it to the patient.', 'The responsibility rests with the physician obtaining consent, who must also have no real or apparent conflict of interest.']
        ],
        best: 2,
        quote: 'The physician is responsible for ensuring that the patient thoroughly understands these risks and benefits.'
      },
      {
        topic: 'Grave prognoses',
        stem: 'A patient with an incurable illness is nearing the end of life. Different members of the team have offered the family different opinions about prognosis, and you are not sure how to gauge it either.',
        opts: [
          ['Give the family an optimistic estimate to keep them hopeful.', 'Clinicians must not give patients unrealistic expectations; the chapter advises seeking palliative and terminal care expertise.'],
          ['Let each team member continue to answer family questions independently.', 'Good communication among providers is essential so that consistent information is provided to patients.'],
          ['Tell the family nothing about prognosis because the team cannot agree.', 'Transparency of information, delivered appropriately, is essential in terminal illness, and the patient must understand the expected course so that plans can be made.'],
          ['Align the team so information is consistent, seek advice from palliative and terminal care experts, and assure the family that everything reasonable is being done.', 'Correct. This is especially important when the best path forward is uncertain.']
        ],
        best: 3,
        quote: 'Good communication among providers is essential so that consistent information is provided to patients.'
      },
      {
        topic: 'Electronic medical records',
        stem: 'At the bedside, you are entering data into the EMR while the patient is speaking. Earlier notes are tempting to copy into today’s entry to save time, and the screen shows a lot of data.',
        opts: [
          ['Keep typing; the EMR is the real record of the visit.', 'EMRs can create distance between physician and patient if face-to-face contact is not preserved.'],
          ['Paste in the earlier notes to save time; accuracy can be checked later.', '“Cutting and pasting” parts of earlier notes into the daily record increases the risk of errors.'],
          ['Keep the encounter focused on the patient rather than on the computer, and take care with what you record.', 'Correct. “The patient encounter should be focused on the patient and not on distractions such as data available in the EMR displayed on the office or bedside computer.”'],
          ['Let the EMR’s reminders make the clinical decisions.', 'Information technology is merely a tool and can never replace the clinical decisions that are best made by the physician.']
        ],
        best: 2,
        quote: 'Information technology is merely a tool and can never replace the clinical decisions that are best made by the physician.'
      }
    ];

    root.querySelector('noscript')?.remove();
    const app = document.createElement('div');
    root.append(app);

    let i = 0;
    const chosen = new Array(S.length).fill(null);

    function score() { return chosen.reduce((n, c, k) => n + (c === S[k].best ? 1 : 0), 0); }
    function answered() { return chosen.filter((c) => c !== null).length; }

    function render(focusStem) {
      const sc = S[i];
      const sel = chosen[i];
      let h = '';
      h += `<div class="sc-dots" role="group" aria-label="Situations">${S.map((_, k) => {
        const cls = chosen[k] === null ? '' : (chosen[k] === S[k].best ? 'ok' : 'no');
        return `<button type="button" class="sc-dot ${cls}" data-dot="${k}" aria-label="Situation ${k + 1}${chosen[k] === null ? '' : (chosen[k] === S[k].best ? ', correct' : ', not best')}" ${k === i ? 'aria-current="true"' : ''}>${k + 1}</button>`;
      }).join('')}</div>`;
      h += `<div class="sc-top"><span class="sc-count">Situation ${i + 1} of ${S.length} · ${score()} of ${answered()} best answers</span><span class="sc-topic">${esc(sc.topic)}</span></div>`;
      h += `<p class="sc-stem" id="sc-stem" tabindex="-1">${esc(sc.stem)}</p>`;
      h += '<div class="sc-opts" role="group" aria-label="What would you do?">';
      sc.opts.forEach((o, k) => {
        let cls = 'sc-opt';
        if (sel !== null) {
          if (k === sc.best) cls += ' best';
          else if (k === sel) cls += ' wrong';
        }
        h += `<button type="button" class="${cls}" data-opt="${k}" ${sel !== null ? 'disabled' : ''}>${esc(o[0])}</button>`;
      });
      h += '</div>';
      if (sel !== null) {
        const ok = sel === sc.best;
        h += `<div class="w-feedback ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Best answer.' : 'Not the best choice.'}</b> ${esc(sc.opts[sel][1])}`;
        if (!ok) h += `<br><b>Best:</b> ${esc(sc.opts[sc.best][0])} ${esc(sc.opts[sc.best][1])}`;
        h += '</div>';
        h += `<p class="sc-quote">“${esc(sc.quote)}”</p>`;
      }
      h += '<div class="sc-nav">';
      h += `<button type="button" class="btn" data-nav="prev" ${i === 0 ? 'disabled' : ''}>Previous</button>`;
      if (i < S.length - 1) h += `<button type="button" class="btn primary" data-nav="next">Next situation</button>`;
      if (answered() === S.length) h += `<button type="button" class="btn primary" data-nav="done">See my result</button>`;
      h += `<button type="button" class="btn" data-nav="reset">Start over</button>`;
      h += '</div>';
      app.innerHTML = h;
      if (focusStem) app.querySelector('#sc-stem').focus({ preventScroll: true });
    }

    function renderDone() {
      const n = score();
      const msg = n === S.length
        ? 'You picked the chapter’s best response in every situation.'
        : 'Review the situations marked in red on the numbered buttons and re-read the matching chapter section.';
      app.innerHTML = `<div class="w-out"><p class="w-big">${n} / ${S.length}</p><p>${esc(msg)}</p>
        <div class="sc-nav"><button type="button" class="btn primary" data-nav="review">Review answers</button><button type="button" class="btn" data-nav="reset">Start over</button></div></div>`;
    }

    app.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.opt !== undefined) {
        if (chosen[i] === null) {
          chosen[i] = Number(b.dataset.opt);
          render(false);
          const fb = app.querySelector('.w-feedback');
          if (fb) fb.scrollIntoView({ block: 'nearest' });
        }
      } else if (b.dataset.dot !== undefined) {
        i = Number(b.dataset.dot);
        render(true);
      } else if (b.dataset.nav === 'next') {
        i = Math.min(S.length - 1, i + 1);
        render(true);
      } else if (b.dataset.nav === 'prev') {
        i = Math.max(0, i - 1);
        render(true);
      } else if (b.dataset.nav === 'done') {
        renderDone();
      } else if (b.dataset.nav === 'review') {
        i = 0;
        render(true);
      } else if (b.dataset.nav === 'reset') {
        chosen.fill(null);
        i = 0;
        render(true);
      }
    });

    render(false);
  })();

  /* ------------------------------------------------------------------
   * 3. Name the omic
   * ------------------------------------------------------------------ */
  (function omics() {
    const root = document.querySelector('#w-omics .w-body');
    if (!root) return;

    const FIELDS = [
      {
        key: 'epi', name: 'Epigenetics',
        def: 'The study of alterations in chromatin and histone proteins and methylation of DNA sequences (often caused by environmental factors) that influence gene expression.',
        ex: 'Every cell of the body has identical DNA sequences; the diverse phenotypes a person’s cells manifest are, in part, the result of epigenetic regulation of gene expression. Epigenetic alterations are associated with a number of cancers and other diseases.'
      },
      {
        key: 'prot', name: 'Proteomics',
        def: 'The study of the entire library of proteins made in a cell or organ and the complex relationship of these proteins to disease.',
        ex: 'The huge repertoire is generated through alternate splicing of genes, posttranslational processing and posttranslational modifications. The presence or absence of particular proteins in the circulation or in cells is being explored for diagnostic and disease-screening applications.'
      },
      {
        key: 'micro', name: 'Microbiomics',
        def: 'The study of the resident microbes in humans and other mammals, which together compose the microbiome.',
        ex: 'The human haploid genome has ~23,000 genes, whereas the microbes residing on and in the human body encompass more than 3–4 million genes. These microbes play a role in maturation of the immune system, metabolic balance, brain function and disease susceptibility; use and overuse of antibiotics has been tied experimentally to increases in obesity, metabolic syndrome, atherosclerosis and immune-mediated diseases.'
      },
      {
        key: 'meta', name: 'Metagenomics',
        def: 'The genomic study of environmental species that have the potential to influence human biology directly or indirectly. Microbiomics is a part of this field.',
        ex: 'Example: exposures to microorganisms in farm environments may be responsible for the lower incidence of asthma among children raised on farms.'
      },
      {
        key: 'metab', name: 'Metabolomics',
        def: 'The study of the range of metabolites in cells or organs and the ways they are altered in disease states.',
        ex: 'The aging process itself may leave telltale metabolic footprints that allow prediction (and possibly prevention) of organ dysfunction and disease; disease-associated patterns are likely to be found in lipids, carbohydrates, membranes, mitochondria and mitochondrial function, and other vital components of cells and tissues.'
      },
      {
        key: 'expo', name: 'Exposomics',
        def: 'The study of the exposome: the environmental exposures, such as smoking, sunlight, diet, exercise, education and violence, that together have an enormous impact on health.',
        ex: 'Like the other omics, it adds to the large number of variables that can be assessed in each patient. Because results vary among patients, preclinical disease and disease states are hard to define unequivocally, so systems biology and network medicine are being applied to this “big data.”'
      }
    ];

    root.querySelector('noscript')?.remove();
    const app = document.createElement('div');
    root.append(app);

    let order = FIELDS.map((_, k) => k);
    let picks = {};     // key -> chosen field key
    let checked = false;
    let revealAll = false;

    function shuffle() {
      for (let k = order.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [order[k], order[j]] = [order[j], order[k]];
      }
      // keep the first item from always being the same one after a reshuffle
    }

    function render() {
      const opts = FIELDS.map((f) => `<option value="${f.key}">${esc(f.name)}</option>`).join('');
      let h = '<div class="om-list">';
      order.forEach((idx, n) => {
        const f = FIELDS[idx];
        const p = picks[f.key] || '';
        const ok = checked && p === f.key;
        const bad = checked && p !== f.key;
        h += `<div class="om-item ${ok ? 'ok' : ''} ${bad ? 'no' : ''}">
          <p class="om-def"><b>${n + 1}.</b> ${esc(f.def)}</p>
          <label class="sr-only" for="om-sel-${f.key}">Field for definition ${n + 1}</label>
          <select class="w-select" id="om-sel-${f.key}" data-key="${f.key}">
            <option value="">Choose the field…</option>${opts}
          </select>`;
        if (ok) h += `<p class="om-ex"><b>${revealAll ? 'Answer' : 'Correct'} — ${esc(f.name)}.</b> ${esc(f.ex)}</p>`;
        else if (bad && revealAll) h += `<p class="om-ex"><b>Answer: ${esc(f.name)}.</b> ${esc(f.ex)}</p>`;
        else if (bad) h += `<p class="om-ex">${p ? 'Not quite — try again, or use “Show answers.”' : 'Choose a field first.'}</p>`;
        h += '</div>';
      });
      h += '</div>';
      const right = FIELDS.filter((f) => picks[f.key] === f.key).length;
      h += '<div class="sc-nav" style="display:flex;flex-wrap:wrap;gap:8px">';
      h += '<button type="button" class="btn primary" data-act="check">Check answers</button>';
      h += '<button type="button" class="btn" data-act="show">Show answers</button>';
      h += '<button type="button" class="btn" data-act="reset">Reshuffle &amp; reset</button>';
      h += '</div>';
      if (checked) {
        h += `<div class="w-feedback ${right === FIELDS.length ? 'ok' : 'no'}" role="status"><b>${right} of ${FIELDS.length} correct.</b> ${right === FIELDS.length ? 'Every definition matched.' : 'Check the distinction between microbiomics (resident microbes of humans and other mammals) and metagenomics (environmental species with the potential to influence human biology; microbiomics is a part of it).'}</div>`;
      }
      app.innerHTML = h;
      app.querySelectorAll('select').forEach((s) => { s.value = picks[s.dataset.key] || ''; });
    }

    app.addEventListener('change', (e) => {
      const s = e.target.closest('select');
      if (!s) return;
      picks[s.dataset.key] = s.value;
    });

    app.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.act === 'check') {
        checked = true; revealAll = false; render();
      } else if (b.dataset.act === 'show') {
        checked = true; revealAll = true;
        FIELDS.forEach((f) => { picks[f.key] = f.key; });
        render();
      } else if (b.dataset.act === 'reset') {
        picks = {}; checked = false; revealAll = false;
        shuffle(); render();
      }
    });

    shuffle();
    render();
  })();
});
