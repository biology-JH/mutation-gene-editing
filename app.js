(() => {
  'use strict';

  /* ========================================================================
     D1.3 Mutation & Gene Editing Lab · HELIXLAB
     ======================================================================== */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  const MONO = '"DM Mono", "SFMono-Regular", Consolas, monospace';
  const SANS = '"DM Sans", "Segoe UI", sans-serif';
  const DISPLAY = '"Fraunces", Georgia, serif';

  const C = {
    bg: '#082a2b',
    panel: 'rgba(8, 27, 41, .92)',
    line: 'rgba(157, 201, 207, .17)',
    ink: '#e8f3f2',
    muted: '#87a5aa',
    teal: '#52d6c7',
    lime: '#d8f26f',
    gold: '#f1bd63',
    coral: '#ef8169',
    violet: '#b49af5',
    blue: '#70b7ff',
    pink: '#f18ab5',
    green: '#6fe0b2'
  };

  const AA_STYLE = {
    nonpolar: { color: C.lime, label: 'nonpolar' },
    polar: { color: C.teal, label: 'polar' },
    acidic: { color: C.coral, label: 'acidic' },
    basic: { color: C.violet, label: 'basic' },
    special: { color: C.blue, label: 'special' },
    stop: { color: C.gold, label: 'stop' }
  };

  const COMP = { A: 'T', T: 'A', C: 'G', G: 'C', U: 'A' };

  /* Standard genetic code: codon -> [3-letter, full name, property] */
  const CODONS = {};
  const CODON_ROWS = [
    'TTT F Phe nonpolar', 'TTC F Phe nonpolar', 'TTA L Leu nonpolar', 'TTG L Leu nonpolar',
    'CTT L Leu nonpolar', 'CTC L Leu nonpolar', 'CTA L Leu nonpolar', 'CTG L Leu nonpolar',
    'ATT I Ile nonpolar', 'ATC I Ile nonpolar', 'ATA I Ile nonpolar', 'ATG M Met nonpolar',
    'GTT V Val nonpolar', 'GTC V Val nonpolar', 'GTA V Val nonpolar', 'GTG V Val nonpolar',
    'TCT S Ser polar', 'TCC S Ser polar', 'TCA S Ser polar', 'TCG S Ser polar',
    'CCT P Pro nonpolar', 'CCC P Pro nonpolar', 'CCA P Pro nonpolar', 'CCG P Pro nonpolar',
    'ACT T Thr polar', 'ACC T Thr polar', 'ACA T Thr polar', 'ACG T Thr polar',
    'GCT A Ala nonpolar', 'GCC A Ala nonpolar', 'GCA A Ala nonpolar', 'GCG A Ala nonpolar',
    'TAT Y Tyr polar', 'TAC Y Tyr polar', 'TAA * Stop stop', 'TAG * Stop stop',
    'CAT H His basic', 'CAC H His basic', 'CAA Q Gln polar', 'CAG Q Gln polar',
    'AAT N Asn polar', 'AAC N Asn polar', 'AAA K Lys basic', 'AAG K Lys basic',
    'GAT D Asp acidic', 'GAC D Asp acidic', 'GAA E Glu acidic', 'GAG E Glu acidic',
    'TGT C Cys special', 'TGC C Cys special', 'TGA * Stop stop', 'TGG W Trp nonpolar',
    'CGT R Arg basic', 'CGC R Arg basic', 'CGA R Arg basic', 'CGG R Arg basic',
    'AGT S Ser polar', 'AGC S Ser polar', 'AGA R Arg basic', 'AGG R Arg basic',
    'GGT G Gly nonpolar', 'GGC G Gly nonpolar', 'GGA G Gly nonpolar', 'GGG G Gly nonpolar'
  ];
  CODON_ROWS.forEach((row) => {
    const [codon, aa, name, prop] = row.split(' ');
    CODONS[codon] = [aa, name, prop];
  });

  const codonInfo = (codon) => CODONS[codon] || ['—', '—', 'stop'];

  /* HBB codons 1–12 (coding strand, 5'→3'). Codon 6 = GAG (Glu). */
  const HBB_CODING = 'GTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACT';
  /* Same locus with the sickle allele and a downstream 5'-NGG-3' PAM for the model. */
  const HBB_SICKLE = 'GTGCATCTGACTCCTGTGGAGAAGTCTGCCGTTACTAGG';

  const CARD_META = {
    substitution: { title: 'Base substitution', mode: 'sandbox', level: 'sl', scenario: 'substitute' },
    frameshift: { title: 'Insertion / deletion', mode: 'sandbox', level: 'sl', scenario: 'insert' },
    sickle: { title: 'Sickle-cell HbS', mode: 'sandbox', level: 'sl', scenario: 'sickle' },
    mutagen: { title: 'Mutagens & replication errors', mode: 'sandbox', level: 'sl', scenario: 'mutagen' },
    cas9: { title: 'Cas9 + guide RNA', mode: 'crispr', level: 'hl', scenario: 'cas9' },
    pam: { title: 'PAM → DSB → knockout', mode: 'crispr', level: 'hl', scenario: 'pam' }
  };

  const GLOSSARY = [
    { en: 'Gene mutation', zh: '基因突變', level: 'sl', def: 'A permanent change in the nucleotide sequence of a gene; it may be inherited if it occurs in gametes.' },
    { en: 'Base substitution', zh: '鹼基替換', level: 'sl', def: 'One base pair is replaced by another, for example GAG → GTG in HBB. Also called a point mutation.' },
    { en: 'Silent mutation', zh: '沉默突變', level: 'sl', def: 'A substitution that does not change the amino acid sequence, usually because the genetic code is degenerate.' },
    { en: 'Missense mutation', zh: '錯義突變', level: 'sl', def: 'A substitution that changes one codon so a different amino acid is inserted; HBB GAG → GTG gives Glu → Val.' },
    { en: 'Nonsense mutation', zh: '無義突變', level: 'sl', def: 'A substitution that converts an amino-acid codon into a stop codon, producing a shortened polypeptide.' },
    { en: 'Frameshift mutation', zh: '移碼突變', level: 'sl', def: 'An insertion or deletion whose length is not a multiple of three, so every downstream codon is read in the wrong frame.' },
    { en: 'Insertion', zh: '插入', level: 'sl', def: 'One or more nucleotides are added to a DNA sequence. A one- or two-base insertion causes a frameshift.' },
    { en: 'Deletion', zh: '缺失', level: 'sl', def: 'One or more nucleotides are lost from a DNA sequence. A one- or two-base deletion causes a frameshift.' },
    { en: 'In-frame mutation', zh: '框內突變', level: 'hl', def: 'An insertion or deletion of a multiple of three bases; the reading frame is preserved but amino acids are added or lost.' },
    { en: 'Mutagen', zh: '誘變劑', level: 'sl', def: 'A physical or chemical agent that increases the rate of mutation, such as UV radiation, ionising radiation or reactive chemicals.' },
    { en: 'Single nucleotide polymorphism (SNP)', zh: '單核苷酸多態性', level: 'sl', def: 'A single-base position in a genome that varies between individuals; a common source of genetic variation.' },
    { en: 'Sickle-cell anaemia', zh: '鐮狀細胞貧血', level: 'sl', def: 'An inherited disorder caused by a missense mutation in HBB (Glu6 → Val6); deoxygenated HbS polymerises and deforms red blood cells.' },
    { en: 'Germline mutation', zh: '生殖系突變', level: 'sl', def: 'A mutation in a gamete or germ-line cell; it can be passed to offspring and is present in every cell of the descendant.' },
    { en: 'Somatic mutation', zh: '體細胞突變', level: 'sl', def: 'A mutation in a body cell; it affects that cell and its descendants but is not inherited by offspring.' },
    { en: 'Proto-oncogene', zh: '原癌基因', level: 'hl', def: 'A normal gene that promotes cell division. A gain-of-function mutation can convert it into an oncogene.' },
    { en: 'Oncogene', zh: '致癌基因', level: 'hl', def: 'A mutated proto-oncogene that drives uncontrolled cell proliferation, contributing to cancer.' },
    { en: 'Tumour suppressor gene', zh: '抑癌基因', level: 'hl', def: 'A gene that restrains cell division; loss-of-function mutations remove this brake and can lead to cancer.' },
    { en: 'Gene knockout', zh: '基因敲除', level: 'hl', def: 'Inactivating a gene so its product is no longer functional, often by CRISPR-Cas9 plus NHEJ, to study its normal role.' },
    { en: 'CRISPR-Cas9', zh: 'CRISPR-Cas9', level: 'hl', def: 'A gene-editing system in which a guide RNA directs the Cas9 endonuclease to a complementary DNA target next to a PAM.' },
    { en: 'Guide RNA (gRNA)', zh: '引導RNA', level: 'hl', def: 'A short RNA whose 20-nucleotide spacer base-pairs with the target DNA and positions Cas9 for cleavage.' },
    { en: 'Endonuclease', zh: '核酸內切酶', level: 'hl', def: 'An enzyme that cuts phosphodiester bonds within a DNA strand; Cas9 is a double-strand endonuclease.' },
    { en: 'PAM', zh: '原間隔序列相鄰基序', level: 'hl', def: 'Protospacer adjacent motif: a short sequence such as 5′-NGG-3′ next to the target that Cas9 must recognise before cutting.' },
    { en: 'Protospacer', zh: '原間隔序列', level: 'hl', def: 'The 20-nucleotide DNA sequence, adjacent to the PAM, that is complementary to the gRNA spacer.' },
    { en: 'Double-strand break (DSB)', zh: '雙股斷裂', level: 'hl', def: 'A cut through both DNA strands. Cas9 makes a blunt DSB about 3 bp upstream of the PAM.' },
    { en: 'Non-homologous end joining (NHEJ)', zh: '非同源末端連接', level: 'hl', def: 'Error-prone repair that joins broken ends directly, often adding or removing bases; useful for gene knockout.' },
    { en: 'Homology-directed repair (HDR)', zh: '同源定向修復', level: 'hl', def: 'Precise repair that uses a homologous donor template to replace the broken sequence; useful for correcting a mutation.' },
    { en: 'Donor template', zh: '供體模板', level: 'hl', def: 'A DNA molecule with homology arms that supplies the desired sequence during HDR.' },
    { en: 'Degenerate genetic code', zh: '簡併遺傳密碼', level: 'sl', def: 'The same amino acid can be encoded by more than one codon, which is why some substitutions are silent.' },
    { en: 'Reading frame', zh: '閱讀框', level: 'sl', def: 'The grouping of nucleotides into consecutive triplets from the start codon; a frameshift changes this grouping.' },
    { en: 'Conserved sequence', zh: '保守序列', level: 'hl', def: 'A DNA or protein sequence that is similar across species because it has an important function and is protected from mutation.' },
    { en: 'Haemoglobin', zh: '血紅蛋白', level: 'sl', def: 'The oxygen-carrying protein of red blood cells, made of two α-globin and two β-globin subunits, each with a haem group.' },
    { en: 'Genetic variation', zh: '遺傳變異', level: 'sl', def: 'Differences in DNA sequence between individuals; mutation is the original source of new alleles.' },
    { en: 'Gene editing', zh: '基因編輯', level: 'hl', def: 'Deliberately changing a genome using engineered nucleases such as CRISPR-Cas9, followed by cellular repair.' }
  ];

  const QUIZ = [
    {
      id: 'q1', level: 'sl', style: 'Paper 1B',
      q: 'In the HBB gene, the coding-strand triplet GAG becomes GTG. Which type of mutation is this?',
      options: ['Silent', 'Nonsense', 'Missense', 'Frameshift'],
      answer: 2,
      why: 'GAG codes for glutamic acid and GTG codes for valine, so one amino acid is replaced. That is a missense substitution.'
    },
    {
      id: 'q2', level: 'sl', style: 'Paper 2',
      q: 'A two-nucleotide insertion occurs near the start of a gene. What is the most likely consequence?',
      options: [
        'Only one codon is affected',
        'The reading frame shifts and all downstream codons may change',
        'The polypeptide is always longer by two amino acids',
        'The mutation must be silent because two bases are added'
      ],
      answer: 1,
      why: 'Two extra bases are not a multiple of three, so every codon after the insertion is regrouped. The reading frame shifts and the protein is usually truncated or non-functional.'
    },
    {
      id: 'q3', level: 'sl', style: 'Paper 1B',
      q: 'Which statement best explains why a base substitution can be silent?',
      options: [
        'DNA repair always reverses substitutions',
        'Introns are removed before translation',
        'Substitutions never change the template strand',
        'The genetic code is degenerate: several codons can specify the same amino acid'
      ],
      answer: 3,
      why: 'Because more than one codon can encode the same amino acid, a changed codon may still specify the same amino acid. The protein sequence is unchanged.'
    },
    {
      id: 'q4', level: 'hl', style: 'Paper 1B',
      q: 'What is the role of the 5′-NGG-3′ PAM in CRISPR-Cas9 editing?',
      options: [
        'It is a structural checkpoint that Cas9 must recognise before it cuts',
        'It is the sequence that the guide RNA is copied from',
        'It codes for the Cas9 protein',
        'It seals the double-strand break by NHEJ'
      ],
      answer: 0,
      why: 'Cas9 recognises the PAM on the DNA next to the protospacer. Without a valid PAM the complex cannot license cleavage, even if the guide RNA matches.'
    },
    {
      id: 'q5', level: 'hl', style: 'Paper 2',
      q: 'A guide RNA has a 20-nucleotide spacer. Where does Cas9 cut the target DNA?',
      options: [
        'At the centre of the PAM',
        'At the 5′ end of the guide RNA',
        'About 3 bp upstream of the PAM, on both strands',
        'Randomly within 100 bp of the target'
      ],
      answer: 2,
      why: 'The spacer base-pairs with the protospacer, positioning the HNH and RuvC domains to cut both strands about 3 bp upstream of the PAM.'
    },
    {
      id: 'q6', level: 'hl', style: 'Paper 2',
      q: 'Why is NHEJ usually chosen to make a gene knockout, while HDR is used to correct a mutation?',
      options: [
        'NHEJ only works in bacteria; HDR only works in humans',
        'NHEJ creates indels that disrupt the reading frame; HDR uses a donor template to replace the sequence precisely',
        'HDR always creates frameshifts; NHEJ always restores the original sequence',
        'Both pathways produce identical repaired DNA'
      ],
      answer: 1,
      why: 'NHEJ joins ends with small random insertions or deletions, which can shift the frame and inactivate the gene. HDR copies information from a homologous donor, allowing a precise correction.'
    }
  ];

  /* ========================================================================
     DOM references
     ======================================================================== */
  const DOM = {
    statusPill: $('#statusPill'),
    statusText: $('#statusText'),
    revealStarter: $('#revealStarter'),
    starterReveal: $('#starterReveal'),
    keytermsGrid: $('#keytermsGrid'),
    simCanvas: $('#simCanvas'),
    stage: $('#stage'),
    toast: $('#toast'),
    readoutDna: $('#readoutDna'),
    readoutCodon: $('#readoutCodon'),
    readoutProtein: $('#readoutProtein'),
    readoutTag: $('#readoutTag'),
    playPause: $('#playPause'),
    playIcon: $('#playIcon'),
    playLabel: $('#playLabel'),
    reset: $('#reset'),
    expandLab: $('#expandLab'),
    simSection: $('#simulator'),
    speed: $('#speed'),
    speedOut: $('#speedOut'),
    controlHint: $('#controlHint'),
    sandboxDeck: $('#sandboxDeck'),
    insertBasePicker: $('#insertBasePicker'),
    sicklePreset: $('#sicklePreset'),
    repairDna: $('#repairDna'),
    mutagenRow: $('#mutagenRow'),
    uvToggle: $('#uvToggle'),
    chemToggle: $('#chemToggle'),
    lesionCount: $('#lesionCount'),
    crisprDeck: $('#crisprDeck'),
    grnaRow: $('#grnaRow'),
    grnaNote: $('#grnaNote'),
    copyGrna: $('#copyGrna'),
    clearGrna: $('#clearGrna'),
    pamStatus: $('#pamStatus'),
    mismatchCount: $('#mismatchCount'),
    cutStatus: $('#cutStatus'),
    runCas9: $('#runCas9'),
    resetCrispr: $('#resetCrispr'),
    deckHint: $('#deckHint'),
    quizList: $('#quizList'),
    quizScore: $('#quizScore'),
    quizReset: $('#quizReset'),
    glossarySearch: $('#glossarySearch'),
    glossaryFilters: $('#glossaryFilters'),
    glossaryList: $('#glossaryList'),
    glossaryCount: $('#glossaryCount'),
    glossaryEmpty: $('#glossaryEmpty')
  };

  /* ========================================================================
     State
     ======================================================================== */

  const state = {
    playing: true,
    speed: 1,
    level: 'hl',
    mode: 'sandbox',
    tool: 'substitute',
    insertBase: 'A',
    dna: HBB_CODING,
    origin: 'HBB wild type · codons 1–12',
    lastChange: null,
    log: [],
    hover: null,
    toastT: 0,
    lesions: [],
    particles: [],
    spawnT: 0,
    lesionTotal: 0,
    mutagenEdits: 0,
    uv: false,
    chem: false,
    time: 0,
    fps: 60,
    frames: 0,
    fpsT: 0,
    stageVisible: true,
    miniVisible: true,
    lastMini: 0,
    bgFx: true,
    particleFx: true,
    ripples: [],
    crispr: {
      dna: HBB_SICKLE,
      targetStart: 16,
      grna: [],
      phase: 'idle',
      phaseT: 0,
      scanX: 120,
      scanDir: 1,
      bounce: 0,
      cutFlash: 0,
      pathway: 'nhej',
      result: null,
      indel: null,
      cutSnapshot: null
    },
    quiz: {},
    quizScore: 0,
    glossaryFilter: 'all',
    glossaryQuery: ''
  };

  /* ========================================================================
     Sequence helpers
     ======================================================================== */

  function rnaOf(seq) {
    return seq.replace(/T/g, 'U');
  }

  function translate(seq) {
    const out = [];
    for (let i = 0; i + 2 < seq.length; i += 3) {
      const codon = seq.slice(i, i + 3);
      const info = codonInfo(codon);
      out.push({ codon, aa: info[0], name: info[1], prop: info[2], start: i });
    }
    return out;
  }

  function classifyChange(before, after) {
    if (before === after) return null;
    const delta = after.length - before.length;
    if (delta !== 0) {
      const kind = delta > 0 ? 'Insertion' : 'Deletion';
      const frameshift = Math.abs(delta) % 3 !== 0;
      return {
        type: frameshift ? 'frameshift' : 'inframe',
        label: frameshift ? 'FRAMESHIFT' : 'IN-FRAME INDEL',
        tone: frameshift ? C.coral : C.gold,
        text: `${kind} of ${Math.abs(delta)} nt${frameshift ? ' shifts the reading frame' : ' keeps the reading frame'}`,
        detail: frameshift
          ? 'Every downstream codon is regrouped, so the polypeptide changes from the mutation onwards.'
          : 'Whole codons are added or lost; the rest of the reading frame is preserved.'
      };
    }
    let idx = 0;
    while (idx < before.length && before[idx] === after[idx]) idx += 1;
    const codonIndex = Math.floor(idx / 3);
    const from = before.slice(codonIndex * 3, codonIndex * 3 + 3);
    const to = after.slice(codonIndex * 3, codonIndex * 3 + 3);
    const beforeProtein = translate(before);
    const afterProtein = translate(after);
    const oldAA = beforeProtein[codonIndex] ? beforeProtein[codonIndex].aa : '—';
    const newEntry = afterProtein[codonIndex];
    const newAA = newEntry ? newEntry.aa : '—';
    if (oldAA === newAA) {
      return {
        type: 'silent', label: 'SILENT', tone: C.blue, codonIndex, from, to, oldAA, newAA,
        text: `Codon ${codonIndex + 1}: ${from} → ${to} · still ${newEntry ? newEntry.name : oldAA}`,
        detail: 'The amino acid is unchanged because the genetic code is degenerate. The protein is unaffected.'
      };
    }
    if (newAA === '*') {
      return {
        type: 'nonsense', label: 'NONSENSE', tone: C.coral, codonIndex, from, to, oldAA, newAA,
        text: `Codon ${codonIndex + 1}: ${from} → ${to} · ${oldAA} → STOP`,
        detail: 'A premature stop codon shortens the polypeptide, so the protein is usually non-functional.'
      };
    }
    return {
      type: 'missense', label: 'MISSENSE', tone: C.gold, codonIndex, from, to, oldAA, newAA,
      text: `Codon ${codonIndex + 1}: ${from} → ${to} · ${oldAA} → ${newAA}`,
      detail: `One amino acid is replaced (${newEntry ? newEntry.name : newAA}). The primary structure and folding may change.`
    };
  }

  function isSickle() {
    return state.dna.slice(15, 18) === 'GTG';
  }

  function applyTool(index) {
    if (state.mode !== 'sandbox') return;
    const before = state.dna;
    const i = clamp(index, 0, before.length - 1);
    let after = before;
    if (state.tool === 'substitute') {
      const order = ['A', 'T', 'C', 'G'];
      const next = order[(order.indexOf(before[i]) + 1) % 4];
      after = before.slice(0, i) + next + before.slice(i + 1);
    } else if (state.tool === 'insert') {
      if (before.length >= 45) { toast('Sequence limit reached — repair the DNA first.', 'bad'); return; }
      after = before.slice(0, i) + state.insertBase + before.slice(i);
    } else {
      if (before.length <= 9) { toast('Keep at least 9 nt to translate the model.', 'bad'); return; }
      after = before.slice(0, i) + before.slice(i + 1);
    }
    state.dna = after;
    const change = classifyChange(before, after);
    state.lastChange = change;
    state.log.unshift({
      label: change ? change.label : 'EDIT',
      text: change ? change.text : 'Sequence edited',
      detail: change ? change.detail : '',
      tone: change ? change.tone : C.teal,
      t: state.time
    });
    state.log = state.log.slice(0, 5);
    if (change) toast(`${change.label} · ${change.text}`, change.type === 'silent' ? 'good' : '');
    updateReadout();
  }

  function repairDna() {
    state.dna = HBB_CODING;
    state.lastChange = null;
    state.lesions = [];
    state.lesionTotal = 0;
    state.mutagenEdits = 0;
    state.log.unshift({ label: 'REPAIRED', text: 'HBB restored to wild-type codon 6 (GAG · Glu)', detail: 'The model now matches the reference HBB sequence.', tone: C.lime, t: state.time });
    state.log = state.log.slice(0, 5);
    toast('DNA repaired to wild-type HBB.', 'good');
    updateReadout();
  }

  function loadSicklePreset() {
    state.dna = HBB_CODING.slice(0, 15) + 'GTG' + HBB_CODING.slice(18);
    const change = classifyChange(HBB_CODING, state.dna);
    state.lastChange = change;
    state.log.unshift({ label: 'SICKLE PRESET', text: 'Codon 6: GAG → GTG · Glu → Val', detail: 'This single missense substitution produces HbS, which polymerises when deoxygenated.', tone: C.coral, t: state.time });
    state.log = state.log.slice(0, 5);
    setMode('sandbox');
    toast('Sickle-cell preset loaded: GAG → GTG · Glu6 → Val6', 'bad');
    updateReadout();
  }

  function updateReadout() {
    if (state.mode === 'sandbox') {
      const protein = translate(state.dna);
      const change = state.lastChange;
      if (change) {
        DOM.readoutDna.textContent = `${change.label} · ${change.text}`;
        DOM.readoutCodon.textContent = `Codon ${change.codonIndex + 1}: ${change.from} → ${change.to} → ${protein[change.codonIndex] ? protein[change.codonIndex].aa : '—'}`;
      } else {
        DOM.readoutDna.textContent = 'None yet — click a base.';
        DOM.readoutCodon.textContent = 'HBB codon 6: GAG → Glu';
      }
      if (change && change.type === 'frameshift') {
        DOM.readoutProtein.textContent = 'Frameshift · downstream codons scrambled';
      } else if (change && change.type === 'nonsense') {
        DOM.readoutProtein.textContent = 'Premature stop · truncated polypeptide';
      } else if (isSickle()) {
        DOM.readoutProtein.textContent = 'HbS · Val6 · polymerises when deoxygenated';
      } else if (change && change.type === 'silent') {
        DOM.readoutProtein.textContent = 'HbA · normal β-globin (no change)';
      } else if (change && change.type === 'missense') {
        DOM.readoutProtein.textContent = `β-globin variant · ${change.oldAA} → ${change.newAA}`;
      } else {
        DOM.readoutProtein.textContent = 'HbA · normal β-globin';
      }
      let tag = 'WILD TYPE';
      let cls = '';
      if (isSickle()) { tag = 'SICKLE · HbS'; cls = 'sickle'; }
      else if (change) { tag = change.label; cls = change.type; }
      DOM.readoutTag.textContent = tag;
      DOM.readoutTag.className = `call-tag ${cls}`;
    } else {
      const t = crisprTarget();
      const mm = grnaMismatches();
      const cr = state.crispr;
      if (cr.result) {
        const rejected = cr.result.kind === 'reject';
        DOM.readoutDna.textContent = rejected ? cr.result.title : `${cr.result.title} · ${cr.pathway.toUpperCase()}`;
        DOM.readoutCodon.textContent = rejected ? 'No cut · repair pathway not used' : `Cut base ${t.cut + 1} · 3 bp from PAM`;
        DOM.readoutProtein.textContent = cr.result.text;
      } else {
        DOM.readoutDna.textContent = `Target ${t.start + 1}–${t.start + 20} · PAM ${t.pam || '—'}${t.pamValid ? ' ✓' : ' ✗'}`;
        DOM.readoutCodon.textContent = `Cut base ${t.cut + 1} · 3 bp from PAM`;
        DOM.readoutProtein.textContent = mm.length ? `${mm.length} guide mismatch${mm.length > 1 ? 'es' : ''} · Cas9 cannot commit` : 'Ready · guide matches the target';
      }
      DOM.readoutTag.textContent = cr.result
        ? (cr.result.kind === 'reject' ? 'REJECTED' : cr.result.tone === 'good' ? 'CORRECTED' : 'KNOCKOUT')
        : cr.phase === 'scanning' ? 'SCANNING'
          : cr.phase === 'bouncing' ? 'REJECTED'
            : cr.phase === 'bound' ? 'BOUND'
              : 'CRISPR READY';
      DOM.readoutTag.className = 'call-tag crispr';
    }
  }

  /* ========================================================================
     Mutagens
     ======================================================================== */

  function spawnLesion(index, type) {
    const i = clamp(Math.round(index), 0, state.dna.length - 1);
    state.lesionTotal += 1;
    if (state.lesions.length < 7) {
      state.lesions.push({ index: i, type, life: 4.6, max: 4.6 });
    }
    if (state.lesionTotal % 3 === 0 && state.mutagenEdits < 2) {
      const before = state.dna;
      let after = before;
      if (before[i] === 'C') after = before.slice(0, i) + 'T' + before.slice(i + 1);
      else if (before[i] === 'G') after = before.slice(0, i) + 'A' + before.slice(i + 1);
      if (after !== before) {
        state.dna = after;
        const change = classifyChange(before, after);
        state.lastChange = change;
        state.mutagenEdits += 1;
        if (change) {
          state.log.unshift({
            label: type === 'uv' ? 'UV LESION' : 'CHEM LESION',
            text: change.text,
            detail: 'A mutagen-induced base change. Repair DNA restores the wild-type sequence.',
            tone: type === 'uv' ? C.violet : C.gold,
            t: state.time
          });
          state.log = state.log.slice(0, 5);
        }
      }
    }
    DOM.lesionCount.textContent = `${state.lesions.length} lesion${state.lesions.length === 1 ? '' : 's'}`;
    updateReadout();
  }

  function updateParticles(dt) {
    state.spawnT += dt;
    if (state.uv && state.playing && state.spawnT > .32 && state.lesions.length < 7) {
      state.spawnT = 0;
      const target = rand(66, 990);
      state.particles.push({ type: 'photon', x: target + rand(-40, 40), y: -20, vy: rand(420, 620), targetX: target, hue: Math.random() < .5 ? C.violet : C.pink });
    } else if (state.chem && state.playing && state.spawnT > .5 && state.lesions.length < 7) {
      state.spawnT = 0;
      state.particles.push({ type: 'bubble', x: rand(80, 980), y: 640, r: rand(5, 12), vy: rand(-120, -70), targetX: rand(66, 990), hue: C.gold });
    }
    state.particles.forEach((p) => {
      p.y += p.vy * dt;
      if (p.type === 'photon' && p.y >= 250) {
        p.dead = true;
        spawnLesion((p.x - 66) / 26, 'uv');
      }
      if (p.type === 'bubble' && p.y < 140) {
        p.dead = true;
        spawnLesion((p.targetX - 66) / 26, 'chem');
      }
    });
    state.particles = state.particles.filter((p) => !p.dead);
    state.lesions.forEach((l) => { l.life -= dt; });
    state.lesions = state.lesions.filter((l) => l.life > 0);
    DOM.lesionCount.textContent = `${state.lesions.length} lesion${state.lesions.length === 1 ? '' : 's'}`;
  }

  /* ========================================================================
     CRISPR model
     ======================================================================== */

  function crisprTarget() {
    const cr = state.crispr;
    const dna = cr.dna;
    const start = clamp(cr.targetStart, 0, Math.max(0, dna.length - 23));
    const protospacer = dna.slice(start, start + 20);
    const pam = dna.slice(start + 20, start + 23);
    const pamValid = pam.length === 3 && /^[ACGT]GG$/.test(pam);
    return { start, protospacer, pam, pamValid, cut: start + 17 };
  }

  function checkpointTarget() {
    const cr = state.crispr;
    const live = crisprTarget();
    const frozen = cr.cutSnapshot && (['cutting', 'repairing', 'done'].includes(cr.phase) || cr.result);
    if (frozen) {
      const s = cr.cutSnapshot;
      return {
        start: s.start,
        protospacer: s.dna.slice(s.start, s.start + 20),
        pam: s.pam,
        pamValid: s.pamValid,
        cut: s.cut,
        dna: s.dna,
        mm: s.mm || []
      };
    }
    return { ...live, dna: cr.dna, mm: grnaMismatches() };
  }

  function crisprView(t, seqLen) {
    const viewLen = 32;
    const start = clamp(t.start - 6, 0, Math.max(0, seqLen - viewLen));
    return { start, end: Math.min(seqLen, start + viewLen) };
  }

  function defaultGrna(start) {
    const t = state.crispr.dna.slice(start, start + 20);
    return rnaOf(t).split('');
  }

  function grnaMismatches() {
    const t = crisprTarget();
    const target = rnaOf(t.protospacer);
    const out = [];
    state.crispr.grna.forEach((base, i) => {
      if (base !== target[i]) out.push(i);
    });
    return out;
  }

  function setTargetStart(start) {
    const cr = state.crispr;
    const max = Math.max(0, cr.dna.length - 23);
    cr.targetStart = clamp(start, 0, max);
    cr.grna = defaultGrna(cr.targetStart);
    cr.phase = 'idle';
    cr.phaseT = 0;
    cr.scanX = 120;
    cr.bounce = 0;
    cr.cutFlash = 0;
    cr.result = null;
    cr.indel = null;
    cr.cutSnapshot = null;
    updateCrisprUI();
    updateReadout();
  }

  function setGrna(index) {
    const cr = state.crispr;
    const order = ['A', 'U', 'C', 'G'];
    const next = order[(order.indexOf(cr.grna[index]) + 1) % 4];
    cr.grna[index] = next;
    cr.phase = 'idle';
    cr.phaseT = 0;
    cr.scanX = 120;
    cr.bounce = 0;
    cr.cutFlash = 0;
    cr.result = null;
    cr.indel = null;
    cr.cutSnapshot = null;
    updateCrisprUI();
    updateReadout();
  }

  function copyTarget() {
    const t = crisprTarget();
    state.crispr.grna = rnaOf(t.protospacer).split('');
    state.crispr.phase = 'idle';
    state.crispr.result = null;
    state.crispr.cutSnapshot = null;
    updateCrisprUI();
    updateReadout();
    toast('Guide RNA reset to the target sequence (T → U).', 'good');
  }

  function clearGrna() {
    state.crispr.grna = Array(20).fill('U');
    state.crispr.phase = 'idle';
    state.crispr.result = null;
    state.crispr.cutSnapshot = null;
    updateCrisprUI();
    updateReadout();
    toast('Guide spacer cleared — Cas9 will not match.');
  }

  function setPathway(pathway) {
    state.crispr.pathway = pathway;
    if (state.crispr.phase === 'done') {
      state.crispr.phase = 'idle';
      state.crispr.phaseT = 0;
      state.crispr.result = null;
      state.crispr.indel = null;
      state.crispr.cutSnapshot = null;
      state.crispr.scanX = 120;
    }
    updateCrisprUI();
    updateReadout();
  }

  function runCas9() {
    if (state.level === 'sl') {
      setLevel('hl');
      toast('CRISPR-Cas9 is an HL skill — switched to HL.', 'violet');
    }
    const cr = state.crispr;
    cr.phase = 'scanning';
    cr.phaseT = 0;
    cr.scanX = 100;
    cr.bounce = 0;
    cr.cutFlash = 0;
    cr.result = null;
    cr.indel = null;
    cr.cutSnapshot = null;
    updateCrisprUI();
    updateReadout();
    toast('Cas9–gRNA complex scanning the HBB locus…', 'violet');
  }

  function resetCrispr() {
    const cr = state.crispr;
    cr.dna = HBB_SICKLE;
    cr.targetStart = 16;
    cr.grna = defaultGrna(16);
    cr.pathway = 'nhej';
    cr.phase = 'idle';
    cr.phaseT = 0;
    cr.scanX = 120;
    cr.bounce = 0;
    cr.cutFlash = 0;
    cr.result = null;
    cr.indel = null;
    cr.cutSnapshot = null;
    updateCrisprUI();
    updateReadout();
    toast('CRISPR bench reset. The HBB-sickle allele is back.', 'violet');
  }

  function applyCrisprRepair() {
    const cr = state.crispr;
    const t = crisprTarget();
    if (cr.pathway === 'nhej') {
      const choice = pick([1, 1, -1, -4]);
      const pos = t.cut;
      let dna = cr.dna;
      if (choice > 0) {
        dna = dna.slice(0, pos) + pick(['A', 'T', 'C', 'G']) + dna.slice(pos);
        cr.indel = { label: `+${choice} bp`, pos, type: 'insertion' };
      } else {
        dna = dna.slice(0, pos) + dna.slice(pos + Math.abs(choice));
        cr.indel = { label: `${choice} bp`, pos, type: 'deletion' };
      }
      cr.dna = dna;
      cr.result = {
        title: 'GENE KNOCKED OUT',
        tone: 'bad',
        kind: 'edit',
        text: `NHEJ rejoined the break with a ${choice > 0 ? `+${choice} bp insertion` : `${Math.abs(choice)} bp deletion`}, shifting the β-globin reading frame.`
      };
    } else {
      const dna = cr.dna;
      const codon6 = dna.slice(15, 18);
      cr.dna = dna.slice(0, 15) + 'GAG' + dna.slice(18);
      cr.result = {
        title: 'MUTATION CORRECTED',
        tone: 'good',
        kind: 'edit',
        text: `HDR used the donor template to replace ${codon6} with GAG. Codon 6 now codes for glutamic acid again.`
      };
    }
  }

  function updateCrispr(dt) {
    const cr = state.crispr;
    const t = crisprTarget();
    const view = crisprView(t, cr.dna.length);
    const scanTargetX = BX + (t.start + 9.5 - view.start) * BSP;
    cr.phaseT += dt;
    if (cr.phase === 'scanning') {
      const dir = Math.sign(scanTargetX - cr.scanX);
      const distance = Math.abs(scanTargetX - cr.scanX);
      const scanSpeed = Math.max(240, Math.min(900, distance * 4.2));
      cr.scanDir = dir || 1;
      cr.scanX += dir * scanSpeed * dt;
      if (Math.abs(scanTargetX - cr.scanX) < 8 || Math.sign(scanTargetX - cr.scanX) !== dir) {
        cr.scanX = scanTargetX;
        const mm = grnaMismatches();
        if (!t.pamValid) {
          cr.phase = 'bouncing';
          cr.phaseT = 0;
          cr.result = { title: 'NO PAM · NO CUT', tone: 'bad', kind: 'reject', text: `This window ends in ${t.pam || '—'}, not 5′-NGG-3′. Cas9 cannot licence cleavage without the PAM.` };
          clearTimeout(toastTimer);
          DOM.toast.className = 'canvas-toast';
        } else if (mm.length) {
          cr.phase = 'bouncing';
          cr.phaseT = 0;
          cr.result = { title: 'MISMATCH · NO CUT', tone: 'bad', kind: 'reject', text: `${mm.length} of 20 guide bases do not pair with the target. Cas9 releases the DNA without cutting.` };
          clearTimeout(toastTimer);
          DOM.toast.className = 'canvas-toast';
        } else {
          cr.phase = 'bound';
          cr.phaseT = 0;
          cr.cutSnapshot = { mm: [], pam: t.pam, pamValid: true, dna: cr.dna, start: t.start, cut: t.cut };
        }
        updateCrisprUI();
        updateReadout();
      }
    } else if (cr.phase === 'bouncing') {
      cr.bounce = Math.sin(cr.phaseT * 15) * 26 * Math.max(0, 1 - cr.phaseT / 1.3);
      if (cr.phaseT > 1.45) {
        cr.phase = 'idle';
        cr.phaseT = 0;
        cr.bounce = 0;
        cr.scanX = 120;
        updateCrisprUI();
      }
    } else if (cr.phase === 'bound') {
      if (cr.phaseT > 1.4) {
        cr.phase = 'cutting';
        cr.phaseT = 0;
        cr.cutFlash = 1;
        updateCrisprUI();
      }
    } else if (cr.phase === 'cutting') {
      cr.cutFlash = Math.max(0, 1 - cr.phaseT / 1.35);
      if (cr.phaseT > 1.6) {
        applyCrisprRepair();
        cr.phase = 'repairing';
        cr.phaseT = 0;
        updateCrisprUI();
        updateReadout();
      }
    } else if (cr.phase === 'repairing') {
      if (cr.phaseT > 1.8) {
        cr.phase = 'done';
        cr.phaseT = 0;
        updateCrisprUI();
        updateReadout();
      }
    }
  }

  function updateCrisprUI() {
    const t = crisprTarget();
    const cr = state.crispr;
    const snapshot = cr.result && cr.cutSnapshot;
    const mm = snapshot ? snapshot.mm : grnaMismatches();
    const pam = snapshot ? snapshot.pam : t.pam;
    const pamValid = snapshot ? snapshot.pamValid : t.pamValid;
    DOM.grnaRow.innerHTML = cr.grna.map((base, i) => {
      const nearPam = i >= 16;
      const bad = mm.includes(i);
      return `<button type="button" class="grna-cell${bad ? ' is-mismatch' : ''}${nearPam ? ' is-pam-near' : ''}" data-grna="${i}" aria-label="Guide base ${i + 1}: ${base}. Click to change.">${base}</button>`;
    }).join('');
    DOM.pamStatus.textContent = `${pam || '—'} · ${pamValid ? 'valid' : 'invalid'}`;
    DOM.pamStatus.style.color = pamValid ? C.gold : C.coral;
    DOM.mismatchCount.textContent = `${mm.length} / 20`;
    DOM.mismatchCount.style.color = mm.length ? C.coral : C.teal;
    DOM.cutStatus.textContent = `base ${t.cut + 1} · −3 bp`;
    let note;
    if (cr.result) {
      note = `${cr.result.title} · ${cr.result.text}`;
    } else if (!pamValid) {
      note = `STEP 2 BLOCKED · PAM is ${pam || 'missing'}, not 5′-NGG-3′. Cas9 cannot license a cut. Click another base to move the window.`;
    } else if (mm.length) {
      note = `STEP 2 BLOCKED · ${mm.length} guide mismatch${mm.length > 1 ? 'es' : ''}. Click a guide base to cycle A → U → C → G and restore pairing.`;
    } else if (cr.phase === 'scanning') {
      note = 'STEP 1 · Cas9 scans the DNA for the 20-nt guide target.';
    } else if (cr.phase === 'bound') {
      note = `STEP 2 PASSED · PAM ${pam} is valid and the guide matches 20/20. Cas9 is licensed; the blunt cut follows 3 bp upstream.`;
    } else if (cr.phase === 'cutting') {
      note = 'STEP 3 · HNH and RuvC cut both strands 3 bp upstream of the PAM, making a blunt double-strand break (DSB).';
    } else if (cr.phase === 'repairing') {
      note = cr.pathway === 'nhej' ? 'STEP 4 · NHEJ joins the broken ends and usually leaves a small indel.' : 'STEP 4 · HDR uses the donor template to replace the broken sequence with GAG.';
    } else {
      note = 'STEP 1 · Click the DNA to set a 20-nt target. The PAM is checked next; only AGG, CGG or TGG licenses a cut.';
    }
    DOM.grnaNote.textContent = note;
    DOM.grnaNote.style.color = cr.result ? (cr.result.tone === 'good' ? C.teal : C.coral) : !pamValid ? C.coral : mm.length ? C.gold : C.teal;
    $$('[data-repair]').forEach((b) => b.classList.toggle('is-active', b.dataset.repair === cr.pathway));
    DOM.runCas9.textContent = ['scanning', 'bound', 'cutting', 'repairing'].includes(cr.phase) ? 'Cas9 running…' : 'Run Cas9';
    DOM.runCas9.disabled = ['scanning', 'bound', 'cutting', 'repairing'].includes(cr.phase);
  }

  /* ========================================================================
     UI state
     ======================================================================== */

  let toastTimer = null;
  function toast(message, tone = '') {
    DOM.toast.textContent = message;
    DOM.toast.className = `canvas-toast show ${tone}`.trim();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { DOM.toast.className = 'canvas-toast'; }, 2800);
  }

  function setMode(mode) {
    if (mode !== state.mode) {
      clearTimeout(toastTimer);
      DOM.toast.className = 'canvas-toast';
    }
    if (mode === 'crispr' && state.level === 'sl') {
      state.level = 'hl';
      $$('[data-level]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.level === 'hl');
        b.setAttribute('aria-pressed', String(b.dataset.level === 'hl'));
      });
      toast('CRISPR-Cas9 is HL content — switched to HL.', 'violet');
    }
    state.mode = mode;
    DOM.stage.classList.remove('is-switching');
    void DOM.stage.offsetWidth;
    DOM.stage.classList.add('is-switching');
    setTimeout(() => DOM.stage.classList.remove('is-switching'), 430);
    $$('.mode-tab').forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    DOM.sandboxDeck.hidden = mode !== 'sandbox';
    DOM.mutagenRow.hidden = mode !== 'sandbox';
    DOM.crisprDeck.hidden = mode !== 'crispr';
    DOM.deckHint.textContent = mode === 'sandbox'
      ? 'Substitute a base to test silent, missense and nonsense outcomes — or load the sickle-cell preset and watch HbS polymerise.'
      : 'Choose a 20-nt window, check the PAM, edit the guide RNA, then run Cas9 and pick NHEJ or HDR.';
    DOM.controlHint.textContent = mode === 'sandbox'
      ? 'Click a base on the coding strand, then pick a tool.'
      : 'Click a base on the canvas to set the 20-nt target window.';
    updateReadout();
    updateCrisprUI();
  }

  function setLevel(level) {
    state.level = level;
    $$('[data-level]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.level === level);
      b.setAttribute('aria-pressed', String(b.dataset.level === level));
    });
    if (level === 'sl' && state.mode === 'crispr') {
      state.mode = 'sandbox';
      setMode('sandbox');
      toast('SL view: CRISPR-Cas9 is an HL skill.', '');
    }
  }

  function setTool(tool) {
    state.tool = tool;
    $$('[data-tool]').forEach((b) => b.classList.toggle('is-active', b.dataset.tool === tool));
    DOM.insertBasePicker.hidden = false;
    DOM.insertBasePicker.classList.toggle('show', tool === 'insert');
    DOM.controlHint.textContent = tool === 'substitute'
      ? 'Click any base: A → T → C → G → A. Watch the codon and protein change.'
      : tool === 'insert'
        ? `Click a base to insert ${state.insertBase} before it. A 1-nt insertion shifts the frame.`
        : 'Click a base to delete it. A 1-nt deletion shifts the frame.';
  }

  function togglePlay() {
    state.playing = !state.playing;
    DOM.playPause.setAttribute('aria-pressed', String(!state.playing));
    DOM.playIcon.textContent = state.playing ? 'Ⅱ' : '▶';
    DOM.playLabel.textContent = state.playing ? 'Pause' : 'Play';
  }

  function resetAll() {
    state.dna = HBB_CODING;
    state.lastChange = null;
    state.lesions = [];
    state.particles = [];
    state.lesionTotal = 0;
    state.mutagenEdits = 0;
    state.log = [];
    state.time = 0;
    state.uv = false;
    state.chem = false;
    DOM.uvToggle.checked = false;
    DOM.chemToggle.checked = false;
    resetCrispr();
    toast('Lab reset: wild-type HBB and an untouched CRISPR bench.', 'good');
    updateReadout();
  }

  /* ========================================================================
     Canvas primitives
     ======================================================================== */

  const canvas = DOM.simCanvas;
  const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
  const VIEW = { dpr: 1, scale: 1, cssW: 1600, cssH: 800 };

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cssW = Math.max(1, rect.width);
    const cssH = Math.max(1, rect.height);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    VIEW.dpr = dpr;
    VIEW.cssW = cssW;
    VIEW.cssH = cssH;
    VIEW.scale = Math.min(cssW / 1600, cssH / 800);
  }

  function beginFrame() {
    const s = VIEW.scale * VIEW.dpr;
    const ox = (canvas.width - 1600 * s) / 2;
    const oy = (canvas.height - 800 * s) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(s, 0, 0, s, ox, oy);
  }

  function pointerWorld(e) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1600, rect.height / 800);
    const ox = (rect.width - 1600 * scale) / 2;
    const oy = (rect.height - 800 * scale) / 2;
    return {
      x: (e.clientX - rect.left - ox) / scale,
      y: (e.clientY - rect.top - oy) / scale
    };
  }

  function canvasFontSize(rawSize) {
    if (rawSize <= 8) return rawSize * 1.55;
    if (rawSize <= 11) return rawSize * 1.4;
    if (rawSize <= 14) return rawSize * 1.15;
    return rawSize;
  }

  function text(str, x, y, o = {}) {
    const rawSize = o.size || 10;
    const size = canvasFontSize(rawSize);
    ctx.save();
    ctx.font = `${o.weight || 500} ${size}px ${o.font || MONO}`;
    ctx.fillStyle = o.color || C.muted;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'middle';
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (o.letterSpacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${o.letterSpacing}px`;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  function measure(str, size = 10, font = MONO, weight = 500) {
    const displaySize = canvasFontSize(size);
    ctx.save();
    ctx.font = `${weight} ${displaySize}px ${font}`;
    const w = ctx.measureText(str).width;
    ctx.restore();
    return w;
  }

  function fillRoundRect(x, y, w, h, r, fill, stroke = null, lw = 1) {
    const rr = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function pill(label, x, y, o = {}) {
    const size = o.size || 8;
    const pad = o.pad || 8;
    const w = measure(label, size) + pad * 2;
    const h = o.height || 18;
    let bx = x;
    if (o.align === 'right') bx = x - w;
    else if (o.align === 'center') bx = x - w / 2;
    fillRoundRect(bx, y - h / 2, w, h, 3, o.bg || 'rgba(9, 30, 42, .72)', o.border || 'rgba(157, 201, 207, .22)', 1);
    text(label, bx + w / 2, y + .5, { size, color: o.color || C.muted, align: 'center', letterSpacing: o.letterSpacing || .6 });
    return w;
  }

  function panel(x, y, w, h, title, accent = C.teal) {
    fillRoundRect(x, y, w, h, 10, 'rgba(7, 24, 36, .82)', 'rgba(157, 201, 207, .16)', 1);
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = .55;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + .5);
    ctx.lineTo(x + 74, y + .5);
    ctx.stroke();
    ctx.restore();
    text(title, x + 16, y + 20, { size: 8, color: accent, letterSpacing: 1.4 });
    return { x, y, w, h, left: x + 16, right: x + w - 16, top: y + 36, bottom: y + h - 12 };
  }

  function drawArrow(x1, y1, x2, y2, color, lw = 1.4, head = 6) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(a - .45) * head, y2 - Math.sin(a - .45) * head);
    ctx.lineTo(x2 - Math.cos(a + .45) * head, y2 - Math.sin(a + .45) * head);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function glowCircle(x, y, r, color, alpha = .3) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function progressBar(x, y, w, h, value, color) {
    fillRoundRect(x, y, w, h, h / 2, 'rgba(157, 201, 207, .12)');
    fillRoundRect(x, y, Math.max(2, w * clamp(value, 0, 1)), h, h / 2, color);
  }

  /* ========================================================================
     Background
     ======================================================================== */

  let bgCache = null;

  function buildBgCache() {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 800;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 800);
    grad.addColorStop(0, '#0d3a3a');
    grad.addColorStop(.55, '#0a2d2e');
    grad.addColorStop(1, '#071f22');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1600, 800);
    g.strokeStyle = 'rgba(170, 230, 210, .05)';
    g.lineWidth = 1;
    for (let x = 0; x <= 1600; x += 40) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 800); g.stroke();
    }
    for (let y = 0; y <= 800; y += 40) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke();
    }
    const glow = g.createRadialGradient(700, 320, 40, 700, 320, 680);
    glow.addColorStop(0, 'rgba(35, 160, 145, .17)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, 1600, 800);
    const glow2 = g.createRadialGradient(1290, 620, 20, 1290, 620, 420);
    glow2.addColorStop(0, 'rgba(221, 106, 79, .075)');
    glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = glow2;
    g.fillRect(0, 0, 1600, 800);
    return c;
  }

  function drawBackground(time) {
    if (!bgCache) bgCache = buildBgCache();
    ctx.drawImage(bgCache, 0, 0, 1600, 800);

    const sweep = ((time * 52) % 1900) - 150;
    ctx.fillStyle = 'rgba(82, 214, 199, .035)';
    ctx.fillRect(sweep - 20, 0, 40, 800);
    ctx.fillStyle = 'rgba(216, 242, 111, .1)';
    ctx.fillRect(sweep, 0, 2, 800);

    ctx.save();
    ctx.translate(90, 690);
    ctx.rotate(time * .04);
    ctx.strokeStyle = 'rgba(82,214,199,.07)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 118, .2, 2.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180,154,245,.055)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 152, 2.8, 4.8);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(1510, 120);
    ctx.rotate(-time * .05);
    ctx.strokeStyle = 'rgba(241,189,99,.055)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 96, .8, 2.9);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(82,214,199,.06)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 3.6, 5.9);
    ctx.stroke();
    ctx.restore();

    const beam = ((time * 120) % 2400) - 400;
    ctx.save();
    ctx.globalAlpha = .22;
    ctx.strokeStyle = C.teal;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60 + beam * .18, 108);
    ctx.lineTo(300 + beam * .18, 108);
    ctx.stroke();
    ctx.restore();

    for (let i = 0; state.particleFx && i < 20; i += 1) {
      const x = (i * 227 + Math.sin(time * .18 + i) * 26) % 1600;
      const y = (i * 131 + Math.cos(time * .14 + i * 1.7) * 20) % 800;
      ctx.save();
      ctx.globalAlpha = .07 + .16 * (Math.sin(time * .7 + i) * .5 + .5);
      ctx.fillStyle = i % 4 === 0 ? C.coral : i % 3 === 0 ? C.violet : C.teal;
      ctx.beginPath();
      ctx.arc(x, y, 1.1 + (i % 3) * .8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ========================================================================
     Mode A · Mutation Sandbox
     ======================================================================== */

  const A = { seqX: 96, sp: 25, templateY: 178, codingY: 260, mrnaY: 342, codonY: 384, codonH: 42 };

  const baseColor = (b) => ({ A: C.teal, T: C.gold, C: C.violet, G: C.lime, U: C.lime }[b] || C.muted);

  function drawSandbox(time) {
    drawBackground(time);
    const dna = state.dna;
    const protein = translate(dna);
    const change = state.lastChange;
    const mutCodon = change && change.codonIndex != null ? change.codonIndex : (isSickle() ? 5 : -1);
    const codonCount = Math.floor(dna.length / 3);

    pill('MODE A · MUTATION SANDBOX', 60, 38, { color: C.teal, border: 'rgba(82,214,199,.35)' });
    text('HBB GENE · CODONS 1–12', 60, 70, { size: 29, color: '#f0faf7', font: DISPLAY, weight: 500 });
    text('Template → coding → mRNA → codon → protein. Click any base to edit it.', 60, 98, { size: 11, color: '#9fc0c0' });
    pill(`${dna.length} nt`, 1536, 38, { align: 'right', color: C.muted });
    if (isSickle()) pill('HbS · SICKLE ALLELE', 1536, 38 - 0, { align: 'right', color: C.coral, border: 'rgba(239,129,105,.5)' });

    /* highlight the affected codon */
    if (mutCodon >= 0 && mutCodon < codonCount) {
      drawCodonBeacon(mutCodon, time);
    }

    drawMutagenOverlay(time);
    if (!change && !isSickle()) {
      drawIdleScanner(time, dna);
      drawHotspot(time);
    }

    /* row labels */
    text('TEMPLATE', 16, A.templateY, { size: 7, color: C.blue, align: 'left', letterSpacing: 1 });
    text("3′ → 5′", 16, A.templateY + 12, { size: 7, color: 'rgba(112,183,255,.6)', align: 'left' });
    text('CODING', 16, A.codingY, { size: 7, color: C.teal, align: 'left', letterSpacing: 1 });
    text("5′ → 3′", 16, A.codingY + 12, { size: 7, color: 'rgba(82,214,199,.6)', align: 'left' });
    text('mRNA', 16, A.mrnaY, { size: 7, color: C.lime, align: 'left', letterSpacing: 1 });
    text("5′ → 3′", 16, A.mrnaY + 12, { size: 7, color: 'rgba(216,242,111,.6)', align: 'left' });
    text('CODON', 16, A.codonY + 18, { size: 7, color: C.muted, align: 'left', letterSpacing: 1 });

    /* rungs */
    for (let i = 0; i < dna.length; i += 1) {
      const x = A.seqX + i * A.sp;
      const pair = `${dna[i]}${COMP[dna[i]]}`;
      ctx.save();
      ctx.strokeStyle = 'rgba(157, 201, 207, .14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, A.templateY + 9);
      ctx.lineTo(x, A.codingY - 9);
      ctx.stroke();
      ctx.restore();
      text(pair, x + 9, (A.templateY + A.codingY) / 2, { size: 6.5, color: 'rgba(157,201,207,.35)', align: 'left' });
    }

    /* strand lines */
    ctx.save();
    ctx.strokeStyle = 'rgba(112,183,255,.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(A.seqX - 12, A.templateY + 18); ctx.lineTo(A.seqX + dna.length * A.sp, A.templateY + 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(82,214,199,.25)';
    ctx.beginPath(); ctx.moveTo(A.seqX - 12, A.codingY - 18); ctx.lineTo(A.seqX + dna.length * A.sp, A.codingY - 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(216,242,111,.22)';
    ctx.beginPath(); ctx.moveTo(A.seqX - 12, A.mrnaY + 18); ctx.lineTo(A.seqX + dna.length * A.sp, A.mrnaY + 18); ctx.stroke();
    ctx.restore();

    /* RNA polymerase gliding along the transcript */
    const polX = A.seqX + ((time * 38) % (dna.length * A.sp));
    ctx.save();
    ctx.globalAlpha = .16;
    ctx.fillStyle = C.lime;
    ctx.beginPath(); ctx.arc(polX, A.mrnaY + 31, 13, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = .9;
    ctx.beginPath(); ctx.arc(polX, A.mrnaY + 31, 4.5 + Math.sin(time * 5) * 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    /* bases */
    for (let i = 0; i < dna.length; i += 1) {
      const x = A.seqX + i * A.sp;
      const base = dna[i];
      const comp = COMP[base];
      const inMut = mutCodon >= 0 && Math.floor(i / 3) === mutCodon;
      const hovered = state.hover && state.hover.kind === 'base' && state.hover.index === i;
      if (hovered) {
        ctx.save();
        ctx.fillStyle = 'rgba(82,214,199,.12)';
        ctx.fillRect(x - 9, 150, 18, 270);
        ctx.restore();
      }
      text(comp, x, A.templateY, { size: 12, color: inMut ? '#ffc4b7' : 'rgba(159,199,214,.82)', align: 'center', weight: inMut ? 700 : 500 });
      text(base, x, A.codingY, { size: 13, color: inMut ? C.coral : '#d9f6f1', align: 'center', weight: inMut ? 700 : 600 });
      text(rnaOf(base), x, A.mrnaY, { size: 12, color: inMut ? C.gold : 'rgba(216,242,111,.82)', align: 'center', weight: 500 });
      if (hovered) {
        ctx.save();
        ctx.strokeStyle = C.teal;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, A.codingY, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* base-pair connectors from coding to mRNA */
    for (let i = 0; i < dna.length; i += 1) {
      const x = A.seqX + i * A.sp;
      ctx.save();
      ctx.strokeStyle = 'rgba(216,242,111,.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, A.codingY + 12);
      ctx.lineTo(x, A.mrnaY - 12);
      ctx.stroke();
      ctx.restore();
    }

    /* transcription arrow in the right margin */
    drawArrow(1009, A.codingY + 24, 1009, A.mrnaY - 24, 'rgba(216,242,111,.35)', 1.2, 5);
    ctx.save();
    ctx.translate(1020, (A.codingY + A.mrnaY) / 2);
    ctx.rotate(-Math.PI / 2);
    text('transcription', 0, 0, { size: 6.5, color: 'rgba(216,242,111,.6)', align: 'center' });
    ctx.restore();

    /* codon boxes */
    for (let c = 0; c < codonCount; c += 1) {
      const x = A.seqX + c * 3 * A.sp - 2;
      const w = 3 * A.sp - 3;
      const codon = dna.slice(c * 3, c * 3 + 3);
      const entry = protein[c];
      const info = entry || { aa: '—', prop: 'stop' };
      const style = AA_STYLE[info.prop] || AA_STYLE.stop;
      const bad = change && change.type === 'frameshift' && c >= Math.floor(change.codonIndex);
      const active = c === mutCodon;
      fillRoundRect(x, A.codonY, w, A.codonH, 4, bad ? 'rgba(239,129,105,.09)' : active ? 'rgba(82,214,199,.1)' : 'rgba(9, 30, 42, .62)', active ? 'rgba(239,129,105,.55)' : bad ? 'rgba(239,129,105,.3)' : 'rgba(157,201,207,.14)', active ? 1.3 : 1);
      text(codon, x + w / 2, A.codonY + 14, { size: 10, color: active ? '#ffd9d0' : '#e3f5f1', align: 'center', weight: 700 });
      text(info.aa, x + w / 2, A.codonY + 31, { size: 7, color: style.color, align: 'center', weight: 600 });
      text(String(c + 1), x + 3, A.codonY + 5, { size: 5, color: 'rgba(157,201,207,.35)' });
      if (active) {
        ctx.save();
        ctx.strokeStyle = 'rgba(239,129,105,.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(x + w / 2, A.codonY + A.codonH + 3);
        ctx.lineTo(x + w / 2, A.codonY + A.codonH + 14);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* G6V marker */
    if (isSickle()) {
      const x6 = A.seqX + 5 * 3 * A.sp + 3 * A.sp / 2;
      text('G6V · HbS', x6, A.codonY + A.codonH + 20, { size: 7, color: C.coral, align: 'center', weight: 700 });
    }

    /* reading frame strip */
    drawReadingFrame(66, 466, 930, dna, change);

    drawHoverTip();
    drawLesions(time);
    drawParticles(time);
    drawRipples();
    drawSignalFlow(time);
    drawPolypeptidePanel(1030, 100, 510, 390, protein, change, time);
    drawHaemoglobinPanel(1030, 505, 510, 245, time);
    drawMutationLog(66, 520, 930, 220, change);
  }

  function drawCodonBeacon(codonIndex, time) {
    const hx = A.seqX + codonIndex * 3 * A.sp - 9;
    const hw = 3 * A.sp + 10;
    const cx = hx + hw / 2;
    const color = isSickle() ? C.coral : C.teal;
    const pulse = .5 + .5 * Math.sin(time * 2.2);
    glowCircle(cx, 278, 82 + pulse * 8, color, .13 + pulse * .05);
    ctx.save();
    ctx.fillStyle = isSickle() ? 'rgba(239,129,105,.075)' : 'rgba(82,214,199,.065)';
    ctx.strokeStyle = color;
    ctx.globalAlpha = .55 + pulse * .25;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -time * 22;
    ctx.beginPath();
    ctx.rect(hx, 142, hw, 286);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    [[hx, 142, 1, 1], [hx + hw, 142, -1, 1], [hx, 428, 1, -1], [hx + hw, 428, -1, -1]].forEach(([x, y, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(x + sx * 11, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + sy * 11);
      ctx.stroke();
    });
    ctx.restore();
    const badgeW = 126;
    fillRoundRect(cx - badgeW / 2, 116, badgeW, 22, 11, 'rgba(7,24,36,.92)', color, 1);
    text(`CODON ${codonIndex + 1} · TARGET`, cx, 127, { size: 8, color, align: 'center', weight: 700, letterSpacing: .6 });
    for (let k = 0; k < 4; k += 1) {
      const t = (time * .28 + k / 4) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - t) * .75;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(hx + 10 + t * (hw - 20), 424 - t * 56, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSignalFlow(time) {
    const sx = 1009;
    const sy = A.mrnaY;
    const ex = 1052;
    const ey = 206;
    ctx.save();
    ctx.strokeStyle = 'rgba(180,154,245,.2)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 7]);
    ctx.lineDashOffset = -time * 18;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx, sy + 48, ex - 30, ey + 88, ex, ey);
    ctx.stroke();
    ctx.restore();
    for (let k = 0; k < 3; k += 1) {
      const t = (time * .32 + k / 3) % 1;
      const mt = 1 - t;
      const px = mt * mt * mt * sx + 3 * mt * mt * t * sx + 3 * mt * t * t * (ex - 30) + t * t * t * ex;
      const py = mt * mt * mt * sy + 3 * mt * mt * t * (sy + 48) + 3 * mt * t * t * (ey + 88) + t * t * t * ey;
      ctx.save();
      ctx.globalAlpha = .35 + .55 * Math.sin(Math.PI * t);
      ctx.fillStyle = k % 2 ? C.violet : C.lime;
      ctx.beginPath();
      ctx.arc(px, py, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawIdleScanner(time, dna) {
    const x = A.seqX + ((time * 58) % (dna.length * A.sp));
    ctx.save();
    ctx.globalAlpha = .3;
    ctx.strokeStyle = C.teal;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 5]);
    ctx.lineDashOffset = -time * 16;
    ctx.beginPath();
    ctx.moveTo(x, 142);
    ctx.lineTo(x, 438);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = .07;
    ctx.fillStyle = C.teal;
    ctx.beginPath();
    ctx.arc(x, A.codingY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.fillStyle = '#d9fff8';
    ctx.beginPath();
    ctx.arc(x, A.codingY - 26, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHotspot(time) {
    const hx = A.seqX + 15 * A.sp - 9;
    const hw = 3 * A.sp + 10;
    const cx = hx + hw / 2;
    const pulse = .5 + .5 * Math.sin(time * 1.8);
    ctx.save();
    ctx.globalAlpha = .05 + pulse * .025;
    ctx.fillStyle = C.teal;
    ctx.beginPath();
    ctx.arc(cx, A.codingY, 44 + pulse * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(82,214,199,.45)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 5]);
    ctx.lineDashOffset = -time * 14;
    ctx.strokeRect(hx, A.codingY - 34, hw, 68);
    ctx.restore();
    const label = 'SICKLE HOTSPOT · GAG';
    const w = measure(label, 7) + 18;
    fillRoundRect(cx - w / 2, 116, w, 21, 10.5, 'rgba(7,24,36,.9)', 'rgba(82,214,199,.55)', 1);
    text(label, cx, 126.5, { size: 7, color: C.teal, align: 'center', weight: 700 });
    text('GAG → GTG', cx, A.codingY + 54, { size: 7, color: 'rgba(159,216,205,.8)', align: 'center' });
  }

  function drawMutagenOverlay(time) {
    if (!state.uv && !state.chem) return;
    const color = state.uv ? C.violet : C.gold;
    const label = state.uv ? 'UV / IONISING RADIATION' : 'CHEMICAL MUTAGENS';
    pill(label, 996, 116, { align: 'right', color, border: `${color}66` });
    /* source icon */
    ctx.save();
    ctx.translate(828, 116);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      const a = i * Math.PI / 4 + time * .4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.stroke();
    }
    ctx.restore();
    if (state.uv) {
      ctx.save();
      ctx.strokeStyle = 'rgba(180,154,245,.16)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -time * 24;
      for (let i = 0; i < 5; i += 1) {
        const x = 790 + i * 42;
        ctx.beginPath();
        ctx.moveTo(x, 132);
        ctx.lineTo(x - 55, 300);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(241,189,99,.4)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i += 1) {
        const x = 860 + i * 30;
        const y = 270 - ((time * 40 + i * 33) % 120);
        ctx.beginPath();
        ctx.arc(x + Math.sin(time * 2 + i) * 3, y, 4 + i, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawReadingFrame(x, y, w, dna, change) {
    const frameShift = change && change.type === 'frameshift';
    const codonCount = Math.floor(dna.length / 3);
    fillRoundRect(x, y, w, 38, 6, 'rgba(7, 24, 36, .6)', 'rgba(157,201,207,.12)', 1);
    text('READING FRAME', x + 12, y + 12, { size: 7, color: '#63868b', letterSpacing: 1 });
    const startX = x + 130;
    const step = Math.min(58, (w - 160) / Math.max(1, codonCount));
    for (let c = 0; c < codonCount; c += 1) {
      const cx = startX + c * step;
      const bad = frameShift && c >= Math.floor(change.codonIndex);
      const h = bad ? 10 : 7;
      ctx.save();
      ctx.strokeStyle = bad ? 'rgba(239,129,105,.65)' : 'rgba(82,214,199,.4)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, y + 26 - h / 2);
      ctx.lineTo(cx, y + 26 + h / 2);
      ctx.stroke();
      ctx.restore();
      text(String(c + 1), cx, y + 34, { size: 5.5, color: bad ? 'rgba(239,129,105,.7)' : '#54747c', align: 'center' });
    }
    const label = frameShift ? `SHIFTED ${change.type === 'frameshift' ? '' : ''}· downstream` : 'intact · triplets';
    text(label, x + w - 12, y + 12, { size: 7, color: frameShift ? C.coral : C.teal, align: 'right' });
  }

  function drawHoverTip() {
    const h = state.hover;
    if (!h) return;
    if (h.kind !== 'base') return;
    const i = h.index;
    const x = A.seqX + i * A.sp;
    const labels = {
      substitute: `Substitute ${state.dna[i]} → ${['A', 'T', 'C', 'G'][(['A', 'T', 'C', 'G'].indexOf(state.dna[i]) + 1) % 4]}`,
      insert: `Insert ${state.insertBase} before base ${i + 1}`,
      delete: `Delete base ${i + 1}`
    };
    const label = labels[state.tool] || 'Click to edit';
    const w = measure(label, 8) + 18;
    let bx = x - w / 2;
    bx = clamp(bx, 8, 1600 - w - 8);
    fillRoundRect(bx, 84, w, 20, 4, 'rgba(3, 14, 22, .96)', 'rgba(82,214,199,.5)', 1);
    text(label, bx + w / 2, 94, { size: 8, color: '#d9f6f1', align: 'center' });
  }

  function drawLesions(time) {
    state.lesions.forEach((l) => {
      const x = A.seqX + l.index * A.sp;
      const a = clamp(l.life / l.max, 0, 1);
      ctx.save();
      ctx.globalAlpha = .55 + .45 * Math.sin(time * 6 + l.index);
      ctx.strokeStyle = l.type === 'uv' ? C.violet : C.gold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, A.codingY, 13 + Math.sin(time * 4 + l.index) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = .25 * a;
      ctx.fillStyle = l.type === 'uv' ? C.violet : C.gold;
      ctx.beginPath();
      ctx.arc(x, A.codingY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text(l.type === 'uv' ? 'UV' : 'AD', x, A.codingY - 18, { size: 5, color: l.type === 'uv' ? C.violet : C.gold, align: 'center' });
    });
  }

  function drawParticles(time) {
    state.particles.forEach((p) => {
      if (p.type === 'photon') {
        ctx.save();
        ctx.strokeStyle = p.hue;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = .8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 3, p.y - 14);
        ctx.stroke();
        ctx.globalAlpha = .3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.strokeStyle = p.hue;
        ctx.globalAlpha = .6;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(time * 2 + p.y * .05) * 3, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  function spawnRipple(x, y) {
    state.ripples.push({ x, y, t: 0 });
    if (state.ripples.length > 5) state.ripples.shift();
  }

  function updateRipples(dt) {
    state.ripples = state.ripples.filter((ripple) => {
      ripple.t += dt;
      return ripple.t < .62;
    });
  }

  function drawRipples() {
    state.ripples.forEach((ripple) => {
      const p = clamp(ripple.t / .62, 0, 1);
      const radius = 8 + p * 54;
      ctx.save();
      ctx.globalAlpha = (1 - p) * .8;
      ctx.strokeStyle = C.teal;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = (1 - p) * .3;
      ctx.fillStyle = C.teal;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, radius * .55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  /* ========================================================================
     Polypeptide panel
     ======================================================================== */

  function drawPolypeptidePanel(x, y, w, h, protein, change, time) {
    const box = panel(x, y, w, h, 'POLYPEPTIDE · β-GLOBIN', C.violet);
    const n = Math.min(protein.length, 12);
    const cols = 4;
    const rowH = 76;
    const startX = x + 64;
    const stepX = (w - 128) / (cols - 1);
    const startY = y + 74;
    const points = [];
    for (let i = 0; i < n; i += 1) {
      const row = Math.floor(i / cols);
      const rawCol = i % cols;
      const col = row % 2 === 0 ? rawCol : cols - 1 - rawCol;
      const px = startX + col * stepX;
      const py = startY + row * rowH + Math.sin(time * 1.4 + i * .9) * 3;
      points.push([px, py]);
    }
    /* backbone */
    ctx.save();
    ctx.strokeStyle = 'rgba(180,154,245,.25)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180,154,245,.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    if (points.length > 1) {
      const raw = ((time * .22) % 1) * (points.length - 1);
      const seg = Math.min(points.length - 2, Math.floor(raw));
      const f = raw - seg;
      const px = lerp(points[seg][0], points[seg + 1][0], f);
      const py = lerp(points[seg][1], points[seg + 1][1], f);
      ctx.save();
      ctx.globalAlpha = .2;
      ctx.fillStyle = C.lime;
      ctx.beginPath();
      ctx.arc(px, py, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = '#f5ffd0';
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const frameShift = change && change.type === 'frameshift';
    for (let i = 0; i < n; i += 1) {
      const [px, py] = points[i];
      const entry = protein[i];
      const style = AA_STYLE[entry.prop] || AA_STYLE.stop;
      const isKey = i === 5;
      const scrambled = frameShift && change.codonIndex != null && i >= change.codonIndex;
      const col = scrambled ? C.coral : style.color;
      if (isKey) glowCircle(px, py, 34, col, .3);
      ctx.save();
      ctx.fillStyle = 'rgba(7, 24, 36, .96)';
      ctx.beginPath();
      ctx.arc(px, py, isKey ? 21 : 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, isKey ? 18 : 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.arc(px - 5, py - 6, isKey ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = scrambled ? 'rgba(239,129,105,.8)' : 'rgba(180,154,245,.35)';
      ctx.lineWidth = isKey ? 2 : 1;
      ctx.beginPath();
      ctx.arc(px, py, isKey ? 20 : 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      text(entry.aa, px, py + .5, { size: isKey ? 9 : 8, color: '#071b25', align: 'center', weight: 700 });
      text(entry.name, px, py + 28, { size: 6.5, color: scrambled ? C.coral : 'rgba(157,201,207,.7)', align: 'center' });
      if (isKey) {
        text(isSickle() ? 'Val6 · HbS' : 'Glu6', px, py - 30, { size: 7, color: col, align: 'center', weight: 700 });
        if (isSickle()) {
          ctx.save();
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(px, py, 26 + Math.sin(time * 2.5) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    if (frameShift) {
      const k = clamp(change.codonIndex, 0, n - 1);
      if (points[k]) {
        text('frame shifts here', points[k][0], points[k][1] - 32, { size: 6.5, color: C.coral, align: 'center' });
      }
    }
    /* legend */
    const legend = [['nonpolar', 'nonpolar'], ['polar', 'polar'], ['acidic', 'acidic'], ['basic', 'basic'], ['stop', 'stop']];
    let lx = x + 18;
    legend.forEach(([key, label]) => {
      ctx.save();
      ctx.fillStyle = AA_STYLE[key].color;
      ctx.beginPath();
      ctx.arc(lx + 3, y + h - 16, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text(label, lx + 10, y + h - 16, { size: 6.5, color: '#78979b' });
      lx += measure(label, 6.5) + 30;
    });
  }

  /* ========================================================================
     Haemoglobin panel
     ======================================================================== */

  function drawHaemoglobinPanel(x, y, w, h, time) {
    const sickle = isSickle();
    const box = panel(x, y, w, h, 'HAEMOGLOBIN ASSEMBLY', sickle ? C.coral : C.teal);
    const cx = x + 150;
    const cy = y + 126;
    if (sickle) {
      /* polymer fibre */
      for (let k = 0; k < 4; k += 1) {
        const ox = cx - 70 + k * 42;
        const oy = cy + 18 - k * 10 + Math.sin(time * 1.6 + k) * 2;
        drawTetramer(ox, oy, .62, k % 2 === 0);
      }
      for (let k = 0; k < 3; k += 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(239,129,105,.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(cx - 48 + k * 42, cy + 10 - k * 10);
        ctx.lineTo(cx - 14 + k * 42, cy + 2 - k * 10);
        ctx.stroke();
        ctx.restore();
      }
      text('HbS polymers', cx - 6, cy - 34, { size: 7, color: C.coral, align: 'center', weight: 600 });
      /* sickled cell */
      drawSickleCell(x + w - 108, cy + 4, time);
      text('sickled RBC', x + w - 108, cy + 58, { size: 7, color: '#ffc4b7', align: 'center' });
      text('Val6 patches stick together when O₂ is low', x + 18, y + h - 14, { size: 7.5, color: '#ffc4b7' });
    } else {
      drawTetramer(cx, cy, 1.15, true);
      text('HbA tetramer · 2α + 2β', cx, cy + 52, { size: 7, color: '#a9e5dc', align: 'center' });
      /* smooth disc */
      ctx.save();
      ctx.translate(x + w - 108, cy);
      const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, 40);
      g.addColorStop(0, '#ffb9a6'); g.addColorStop(.5, '#d95d4f'); g.addColorStop(1, '#661d1d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(70, 16, 20, .55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text('biconcave RBC', x + w - 108, cy + 52, { size: 7, color: '#ffc4b7', align: 'center' });
      text('Glu6 keeps the surface hydrophilic', x + 18, y + h - 14, { size: 7.5, color: '#a9e5dc' });
    }
  }

  function drawTetramer(x, y, s, glow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (glow) glowCircle(0, 0, 62, C.teal, .14);
    const units = [
      [-12, -13, C.teal, 'α'], [13, -13, C.teal, 'α'],
      [-12, 13, C.coral, 'β'], [13, 13, C.coral, 'β']
    ];
    units.forEach(([dx, dy, col, label]) => {
      const g = ctx.createRadialGradient(dx - 4, dy - 5, 2, dx, dy, 19);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(.25, col);
      g.addColorStop(1, 'rgba(6, 23, 35, .95)');
      ctx.fillStyle = g;
      ctx.strokeStyle = 'rgba(5,22,33,.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(dx, dy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      text(label, dx, dy + .5, { size: 7, color: '#071b25', align: 'center', weight: 700 });
    });
    /* haem discs */
    [[0, -32], [0, 32]].forEach(([hx, hy]) => {
      ctx.fillStyle = 'rgba(241,189,99,.75)';
      ctx.strokeStyle = 'rgba(241,189,99,.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(hx, hy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawSickleCell(x, y, time) {
    const bend = .5 + .25 * (Math.sin(time * .7) * .5 + .5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.32);
    const g = ctx.createRadialGradient(-8, -10, 3, 0, 0, 42);
    g.addColorStop(0, '#ffb1a1'); g.addColorStop(.55, '#c8453c'); g.addColorStop(1, '#5d1517');
    ctx.fillStyle = g;
    ctx.strokeStyle = 'rgba(255,180,160,.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-42, 8);
    ctx.bezierCurveTo(-36, -30 - bend * 14, 10, -40 - bend * 16, 38, -6);
    ctx.bezierCurveTo(22, 6, 14, 24, -6, 26);
    ctx.bezierCurveTo(-26, 28, -38, 22, -42, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    /* internal polymer lines */
    ctx.save();
    ctx.strokeStyle = 'rgba(90, 15, 20, .35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-28 + i * 14, -14);
      ctx.lineTo(-18 + i * 14, 14);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  /* ========================================================================
     Mutation log
     ======================================================================== */

  function drawMutationLog(x, y, w, h, change) {
    const box = panel(x, y, w, h, 'MUTATION LOG · WHAT CHANGED', change ? change.tone : C.teal);
    if (!state.log.length) {
      const steps = [
        ['01', 'Pick a coding base', 'Choose a tool, then click any base.', C.teal],
        ['02', 'Read the codon', 'Codon, mRNA and amino acid update.', C.violet],
        ['03', 'Follow the protein', 'Watch the chain fold and Hb change.', C.coral]
      ];
      const gap = 14;
      const cardW = (w - 32 - gap * 2) / 3;
      steps.forEach(([num, title, detail, color], i) => {
        const sx = box.left + i * (cardW + gap);
        const sy = y + 46;
        fillRoundRect(sx, sy, cardW, 106, 10, 'rgba(9, 31, 44, .58)', 'rgba(157,201,207,.13)', 1);
        ctx.save();
        ctx.globalAlpha = .18;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx + 27, sy + 27, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        text(num, sx + 27, sy + 27, { size: 10, color, align: 'center', weight: 700, letterSpacing: .5 });
        text(title, sx + 54, sy + 27, { size: 10, color: '#e4f4f0', weight: 600 });
        text(detail, sx + 16, sy + 70, { size: 7.5, color: '#8da8ab' });
        if (i < 2) {
          drawArrow(sx + cardW + 2, sy + 53, sx + cardW + gap - 3, sy + 53, 'rgba(82,214,199,.4)', 1.2, 5);
        }
      });
      text('Sickle-cell preset: GAG → GTG at codon 6 · Glu → Val', box.left, y + 178, { size: 9, color: C.coral });
      text('Frameshift test: add or remove one base.', x + w - 18, y + 178, { size: 8, color: '#63868b', align: 'right' });
      return;
    }
    state.log.slice(0, 3).forEach((entry, i) => {
      const ey = y + 52 + i * 50;
      pill(entry.label, box.left, ey, { color: entry.tone, border: `${entry.tone}55`, bg: 'rgba(9,30,42,.6)' });
      text(entry.text, box.left + 138, ey, { size: 9.5, color: '#e4f4f0', weight: 600 });
      text(entry.detail || '', box.left + 138, ey + 16, { size: 7.5, color: '#8da8ab' });
      if (i < 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(157,201,207,.09)';
        ctx.beginPath();
        ctx.moveTo(box.left, ey + 30);
        ctx.lineTo(x + w - 16, ey + 30);
        ctx.stroke();
        ctx.restore();
      }
    });
    if (change && state.log.length <= 2) {
      drawConsequenceChain(box.left, y + 128, w - 32, 74, change);
    }
    if (isSickle()) {
      pill('HbS', x + w - 20, y + 20, { align: 'right', color: C.coral, border: 'rgba(239,129,105,.45)' });
    }
  }

  function drawConsequenceChain(x, y, w, h, change) {
    const dnaText = change.from ? `${change.from} → ${change.to}` : change.type === 'frameshift' ? 'frame shift' : 'indel';
    const rnaText = change.from ? `${rnaOf(change.from)} → ${rnaOf(change.to)}` : 'altered';
    const proteinText = change.oldAA ? `${change.oldAA} → ${change.newAA}` : 'downstream';
    const cellText = isSickle() ? 'HbS polymer' : change.type === 'nonsense' ? 'truncated' : change.type === 'silent' ? 'unchanged' : 'protein affected';
    const nodes = [
      ['DNA', dnaText, C.teal],
      ['mRNA', rnaText, C.lime],
      ['PROTEIN', proteinText, C.gold],
      ['CELL', cellText, C.coral]
    ];
    fillRoundRect(x, y, w, h, 9, 'rgba(9, 31, 44, .55)', 'rgba(157,201,207,.12)', 1);
    const step = w / 4;
    nodes.forEach(([label, value, color], i) => {
      const nx = x + step * i + step / 2;
      text(label, nx, y + 18, { size: 7, color: 'rgba(157,201,207,.65)', align: 'center', letterSpacing: 1 });
      text(value, nx, y + 44, { size: 10, color, align: 'center', weight: 700 });
      if (i < 3) drawArrow(x + step * (i + 1) - 8, y + 38, x + step * (i + 1) + 8, y + 38, 'rgba(82,214,199,.4)', 1.2, 4);
    });
  }

  /* ========================================================================
     Mode B · CRISPR-Cas9 Lab
     ======================================================================== */

  const BX = 110;
  const BSP = 28;
  const NAV = { x: 110, y: 524, w: 760, h: 12 };

  function drawCrispr(time) {
    drawBackground(time);
    const cr = state.crispr;
    const t = checkpointTarget();
    const mm = t.mm;
    const running = ['scanning', 'bound', 'cutting', 'repairing'].includes(cr.phase);

    pill('MODE B · CRISPR-CAS9 LAB', 60, 38, { color: C.violet, border: 'rgba(180,154,245,.35)' });
    text('HBB-SICKLE LOCUS · REWRITE CODON 6', 60, 70, { size: 27, color: '#f0faf7', font: DISPLAY, weight: 500 });
    text('Click the DNA to choose a 20-nt target · Cas9 checks the PAM before it cuts both strands', 60, 98, { size: 10, color: '#9fc0c0' });
    pill(`PAM ${t.pam || '—'}`, 1540, 38, { align: 'right', color: t.pamValid ? C.gold : C.coral, border: t.pamValid ? 'rgba(241,189,99,.4)' : 'rgba(239,129,105,.45)' });
    pill(`gRNA ${20 - mm.length}/20`, 1540, 70, { align: 'right', color: mm.length ? C.coral : C.violet, border: mm.length ? 'rgba(239,129,105,.4)' : 'rgba(180,154,245,.35)' });

    drawCrisprStepper(t, cr, mm);
    drawPamGate(t, cr);

    panel(60, 180, 970, 380, 'MOLECULAR CUT SCENE · HBB LOCUS', C.violet);
    text('HBB · zoomed target window', 1012, 200, { size: 6.3, color: '#638187', align: 'right', letterSpacing: .5 });

    const seqLen = cr.dna.length;
    const view = crisprView(t, seqLen);
    const visibleLen = view.end - view.start;
    const endX = BX + (visibleLen - 1) * BSP;
    const topY = 334;
    const botY = 438;
    const baseTopY = 356;
    const baseBotY = 416;
    const cutIndex = t.start + 17;
    const cutX = BX + (cutIndex - view.start) * BSP;
    const gap = cr.phase === 'cutting';
    const gapHalf = 18;
    const edited = ['repairing', 'done'].includes(cr.phase);

    /* target + PAM bands */
    const bandX = BX + (t.start - view.start) * BSP - BSP * .5;
    const targetEnd = Math.min(seqLen, t.start + 20);
    const pamEnd = Math.min(seqLen, t.start + 23);
    const bandW = (targetEnd - t.start) * BSP;
    const pamX = BX + (t.start + 20 - view.start) * BSP - BSP * .5;
    const pamW = Math.max(0, (pamEnd - targetEnd) * BSP);
    ctx.save();
    ctx.fillStyle = edited ? 'rgba(239,129,105,.06)' : t.pamValid ? 'rgba(82,214,199,.07)' : 'rgba(239,129,105,.07)';
    ctx.strokeStyle = edited ? 'rgba(239,129,105,.4)' : t.pamValid ? 'rgba(82,214,199,.45)' : 'rgba(239,129,105,.5)';
    ctx.lineWidth = 1.2;
    if (!t.pamValid || edited) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.rect(bandX, 320, bandW, 132);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (pamW > 0) fillRoundRect(pamX, 320, pamW, 132, 5, edited ? 'rgba(241,189,99,.05)' : 'rgba(241,189,99,.11)', edited ? 'rgba(241,189,99,.35)' : 'rgba(241,189,99,.65)', 1.2);
    text(edited ? 'edited site' : '20-nt guide target', Math.max(bandX + 8, 158), 311, { size: 7, color: edited ? C.coral : t.pamValid ? C.teal : C.coral, letterSpacing: .8 });
    if (pamW > 0) text(edited ? `PAM was ${t.pam}` : 'PAM', pamX + pamW / 2, 311, { size: 6.5, color: edited ? 'rgba(241,189,99,.65)' : C.gold, align: 'center', letterSpacing: .6 });

    /* guide RNA pairing above the coding strand */
    if (!edited && (t.pamValid || running)) {
      const gx0 = BX + (t.start - view.start) * BSP;
      const gx1 = BX + (t.start + 19 - view.start) * BSP;
      ctx.save();
      ctx.strokeStyle = 'rgba(180,154,245,.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx0, 326);
      ctx.lineTo(gx1, 326);
      ctx.stroke();
      for (let k = 0; k < 20; k += 1) {
        const x = BX + (t.start + k - view.start) * BSP;
        const bad = mm.includes(k);
        ctx.strokeStyle = bad ? C.coral : 'rgba(180,154,245,.55)';
        ctx.lineWidth = bad ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(x, 326);
        ctx.lineTo(x, topY - 2);
        ctx.stroke();
      }
      ctx.restore();
      text('guide RNA · 20 nt', gx1 - 6, 318, { size: 6.5, color: C.violet, align: 'right' });
    }

    /* DNA backbones, with a real gap after cleavage */
    drawDnaBackbone(topY, BX - 18, endX + 18, gap ? cutX : null, gapHalf, C.teal);
    drawDnaBackbone(botY, BX - 18, endX + 18, gap ? cutX : null, gapHalf, C.blue);

    /* base pairs */
    for (let i = view.start; i < view.end; i += 1) {
      const x = BX + (i - view.start) * BSP;
      const base = cr.dna[i];
      const comp = COMP[base] || '?';
      const inTarget = i >= t.start && i < t.start + 20;
      const inPam = i >= t.start + 20 && i < t.start + 23;
      const isCutBase = gap && i === cutIndex;
      if (isCutBase) continue;
      const strong = inTarget || inPam;
      ctx.save();
      ctx.strokeStyle = inPam ? 'rgba(241,189,99,.75)' : inTarget ? 'rgba(82,214,199,.5)' : 'rgba(157,201,207,.16)';
      ctx.lineWidth = strong ? 1.7 : 1;
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, botY);
      ctx.stroke();
      ctx.restore();

      if (strong) {
        fillRoundRect(x - 11, baseTopY - 11, 22, 22, 5,
          inPam ? 'rgba(241,189,99,.18)' : 'rgba(82,214,199,.14)',
          inPam ? 'rgba(241,189,99,.65)' : 'rgba(82,214,199,.5)', .9);
        fillRoundRect(x - 11, baseBotY - 11, 22, 22, 5,
          inPam ? 'rgba(241,189,99,.14)' : 'rgba(112,183,255,.11)',
          inPam ? 'rgba(241,189,99,.55)' : 'rgba(112,183,255,.45)', .9);
      }
      text(base, x, baseTopY, { size: 10, color: inPam ? C.gold : strong ? '#dcfff9' : '#7fa8a7', align: 'center', weight: strong ? 700 : 500, alpha: strong ? 1 : .62 });
      text(comp, x, baseBotY, { size: 9, color: inPam ? C.gold : strong ? '#b9d7ff' : '#6f93b1', align: 'center', weight: 500, alpha: strong ? .95 : .5 });
      if (i === 16) {
        ctx.save();
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(x, baseBotY + 13, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* strand labels */
    text('CODING 5′→3′', BX, topY - 38, { size: 6.3, color: C.teal, letterSpacing: .6 });
    text('TEMPLATE 3′→5′', BX, botY + 18, { size: 6.3, color: C.blue, letterSpacing: .6 });
    text('5′', 104, topY, { size: 9, color: C.teal, align: 'right' });
    text('3′', endX + 20, topY, { size: 9, color: C.teal });
    text('3′', 104, botY, { size: 9, color: C.blue, align: 'right' });
    text('5′', endX + 20, botY, { size: 9, color: C.blue });

    /* codon ruler and codon 6 marker */
    for (let c = 0; c < Math.floor(seqLen / 3); c += 1) {
      const codonCenter = c * 3 + 1;
      if (codonCenter < view.start || codonCenter >= view.end) continue;
      const cx = BX + (codonCenter - view.start) * BSP;
      text(`c${c + 1}`, cx, 470, { size: 6, color: c === 5 ? C.coral : '#54747c', align: 'center', weight: c === 5 ? 700 : 500 });
    }
    const g6x = BX + (16 - view.start) * BSP;
    text('G6V', g6x, 484, { size: 6.5, color: C.coral, align: 'center', weight: 700 });
    drawArrow(g6x, 478, g6x, 460, 'rgba(239,129,105,.55)', 1, 4);

    /* compact Cas9 clamp above the DNA */
    if (['scanning', 'bound', 'cutting'].includes(cr.phase)) {
      if (cr.phase === 'scanning') {
        ctx.save();
        for (let k = 1; k <= 5; k += 1) {
          const tx = cr.scanX - cr.scanDir * k * BSP * 1.15;
          ctx.globalAlpha = .2 / k;
          ctx.fillStyle = C.violet;
          ctx.beginPath();
          ctx.arc(tx, topY - 14 + Math.sin(time * 2.1 - k * .4) * 3, 16 - k * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      const targetCenter = BX + (t.start + 9.5 - view.start) * BSP;
      const casX = cr.phase === 'scanning' ? cr.scanX + cr.bounce : targetCenter;
      const casY = cr.phase === 'scanning' ? 252 : cr.phase === 'bound' ? 258 : 242;
      drawCas9Protein(casX, casY, cr.phase, time, topY);
    }

    /* cut / DSB */
    if (gap) drawCutSite(cutX, topY, botY, cr.cutFlash, cr.phase);

    /* repair outcome at the cut */
    if (cr.phase === 'done') {
      const good = cr.result && cr.result.tone === 'good';
      glowCircle(cutX, (topY + botY) / 2, 30, good ? C.lime : C.coral, .18);
      pill(good ? 'CORRECTED' : 'INDEL SEALED', cutX, 505, { align: 'center', color: good ? C.lime : C.coral, border: good ? 'rgba(216,242,111,.45)' : 'rgba(239,129,105,.45)' });
      text('both strands rejoined', cutX, 523, { size: 6.5, color: good ? '#c8e9b1' : '#ffc4b7', align: 'center' });
    }

    /* HDR donor drops in above the break */
    if (cr.pathway === 'hdr' && cr.phase === 'repairing') {
      const progress = clamp(cr.phaseT / 1.8, 0, 1);
      const dw = 480;
      const dx = clamp(cutX - dw / 2, 76, 1020 - dw);
      drawDonorTemplate(dx, 222, dw, progress, cutX);
    }

    /* NHEJ scar marker */
    if (cr.pathway === 'nhej' && cr.indel && ['repairing', 'done'].includes(cr.phase)) {
      pill(cr.indel.label, cutX, 534, { align: 'center', color: C.coral, border: 'rgba(239,129,105,.45)' });
      text('NHEJ indel', cutX, 549, { size: 6.5, color: '#ffc4b7', align: 'center' });
    }

    if (cr.phase === 'idle' || cr.phase === 'bouncing') drawLocusNavigator(t, cr);

    if (cr.phase === 'idle') {
      pill('CLICK THE DNA OR THE NAVIGATOR TO MOVE THE TARGET', 545, 548, { align: 'center', color: C.violet, border: 'rgba(180,154,245,.3)' });
      if (state.hover && state.hover.kind === 'target' && state.hover.source === 'zoom') {
        const hs = clamp(state.hover.index, 0, Math.max(0, seqLen - 23));
        ctx.save();
        ctx.strokeStyle = 'rgba(216,242,111,.55)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(BX + (hs - view.start) * BSP - BSP * .5, 320, 20 * BSP, 132);
        ctx.restore();
      }
    }

    drawPamCard(t, cr, time);
    drawDsbCard(t, cr, time);
    drawRepairPanel(64, 585, 760, 190, t, cr);
    drawGlobinPanel(842, 585, 694, 190, cr, time);
    drawParticles(time);
    drawRipples();
  }

  function drawLocusNavigator(t, cr) {
    const n = cr.dna.length;
    const bw = NAV.w / n;
    const targetEnd = Math.min(n, t.start + 20);
    const pamEnd = Math.min(n, t.start + 23);
    fillRoundRect(NAV.x, NAV.y, NAV.w, NAV.h, 4, 'rgba(9, 31, 44, .8)', 'rgba(157, 201, 207, .16)', 1);
    for (let i = 0; i < n; i += 1) {
      const inTarget = i >= t.start && i < t.start + 20;
      const inPam = i >= t.start + 20 && i < t.start + 23;
      ctx.save();
      ctx.fillStyle = inPam ? C.gold : inTarget ? 'rgba(82,214,199,.8)' : 'rgba(157,201,207,.22)';
      ctx.fillRect(NAV.x + i * bw + .6, NAV.y + 2, Math.max(1, bw - 1.2), NAV.h - 4);
      ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = C.violet;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(NAV.x + t.start * bw - 1, NAV.y - 2, (targetEnd - t.start) * bw + 2, NAV.h + 4);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1;
    if (pamEnd > targetEnd) ctx.strokeRect(NAV.x + targetEnd * bw - 1, NAV.y - 2, (pamEnd - targetEnd) * bw + 2, NAV.h + 4);
    ctx.restore();
    text('LOCUS NAVIGATOR', NAV.x + NAV.w + 12, NAV.y + 1, { size: 6.3, color: C.violet, letterSpacing: .7 });
    text('click any base', NAV.x + NAV.w + 12, NAV.y + 11, { size: 6, color: '#638187' });
  }

  function crisprStage(cr) {
    if (cr.result && cr.result.kind === 'reject') return 1;
    if (cr.phase === 'bound') return 1;
    if (cr.phase === 'cutting') return 2;
    if (cr.phase === 'repairing' || cr.phase === 'done') return 3;
    return 0;
  }

  function drawCrisprStepper(t, cr, mm) {
    const x = 60;
    const y = 110;
    const w = 900;
    const h = 54;
    fillRoundRect(x, y, w, h, 10, 'rgba(7, 24, 36, .78)', 'rgba(157, 201, 207, .14)', 1);
    const stage = crisprStage(cr);
    const steps = [
      ['FIND TARGET', `nt ${t.start + 1}–${t.start + 20}`, C.violet],
      ['CHECK PAM', `${t.pam || '—'} ${t.pamValid ? '✓' : '✗'} · ${20 - mm.length}/20`, C.gold],
      ['CUT BOTH STRANDS', '3 bp upstream', C.coral],
      ['REPAIR', cr.pathway === 'nhej' ? 'NHEJ · knockout' : 'HDR · correct', C.lime]
    ];
    const nodeXs = [90, 315, 540, 765];
    for (let i = 0; i < 3; i += 1) {
      const x1 = nodeXs[i] + 13;
      const x2 = nodeXs[i + 1] - 13;
      ctx.save();
      ctx.strokeStyle = 'rgba(157,201,207,.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y + 27);
      ctx.lineTo(x2, y + 27);
      ctx.stroke();
      if (i < stage) {
        ctx.strokeStyle = steps[i][2];
        ctx.globalAlpha = .75;
        ctx.beginPath();
        ctx.moveTo(x1, y + 27);
        ctx.lineTo(x2, y + 27);
        ctx.stroke();
      }
      ctx.restore();
    }
    steps.forEach(([title, detail, accent], i) => {
      const nx = nodeXs[i];
      const active = i === stage;
      const done = i < stage;
      const rejected = cr.result && cr.result.kind === 'reject' && i === 1;
      const color = rejected ? C.coral : active ? accent : done ? C.teal : '#5d7d83';
      if (active) glowCircle(nx, y + 27, 25, color, .22);
      ctx.save();
      ctx.fillStyle = active ? color : done ? 'rgba(82,214,199,.18)' : 'rgba(157,201,207,.06)';
      ctx.strokeStyle = color;
      ctx.lineWidth = active ? 2 : 1;
      ctx.beginPath();
      ctx.arc(nx, y + 27, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(done ? '✓' : String(i + 1), nx, y + 27, { size: 8, color: active ? '#061d24' : color, align: 'center', weight: 700 });
      text(title, nx + 19, y + 20, { size: 7.5, color: active ? '#f0faf7' : done ? '#b8d8d5' : '#8da8ab', weight: active ? 700 : 500, letterSpacing: .4 });
      text(detail, nx + 19, y + 36, { size: 6.3, color: active ? color : '#638187' });
    });
  }

  function drawPamGate(t, cr) {
    const valid = t.pamValid;
    fillRoundRect(1050, 110, 490, 54, 10, 'rgba(7, 24, 36, .78)', valid ? 'rgba(241,189,99,.28)' : 'rgba(239,129,105,.35)', 1);
    text('PAM GATE', 1066, 127, { size: 6.5, color: C.gold, letterSpacing: 1 });
    text(`5′-${t.pam || '—'}-3′`, 1066, 148, { size: 10, color: valid ? C.gold : C.coral, weight: 700 });
    pill(valid ? '✓ LICENSED' : '✗ BLOCKED', 1160, 148, { size: 6.5, color: valid ? C.teal : C.coral, border: valid ? 'rgba(82,214,199,.45)' : 'rgba(239,129,105,.45)', height: 20 });
    ctx.save();
    ctx.strokeStyle = 'rgba(157,201,207,.16)';
    ctx.beginPath();
    ctx.moveTo(1260, 122);
    ctx.lineTo(1260, 153);
    ctx.stroke();
    ctx.restore();
    text('CUT SITE', 1278, 127, { size: 6.5, color: C.coral, letterSpacing: 1 });
    text(`base ${t.cut + 1} · 3 bp upstream`, 1278, 148, { size: 7.5, color: '#e8f3f2' });
  }

  function drawDnaBackbone(y, x1, x2, cutX, half, color) {
    const segments = cutX == null ? [[x1, x2]] : [[x1, cutX - half], [cutX + half, x2]];
    segments.forEach(([a, b]) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.globalAlpha = .12;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(a, y);
      ctx.lineTo(b, y);
      ctx.stroke();
      ctx.globalAlpha = .8;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(a, y);
      ctx.lineTo(b, y);
      ctx.stroke();
      ctx.restore();
    });
    if (cutX != null) {
      segments.forEach(([a, b]) => {
        const ex = a === x1 ? b : a;
        ctx.save();
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex, y - 7);
        ctx.lineTo(ex, y + 7);
        ctx.stroke();
        ctx.restore();
      });
    }
  }

  function drawCas9Protein(x, y, phase, time, dnaY) {
    const bound = phase === 'bound';
    const cutting = phase === 'cutting';
    const alpha = phase === 'scanning' ? .72 + .12 * (Math.sin(time * 4) * .5 + .5) : cutting ? .38 : .94;
    const armEnd = dnaY - y;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    glowCircle(0, 4, 128, C.violet, .1);

    if (bound || cutting) {
      ctx.save();
      ctx.strokeStyle = 'rgba(180,154,245,.28)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-62, 20);
      ctx.bezierCurveTo(-86, 34, -96, armEnd - 6, -96, armEnd);
      ctx.moveTo(62, 20);
      ctx.bezierCurveTo(86, 34, 96, armEnd - 6, 96, armEnd);
      ctx.stroke();
      ctx.restore();
    }

    const grad = ctx.createLinearGradient(0, -42, 0, 42);
    grad.addColorStop(0, 'rgba(198,178,255,.55)');
    grad.addColorStop(1, 'rgba(82,110,190,.28)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(180,154,245,.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-42, 0, 65, 37, 0, 0, Math.PI * 2);
    ctx.ellipse(42, 0, 65, 37, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = 'rgba(216,242,111,.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, 30);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(239,129,105,.28)';
    ctx.strokeStyle = 'rgba(239,129,105,.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-32, 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(32, 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    text('Cas9 enzyme', 0, -54, { size: 7.5, color: '#e6dcff', align: 'center', weight: 600, letterSpacing: .4 });
    text('Cas9', 0, -8, { size: 10, color: '#f2ecff', align: 'center', weight: 700 });
    text('HNH', -32, 20, { size: 5.8, color: '#ffd3ca', align: 'center', weight: 700 });
    text('RuvC', 32, 20, { size: 5.8, color: '#ffd3ca', align: 'center', weight: 700 });

    ctx.save();
    ctx.strokeStyle = C.violet;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(0, armEnd - 2);
    ctx.stroke();
    ctx.restore();

    if (bound) {
      ctx.save();
      ctx.strokeStyle = 'rgba(216,242,111,.45)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 102 + Math.sin(time * 3) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCutSite(x, top, bot, flash, phase) {
    const a = Math.max(.35, flash);
    if (flash > .01) {
      ctx.save();
      ctx.globalAlpha = flash * .42;
      ctx.strokeStyle = C.coral;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, (top + bot) / 2, 18 + (1 - flash) * 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = flash * .28;
      ctx.strokeStyle = C.lime;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, (top + bot) / 2, 12 + (1 - flash) * 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = a;
    glowCircle(x, (top + bot) / 2, 42, C.coral, .18);
    ctx.strokeStyle = 'rgba(239,129,105,.8)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x, top - 16);
    ctx.lineTo(x, bot + 16);
    ctx.stroke();
    ctx.restore();

    if (phase === 'cutting') {
      pill('DOUBLE-STRAND BREAK', x, 502, { align: 'center', color: C.coral, border: 'rgba(239,129,105,.55)', bg: 'rgba(58,18,24,.82)' });
      text('both strands cut · blunt ends', x, 520, { size: 6.5, color: '#ffc4b7', align: 'center' });
    } else {
      pill('DSB', x, 505, { align: 'center', color: C.coral, border: 'rgba(239,129,105,.45)' });
    }
  }

  function drawScissors(x, y, color, scale, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-5, 0, 3.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5, 0, 3.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 3);
    ctx.lineTo(3, 13);
    ctx.moveTo(3, 3);
    ctx.lineTo(-3, 13);
    ctx.stroke();
    ctx.restore();
  }

  function drawPamCard(t, cr, time) {
    const valid = t.pamValid;
    const rejected = cr.result && cr.result.kind === 'reject';
    const frozen = ['repairing', 'done'].includes(cr.phase);
    panel(1050, 180, 490, 220, 'PAM CHECKPOINT · 5′-NGG-3′', valid ? C.gold : C.coral);
    pill(valid ? '✓ LICENSED' : '✗ BLOCKED', 1524, 200, { align: 'right', size: 6.5, color: valid ? C.teal : C.coral, border: valid ? 'rgba(82,214,199,.45)' : 'rgba(239,129,105,.45)' });
    text(frozen ? 'Checkpoint recorded at the cut.' : 'Cas9 reads the 3-base PAM before it cuts.', 1066, 225, { size: 7.5, color: '#9fc0c0' });

    const x0 = 1074;
    const step = 42;
    const yTop = 286;
    const yBot = 328;
    const cutX = x0 + 2.5 * step;
    const gap = cr.phase === 'cutting';
    const seg = [];
    for (let i = 0; i < 6; i += 1) seg.push(t.dna[t.start + 14 + i]);
    for (let i = 0; i < 3; i += 1) seg.push(t.dna[t.start + 20 + i]);

    /* magnified DNA lines */
    const segsTop = gap ? [[x0 - 12, cutX - 7], [cutX + 7, x0 + 8 * step + 12]] : [[x0 - 12, x0 + 8 * step + 12]];
    [yTop, yBot].forEach((yy, si) => {
      segsTop.forEach(([a, b]) => {
        ctx.save();
        ctx.strokeStyle = si === 0 ? 'rgba(82,214,199,.8)' : 'rgba(112,183,255,.8)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a, yy);
        ctx.lineTo(b, yy);
        ctx.stroke();
        ctx.restore();
      });
    });

    /* PAM highlight */
    const pamLeft = x0 + 6 * step - 16;
    const pamW = 3 * step - 4;
    ctx.save();
    if (!valid) ctx.setLineDash([5, 4]);
    ctx.fillStyle = valid ? 'rgba(241,189,99,.12)' : 'rgba(239,129,105,.1)';
    ctx.strokeStyle = valid ? 'rgba(241,189,99,.7)' : 'rgba(239,129,105,.7)';
    ctx.lineWidth = 1.4;
    if (valid && ['bound', 'cutting'].includes(cr.phase)) {
      ctx.globalAlpha = .55 + .25 * (Math.sin(time * 4) * .5 + .5);
    }
    ctx.beginPath();
    ctx.roundRect(pamLeft, 250, pamW, 104, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < seg.length; i += 1) {
      const x = x0 + i * step;
      const inPam = i >= 6;
      const top = seg[i] || '—';
      const bot = COMP[top] || '—';
      const chipFill = inPam ? 'rgba(241,189,99,.16)' : 'rgba(82,214,199,.1)';
      const chipStroke = inPam ? 'rgba(241,189,99,.6)' : 'rgba(82,214,199,.45)';
      fillRoundRect(x - 13, yTop - 13, 26, 26, 4, chipFill, chipStroke, 1);
      fillRoundRect(x - 13, yBot - 13, 26, 26, 4, inPam ? 'rgba(241,189,99,.12)' : 'rgba(112,183,255,.08)', inPam ? 'rgba(241,189,99,.5)' : 'rgba(112,183,255,.38)', 1);
      text(top, x, yTop, { size: 9.5, color: inPam ? C.gold : '#dcfff9', align: 'center', weight: 700 });
      text(bot, x, yBot, { size: 8.5, color: inPam ? C.gold : '#b9d7ff', align: 'center' });
      if (i < 5) {
        ctx.save();
        ctx.strokeStyle = 'rgba(157,201,207,.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, yTop);
        ctx.lineTo(x, yBot);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* cut line and labels */
    ctx.save();
    ctx.strokeStyle = C.coral;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(cutX, 248);
    ctx.lineTo(cutX, 354);
    ctx.stroke();
    ctx.restore();
    text('CUT', cutX, 240, { size: 6.5, color: C.coral, align: 'center', weight: 700, letterSpacing: .8 });
    drawArrow(cutX, 248, cutX, 262, 'rgba(239,129,105,.8)', 1.2, 4);
    text('PAM', x0 + 7 * step, 356, { size: 7, color: C.gold, align: 'center', weight: 700 });
    drawArrow(cutX + 4, 368, x0 + 6 * step - 4, 368, 'rgba(241,189,99,.7)', 1.2, 4);
    text('3 bp', (cutX + x0 + 6 * step) / 2, 373, { size: 6, color: '#d8c8a3', align: 'center' });
    text(rejected ? 'No cut: the PAM check failed.' : valid ? 'Valid PAM: Cas9 is licensed to cut.' : 'No NGG: Cas9 cannot license cleavage.', 1066, 392, { size: 7, color: rejected || !valid ? C.coral : C.teal });
  }

  function drawDsbCard(t, cr, time) {
    const cutDone = ['cutting', 'repairing', 'done'].includes(cr.phase);
    panel(1050, 415, 490, 145, 'DOUBLE-STRAND BREAK', cutDone ? C.coral : C.teal);
    const cx = 1116;
    const yTop = 478;
    const yBot = 512;
    const open = cr.phase === 'cutting';

    /* tiny two-strand break diagram */
    const leftA = 1066;
    const leftB = open ? cx - 14 : 1150;
    const rightA = open ? cx + 14 : 1150;
    const rightB = 1166;
    [yTop, yBot].forEach((yy) => {
      ctx.save();
      ctx.strokeStyle = yy === yTop ? 'rgba(82,214,199,.8)' : 'rgba(112,183,255,.8)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(leftA, yy);
      ctx.lineTo(leftB, yy);
      ctx.moveTo(rightA, yy);
      ctx.lineTo(rightB, yy);
      ctx.stroke();
      ctx.restore();
    });
    if (open) {
      [yTop, yBot].forEach((yy) => {
        [leftB, rightA].forEach((xx) => {
          ctx.save();
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(xx, yy - 6);
          ctx.lineTo(xx, yy + 6);
          ctx.stroke();
          ctx.restore();
        });
      });
      if (cr.phase === 'cutting') {
        ctx.save();
        ctx.globalAlpha = .5 + .3 * (Math.sin(time * 7) * .5 + .5);
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, (yTop + yBot) / 2, 18 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawScissors(cx, (yTop + yBot) / 2, '#ffd9d0', 1.1, cr.phase === 'cutting' ? Math.sin(time * 8) * .2 : 0);
    } else if (cr.phase === 'done') {
      ctx.save();
      ctx.strokeStyle = cr.result && cr.result.tone === 'good' ? C.lime : C.coral;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(1150, yTop);
      ctx.lineTo(1150, yBot);
      ctx.stroke();
      ctx.restore();
    }
    text(open ? 'blunt ends' : cr.phase === 'done' ? 'rejoined' : cr.phase === 'repairing' ? 'repairing' : 'intact', cx, 534, { size: 6.2, color: open ? C.coral : cr.phase === 'done' ? C.lime : cr.phase === 'repairing' ? C.gold : '#638187', align: 'center' });

    let title;
    let detail;
    let color;
    if (cr.result && cr.result.kind === 'reject') {
      title = 'NO CUT';
      detail = 'PAM check failed. No DSB, so no repair.';
      color = C.coral;
    } else if (!cutDone) {
      title = cr.phase === 'bound' ? 'PAM LICENSED' : 'NO CUT YET';
      detail = cr.phase === 'bound' ? 'Cleavage begins 3 bp upstream.' : 'A valid PAM licenses the cut.';
      color = cr.phase === 'bound' ? C.gold : '#8da8ab';
    } else if (cr.phase === 'cutting') {
      title = 'DSB FORMED';
      detail = 'HNH and RuvC cut both strands.';
      color = C.coral;
    } else if (cr.phase === 'repairing') {
      title = 'REPAIR RECRUITED';
      detail = cr.pathway === 'nhej' ? 'NHEJ joins the ends, often with an indel.' : 'HDR copies the corrected donor.';
      color = C.gold;
    } else {
      title = cr.result ? cr.result.title : 'REPAIRED';
      detail = cr.pathway === 'nhej' ? 'Error-prone join leaves an indel.' : 'Donor restores the GAG codon.';
      color = cr.result && cr.result.tone === 'good' ? C.lime : C.coral;
    }
    text(title, 1200, 459, { size: 9.5, color, weight: 700, letterSpacing: .3 });
    text(detail, 1200, 482, { size: 7.2, color: '#b9cecd' });
    pill(cr.pathway === 'nhej' ? 'NHEJ · knockout' : 'HDR · correction', 1200, 518, { size: 6.5, color: cr.pathway === 'nhej' ? C.gold : C.lime, border: cr.pathway === 'nhej' ? 'rgba(241,189,99,.4)' : 'rgba(216,242,111,.4)' });
  }

  function drawDonorTemplate(x, y, w, progress, targetX) {
    const yy = lerp(y - 70, y, progress);
    ctx.save();
    ctx.globalAlpha = .96;
    fillRoundRect(x, yy, w, 44, 6, 'rgba(20, 52, 48, .94)', 'rgba(216,242,111,.55)', 1.4);
    text('HDR DONOR TEMPLATE', x + 10, yy + 11, { size: 7, color: C.lime, letterSpacing: 1 });
    ctx.fillStyle = 'rgba(82,214,199,.2)';
    ctx.fillRect(x + 8, yy + 20, 180, 16);
    ctx.fillRect(x + w - 188, yy + 20, 180, 16);
    text('homology arm', x + 98, yy + 28, { size: 7, color: '#a9e5dc', align: 'center' });
    text('homology arm', x + w - 98, yy + 28, { size: 7, color: '#a9e5dc', align: 'center' });
    fillRoundRect(x + w / 2 - 80, yy + 20, 160, 16, 3, 'rgba(216,242,111,.2)', 'rgba(216,242,111,.6)', 1);
    text('GAG · corrected codon 6', x + w / 2, yy + 28, { size: 7, color: C.lime, align: 'center' });
    drawArrow(x + w / 2, yy + 52, targetX, 328, 'rgba(216,242,111,.7)', 1.5, 6);
    ctx.restore();
  }

  function drawRepairPanel(x, y, w, h, target, cr) {
    const rejected = cr.result && cr.result.kind === 'reject';
    panel(x, y, w, h, 'REPAIR OUTCOME', cr.result ? (cr.result.tone === 'good' ? C.lime : C.coral) : C.teal);
    const cutDone = !rejected && (['cutting', 'repairing', 'done'].includes(cr.phase) || cr.result);
    const steps = [
      { label: '1 · DSB', text: rejected ? 'no cut · rejected' : cutDone ? `cut at base ${target.cut + 1}` : target.pamValid ? 'ready to cut' : 'no PAM', color: rejected ? C.muted : cutDone ? C.coral : target.pamValid ? C.gold : C.muted },
      { label: '2 · REPAIR', text: rejected ? 'not reached' : cr.pathway === 'nhej' ? 'NHEJ · error-prone' : 'HDR · template-guided', color: rejected ? C.muted : cr.pathway === 'nhej' ? C.gold : C.lime },
      { label: '3 · OUTCOME', text: cr.result ? cr.result.title : 'awaiting Cas9', color: cr.result ? (cr.result.tone === 'good' ? C.lime : C.coral) : '#7f9ba0' }
    ];
    steps.forEach((step, i) => {
      const sx = x + 16 + i * 248;
      fillRoundRect(sx, y + 42, 226, 56, 6, 'rgba(9, 31, 44, .6)', 'rgba(157,201,207,.14)', 1);
      text(step.label, sx + 10, y + 55, { size: 7, color: '#63868b', letterSpacing: 1 });
      text(step.text, sx + 10, y + 76, { size: 9, color: step.color, weight: 600 });
      if (i < 2) drawArrow(sx + 230, y + 70, sx + 243, y + 70, 'rgba(157,201,207,.35)', 1.2, 5);
    });
    if (cr.result) {
      text(cr.result.text, x + 16, y + 120, { size: 9, color: '#a9c2c1' });
      text(rejected
        ? 'No double-strand break, so neither NHEJ nor HDR is used.'
        : cr.pathway === 'nhej'
          ? 'Indels shift the reading frame, so the gene product is inactivated.'
          : 'The donor supplies GAG; the corrected gene can make functional β-globin.', x + 16, y + 140, { size: 8, color: '#6f9398' });
      text(rejected ? 'NO CUT = no repair' : cr.pathway === 'nhej' ? 'KNOCKOUT = loss of function' : 'CORRECTION = restored function', x + 16, y + 164, { size: 7, color: rejected ? C.muted : cr.pathway === 'nhej' ? C.coral : C.lime, letterSpacing: 1 });
    } else {
      text('Choose NHEJ for a knockout, or HDR to correct the sickle allele with a donor template.', x + 16, y + 120, { size: 9, color: '#7f9ba0' });
      text('A perfect 20/20 gRNA and a valid NGG PAM are required before Cas9 can cut.', x + 16, y + 140, { size: 8, color: '#638187' });
      text('HINT · the only NGG in this locus sits after codon 12.', x + 16, y + 164, { size: 7, color: '#b49af5', letterSpacing: .6 });
    }
  }

  function drawGlobinPanel(x, y, w, h, cr, time) {
    panel(x, y, w, h, 'β-GLOBIN PROTEIN', cr.result ? (cr.result.tone === 'good' ? C.lime : C.coral) : C.violet);
    const protein = translate(cr.dna.slice(0, 36));
    const n = Math.min(protein.length, 12);
    const startX = x + 40;
    const stepX = (w - 80) / 11;
    const yy = y + 86;
    const knockout = cr.result && cr.result.kind === 'edit' && cr.result.tone !== 'good';
    const corrected = cr.result && cr.result.kind === 'edit' && cr.result.tone === 'good';
    for (let i = 0; i < n; i += 1) {
      const entry = protein[i];
      const style = AA_STYLE[entry.prop] || AA_STYLE.stop;
      const px = startX + i * stepX;
      const isKey = i === 5;
      const scrambled = knockout && i >= 8;
      const color = scrambled ? C.coral : style.color;
      if (isKey) glowCircle(px, yy, 26, color, .2);
      const g = ctx.createRadialGradient(px - 4, yy - 5, 1, px, yy, isKey ? 15 : 12);
      g.addColorStop(0, 'rgba(255,255,255,.85)');
      g.addColorStop(.2, color);
      g.addColorStop(1, 'rgba(5,22,33,.9)');
      ctx.save();
      ctx.fillStyle = g;
      ctx.strokeStyle = scrambled ? 'rgba(239,129,105,.7)' : 'rgba(5,22,33,.9)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, yy + (scrambled ? Math.sin(time * 4 + i) * 4 : 0), isKey ? 15 : 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(entry.aa, px, yy + (scrambled ? Math.sin(time * 4 + i) * 4 : 0) + .5, { size: 7, color: '#071b25', align: 'center', weight: 700 });
      text(entry.aa, px, yy + 26, { size: 7, color: scrambled ? C.coral : style.color, align: 'center' });
    }
    if (knockout) text('…', startX + Math.min(n, 11) * stepX, yy, { size: 14, color: C.coral, align: 'center' });
    text(corrected ? 'Glu6 restored · HbA' : knockout ? 'scrambled / truncated · no functional β-globin' : 'HBB-Sickle · Val6 (hydrophobic)', x + 20, y + h - 22, { size: 9, color: corrected ? C.lime : knockout ? C.coral : '#d8caff' });
    if (corrected) pill('CORRECTED', x + w - 16, y + 20, { align: 'right', color: C.lime, border: 'rgba(216,242,111,.4)' });
    if (knockout) pill('KNOCKOUT', x + w - 16, y + 20, { align: 'right', color: C.coral, border: 'rgba(239,129,105,.4)' });
  }

  /* ========================================================================
     Six looping mechanism cards
     ======================================================================== */

  let miniCanvases = [];

  function miniText(g, str, x, y, color = '#8da8ab', align = 'left', size = 8, weight = 500) {
    g.font = `${weight} ${size}px ${MONO}`;
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(str, x, y);
  }

  function miniLine(g, points, color, width = 3, dash = null) {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (dash) g.setLineDash(dash);
    g.beginPath();
    points.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
    g.stroke();
    g.restore();
  }

  function miniRoundRect(g, x, y, w, h, r, fill, stroke = null, lw = 1) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }

  function miniNucleotide(g, x, y, letter, color, radius = 7) {
    g.fillStyle = 'rgba(5, 22, 33, .94)';
    g.strokeStyle = color;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    if (letter) miniText(g, letter, x, y + .5, color, 'center', Math.max(6, radius * .95));
  }

  function miniIcon(g, x, y, label, color, radius = 12, shape = 'circle') {
    g.save();
    g.translate(x, y);
    g.fillStyle = 'rgba(5, 22, 33, .96)';
    g.strokeStyle = color;
    g.lineWidth = 1.5;
    if (shape === 'hex') {
      g.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.fill(); g.stroke();
    } else if (shape === 'diamond') {
      g.beginPath();
      g.moveTo(0, -radius);
      g.lineTo(radius * .8, 0);
      g.lineTo(0, radius);
      g.lineTo(-radius * .8, 0);
      g.closePath();
      g.fill(); g.stroke();
    } else if (shape === 'lobe') {
      g.beginPath();
      g.ellipse(0, 0, radius * 1.25, radius * .75, 0, 0, Math.PI * 2);
      g.fill(); g.stroke();
    } else {
      g.beginPath();
      g.arc(0, 0, radius, 0, Math.PI * 2);
      g.fill(); g.stroke();
    }
    if (label) miniText(g, label, 0, .5, color, 'center', label.length > 2 ? 6 : 8);
    g.restore();
  }

  function miniBackground(g, time) {
    const grad = g.createLinearGradient(0, 0, 0, 220);
    grad.addColorStop(0, '#071d2a');
    grad.addColorStop(1, '#061722');
    g.fillStyle = grad;
    g.fillRect(0, 0, 400, 220);
    g.strokeStyle = 'rgba(112, 183, 190, .05)';
    g.lineWidth = 1;
    for (let x = 0; x < 400; x += 32) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 220); g.stroke();
    }
    for (let y = 0; y < 220; y += 32) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(400, y); g.stroke();
    }
    const sweep = ((time * 26) % 460) - 30;
    g.fillStyle = 'rgba(82, 214, 199, .045)';
    g.fillRect(sweep, 0, 26, 220);
    g.fillStyle = 'rgba(216, 242, 111, .09)';
    g.fillRect(sweep + 26, 0, 1.5, 220);
    for (let i = 0; i < 6; i += 1) {
      g.save();
      g.globalAlpha = .15;
      g.fillStyle = i % 2 ? C.teal : C.violet;
      g.beginPath();
      g.arc((i * 83 + 30) % 400, (i * 57 + 40) % 220, 1.4, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  function drawMiniScene(g, key, time) {
    g.setTransform(1.5, 0, 0, 1.5, 0, 0);
    miniBackground(g, time);
    if (key === 'substitution') {
      const phase = Math.floor(time / 2.6) % 3;
      const variants = [
        { codon: 'GAA', aa: 'Glu', label: 'SILENT', color: C.blue, note: 'same amino acid' },
        { codon: 'GTG', aa: 'Val', label: 'MISSENSE', color: C.gold, note: 'Glu → Val' },
        { codon: 'TAA', aa: 'STOP', label: 'NONSENSE', color: C.coral, note: 'premature stop' }
      ];
      const v = variants[phase];
      miniText(g, 'BASE SUBSTITUTION', 16, 16, '#e1efec', 'left', 10, 600);
      miniText(g, 'GAG → ' + v.codon, 384, 16, v.color, 'right', 9, 600);
      for (let i = 0; i < 7; i += 1) {
        const x = 26 + i * 51;
        const codon = i === 3 ? v.codon : ['GTG', 'CAT', 'CTG', 'GAG', 'AAG', 'TCT', 'GCC'][i];
        const info = codonInfo(codon);
        const col = AA_STYLE[info[2]].color;
        miniRoundRect(g, x, 42, 44, 38, 4, i === 3 ? 'rgba(241,189,99,.12)' : 'rgba(9,31,44,.7)', i === 3 ? v.color : 'rgba(157,201,207,.15)', i === 3 ? 1.5 : 1);
        if (i === 3) {
          g.save();
          g.globalAlpha = .45 + .25 * Math.sin(time * 3);
          g.strokeStyle = v.color;
          g.lineWidth = 1.2;
          g.beginPath();
          g.arc(x + 22, 61, 31 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
        miniText(g, codon, x + 22, 56, '#e4f1ee', 'center', 9, 600);
        miniText(g, info[0], x + 22, 70, col, 'center', 7);
      }
      miniText(g, 'coding strand 5′ → 3′', 200, 92, '#63868b', 'center', 7);
      drawMiniArrow(g, 200, 100, 200, 118, 'rgba(157,201,207,.35)');
      for (let i = 0; i < 6; i += 1) {
        const x = 96 + i * 42;
        const stop = phase === 2 && i >= 3;
        const color = stop ? '#3c5358' : i === 3 ? v.color : '#7f9ba0';
        if (i === 3) {
          g.save(); g.globalAlpha = .25; g.fillStyle = v.color;
          g.beginPath(); g.arc(x, 142, 18, 0, Math.PI * 2); g.fill(); g.restore();
        }
        g.fillStyle = stop ? 'rgba(6,23,35,.5)' : color;
        g.strokeStyle = color;
        g.lineWidth = 1.2;
        g.beginPath(); g.arc(x, 142, 11, 0, Math.PI * 2); g.fill(); g.stroke();
        if (!stop) miniText(g, i === 3 ? v.aa : ['Val', 'His', 'Leu', 'Glu', 'Lys', 'Ser'][i], x, 142.5, '#071b25', 'center', 6, 700);
      }
      if (phase === 2) {
        g.save();
        g.strokeStyle = C.coral; g.lineWidth = 1.5;
        g.beginPath(); g.arc(222, 142, 12, 0, Math.PI * 2); g.stroke();
        g.restore();
        miniText(g, 'STOP', 222, 142.5, C.coral, 'center', 6, 700);
        miniText(g, 'truncated', 222, 164, C.coral, 'center', 7);
      } else {
        miniText(g, v.note, 200, 170, v.color, 'center', 8, 600);
      }
      miniRoundRect(g, 16, 186, 368, 20, 3, 'rgba(9,31,44,.7)', 'rgba(157,201,207,.12)');
      miniText(g, v.label, 26, 196, v.color, 'left', 8, 700);
      miniText(g, phase === 0 ? 'degenerate code: no protein change' : phase === 1 ? 'one amino acid changes; folding may change' : 'translation stops early', 374, 196, '#8da8ab', 'right', 7);
    } else if (key === 'frameshift') {
      const t = (time % 4) / 4;
      const inserted = t > .35;
      const shift = inserted ? 1 : 0;
      miniText(g, 'INSERTION / DELETION', 16, 16, '#e1efec', 'left', 10, 600);
      miniText(g, inserted ? '+1 BASE · FRAME SHIFTED' : 'READING FRAME 1 · INTACT', 384, 16, inserted ? C.coral : C.teal, 'right', 8, 600);
      for (let i = 0; i < 7; i += 1) {
        const x = 26 + i * 51;
        const downstream = inserted && i >= 3;
        miniRoundRect(g, x, 42, 44, 34, 4, downstream ? 'rgba(239,129,105,.09)' : 'rgba(9,31,44,.7)', downstream ? 'rgba(239,129,105,.45)' : 'rgba(157,201,207,.15)', 1);
        const codon = inserted ? ['GTG', 'CAT', 'CTG', 'TGA', 'GAA', 'GTC', 'TGC'][i] : ['GTG', 'CAT', 'CTG', 'GAG', 'AAG', 'TCT', 'GCC'][i];
        miniText(g, codon, x + 22, 55, '#e4f1ee', 'center', 8, 600);
        const info = codonInfo(codon);
        miniText(g, info[0], x + 22, 68, downstream ? C.coral : AA_STYLE[info[2]].color, 'center', 6.5);
      }
      if (inserted) {
        g.save();
        g.strokeStyle = C.lime; g.lineWidth = 1.6; g.setLineDash([2, 2]);
        g.beginPath(); g.moveTo(176, 34); g.lineTo(176, 84); g.stroke();
        g.restore();
        miniText(g, '+T', 176, 28, C.lime, 'center', 8, 700);
      }
      miniText(g, 'codon 3 → 4 boundary', 200, 92, '#63868b', 'center', 7);
      for (let i = 0; i < 6; i += 1) {
        const x = 96 + i * 42;
        const bad = inserted && i >= 3;
        g.fillStyle = bad ? C.coral : i === 3 ? C.gold : '#7f9ba0';
        g.beginPath(); g.arc(x, 138, 10, 0, Math.PI * 2); g.fill();
        miniText(g, ['Val', 'His', 'Leu', 'Glu', 'Lys', 'Ser'][i], x, 138.5, '#071b25', 'center', 6, 700);
        if (bad) {
          g.save(); g.strokeStyle = 'rgba(239,129,105,.55)'; g.lineWidth = 1;
          g.beginPath(); g.arc(x, 138, 14 + Math.sin(time * 3 + i) * 2, 0, Math.PI * 2); g.stroke(); g.restore();
        }
      }
      miniText(g, inserted ? 'every downstream amino acid changes' : 'normal triplet grouping', 200, 166, inserted ? C.coral : '#8da8ab', 'center', 8, 600);
      miniText(g, 'indel length not divisible by 3', 200, 198, '#63868b', 'center', 7);
    } else if (key === 'sickle') {
      miniText(g, 'SICKLE-CELL HbS', 16, 16, '#e1efec', 'left', 10, 600);
      miniText(g, 'Glu6 → Val6', 384, 16, C.coral, 'right', 9, 700);
      for (let i = 0; i < 4; i += 1) {
        const px = 66 + i * 54;
        const py = 88 + Math.sin(time * 1.4 + i * .8) * 2;
        g.save();
        g.translate(px, py);
        g.rotate(.15);
        [[-1, -1, C.teal, 'α'], [1, -1, C.teal, 'α'], [-1, 1, C.coral, 'β'], [1, 1, C.coral, 'β']].forEach(([dx, dy, col, lab]) => {
          g.fillStyle = col;
          g.strokeStyle = 'rgba(5,22,33,.9)';
          g.lineWidth = 1;
          g.beginPath(); g.arc(dx * 10, dy * 10, 10, 0, Math.PI * 2); g.fill(); g.stroke();
          miniText(g, lab, dx * 10, dy * 10 + .5, '#071b25', 'center', 6, 700);
        });
        g.restore();
        if (i < 3) miniLine(g, [[px + 16, py], [px + 38, py]], 'rgba(239,129,105,.4)', 2, [3, 3]);
      }
      miniText(g, 'HbS tetramers stack into a fibre', 132, 132, '#ffc4b7', 'center', 7);
      drawMiniArrow(g, 250, 92, 292, 92, 'rgba(239,129,105,.6)');
      /* sickled cell */
      const bx = 326;
      const by = 108;
      const m = .5 + .3 * (Math.sin(time * .8) * .5 + .5);
      g.save();
      g.translate(bx, by);
      g.rotate(-.3);
      const grad = g.createRadialGradient(-8, -10, 3, 0, 0, 40);
      grad.addColorStop(0, '#ffb1a1'); grad.addColorStop(.55, '#c8453c'); grad.addColorStop(1, '#5d1517');
      g.fillStyle = grad;
      g.strokeStyle = 'rgba(255,180,160,.5)'; g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-40, 8);
      g.bezierCurveTo(-34, -28 - m * 14, 8, -36 - m * 16, 36, -6);
      g.bezierCurveTo(20, 6, 12, 22, -6, 24);
      g.bezierCurveTo(-24, 26, -36, 20, -40, 8);
      g.closePath(); g.fill(); g.stroke();
      g.restore();
      miniText(g, 'sickled RBC', bx, 150, '#ffc4b7', 'center', 7);
      miniRoundRect(g, 16, 168, 368, 36, 4, 'rgba(9,31,44,.7)', 'rgba(157,201,207,.12)');
      miniText(g, 'hydrophobic Val6 patches stick together', 26, 180, '#d8caff', 'left', 8, 600);
      miniText(g, 'low O₂ → polymer → membrane deformed', 374, 192, '#8da8ab', 'right', 7);
    } else if (key === 'mutagen') {
      miniText(g, 'MUTAGENS & REPLICATION ERRORS', 16, 16, '#e1efec', 'left', 10, 600);
      miniText(g, 'UV · chemicals · polymerase slip', 384, 16, C.violet, 'right', 7);
      /* sun */
      g.save();
      g.translate(46, 58);
      g.fillStyle = C.gold;
      g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 8; i += 1) {
        const a = i * Math.PI / 4;
        g.strokeStyle = 'rgba(241,189,99,.5)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); g.lineTo(Math.cos(a) * 21, Math.sin(a) * 21); g.stroke();
      }
      g.restore();
      /* photons */
      for (let i = 0; i < 5; i += 1) {
        const p = ((time * .5 + i * .2) % 1);
        const px = 58 + i * 18 + Math.sin(time + i) * 4;
        const py = 74 + p * 50;
        g.save(); g.globalAlpha = 1 - p * .5; g.strokeStyle = C.violet; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px - 3, py - 8); g.stroke(); g.restore();
      }
      /* DNA */
      for (let i = 0; i < 11; i += 1) {
        const x = 110 + i * 18;
        const y = 128 + Math.sin(i * .9 + time) * 5;
        miniNucleotide(g, x, y, ['A', 'T', 'C', 'G', 'C', 'T', 'G', 'A', 'C', 'G', 'T'][i], i === 5 ? C.coral : '#70b7ff', 6);
        if (i === 5) {
          g.save(); g.globalAlpha = .5; g.strokeStyle = C.coral; g.lineWidth = 1.4;
          g.beginPath(); g.arc(x, y, 11 + Math.sin(time * 4) * 2, 0, Math.PI * 2); g.stroke(); g.restore();
        }
      }
      miniText(g, 'C→T lesion', 200, 156, C.coral, 'center', 7, 700);
      /* fork */
      miniLine(g, [[250, 96], [380, 72]], C.teal, 3);
      miniLine(g, [[250, 96], [380, 120]], C.blue, 3);
      for (let i = 0; i < 5; i += 1) {
        const x = 275 + i * 20;
        miniNucleotide(g, x, 96 + (x - 250) * -.14, ['A', 'C', 'G', 'T', 'A'][i], C.lime, 5);
      }
      miniIcon(g, 252, 96, '', C.gold, 10, 'diamond');
      miniText(g, 'polymerase', 252, 112, C.gold, 'center', 6);
      miniText(g, 'G–T mismatch', 338, 142, C.coral, 'center', 7);
      miniRoundRect(g, 16, 170, 368, 34, 4, 'rgba(9,31,44,.7)', 'rgba(157,201,207,.12)');
      miniText(g, 'spontaneous errors ~1 in 10⁹ bases', 26, 182, '#8da8ab', 'left', 7);
      miniText(g, 'mutagens raise the rate', 374, 182, C.violet, 'right', 7);
      miniText(g, 'mutation is random, not directed', 200, 196, '#63868b', 'center', 7);
    } else if (key === 'cas9') {
      const scan = Math.sin(time * .85) * 16;
      miniText(g, 'Cas9 + GUIDE RNA', 16, 16, '#e1efec', 'left', 10, 600);
      miniText(g, '5′-NGG-3′ PAM', 384, 16, C.gold, 'right', 8, 600);
      /* DNA */
      miniLine(g, [[24, 118], [376, 118]], C.teal, 3);
      miniLine(g, [[24, 136], [376, 136]], C.blue, 3);
      for (let i = 0; i < 18; i += 1) {
        const x = 34 + i * 20;
        miniLine(g, [[x, 118], [x, 136]], 'rgba(157,201,207,.18)', 1);
      }
      for (let i = 0; i < 20; i += 1) {
        const x = 98 + i * 10;
        miniNucleotide(g, x, 100, ['T', 'G', 'G', 'A', 'G', 'A', 'A', 'G', 'T', 'C'][i % 10], C.violet, 3);
      }
      miniText(g, 'gRNA spacer', 196, 88, C.violet, 'center', 7);
      /* Cas9 */
      for (let k = 1; k <= 3; k += 1) {
        g.save();
        g.globalAlpha = .08 / k;
        g.fillStyle = C.violet;
        g.beginPath();
        g.ellipse(200 + scan - k * 26, 127, 38, 30, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.save();
      g.translate(200 + scan, 127);
      g.fillStyle = 'rgba(180,154,245,.18)';
      g.strokeStyle = 'rgba(180,154,245,.6)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(-70, -8); g.bezierCurveTo(-80, -58, -44, -78, 0, -78);
      g.bezierCurveTo(44, -78, 80, -58, 70, -8); g.bezierCurveTo(48, 8, -48, 8, -70, -8);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(82,214,199,.1)';
      g.beginPath();
      g.moveTo(-70, 8); g.bezierCurveTo(-48, -8, 48, -8, 70, 8);
      g.bezierCurveTo(80, 58, 44, 78, 0, 78); g.bezierCurveTo(-44, 78, -80, 58, -70, 8);
      g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = C.violet; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-12, -4); g.bezierCurveTo(16, -28, 32, 14, 52, -4); g.stroke();
      g.restore();
      miniText(g, 'Cas9', 200 + scan, 64, '#e6dcff', 'center', 8, 600);
      miniText(g, 'RuvC', 164 + scan, 108, '#d8caff', 'center', 6);
      miniText(g, 'HNH', 236 + scan, 146, '#a9e5dc', 'center', 6);
      miniText(g, 'PAM', 320, 92, C.gold, 'center', 7, 700);
      miniRoundRect(g, 308, 96, 32, 14, 3, 'rgba(241,189,99,.18)', 'rgba(241,189,99,.6)', 1);
      miniRoundRect(g, 16, 168, 368, 36, 4, 'rgba(9,31,44,.7)', 'rgba(157,201,207,.12)');
      miniText(g, 'two nuclease domains → double-strand break', 26, 180, '#d8caff', 'left', 8, 600);
      miniText(g, 'guide RNA = specificity; PAM = licence', 374, 192, '#8da8ab', 'right', 7);
    } else {
      const cycle = time % 4.2;
      const cutting = cycle > 1.4 && cycle < 2.2;
      const repaired = cycle > 2.4;
      miniText(g, 'PAM → DSB → KNOCKOUT', 16, 16, '#e1efec', 'left', 10, 600);
      miniText(g, repaired ? 'NHEJ + INDEL' : cutting ? 'CUTTING' : 'SCANNING', 384, 16, repaired ? C.coral : cutting ? C.coral : C.violet, 'right', 8, 600);
      miniLine(g, [[24, 104], [376, 104]], C.teal, 3);
      miniLine(g, [[24, 122], [376, 122]], C.blue, 3);
      for (let i = 0; i < 18; i += 1) {
        const x = 34 + i * 20;
        miniLine(g, [[x, 104], [x, 122]], 'rgba(157,201,207,.18)', 1);
      }
      /* PAM */
      miniRoundRect(g, 250, 96, 42, 34, 4, 'rgba(241,189,99,.15)', 'rgba(241,189,99,.7)', 1.4);
      miniText(g, 'AGG', 271, 113, C.gold, 'center', 8, 700);
      miniText(g, 'PAM', 271, 86, C.gold, 'center', 7);
      /* cut gap */
      if (cutting || repaired) {
        g.save();
        g.fillStyle = '#061723';
        g.fillRect(226, 98, 14, 30);
        g.strokeStyle = C.coral; g.lineWidth = 2;
        g.beginPath(); g.moveTo(220, 92); g.lineTo(232, 104); g.moveTo(246, 92); g.lineTo(234, 104);
        g.moveTo(220, 132); g.lineTo(232, 120); g.moveTo(246, 132); g.lineTo(234, 120); g.stroke();
        g.restore();
        miniText(g, 'DSB', 233, 78, C.coral, 'center', 7, 700);
        if (cutting) {
          const burst = clamp((cycle - 1.4) / .8, 0, 1);
          g.save();
          g.globalAlpha = 1 - burst;
          g.strokeStyle = C.coral;
          g.lineWidth = 2;
          g.beginPath();
          g.arc(233, 113, 14 + burst * 30, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
      }
      if (repaired) {
        miniText(g, '+T', 233, 146, C.lime, 'center', 8, 700);
        miniText(g, 'indel → frameshift', 233, 160, C.coral, 'center', 7);
      }
      /* Cas9 */
      if (!repaired) {
        g.save();
        g.translate(150 + (cycle / 1.4) * 80, 113 + Math.sin(time * 4) * 2);
        g.fillStyle = 'rgba(180,154,245,.16)';
        g.strokeStyle = 'rgba(180,154,245,.55)';
        g.lineWidth = 1.3;
        g.beginPath(); g.ellipse(0, 0, 52, 40, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = 'rgba(5,22,33,.9)';
        g.fillRect(-56, -8, 112, 16);
        g.restore();
        miniText(g, 'Cas9', 150 + (cycle / 1.4) * 80, 66, '#d8caff', 'center', 7);
      }
      miniRoundRect(g, 16, 170, 368, 34, 4, 'rgba(9,31,44,.7)', 'rgba(157,201,207,.12)');
      miniText(g, 'cut 3 bp upstream of PAM', 26, 182, '#ffc4b7', 'left', 7);
      miniText(g, 'error-prone repair → gene off', 374, 182, C.coral, 'right', 7);
      miniText(g, 'a knockout reveals what the gene normally does', 200, 196, '#63868b', 'center', 7);
    }
  }

  function drawMiniArrow(g, x1, y1, x2, y2, color) {
    g.save();
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - Math.cos(a - .5) * 6, y2 - Math.sin(a - .5) * 6);
    g.lineTo(x2 - Math.cos(a + .5) * 6, y2 - Math.sin(a + .5) * 6);
    g.closePath(); g.fill();
    g.restore();
  }

  function initMiniCanvases() {
    miniCanvases = [...document.querySelectorAll('[data-mini]')].map((el) => {
      if (!el.closest('.molecule-screen')) {
        const screen = document.createElement('span');
        screen.className = 'molecule-screen';
        const bar = document.createElement('span');
        bar.className = 'screen-bar';
        bar.setAttribute('aria-hidden', 'true');
        bar.innerHTML = '<span class="screen-dot"></span>MOLECULAR VIEW';
        el.parentNode.insertBefore(screen, el);
        screen.appendChild(bar);
        screen.appendChild(el);
      }
      el.width = 600;
      el.height = 330;
      const g = el.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      drawMiniScene(g, el.dataset.mini, performance.now() / 1000);
      return { canvas: el, g, key: el.dataset.mini, visible: true };
    });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const item = miniCanvases.find((m) => m.canvas === entry.target);
          if (item) item.visible = entry.isIntersecting;
        });
      }, { rootMargin: '120px' });
      miniCanvases.forEach((m) => io.observe(m.canvas));
    }
  }

  let lastMini = 0;
  function miniFrame(now) {
    if (now - lastMini > 30) {
      const time = now / 1000;
      miniCanvases.forEach(({ g, key, visible }) => {
        if (visible) drawMiniScene(g, key, time);
      });
      lastMini = now;
    }
  }

  /* ========================================================================
     UI rendering
     ======================================================================== */

  const KEY_TERM_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 18, 19, 20, 21, 22, 23, 25, 26, 28, 30];

  function renderKeyterms() {
    DOM.keytermsGrid.innerHTML = KEY_TERM_ORDER.map((i) => {
      const term = GLOSSARY[i];
      return `<button type="button" class="keyterm-chip" data-term="${term.en}">
        <strong>${term.en}</strong><span>${term.zh}</span><em>${term.level.toUpperCase()}</em>
      </button>`;
    }).join('');
  }

  function renderQuiz() {
    DOM.quizList.innerHTML = QUIZ.map((q, i) => {
      const s = state.quiz[q.id];
      const cls = s ? (s.correct ? 'is-correct' : 'is-wrong') : '';
      const options = q.options.map((opt, oi) => {
        let oc = '';
        if (s) {
          if (oi === q.answer) oc = 'is-correct';
          else if (oi === s.selected) oc = 'is-wrong';
        }
        return `<button type="button" data-opt="${oi}"${s ? ' disabled' : ''} class="${oc}">${'ABCD'[oi]} · ${opt}</button>`;
      }).join('');
      const feedback = s
        ? `<div class="quiz-feedback ${s.correct ? '' : 'is-wrong'}">${s.correct ? '<strong>Correct.</strong>' : '<strong>Not quite.</strong>'} ${q.why}</div>`
        : '';
      return `<article class="quiz-card ${cls}" data-q="${q.id}">
        <div class="quiz-top"><span class="quiz-num">Q${i + 1} · ${q.style}</span><span class="badge ${q.level}">${q.level.toUpperCase()}</span></div>
        <h3>${q.q}</h3>
        <div class="quiz-options">${options}</div>
        ${feedback}
      </article>`;
    }).join('');
    const score = Object.values(state.quiz).filter((x) => x.correct).length;
    DOM.quizScore.textContent = `${score} / ${QUIZ.length}`;
  }

  function renderGlossary() {
    const q = state.glossaryQuery;
    const filter = state.glossaryFilter;
    const rows = GLOSSARY.filter((term) => {
      if (filter !== 'all' && term.level !== filter) return false;
      if (!q) return true;
      return `${term.en} ${term.zh} ${term.def}`.toLowerCase().includes(q);
    });
    DOM.glossaryList.innerHTML = rows.map((term) => `<div class="glossary-row">
      <span class="term-en">${term.en}</span>
      <span class="term-zh">${term.zh}</span>
      <span class="term-def">${term.def}</span>
      <span class="term-level ${term.level}">${term.level.toUpperCase()}</span>
    </div>`).join('');
    DOM.glossaryCount.textContent = `${rows.length} term${rows.length === 1 ? '' : 's'}`;
    DOM.glossaryEmpty.hidden = rows.length > 0;
  }

  /* ========================================================================
     Events
     ======================================================================== */

  function bindEvents() {
    DOM.revealStarter.addEventListener('click', () => {
      const open = DOM.starterReveal.hidden;
      DOM.starterReveal.hidden = !open;
      DOM.revealStarter.setAttribute('aria-expanded', String(open));
      DOM.revealStarter.querySelector('span').textContent = open ? 'Hide key idea' : 'Reveal key idea';
      DOM.revealStarter.querySelector('.reveal-icon').textContent = open ? '−' : '+';
    });

    DOM.playPause.addEventListener('click', togglePlay);
    DOM.reset.addEventListener('click', resetAll);

    function setLabExpanded(open) {
      DOM.simSection.classList.toggle('is-expanded', open);
      document.body.classList.toggle('lab-expanded', open);
      DOM.expandLab.setAttribute('aria-pressed', String(open));
      DOM.expandLab.querySelector('.expand-label').textContent = open ? 'Exit full view' : 'Expand lab';
      window.setTimeout(resizeCanvas, 60);
    }
    DOM.expandLab.addEventListener('click', () => {
      setLabExpanded(!DOM.simSection.classList.contains('is-expanded'));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && DOM.simSection.classList.contains('is-expanded')) setLabExpanded(false);
    });

    DOM.speed.addEventListener('input', () => {
      state.speed = parseFloat(DOM.speed.value);
      DOM.speedOut.textContent = `${state.speed.toFixed(1)}×`;
    });

    $$('[data-level]').forEach((b) => b.addEventListener('click', () => setLevel(b.dataset.level)));
    $$('.mode-tab').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    $$('[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
    $$('[data-insert-base]').forEach((b) => b.addEventListener('click', () => {
      state.insertBase = b.dataset.insertBase;
      $$('[data-insert-base]').forEach((x) => x.classList.toggle('is-active', x === b));
      setTool('insert');
    }));

    DOM.sicklePreset.addEventListener('click', loadSicklePreset);
    DOM.repairDna.addEventListener('click', repairDna);

    DOM.uvToggle.addEventListener('change', () => {
      state.uv = DOM.uvToggle.checked;
      toast(state.uv ? 'UV / ionising radiation on — photons are hitting the DNA.' : 'UV radiation off.', state.uv ? 'violet' : '');
    });
    DOM.chemToggle.addEventListener('change', () => {
      state.chem = DOM.chemToggle.checked;
      toast(state.chem ? 'Chemical mutagens on — adducts are forming.' : 'Chemical mutagens off.', state.chem ? 'violet' : '');
    });

    /* canvas */
    DOM.simCanvas.addEventListener('pointermove', (e) => {
      const p = pointerWorld(e);
      if (state.mode === 'sandbox') {
        const i = Math.round((p.x - A.seqX) / A.sp);
        if (i >= 0 && i < state.dna.length && p.y > 138 && p.y < 440) {
          state.hover = { kind: 'base', index: i };
          DOM.simCanvas.style.cursor = 'pointer';
        } else {
          state.hover = null;
          DOM.simCanvas.style.cursor = 'default';
        }
      } else {
        const t = crisprTarget();
        const n = state.crispr.dna.length;
        const inNav = p.y > NAV.y - 6 && p.y < NAV.y + NAV.h + 6 && p.x >= NAV.x && p.x <= NAV.x + NAV.w;
        const view = crisprView(t, n);
        const i = inNav ? Math.floor((p.x - NAV.x) / (NAV.w / n)) : Math.round((p.x - BX) / BSP) + view.start;
        if (i >= 0 && i < n && (inNav || (p.y > 150 && p.y < 500))) {
          state.hover = { kind: 'target', index: i, source: inNav ? 'nav' : 'zoom' };
          DOM.simCanvas.style.cursor = 'pointer';
        } else {
          state.hover = null;
          DOM.simCanvas.style.cursor = 'default';
        }
      }
    });
    DOM.simCanvas.addEventListener('pointerleave', () => { state.hover = null; });

    DOM.simCanvas.addEventListener('click', (e) => {
      const p = pointerWorld(e);
      spawnRipple(p.x, p.y);
      if (state.mode === 'sandbox') {
        const i = Math.round((p.x - A.seqX) / A.sp);
        if (i >= 0 && i < state.dna.length && p.y > 130 && p.y < 440) applyTool(i);
      } else {
        const t = crisprTarget();
        const n = state.crispr.dna.length;
        const inNav = p.y > NAV.y - 6 && p.y < NAV.y + NAV.h + 6 && p.x >= NAV.x && p.x <= NAV.x + NAV.w;
        const view = crisprView(t, n);
        const i = inNav ? Math.floor((p.x - NAV.x) / (NAV.w / n)) : Math.round((p.x - BX) / BSP) + view.start;
        if (i >= 0 && i < n && (inNav || (p.y > 150 && p.y < 510))) setTargetStart(i);
      }
    });

    DOM.simCanvas.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && state.hover && state.hover.kind === 'base') {
        e.preventDefault();
        applyTool(state.hover.index);
      }
    });

    /* gRNA */
    DOM.grnaRow.addEventListener('click', (e) => {
      const cell = e.target.closest('[data-grna]');
      if (cell) setGrna(Number(cell.dataset.grna));
    });
    DOM.copyGrna.addEventListener('click', copyTarget);
    DOM.clearGrna.addEventListener('click', clearGrna);
    $$('[data-repair]').forEach((b) => b.addEventListener('click', () => setPathway(b.dataset.repair)));
    DOM.runCas9.addEventListener('click', runCas9);
    DOM.resetCrispr.addEventListener('click', resetCrispr);

    /* molecule cards */
    $$('[data-card]').forEach((card) => card.addEventListener('click', () => {
      const key = card.dataset.card;
      const meta = CARD_META[key];
      setLevel(meta.level);
      if (key === 'sickle') {
        loadSicklePreset();
      } else if (key === 'mutagen') {
        setMode('sandbox');
        DOM.uvToggle.checked = true;
        state.uv = true;
        toast('UV radiation armed — watch the photons create lesions.', 'violet');
      } else if (key === 'frameshift') {
        setMode('sandbox');
        state.dna = HBB_CODING;
        state.lastChange = null;
        setTool('insert');
        applyTool(15);
      } else if (key === 'substitution') {
        setMode('sandbox');
        state.dna = HBB_CODING;
        state.lastChange = null;
        setTool('substitute');
        applyTool(17);
      } else if (key === 'cas9') {
        setMode('crispr');
        resetCrispr();
      } else if (key === 'pam') {
        setMode('crispr');
        resetCrispr();
        setTimeout(runCas9, 350);
      }
      document.getElementById('simulator').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    /* quiz */
    DOM.quizList.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-opt]');
      if (!btn) return;
      const card = btn.closest('[data-q]');
      const q = QUIZ.find((x) => x.id === card.dataset.q);
      if (!q || state.quiz[q.id]) return;
      const selected = Number(btn.dataset.opt);
      state.quiz[q.id] = { selected, correct: selected === q.answer };
      renderQuiz();
    });
    DOM.quizReset.addEventListener('click', () => {
      state.quiz = {};
      renderQuiz();
      toast('Quiz reset — six fresh questions.', 'good');
    });

    /* glossary */
    DOM.glossarySearch.addEventListener('input', () => {
      state.glossaryQuery = DOM.glossarySearch.value.trim().toLowerCase();
      renderGlossary();
    });
    DOM.glossaryFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      state.glossaryFilter = btn.dataset.filter;
      $$('button[data-filter]', DOM.glossaryFilters).forEach((b) => b.classList.toggle('is-active', b === btn));
      renderGlossary();
    });
    DOM.keytermsGrid.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-term]');
      if (!chip) return;
      DOM.glossarySearch.value = chip.dataset.term;
      state.glossaryQuery = chip.dataset.term.toLowerCase();
      state.glossaryFilter = 'all';
      $$('button[data-filter]', DOM.glossaryFilters).forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
      renderGlossary();
      document.getElementById('glossary').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* plenary */
    $$('[data-plenary]').forEach((btn) => btn.addEventListener('click', () => {
      const p = document.getElementById(btn.dataset.plenary);
      if (!p) return;
      const open = p.hidden;
      p.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.innerHTML = `${open ? 'Hide answer' : 'Reveal answer'} <span aria-hidden="true">${open ? '−' : '+'}</span>`;
    }));

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', resizeCanvas);
  }

  /* ========================================================================
     Main loop
     ======================================================================== */

  let lastFrame = performance.now();

  function initVisibilityGating() {
    if (!('IntersectionObserver' in window)) return;
    const stageObserver = new IntersectionObserver((entries) => {
      state.stageVisible = entries.some((entry) => entry.isIntersecting);
    }, { rootMargin: '120px 0px' });
    stageObserver.observe(DOM.stage);

    const moleculeSection = $('.molecule-section');
    if (moleculeSection) {
      const miniObserver = new IntersectionObserver((entries) => {
        state.miniVisible = entries.some((entry) => entry.isIntersecting);
      }, { rootMargin: '0px' });
      miniObserver.observe(moleculeSection);
    }
  }

  function loop(now) {
    const raw = Math.min((now - lastFrame) / 1000, .06);
    lastFrame = now;
    const dt = state.playing ? raw * state.speed : 0;
    state.time += dt;
    updateRipples(raw);
    if (state.playing) {
      updateParticles(dt);
      updateCrispr(dt);
    }
    if (!state.noDraw) {
      if (state.stageVisible) {
        beginFrame();
        if (state.mode === 'sandbox') drawSandbox(state.time);
        else drawCrispr(state.time);
      }
      if (state.miniVisible && !state.stageVisible && now - state.lastMini > 32) {
        miniFrame(now);
        state.lastMini = now;
      }
    }

    state.frames += 1;
    state.fpsT += raw;
    if (state.fpsT >= 1) {
      state.fps = Math.round(state.frames / state.fpsT);
      state.frames = 0;
      state.fpsT = 0;
      DOM.statusText.textContent = state.fps >= 55
        ? `${state.fps} FPS · LIVE`
        : `LIVE · ${state.mode === 'sandbox' ? 'SANDBOX' : 'CRISPR'}`;
    }
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     Init
     ======================================================================== */

  function init() {
    resizeCanvas();
    initMiniCanvases();
    initVisibilityGating();
    renderKeyterms();
    renderQuiz();
    renderGlossary();
    state.crispr.grna = defaultGrna(16);
    updateCrisprUI();
    setTool('substitute');
    setMode('sandbox');
    setLevel('hl');
    updateReadout();
    bindEvents();
    requestAnimationFrame((t) => { lastFrame = t; loop(t); });
  }

  window.HelixLab = {
    get state() { return state; },
    get fps() { return state.fps; },
    ready: true,
    setMode,
    setLevel,
    setTool,
    applyTool,
    loadSicklePreset,
    repairDna,
    runCas9,
    resetCrispr,
    setTargetStart,
    setGrna,
    setPathway,
    copyTarget,
    clearGrna,
    crisprTarget,
    grnaMismatches,
    renderQuiz,
    renderGlossary,
    profile(n = 20) {
      const t0 = performance.now();
      for (let i = 0; i < n; i += 1) {
        beginFrame();
        if (state.mode === 'sandbox') drawSandbox(1 + i * .016);
        else drawCrispr(1 + i * .016);
      }
      return (performance.now() - t0) / n;
    },
    profileBg(n = 50) {
      const t0 = performance.now();
      for (let i = 0; i < n; i += 1) { beginFrame(); drawBackground(i * .02); }
      return (performance.now() - t0) / n;
    }
  };

  init();
})();
