/* Chapter 3 — Vaccine Opposition and Hesitancy: chapter widgets */
P1.ready(() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ------------------------------------------------------------------
   * 1. Vaccine acceptance continuum (Figure 3-1, redrawn)
   * ------------------------------------------------------------------ */
  (function continuum() {
    const root = document.querySelector('#w-continuum .w-body');
    if (!root) return;
    const tiers = [
      {
        name: 'Active demand – no doubts or concerns', short: 'Active demand',
        side: 'Accepts vaccines', approach: ['Presumptive'],
        chars: ['Confidence', 'Considers vaccines important', 'Considers vaccines safe', 'Trusts HCP, vaccines and the health system', 'Social norm is vaccinating'],
        talk: 'A very short conversation. Answer any questions so the patient stays in active demand — and still give a strong recommendation.',
        follow: 'Usually only confirm and document receipt (if not vaccinated at the point of care) and deal with any later questions — often without an office visit.',
        tip: 'Most people sit here: this is the largest group, at the base of the pyramid.'
      },
      {
        name: 'Hesitant – minor doubts and concerns', short: 'Minor doubts',
        side: 'Accepts vaccines', approach: ['Presumptive'],
        chars: ['Leans toward thinking about vaccine risk', 'Complacency: low perceived benefit of vaccination', 'Can move up or down the continuum with influences — an HCP recommendation, a vaccine scare, an outbreak', 'Trusts HCPs and the health system', 'Convenience: needs few barriers to vaccination'],
        talk: 'A longer conversation, but vaccination can probably happen at the same visit. There is potential to move this patient into active demand.',
        follow: 'If they accept: confirm and document receipt (if given elsewhere), check it was well tolerated, and reinforce the safety and effectiveness message.',
        tip: 'Levers: a strong recommendation from a trusted HCP (or a local influenza outbreak) pushes toward vaccination; a vaccine scare or social-media misinformation pushes away. Keep barriers low.'
      },
      {
        name: 'Hesitant – many doubts and concerns', short: 'Many doubts',
        side: 'Accepts vaccines', approach: ['Presumptive (figure bracket)', 'Participatory may suit better (text)'],
        chars: ['Focused on vaccine risks', 'A conversation with a trusted HCP is strongly influential', 'Trusts HCPs', 'Actively looks for information and wants to verify it', 'Wants advice specific to their child', 'Confused by conflicting information', 'Social norm is vaccinating, but may feel conflicted by it'],
        talk: 'A longer conversation; vaccination may need several visits. Tailor: find out what they have read, what worries them and whom they trust.',
        follow: 'If they accept: confirm receipt, tolerance, and reinforce. If not yet, but willing to review information: offer a follow-up appointment to reinforce the recommendation and answer further questions.',
        tip: 'The figure brackets this tier with the presumptive approach, but the text suggests a participatory/guiding style may suit patients with many doubts — a strictly presumptive style can make them feel pressured before their concerns are heard.'
      },
      {
        name: 'Late and selective', short: 'Late & selective',
        side: 'Rejects vaccines', approach: ['Participatory'],
        chars: ['Questions the safety and necessity of vaccines', 'Actively seeks information from many sources', 'Torn about whom to trust', 'Social norm is not vaccinating', 'May have had a negative or traumatic experience with the health system'],
        talk: 'Vaccination may not happen. A strong trusting relationship with the HCP and many visits and conversations are needed.',
        follow: 'If willing to review information, offer follow-up appointments; revisit and reinforce at every encounter.',
        tip: 'A participatory approach keeps rapport and dialogue going even when it does not produce immediate uptake — but a strong recommendation is still made at each visit.'
      },
      {
        name: 'Refuses', short: 'Refuses',
        side: 'Rejects vaccines', approach: ['Participatory'],
        chars: ['Strong distrust of the health system, pharmaceutical industry and government', 'Strong-willed and committed against vaccines', 'Negative or traumatic experiences with HCPs and the health system', 'May use a natural approach to health or alternative practitioners', 'May have strong religious or moral reasons for refusal', 'May cluster in communities (geographic and online)'],
        talk: 'Vaccination is very unlikely. Discuss other strategies to protect the individual and the community.',
        follow: 'Focus on common goals of care, preserve the therapeutic relationship, document the refusal clearly, continue tailored communication and stay open — refusal is rarely static.',
        tip: 'The smallest group, at the top of the pyramid. The figure notes they may cluster in communities (geographic and online).'
      }
    ];

    root.querySelector('.cont-static')?.remove();
    const wrap = document.createElement('div');
    wrap.className = 'cont-wrap';
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 430 360');
    svg.setAttribute('class', 'w-svg');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Vaccine acceptance pyramid: choose a tier');
    const cx = 160, top = 10, bot = 350;
    const half = (y) => 28 + Math.max(0, (y - top)) / (bot - top) * 130;
    const bounds = [350, 280, 210, 140, 75, 10]; // tier i spans bounds[i+1]..bounds[i]
    const groups = [];
    tiers.forEach((t, i) => {
      const y0 = bounds[i + 1], y1 = bounds[i];
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'pyr t' + i);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', t.name);
      g.setAttribute('aria-pressed', 'false');
      const p = document.createElementNS(NS, 'polygon');
      p.setAttribute('points', [
        [cx - half(y0), y0], [cx + half(y0), y0], [cx + half(y1), y1], [cx - half(y1), y1]
      ].map((a) => a.join(',')).join(' '));
      const tx = document.createElementNS(NS, 'text');
      tx.setAttribute('x', cx);
      tx.setAttribute('y', (y0 + y1) / 2 + 5);
      tx.setAttribute('text-anchor', 'middle');
      tx.textContent = t.short;
      g.append(p, tx);
      g.addEventListener('click', () => select(i));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); }
        if (e.key === 'ArrowUp' && i < tiers.length - 1) { e.preventDefault(); select(i + 1); groups[i + 1].focus(); }
        if (e.key === 'ArrowDown' && i > 0) { e.preventDefault(); select(i - 1); groups[i - 1].focus(); }
      });
      groups.push(g);
      svg.appendChild(g);
    });
    // brackets on the right
    const brace = (y0, y1, l1, l2) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('class', 'brace');
      path.setAttribute('d', `M318 ${y0 + 3} h8 V${y1 - 3} h-8`);
      svg.appendChild(path);
      [l1, l2].forEach((s, k) => {
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('class', 'brace-l');
        t.setAttribute('x', 334);
        t.setAttribute('y', (y0 + y1) / 2 - 4 + k * 17);
        t.textContent = s;
        svg.appendChild(t);
      });
    };
    brace(10, 140, 'Rejects', 'Participatory');
    brace(140, 350, 'Accepts', 'Presumptive');

    const left = document.createElement('div');
    left.appendChild(svg);
    const pills = document.createElement('div');
    pills.className = 'w-choices';
    pills.setAttribute('role', 'group');
    pills.setAttribute('aria-label', 'Choose a tier');
    const pillBtns = tiers.slice().reverse().map((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t.short;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => select(tiers.indexOf(t)));
      pills.appendChild(b);
      return b;
    }).reverse();
    left.appendChild(pills);

    const panel = document.createElement('div');
    panel.className = 'cont-panel w-out';
    panel.setAttribute('aria-live', 'polite');
    wrap.append(left, panel);
    root.appendChild(wrap);

    function select(i) {
      const t = tiers[i];
      groups.forEach((g, k) => g.setAttribute('aria-pressed', String(k === i)));
      pillBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      panel.innerHTML =
        `<h5>${esc(t.name)}</h5>` +
        `<span class="appr">${esc(t.side)}</span>` + t.approach.map((a) => `<span class="appr">${esc(a)}</span>`).join('') +
        `<p class="lbl">Characteristics</p><ul>${t.chars.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` +
        `<p class="lbl">The conversation</p><p>${esc(t.talk)}</p>` +
        `<p class="lbl">Follow-up</p><p>${esc(t.follow)}</p>` +
        `<p class="lbl">Teaching note</p><p class="w-note">${esc(t.tip)}</p>`;
    }
    select(2);
  })();

  /* ------------------------------------------------------------------
   * 2. Measles outbreak explorer (Table 3-1)
   * ------------------------------------------------------------------ */
  (function outbreaks() {
    const root = document.querySelector('#w-outbreaks .w-body');
    if (!root) return;
    const D = [
      { y: 2010, c: 'Canada', n: 70, imp: true, rel: false, s: 'Infected traveller to the 2010 Winter Olympics → under- and unvaccinated local population, British Columbia.' },
      { y: 2011, c: 'Canada', n: 776, imp: true, rel: true, s: 'Imported from France by an unvaccinated traveller returning to Quebec; spread in a nonvaccinating religious community and outside it. Most cases under- or unvaccinated.' },
      { y: 2011, c: 'United States', n: 118, imp: true, rel: false, s: '46 of 118 cases in travellers returning from Europe and Asia/Pacific; 105 (89%) unvaccinated.' },
      { y: 2013, c: 'United States', n: 58, imp: true, rel: true, s: 'Imported by an unvaccinated traveller returning from Europe; spread in a nonvaccinating religious community in New York.' },
      { y: 2014, c: 'Canada', n: 433, imp: true, rel: true, s: 'Imported from the Netherlands; spread in a nonvaccinating religious community in British Columbia.' },
      { y: 2014, c: 'United States', n: 383, imp: false, rel: true, s: 'Nonvaccinating religious communities in Ohio.' },
      { y: 2015, c: 'United States', n: 147, imp: false, rel: false, s: 'Multistate/multicountry outbreak linked to Disneyland; more than 80% of cases unvaccinated.' },
      { y: 2015, c: 'Canada', n: 159, imp: true, rel: true, s: 'Imported from the US (part of the Disneyland outbreak) by an unvaccinated traveller; spread in a nonvaccinating religious community in Quebec.' },
      { y: 2017, c: 'United States', n: 75, imp: false, rel: false, s: 'Undervaccinated community in Minnesota; 95% of patients unvaccinated.' },
      { y: 2018, c: 'United States', n: 375, imp: true, rel: true, s: 'Imported by unvaccinated travellers returning from Israel; spread in nonvaccinating religious communities in New York and New Jersey.' },
      { y: 2019, c: 'Canada', n: 31, imp: true, rel: false, s: 'Imported from Vietnam by a traveller returning to British Columbia; spread through local schools among under- and unvaccinated persons → province-wide mass measles immunization campaign for schoolchildren.' },
      { y: 2019, c: 'United States', n: 1282, imp: false, rel: true, s: 'Outbreaks in 10 states; 73% of cases (~935) linked to nonvaccinating religious communities in New York.' }
    ];
    const max = Math.max(...D.map((d) => d.n));
    let country = 'All', hi = 'none', sel = -1;

    const mkChoices = (label, opts, get, set) => {
      const box = document.createElement('div');
      box.className = 'w-choices';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', label);
      const btns = opts.map(([v, t]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = t;
        b.addEventListener('click', () => { set(v); btns.forEach((x, k) => x.setAttribute('aria-pressed', String(opts[k][0] === get()))); render(); });
        b.setAttribute('aria-pressed', String(v === get()));
        box.appendChild(b);
        return b;
      });
      return box;
    };
    const lab1 = document.createElement('p'); lab1.className = 'w-note'; lab1.textContent = 'Country';
    const lab2 = document.createElement('p'); lab2.className = 'w-note'; lab2.textContent = 'Highlight outbreaks that…';
    root.append(
      lab1, mkChoices('Country', [['All', 'Both'], ['United States', 'United States'], ['Canada', 'Canada']], () => country, (v) => { country = v; }),
      lab2, mkChoices('Highlight', [['none', 'Show all'], ['imp', 'were imported by a traveller'], ['rel', 'spread in nonvaccinating religious communities']], () => hi, (v) => { hi = v; })
    );
    const legend = document.createElement('div');
    legend.className = 'legend';
    legend.innerHTML = '<span><i style="background:var(--blue)"></i>United States</span><span><i style="background:var(--coral)"></i>Canada</span><span>Bar length = number of cases</span>';
    const chart = document.createElement('div');
    const summary = document.createElement('div');
    summary.className = 'w-out';
    summary.setAttribute('aria-live', 'polite');
    const detail = document.createElement('div');
    detail.className = 'w-feedback ok';
    detail.hidden = true;
    root.append(legend, chart, summary, detail);

    function render() {
      chart.innerHTML = '';
      const shown = D.map((d, i) => ({ d, i })).filter(({ d }) => country === 'All' || d.c === country);
      shown.forEach(({ d, i }) => {
        const row = document.createElement('div');
        const match = hi === 'none' || d[hi];
        row.className = 'ob-row' + (match ? '' : ' dim') + (sel === i ? ' sel' : '');
        const lab = document.createElement('span');
        lab.className = 'ob-lab';
        lab.textContent = `${d.y} ${d.c === 'Canada' ? 'CAN' : 'USA'}`;
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', `${d.y}, ${d.c}: ${d.n} cases. Show details`);
        b.innerHTML = `<span class="ob-track"><span class="ob-fill ${d.c === 'Canada' ? 'ca' : 'us'}" style="width:${Math.max(0, d.n / max * 100).toFixed(1)}%"></span><span class="ob-val">${d.n}</span></span>`;
        b.addEventListener('click', () => { sel = i; render(); });
        row.append(lab, b);
        chart.appendChild(row);
      });
      const m = shown.filter(({ d }) => hi === 'none' || d[hi]);
      const tot = m.reduce((a, { d }) => a + d.n, 0);
      const all = shown.reduce((a, { d }) => a + d.n, 0);
      summary.innerHTML = hi === 'none'
        ? `<b>${shown.length}</b> outbreaks · <b>${all.toLocaleString()}</b> cases in total (${country === 'All' ? 'both countries' : esc(country)}), 2010–2019.`
        : `<b>${m.length} of ${shown.length}</b> outbreaks ${hi === 'imp' ? 'were started by an imported case' : 'spread in nonvaccinating religious communities'} — <b>${tot.toLocaleString()}</b> of ${all.toLocaleString()} cases. ` +
          (hi === 'imp' ? 'Returning travellers seeded most outbreaks; the 2015 Canadian outbreak was imported from the US Disneyland outbreak.' : 'Clusters of unvaccinated people, invisible in national averages, sustained the spread.');
      if (sel >= 0 && shown.some((x) => x.i === sel)) {
        const d = D[sel];
        detail.hidden = false;
        detail.innerHTML = `<b>${d.y} / ${esc(d.c)} — ${d.n} cases.</b> ${esc(d.s)}`;
      } else detail.hidden = true;
    }
    render();
  })();

  /* ------------------------------------------------------------------
   * 3. Which C is it? (complacency / convenience / confidence)
   * ------------------------------------------------------------------ */
  (function sorter() {
    const root = document.querySelector('#w-sort .w-body');
    if (!root) return;
    const C = ['Complacency', 'Convenience', 'Confidence'];
    const items = [
      { t: '“I’m healthy and I never catch the flu, so I don’t really need the shot.”', a: 0, why: 'Low perceived risk of the disease, so vaccination doesn’t seem necessary — complacency. A strong recommendation or a local influenza outbreak can shift it.' },
      { t: '“The clinic is two bus rides away and is only open while I’m at work.”', a: 1, why: 'Geographic accessibility is a convenience factor.' },
      { t: '“Last time the nurse told me off for not vaccinating my kids. I’d rather not go back.”', a: 1, why: 'Being criticized or scolded makes services feel unsafe or uncomfortable — the chapter places this under convenience.' },
      { t: '“I don’t trust the drug companies that make these vaccines.”', a: 2, why: 'The chapter’s “crisis of confidence” includes a lack of trust in pharmaceutical companies, alongside distrust of vaccines, HCPs, the health system and governments.' },
      { t: '“Those diseases aren’t really a danger these days, so vaccinating isn’t a priority for me.”', a: 0, why: 'When the perceived risk of vaccine-preventable disease is low and vaccination is not deemed a necessary preventive action — and other lifestyle or health factors take priority — that is complacency.' },
      { t: '“The leaflets aren’t in my language and I struggle with the medical words.”', a: 1, why: 'Language and health literacy are convenience factors.' },
      { t: '“I don’t trust the officials who decided which vaccines are on the schedule.”', a: 2, why: 'Confidence includes trust in the policymakers and governments who decide which vaccines are needed and used.' },
      { t: '“I can’t afford it this month.”', a: 1, why: 'Affordability is a convenience factor. (Still recommend strongly, explain risks and benefits, know funding options such as the Vaccines for Children Program, and let the patient decide.)' },
      { t: '“I worry vaccines might not be safe.”', a: 2, why: 'Confidence is based on trust in the safety and efficacy of vaccines.' }
    ];
    let score = 0, done = 0;
    const tally = document.createElement('p');
    tally.className = 'w-note';
    tally.setAttribute('aria-live', 'polite');
    const upd = () => { tally.textContent = `Answered ${done} of ${items.length} · correct first time: ${score}`; };
    items.forEach((it) => {
      const box = document.createElement('div');
      box.className = 'sort-item';
      const p = document.createElement('p'); p.textContent = it.t;
      const ch = document.createElement('div'); ch.className = 'w-choices'; ch.setAttribute('role', 'group'); ch.setAttribute('aria-label', 'Choose the C');
      const fb = document.createElement('div'); fb.className = 'w-feedback'; fb.hidden = true;
      let first = true;
      C.forEach((c, k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = c; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          ch.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
          b.setAttribute('aria-pressed', 'true');
          const ok = k === it.a;
          if (first) { first = false; done++; if (ok) score++; upd(); }
          fb.hidden = false;
          fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
          fb.innerHTML = (ok ? '<b>Yes — ' : '<b>Not quite — it’s ') + C[it.a] + '.</b> ' + esc(it.why);
        });
        ch.appendChild(b);
      });
      box.append(p, ch, fb);
      root.appendChild(box);
    });
    upd();
    root.appendChild(tally);
  })();

  /* ------------------------------------------------------------------
   * 4. Conversation practice simulator
   * ------------------------------------------------------------------ */
  (function convo() {
    const root = document.querySelector('#w-convo .w-body');
    if (!root) return;
    const S = [
      {
        who: 'Routine visit · parent of a 1-year-old',
        stem: 'The parent has brought every vaccine on time, has no concerns and trusts your practice. The MMR dose is due today.',
        opts: [
          { t: 'Tell them their child is due for MMR today, and ask if they have any questions before you give it.', ok: true, f: 'This is an active-demand parent: a presumptive/directive style gives the highest uptake, and a very short conversation that answers any questions keeps them in active demand.' },
          { t: 'Open a long exploratory discussion of their views on each vaccine before deciding anything.', ok: false, f: 'Not needed here. A participatory style suits patients with many doubts, late/selective patients and those inclined to refuse; for active demand a short, presumptive conversation is appropriate.' },
          { t: 'Leave it today — they’re clearly on top of things and will remember next time.', ok: false, f: 'That is a missed opportunity: an encounter with an eligible patient that does not end in vaccination. Missed opportunities contribute to undervaccination.' }
        ]
      },
      {
        who: 'Well-child visit · worried parent',
        stem: 'A parent trusts you but has read online that MMR causes autism, is confused by conflicting information and wants advice specific to their child.',
        opts: [
          { t: 'Tell them the internet is full of nonsense and they should know better.', ok: false, f: 'Scolding makes care feel unsafe (a convenience barrier) and damages trust. This parent is hesitant with many doubts — a conversation with a trusted HCP is strongly influential, so use it.' },
          { t: 'Ask what they have read and what worries them most; explain that autism after MMR is not supported by evidence; compare real risks (febrile seizure ~3 in 10,000 vaccinated children, nearly all recovering quickly, vs encephalitis in 1 in 1000 children with measles); recommend MMR strongly; give vetted resources and offer a follow-up.', ok: true, f: 'Tailored, transparent and accurate, strong, resourced and revisited — all five features. A participatory opening fits a parent with many doubts, and a follow-up visit may be needed.' },
          { t: 'Say it’s entirely their choice and you don’t want to influence them.', ok: false, f: 'That abandons the single most powerful tool you have: an unambiguous, strong recommendation from a trusted HCP, which should be made at every encounter.' }
        ]
      },
      {
        who: 'Diabetes clinic · adult, 58',
        stem: 'You are reviewing glucose control. The record shows childhood vaccines but no adult vaccines. You don’t give vaccines in this clinic.',
        opts: [
          { t: 'Stick to diabetes — vaccines are the primary care physician’s job.', ok: false, f: 'Every encounter is an opportunity; the chapter gives a routine diabetes clinic visit as an example. HCPs who don’t vaccinate should still recommend — and many adults have no regular follow-up elsewhere.' },
          { t: 'Recommend staying up to date, ask whether skipping adult vaccines was a decision or something got in the way, then tell them where they can be vaccinated and check at the next visit.', ok: true, f: 'Tailored (distinguishing hesitancy from access barriers), and it closes the loop: if you don’t vaccinate at the point of care, say where (public health clinic, pharmacy, travel clinic, referral) and confirm at follow-up.' },
          { t: 'Hand them a printout of the adult schedule without comment.', ok: false, f: 'Written resources support a recommendation; they don’t replace one. Make it strong and discuss it, then provide trustworthy material to review afterwards.' }
        ]
      },
      {
        who: 'Clinic · adult declining today',
        stem: 'An adult tells you they are not comfortable having any vaccine today and doesn’t want to argue.',
        opts: [
          { t: 'Drop the topic for good to protect your rapport.', ok: false, f: 'Fear of harming rapport is a common reason HCPs avoid the topic, but demand and refusal are rarely static. Keep the relationship and keep the door open.' },
          { t: 'Acknowledge their discomfort, state clearly that you recommend vaccines because you are convinced they are the best protection against some serious diseases, and ask what might lead them to consider it in future.', ok: true, f: 'A strong recommendation that respects the patient — one of the Table 3-2 examples. Keep the door open and revisit at later encounters.' },
          { t: 'Insist that they cannot leave until they agree.', ok: false, f: 'Pressure alienates people higher on the pyramid who feel their concerns have not been heard, and it undermines the trust a future recommendation depends on.' }
        ]
      },
      {
        who: 'Vaccine visit · ingredient question',
        stem: 'A parent says: “Isn’t there aluminum in vaccines?”',
        opts: [
          { t: 'Say no, there isn’t.', ok: false, f: 'Inaccurate — some vaccines do contain aluminum. Recommendations must be transparent and accurate.' },
          { t: 'Agree that some vaccines contain aluminum to help the immune response, and explain that aluminum is also in food and water and that the amount in vaccines is similar to or less than in breast milk or infant formula.', ok: true, f: 'Transparent and accurate: confirm what is true, then put it in context (Table 3-2).' },
          { t: 'Tell them ingredient questions are not worth discussing.', ok: false, f: 'Most adults — even those whose children are fully immunized — have questions or misconceptions that should be addressed.' }
        ]
      },
      {
        who: 'Follow-up · after vaccination',
        stem: 'A patient developed symptoms after a vaccine last month and is now reluctant to have the next dose.',
        opts: [
          { t: 'Reassure them it was certainly unrelated and move on.', ok: false, f: 'Be honest. Identify and follow up every patient with an adverse event, whatever their prior attitude, and report it.' },
          { t: 'Acknowledge it may have been an adverse reaction, report it to the health authority (VAERS in the US; the Canadian AEFI Surveillance System), and discuss how to prevent symptoms next time.', ok: true, f: 'Follow-up, reporting and planning preserve trust; adverse events, though rare, can affect future willingness to vaccinate. Background rates (expected events over 4 weeks in an unvaccinated population) can help judge whether an event is expected.' },
          { t: 'Advise them to avoid all vaccines from now on.', ok: false, f: 'Not supported by the chapter: discuss risks and benefits and plan the next dose; most associated events are very rare and resolve quickly.' }
        ]
      },
      {
        who: 'Clinic · parent of a teenage son',
        stem: 'Last visit you recommended COVID vaccine for their son; the parent was worried about myocarditis and took home some information.',
        opts: [
          { t: 'Recall last visit’s discussion, acknowledge that myocarditis is a known rare effect in young males with good outcomes in these cases, weigh it against the risks of infection, and ask whether they read the information or have more questions.', ok: true, f: 'Revisiting and reinforcement, plus honesty about known rare side effects and placing vaccine risk in the context of disease risk.' },
          { t: 'Don’t bring it up unless they do.', ok: false, f: 'Every encounter is a chance to revisit and reinforce; hesitant patients who are willing to review information should be followed up.' },
          { t: 'Tell them there are no side effects at all.', ok: false, f: 'False reassurance undermines transparency. Describe known rare effects honestly, with their outcomes.' }
        ]
      },
      {
        who: 'Clinic · cost barrier',
        stem: 'A recommended vaccine isn’t covered by public funding or the patient’s insurance. You suspect they can’t afford it.',
        opts: [
          { t: 'Skip the recommendation to avoid embarrassing them.', ok: false, f: 'Do not withhold the recommendation because of assumed cost.' },
          { t: 'Recommend it strongly, explain risks and benefits, mention alternative funding where it applies (e.g., the Vaccines for Children Program for US children <19 years with financial barriers), and let the patient decide whether they can afford it.', ok: true, f: 'Exactly the chapter’s advice — and affordability is a convenience factor you can sometimes remove.' },
          { t: 'Tell them it’s optional because it isn’t funded.', ok: false, f: 'Funding status doesn’t change the medical recommendation. The risks and benefits still need to be communicated with a strong recommendation.' }
        ]
      },
      {
        who: 'Primary care · firm refuser',
        stem: 'A patient who uses alternative practitioners refuses all vaccines and does not want to discuss it.',
        opts: [
          { t: 'Tell them you can no longer be their doctor.', ok: false, f: 'The chapter advises preserving the therapeutic relationship and focusing on common goals of care.' },
          { t: 'Focus on shared goals of care, document the refusal clearly, keep communication tailored, and remain open to future discussion.', ok: true, f: 'Refusal is rarely static. With people who refuse, discuss other strategies to protect them and the community, and keep the door open.' },
          { t: 'Use the presumptive script repeatedly at every visit until they give in.', ok: false, f: 'A strictly presumptive approach may alienate people at the top of the pyramid; a participatory approach suits them better and keeps dialogue going.' }
        ]
      }
    ];

    // vary where the correct option sits (deterministic rotation per scenario)
    const ROT = [0, 0, 1, 2, 0, 2, 0, 1, 2];
    S.forEach((s, k) => { const r = ROT[k] % s.opts.length; s.opts = s.opts.slice(r).concat(s.opts.slice(0, r)); });
    let i = 0, score = 0;
    const answered = new Array(S.length).fill(null);
    const stem = document.createElement('div'); stem.className = 'cv-stem';
    const opts = document.createElement('div'); opts.className = 'cv-opts';
    const fb = document.createElement('div'); fb.className = 'w-feedback'; fb.hidden = true; fb.setAttribute('aria-live', 'polite');
    const nav = document.createElement('div'); nav.className = 'cv-nav';
    const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'btn'; prev.textContent = '← Back';
    const prog = document.createElement('span'); prog.className = 'cv-prog';
    const next = document.createElement('button'); next.type = 'button'; next.className = 'btn primary'; next.textContent = 'Next →';
    nav.append(prev, prog, next);
    root.append(stem, opts, fb, nav);
    prev.addEventListener('click', () => { if (i > 0) { i--; draw(); } });
    next.addEventListener('click', () => { if (i < S.length - 1) { i++; draw(); } else { i = 0; draw(); } });

    function draw() {
      const s = S[i];
      stem.innerHTML = `<p class="who">Scenario ${i + 1} of ${S.length} · ${esc(s.who)}</p><p style="margin:0">${esc(s.stem)}</p>`;
      opts.innerHTML = '';
      s.opts.forEach((o, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = o.t;
        if (answered[i] === k) b.className = o.ok ? 'picked-ok' : 'picked-no';
        b.addEventListener('click', () => {
          if (answered[i] === null && o.ok) score++;
          if (answered[i] === null) answered[i] = k;
          else answered[i] = k;
          opts.querySelectorAll('button').forEach((x, j) => { x.className = j === k ? (o.ok ? 'picked-ok' : 'picked-no') : ''; });
          showFb(o);
          drawProg();
        });
        opts.appendChild(b);
      });
      if (answered[i] !== null) showFb(s.opts[answered[i]]); else fb.hidden = true;
      prev.disabled = i === 0;
      next.textContent = i === S.length - 1 ? 'Start again ↺' : 'Next →';
      drawProg();
    }
    function showFb(o) {
      fb.hidden = false;
      fb.className = 'w-feedback ' + (o.ok ? 'ok' : 'no');
      fb.innerHTML = `<b>${o.ok ? 'Good choice.' : 'Think again.'}</b> ${esc(o.f)}`;
    }
    function drawProg() {
      const n = answered.filter((x) => x !== null).length;
      prog.textContent = `Answered ${n}/${S.length} · best-first-try ${score}`;
    }
    draw();
  })();
});
