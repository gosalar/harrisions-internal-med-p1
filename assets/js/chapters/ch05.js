/* Chapter 5 · Precision Medicine and Clinical Care — chapter widgets.
   1. #w-sorter    Convergent or divergent? sort the chapter's own examples
   2. #w-universe  Explore the layers of the "universe of precision medicine" (Fig. 5-3)
   3. #w-net       Toy interactome: tissue filter shrinks the disease module; drug proximity (Figs 5-4, 5-6)
   4. #w-enrich    Enrichment strategies side by side (Fig. 5-8)
   Clinical content comes from the chapter. The network and the dot population are schematic and labelled as such. */
P1.ready(() => {
  'use strict';
  const { h, $, $$ } = P1;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs = {}, ...kids) => {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) el.setAttribute(k, v);
    for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(kid));
    return el;
  };
  const shuffle = (arr, rnd = Math.random) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* ================================================================ 1. Convergent / divergent sorter */
  (function sorter() {
    const root = $('#w-sorter .w-body');
    if (!root) return;
    const COMMON = ' Both patterns result from genomic context coupled with unique exposures over a lifetime (Fig. 5-2).';
    const S = [
      { t: 'conv', label: 'Hypertrophied myocardium', s: 'Hypertrophied myocardium is found in hypertrophic cardiomyopathy, infiltrative cardiomyopathies, critical aortic stenosis and untreated, long-standing hypertension.',
        why: 'Different diseases arrive at a similar pathophenotype: the chapter’s first example of <b>convergent phenotypes</b>.' },
      { t: 'conv', label: 'Thrombotic microangiopathy', s: 'Thrombotic microangiopathy is found in malignant hypertension, scleroderma renal crisis, thrombotic thrombocytopenic purpura, eclampsia and antiphospholipid syndrome.',
        why: 'Several different diseases share one tissue picture: <b>convergent</b>. This is why the end-organ label alone cannot tell you the driver.' },
      { t: 'conv', label: 'End-stage kidney disease or heart failure', s: 'Many different diseases can cause end-stage kidney disease or heart failure.',
        why: 'The chapter uses this to show how Oslerian diagnosis fails to separate different etiologies that share a <b>common pathophenotype</b>: <b>convergent</b>.' },
      { t: 'conv', label: 'Tumours of one organ with one name', s: 'Genetic analysis of neoplasms that originate from the same organ and share a common name reveals substantial heterogeneity, often with pathophysiologic and therapy-affecting consequences.',
        why: 'One name and one organ hide several underlying diseases: the chapter lists this under <b>convergent phenotypes</b>.' },
      { t: 'conv', label: 'Fig. 5-2A: HCM-like picture', s: 'Mutations in more than 11 sarcomeric proteins (more than 1400 variants), hypertensive heart disease, aortic stenosis, Fabry’s disease and Pompe’s disease can all produce the hypertrophic cardiomyopathy picture.',
        why: 'Fig. 5-2A, <b>many causes → one picture</b>: convergent. Note that aortic stenosis appears here as one cause of a shared picture, and again in the next kind of question as a single disease with several presentations.' },
      { t: 'div', label: 'Cystic fibrosis', s: 'Patients with cystic fibrosis show different clinical manifestations.',
        why: 'The same basic disease produces very different pathophenotypes: <b>divergent phenotypes</b> (Chap. 479).' },
      { t: 'div', label: 'Sickle cell: stroke vs acute chest syndrome', s: 'Among people with sickle cell anemia, some develop stroke while others develop acute chest syndrome.',
        why: 'One disease, one primary driver, different expression depending on the person’s <b>genomic context</b> (modifier genes): <b>divergent</b>.' },
      { t: 'div', label: 'Incomplete penetrance', s: 'Many common genetic diseases show incomplete penetrance.',
        why: 'The same genetic disease expressed very differently, or not at all, in different people: the chapter lists this as <b>divergent</b>.' },
      { t: 'div', label: 'Antiphospholipid syndrome', s: 'Antiphospholipid syndrome presents as venous thromboembolism, thrombotic stroke, mesenteric thrombosis, coronary thrombosis or livedo reticularis.',
        why: 'Fig. 5-2B, <b>one disease → many presentations</b>: divergent.' },
      { t: 'div', label: 'Aortic stenosis presentations', s: 'Patients with aortic stenosis present with syncope, heart failure or angina pectoris.',
        why: 'Fig. 5-2B: the <b>same disease</b> presenting in several distinct ways is divergent. The direction matters: aortic stenosis was also a <i>cause</i> of the hypertrophied-myocardium picture in panel A.' }
    ];
    let order, i, score, answered, bins;
    const head = h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px' });
    const prog = h('span', { class: 'so-n' });
    const scoreEl = h('span', { class: 'so-score', 'aria-live': 'polite' });
    head.append(prog, scoreEl);
    const card = h('div', { class: 'so-card' }, h('div', { class: 'so-n' }, 'Scenario'), h('p'));
    const btnC = h('button', { type: 'button' }, 'Convergent: different diseases, similar picture');
    const btnD = h('button', { type: 'button' }, 'Divergent: same disease, different pictures');
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Choose convergent or divergent' }, btnC, btnD);
    const fb = h('div', { class: 'w-feedback', hidden: true, role: 'status', 'aria-live': 'polite' });
    const next = h('button', { class: 'btn primary', type: 'button', hidden: true }, 'Next →');
    const again = h('button', { class: 'btn', type: 'button', hidden: true }, 'Shuffle and start again');
    const ulC = h('ul'), ulD = h('ul');
    const binsEl = h('div', { class: 'so-bins' },
      h('div', { class: 'so-bin' }, h('h5', {}, 'Convergent bin'), ulC),
      h('div', { class: 'so-bin' }, h('h5', {}, 'Divergent bin'), ulD));
    const note = $('.w-note', root);
    root.append(head, card, choices, fb, h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' }, next, again), binsEl);
    void note;

    const reset = () => {
      order = shuffle(S); i = 0; score = 0; answered = false;
      ulC.innerHTML = ''; ulD.innerHTML = '';
      show();
    };
    const show = () => {
      answered = false;
      fb.hidden = true; next.hidden = true; again.hidden = true; choices.hidden = false;
      [btnC, btnD].forEach((b) => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
      prog.textContent = `Scenario ${i + 1} of ${order.length}`;
      scoreEl.textContent = `Score: ${score} / ${i}`;
      card.querySelector('p').textContent = order[i].s;
    };
    const choose = (guess) => {
      if (answered) return;
      answered = true;
      const c = order[i];
      const ok = guess === c.t;
      if (ok) score++;
      (guess === 'conv' ? btnC : btnD).setAttribute('aria-pressed', 'true');
      [btnC, btnD].forEach((b) => { b.disabled = true; });
      (c.t === 'conv' ? ulC : ulD).append(h('li', {}, c.label));
      fb.className = 'w-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `<b>${ok ? 'Correct.' : (c.t === 'conv' ? 'Not quite: this one is convergent.' : 'Not quite: this one is divergent.')}</b> ${c.why}${COMMON}`;
      fb.hidden = false;
      scoreEl.textContent = `Score: ${score} / ${i + 1}`;
      if (i < order.length - 1) { next.hidden = false; next.focus(); }
      else {
        fb.innerHTML += `<br><b>Finished: ${score} of ${order.length}.</b>`;
        again.hidden = false;
      }
    };
    btnC.addEventListener('click', () => choose('conv'));
    btnD.addEventListener('click', () => choose('div'));
    next.addEventListener('click', () => { i++; show(); });
    again.addEventListener('click', reset);
    reset();
  })();

  /* ================================================================ 2. Universe of precision medicine (Fig. 5-3) */
  (function universe() {
    const root = $('#w-universe .w-body');
    if (!root) return;
    const L = [
      { id: 'dna', grp: 'Network layer', name: 'Genomic network', tissue: 'blood',
        text: 'DNA sequencing (exome or whole genome).',
        pts: ['Whole-blood DNA sequencing would generally apply to any organ-based disease.',
          'For many diseases, genomic variation, inherited or acquired, allows diagnostic precision with greater fidelity and predictive accuracy.',
          'Genomic context (modifier genes) is distinctive for each person and helps predict how a primary driver will show up clinically.'],
        meta: [['Whole blood generally applies to any organ-based disease', 'yes'], ['Needs coupling to detailed phenotyping', '']] },
      { id: 'rna', grp: 'Network layer', name: 'Transcriptomic network', tissue: 'tissue',
        text: 'Gene expression (mRNA).',
        pts: ['Gene expression is often tissue-specific.',
          'Tissue from the organ of interest cannot always, or easily, be obtained, so whole-blood mRNA profiles must be correlated with those of the involved organ.',
          'What matters is not only that a variant is expressed in the tissue but that its protein binding partners are coexpressed there (Fig. 5-4).'],
        meta: [['Often tissue-specific', 'no'], ['Blood profile must be correlated with the organ', 'no']] },
      { id: 'prot', grp: 'Network layer', name: 'Proteomic network', tissue: 'tissue',
        text: 'Protein expression, listed with gene expression (mRNA and protein expression).',
        pts: ['Gene expression, including protein expression, is often tissue-specific.',
          'Coexpression of protein binding partners in the same tissue forms the specific (dys)functional pathways that govern phenotype.',
          'The protein-protein interaction network (the interactome) is a comprehensive map of these interactions in a cell or organ (Chap. 499).'],
        meta: [['Often tissue-specific', 'no'], ['Binding partners must be coexpressed', 'no']] },
      { id: 'met', grp: 'Network layer', name: 'Metabolomic network', tissue: 'tissue',
        text: 'Metabolomics.',
        pts: ['Metabolomics is often tissue-specific.',
          'Whole-blood metabolite profiles should be correlated with those of the involved organ for precise prognostics and therapeutic choices.',
          'Patient-derived induced pluripotent stem cells converted to a cell type of interest have been tried for metabolomic study, but they are not completely consonant with native cells and often add limited information at great expense.'],
        meta: [['Often tissue-specific', 'no'], ['Blood profile must be correlated with the organ', 'no']] },
      { id: 'psy', grp: 'Network layer', name: 'Psychosocial network', tissue: 'other',
        text: 'Social determinants of health and the person’s social and environmental history.',
        pts: ['Understanding social determinants of health is one of the four essential elements of any precision medicine effort.',
          'Quantitative assessments of environmental and social history are not possible to acquire completely, yet this does not make the problem intractable.',
          'In future, personal device data, environmental exposure history, social network interactions and health system data will increasingly help define phenotype.'],
        meta: [['Cannot be captured completely', 'no'], ['Capturing exposures lags behind genomics', 'no']] },
      { id: 'clin', grp: 'Network layer', name: 'Clinical phenotypes', tissue: 'other',
        text: 'Deep phenotyping and endophenotyping.',
        pts: ['Deep phenotyping needs a detailed history (including family history and environmental exposures), relevant physiologic functional studies, and imaging, including molecular imaging where appropriate.',
          'Biochemical, immunologic and molecular tests of body fluids add detail. With functional studies they make up the endophenotype (endotype).',
          'Orthogonal phenotyping assesses features seemingly unrelated to the presentation, because disease can be subclinically manifest in other organ systems.'],
        meta: [['Formalizes what clinicians already notice', 'yes']] },
      { id: 'sc', grp: 'Added on', name: 'Single-cell analyses', cross: true, tissue: 'other',
        text: 'Single-cell gene expression data.',
        pts: ['Increasingly available for different cell and tissue types, including their spatial distribution.',
          'They add complexity to understanding how disease phenotype arises.',
          'Open questions: the contribution of differential expression to the integrated pathophenotype, and how intercellular communication (homologous and heterologous) within an organ influences or is influenced by expression.',
          'In cancer, single-cell mRNA sequencing shows great variability between apparently similar cells, which makes functional interpretation difficult.'],
        meta: [['Under active study', '']] },
      { id: 'ptm', grp: 'Added on', name: 'Post-translational modifications', cross: true, tissue: 'other',
        text: 'The posttranslationally modified proteome.',
        pts: ['Gaining traction as an additional element of comprehensive genomics.',
          'Most genomic features of this kind are not yet available for clinical laboratory testing; those that are available are largely confined to blood testing.'],
        meta: [['Gaining traction', ''], ['Not yet a routine clinical test', 'no']] },
      { id: 'epi', grp: 'Added on', name: 'Epigenomic modifications', cross: true, tissue: 'tissue',
        text: 'The epigenome.',
        pts: ['Gaining traction as an additional element of comprehensive genomics.',
          'Epigenomics is often tissue-specific.',
          'Epigenetic regulation is significantly modulated by environmental exposures and individual experiences. This is part of why the Human Genome Project did not deliver the expected revelations.'],
        meta: [['Often tissue-specific', 'no'], ['Shaped by exposures and experience', '']] },
      { id: 'env', grp: 'Interacts with all layers', name: 'Environmental exposures', cross: true, tissue: 'other',
        text: 'Lifetime exposures that interact with the networks.',
        pts: ['Fig. 5-3 shows the networks interacting with environmental exposures to yield a distinctive phenotype or pathophenotype.',
          'Genomic context coupled with unique exposures over a lifetime explains both convergent and divergent phenotypes.',
          'Our ability to capture meaningful environmental exposures is limited compared with genomics and biochemical testing.'],
        meta: [['Hard to measure quantitatively', 'no']] },
      { id: 'mic', grp: 'Interacts with all layers', name: 'Microbiome interactions', cross: true, tissue: 'other',
        text: 'The metagenome: the personal microbiome of an individual (Chap. 497).',
        pts: ['Gaining traction as an additional element of comprehensive genomics.',
          'A full picture of a person’s comprehensive genome would include DNA, gene expression, mitochondrial function, proteome, metabolome, posttranslational modification of the proteome and metagenome, but this cannot be fully acquired.'],
        meta: [['Gaining traction', '']] },
      { id: 'int', grp: 'Integration', name: 'Network of networks', cross: true, tissue: 'other',
        text: 'Integration of the biologic networks.',
        pts: ['The totality of precision medicine incorporates multidimensional biologic networks; their integration gives a network of networks whose components interact with each other and with environmental exposures.',
          'Precision comes from integrating layers, not from any single one.',
          'Because the networks governing phenotype are overdetermined (redundant), and primary drivers are modified in a weighted way by other genomic features, complete knowledge of every layer is not required.'],
        meta: [['Redundant (overdetermined) networks', 'yes']] },
      { id: 'out', grp: 'Fig. 5-3 outputs', name: 'What integration yields', out: true, tissue: 'other',
        text: 'The five outputs shown in Fig. 5-3.',
        pts: ['Improved understanding of (patho)biology.', 'Complex disease reclassification.', 'Disease prevention.', 'Network-targeted therapies.', 'Precision medicine.',
          'More precision is needed when it is actionable. Otherwise it leads to excessive testing, anxiety and accompanying risks.'],
        meta: [['Worth pursuing when actionable', 'yes']] }
    ];
    let cur = null, filter = 'all';
    const seen = new Set();
    const grid = h('div', { class: 'uv-grid', role: 'group', 'aria-label': 'Layers of the universe of precision medicine' });
    const detail = h('div', { class: 'w-out uv-detail', 'aria-live': 'polite' });
    const count = h('p', { class: 'w-note', style: 'margin:10px 0 0' });
    const fbtn = (key, txt) => h('button', { type: 'button', 'aria-pressed': key === 'all' ? 'true' : 'false', 'data-f': key }, txt);
    const filt = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Highlight layers' },
      fbtn('all', 'All layers'), fbtn('tissue', 'Often tissue-specific'), fbtn('blood', 'Whole blood is enough'));
    const btns = {};
    L.forEach((l) => {
      const b = h('button', { type: 'button', class: (l.cross ? 'cross ' : '') + (l.out ? 'out' : ''), 'aria-pressed': 'false' },
        h('span', { class: 'k' }, l.grp), l.name);
      b.addEventListener('click', () => pick(l.id));
      btns[l.id] = b; grid.append(b);
    });
    root.append(h('p', { class: 'w-note', style: 'margin-bottom:6px' }, 'Highlight layers by one question the chapter asks of each:'), filt, grid, detail, count);

    const paintFilter = () => {
      L.forEach((l) => {
        const on = filter === 'all' || l.tissue === filter;
        btns[l.id].style.opacity = on ? '1' : '.35';
      });
    };
    filt.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-f]');
      if (!b) return;
      filter = b.dataset.f;
      $$('button', filt).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      paintFilter();
    });
    function pick(id) {
      cur = L.find((l) => l.id === id);
      seen.add(id);
      L.forEach((l) => btns[l.id].setAttribute('aria-pressed', l.id === id ? 'true' : 'false'));
      detail.innerHTML = '';
      detail.append(
        h('h5', {}, cur.name),
        h('p', { style: 'margin:0 0 4px' }, cur.text),
        h('ul', {}, cur.pts.map((p) => h('li', {}, p))),
        h('div', { class: 'uv-meta' }, cur.meta.map(([t, c]) => h('span', { class: c }, t))));
      count.textContent = `Explored ${seen.size} of ${L.length} items.`;
    }
    detail.append(h('p', { style: 'margin:0' }, 'Select a layer above to see what the chapter says about it.'));
    count.textContent = `Explored 0 of ${L.length} items.`;
  })();

  /* ================================================================ 3. Toy interactome (Figs 5-4, 5-6) */
  (function net() {
    const root = $('#w-net .w-body');
    if (!root) return;
    const N = {
      S1: { x: 105, y: 105, dz: 1, mod: 1 }, S2: { x: 120, y: 235, dz: 1, mod: 1 }, S3: { x: 300, y: 150, dz: 1, mod: 1 },
      M1: { x: 205, y: 60, mod: 1 }, M2: { x: 225, y: 265, mod: 1 },
      n1: { x: 330, y: 45 }, n2: { x: 420, y: 140 }, n3: { x: 380, y: 265 }, n5: { x: 500, y: 250 },
      t1: { x: 530, y: 100, tg: 1 }, t2: { x: 590, y: 195, tg: 1 }
    };
    const E = [['S1', 'M1'], ['S1', 'S2'], ['S2', 'M2'], ['M1', 'S3'], ['S3', 'M2'], ['S3', 'n2'], ['M1', 'n1'], ['n1', 'n2'],
      ['n2', 'n3'], ['n2', 't1'], ['n3', 'M2'], ['n3', 'n5'], ['n5', 't2']];
    const T = {
      all: { name: 'No tissue filter (whole interactome)', on: Object.keys(N) },
      A: { name: 'Tissue A', on: ['S1', 'S2', 'S3', 'M1', 'M2', 'n1', 'n2', 'n3', 't1'] },
      B: { name: 'Tissue B', on: ['S2', 'S3', 'M2', 'n2', 'n3', 'n5', 't1', 't2'] },
      C: { name: 'Tissue C', on: ['S1', 'M1', 'S3', 'n1', 't1', 't2'] }
    };
    const DRUG = { t1: 'Drug 1 (target t1)', t2: 'Drug 2 (target t2)' };
    const CLOSE = 2;
    let tissue = 'all', sel = null;

    const svg = sv('svg', { class: 'w-svg', viewBox: '0 0 640 320', role: 'img', 'aria-label': 'Toy protein interaction network with a disease module, tissue filter and two drug targets' });
    const sel_ = h('select', { class: 'w-select', 'aria-label': 'Tissue' },
      Object.entries(T).map(([k, v]) => h('option', { value: k }, v.name)));
    const drugBtns = Object.keys(DRUG).map((k) => {
      const b = h('button', { type: 'button', 'aria-pressed': 'false', 'data-t': k }, DRUG[k]);
      b.addEventListener('click', () => choose(sel === k ? null : k));
      return b;
    });
    const ctrl = h('div', { class: 'net-ctrl' }, h('label', {}, 'Tissue: ', sel_), h('div', { class: 'w-choices', style: 'margin:0', role: 'group', 'aria-label': 'Existing drug' }, drugBtns));
    const out = h('div', { class: 'w-out', 'aria-live': 'polite' });
    const legend = h('p', { class: 'w-note', style: 'margin:8px 0 0' }, 'Red circles S1–S3 are disease genes, other yellow circles are other proteins, blue triangles are the targets of two existing drugs, the shaded shape is the disease module. Select a tissue, then a drug (click a triangle or use the buttons).');
    root.append(ctrl, svg, out, legend);

    const bfs = (src, on) => {
      const adj = {};
      E.forEach(([a, b]) => { if (on.has(a) && on.has(b)) { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); } });
      const dist = { [src]: 0 }, prev = {}, q = [src];
      while (q.length) {
        const u = q.shift();
        if (N[u].dz && u !== src) return { target: u, d: dist[u], prev };
        (adj[u] || []).forEach((v) => { if (dist[v] == null) { dist[v] = dist[u] + 1; prev[v] = u; q.push(v); } });
      }
      return null;
    };
    function choose(k) {
      sel = k;
      drugBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === k ? 'true' : 'false'));
      draw();
    }
    function draw() {
      const on = new Set(T[tissue].on);
      svg.innerHTML = '';
      /* disease module outline around the expressed module nodes */
      const mods = Object.keys(N).filter((k) => N[k].mod && on.has(k));
      if (mods.length) {
        const xs = mods.map((k) => N[k].x), ys = mods.map((k) => N[k].y);
        const x0 = Math.min(...xs) - 34, x1 = Math.max(...xs) + 34, y0 = Math.min(...ys) - 34, y1 = Math.max(...ys) + 34;
        svg.append(sv('rect', { class: 'module', x: x0, y: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0), rx: 40, ry: 40, opacity: '.55' }));
        svg.append(sv('text', { class: 'lab-mod', x: x0 + 14, y: Math.max(14, y0 - 6) }, 'disease module'));
      }
      /* shortest path */
      let res = null; const pathEdges = new Set();
      if (sel && on.has(sel)) {
        res = bfs(sel, on);
        if (res) { let v = res.target; while (res.prev[v] != null) { pathEdges.add([v, res.prev[v]].sort().join('-')); v = res.prev[v]; } }
      }
      E.forEach(([a, b]) => {
        const vis = on.has(a) && on.has(b);
        const cls = 'edge' + (pathEdges.has([a, b].sort().join('-')) ? ' path' : '') + (vis ? '' : ' dim');
        svg.append(sv('line', { class: cls, x1: N[a].x, y1: N[a].y, x2: N[b].x, y2: N[b].y }));
      });
      Object.entries(N).forEach(([k, n]) => {
        const vis = on.has(k);
        if (n.tg) {
          const s = 13;
          const g = sv('g', { class: 'node tg' + (sel === k ? ' sel' : '') + (vis ? '' : ' dim'), tabindex: vis ? '0' : '-1', role: 'button', 'aria-pressed': sel === k ? 'true' : 'false', 'aria-label': DRUG[k] + (vis ? '' : ', not expressed in this tissue') },
            sv('polygon', { points: `${n.x},${n.y - s} ${n.x + s},${n.y + s * 0.8} ${n.x - s},${n.y + s * 0.8}` }),
            sv('text', { x: n.x + 17, y: n.y + 5 }, k));
          g.addEventListener('click', () => choose(sel === k ? null : k));
          g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(sel === k ? null : k); } });
          svg.append(g);
        } else {
          svg.append(sv('g', { class: 'node' + (n.dz ? ' dz' : '') + (vis ? '' : ' dim') },
            sv('circle', { cx: n.x, cy: n.y, r: n.dz ? 13 : 10 }),
            n.dz ? sv('text', { x: n.x - 9, y: n.y - 18 }, k) : null));
        }
      });
      const exprMod = mods.length;
      let msg = `<p style="margin:0 0 6px"><b>${T[tissue].name}:</b> ${exprMod} of 5 module proteins are expressed`;
      msg += tissue === 'all' ? '. This is the whole interactome, so the module is at full size.' : (exprMod < 5 ? ', so the disease module shrinks to the part whose pathway is expressed in functional form in this tissue (Fig. 5-4).' : '.');
      msg += '</p>';
      if (!sel) msg += '<p style="margin:0">Choose a drug to measure the shortest path from its target to the closest disease gene (Fig. 5-6).</p>';
      else if (!on.has(sel)) msg += `<p style="margin:0"><b>${DRUG[sel]}:</b> its target is not expressed in this tissue.</p>`;
      else if (!res) msg += `<p style="margin:0"><b>${DRUG[sel]}:</b> no path from the target to any disease gene here, because the connecting proteins are not coexpressed in this tissue. In this toy network it would not be a repurposing candidate in this tissue.</p>`;
      else {
        const close = res.d <= CLOSE;
        msg += `<p style="margin:0"><b>${DRUG[sel]}:</b> shortest path to the closest disease gene (${res.target}) = <b>${res.d} step${res.d === 1 ? '' : 's'}</b>. ${close ? 'Close to the module: by the <b>proximity hypothesis</b> this is a repurposing candidate.' : 'Far from the module: weaker repurposing candidate.'}</p>`;
      }
      out.innerHTML = msg + '<p class="w-note" style="margin:6px 0 0">Toy network. The step count and the “close” cut-off (2 steps) are for illustration only.</p>';
    }
    sel_.addEventListener('change', () => { tissue = sel_.value; draw(); });
    draw();
  })();

  /* ================================================================ 4. Enrichment strategies (Fig. 5-8) */
  (function enrich() {
    const root = $('#w-enrich .w-body');
    if (!root) return;
    /* schematic population of 96 patients: 38 would respond (so about 60% would not); seeded so it is stable */
    let seed = 20240517;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const pts = [];
    for (let t = 0; t < 4; t++) for (let k = 0; k < 24; k++) pts.push({ type: t, resp: false, hi: false, pred: false });
    const rc = [11, 9, 9, 9];
    for (let t = 0; t < 4; t++) shuffle(pts.filter((p) => p.type === t), rnd).slice(0, rc[t]).forEach((p) => { p.resp = true; });
    shuffle(pts, rnd).slice(0, 24).forEach((p) => { p.hi = true; });
    pts.forEach((p) => { p.pred = p.resp ? rnd() < 0.85 : rnd() < 0.08; });
    const order = shuffle(pts, rnd);
    const lowKeep = new Set(order.filter((p) => !p.hi).slice(0, 24));
    const S = {
      sample: { name: 'Sample cohort', pick: () => true,
        txt: 'A sample cohort is enrolled from all patients with the disease, ideally representative of the entire distribution. Many would not respond: the chapter cites upward of 60% non-response to the most “effective” drugs by some estimates.' },
      het: { name: 'Decreased heterogeneity', pick: (p) => p.type === 0,
        txt: 'Enrol a more uniform group, chosen from analyses of prior data sets. This increases effect size and makes the trial easier to run, but does not necessarily improve precision in defining treatment response.' },
      prog: { name: 'Prognostic enrichment', pick: (p) => p.hi || lowKeep.has(p),
        txt: 'Over-represent individuals at high risk of the observed outcomes (rings). This also increases effect size and facilitates the trial, but does not necessarily improve precision in defining treatment response.' },
      pred: { name: 'Predictive enrichment', pick: (p) => p.pred,
        txt: 'Use trial participants’ characteristics plus data from experiments conducted before or during (adaptive design) the trial to predict who will respond more strongly. Patients need not meet every feature exactly: features are collated or clustered to define a reasonably sized cohort predicted to respond within certain confidence bounds.' }
    };
    let key = 'sample';
    const dots = h('div', { class: 'en-dots', role: 'img', 'aria-label': 'Schematic population of 96 patients' });
    const els = order.map((p) => { const d = h('i', { class: (p.resp ? 'r' : 'n') + (p.hi ? ' hr' : '') }); dots.append(d); return d; });
    const legend = h('div', { class: 'en-legend' },
      h('span', {}, h('b', { style: 'background:var(--green)' }), 'would respond'),
      h('span', {}, h('b', { style: 'background:var(--line-strong)' }), 'would not respond'),
      h('span', {}, h('b', { style: 'background:transparent;border:2px solid var(--coral);box-sizing:border-box' }), 'high risk of the outcome'));
    const choices = h('div', { class: 'w-choices', role: 'group', 'aria-label': 'Enrichment strategy' },
      Object.entries(S).map(([k, v]) => { const b = h('button', { type: 'button', 'aria-pressed': k === key ? 'true' : 'false', 'data-k': k }, v.name); return b; }));
    const out = h('div', { class: 'w-out', 'aria-live': 'polite' });
    root.append(choices, legend, dots, out);
    function paint() {
      const s = S[key];
      let n = 0, r = 0, hi = 0;
      order.forEach((p, i) => {
        const on = s.pick(p);
        els[i].classList.toggle('out', !on);
        if (on) { n++; if (p.resp) r++; if (p.hi) hi++; }
      });
      const pct = (x) => Math.round((100 * x) / Math.max(1, n));
      out.innerHTML = `<p style="margin:0 0 6px"><b>${s.name}.</b> ${s.txt}</p>` +
        `<p style="margin:0"><b>Enrolled:</b> ${n} of ${order.length}. <b>Would respond:</b> ${pct(r)}%. <b>High risk:</b> ${pct(hi)}%.</p>` +
        (key === 'pred' ? '<p style="margin:6px 0 0">Not every enrolled patient responds and a few responders are missed: in the chapter’s words, the boundaries of precision medicine are imprecise strictly speaking, but sufficiently predictive to be practical for clinical care and cost-effectiveness.</p>' : '') +
        '<p class="w-note" style="margin:6px 0 0">Schematic population, not trial data.</p>';
    }
    choices.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-k]');
      if (!b) return;
      key = b.dataset.k;
      $$('button', choices).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      paint();
    });
    paint();
  })();
});
