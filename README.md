# Mutation & Gene Editing Lab · IB Biology D1.3

An interactive HTML5 Canvas lesson for the IB Biology (first assessment 2025) syllabus, Topic D1.3. Students mutate a real fragment of the human *HBB* gene, follow the consequence from DNA to mRNA to protein, then design a CRISPR-Cas9 edit and choose how the cell repairs the break.

The design language follows the HELIXLAB template used by the D1.1 DNA Replication and D1.2 Protein Synthesis modules. This is a separate repository; the template is not modified.

## Live site

- Production: https://mutation-gene-editing.vercel.app/
- Repository: https://github.com/biology-JH/mutation-gene-editing

## Lesson structure

The page follows the HELIXLAB lesson rhythm: hook and objectives first, vocabulary next, then the simulator, the mechanism gallery, assessment, and revision.

1. **Photographic header** with a colour-treated DNA helix image and the lesson framing.
2. **Starter hook** with the exact sickle-cell/malaria question and a Reveal key idea button.
3. **What / Why / How objectives** covering mutation types at SL and CRISPR-Cas9 at HL.
4. **D1.3 key terms · 關鍵術語** horizontal rail of bilingual terms.
5. **Canvas simulator** with two modes, live readout and a full control deck.
6. **Six mechanism cards**, each with a looping mini-canvas and an SL or HL badge.
7. **Quick IB Check**: six auto-graded questions with instant markscheme feedback.
8. **Visual atlas**: three sourced photographs and diagrams.
9. **Plenary exit ticket** with three model-answer reveals.
10. **Bilingual glossary** with live search and All / SL / HL filters.
11. **Creator credit** for Ms. Joyce Ho.

## The simulation

The canvas runs a continuous `requestAnimationFrame` loop and is drawn entirely with the Canvas 2D API at an internal resolution of 1600 × 800. Static layers are pre-rendered once to an offscreen canvas, which keeps the animation at 60 fps.

### Mode A · Mutation Sandbox (SL + HL)

The sandbox shows twelve *HBB* codons as three aligned rows: the template strand (3′→5′), the coding strand (5′→3′) and mRNA (5′→3′), followed by codon boxes and a folding polypeptide chain.

- Click any base on the coding strand to substitute it. The template strand, mRNA, codon table and polypeptide update together.
- Each change is classified as silent, missense, nonsense or frameshift, with the amino-acid change reported in the live readout.
- Insert and delete tools shift the reading frame and visibly re-space every downstream codon.
- The **Sickle-cell HBB preset** performs GAG → GTG at codon 6 (Glu → Val), switches the protein panel to HbS and shows deoxygenated haemoglobin polymers clumping inside a red blood cell.
- **Ionising / UV radiation** and **chemical mutagens** bombard the DNA with animated photons or adducts, create lesions and occasionally fix a mutation into the sequence.
- Repair DNA restores the wild-type *HBB* fragment.

### Mode B · CRISPR-Cas9 Lab (HL focus)

The CRISPR scene shows the *HBB* locus with its PAM. Cas9 and a synthetic guide RNA scan the DNA, test the PAM, check the spacer for matches, and either cut or bounce away.

- Select a 20-nucleotide target window on the canvas, or click the gRNA bases in the designer to cycle A, U, C and G.
- The PAM status and mismatch counter update live. A non-NGG PAM or a mismatched guide makes Cas9 bind, reject the site and bounce off without cutting.
- A perfect match unzips the DNA and makes a blunt double-strand break three base pairs upstream of the PAM.
- **NHEJ** repairs the break with a random +1, −1 or −4 indel, producing a frameshift and a gene knockout.
- **HDR** uses a donor template to restore codon 6 to GAG, correcting the sickle-cell mutation.

### Six mechanism cards

Base substitution, insertion/deletion frameshift, sickle-cell HbS polymerisation, mutagens and replication errors, the Cas9-gRNA complex, and PAM recognition leading to a DSB and knockout. Each card runs its own looping animation and loads its scenario into the main lab when clicked.

## Quick IB Check

Six questions (three SL and three HL) mix Paper 1B and Paper 2 styles. They cover sickle-cell base changes, frameshift consequences, the degenerate genetic code, and the roles of Cas9, the guide RNA and the PAM. Answers are marked instantly with a markscheme explanation and a score out of six.

## Glossary

A searchable bilingual glossary with English, Traditional Chinese (繁體中文) and concise IB definitions. Every term is tagged SL or HL, and the filter buttons narrow the list by level.

## Controls

- **Play / Pause** stops or resumes the animation; **Reset view** restores the current mode to its starting state.
- **Speed** ranges from 0.5× to 2× and scales the animation in real time.
- **Level** switches between SL and HL. The CRISPR lab is HL-only and is locked in SL.
- **Edit tool** selects substitution, insertion or deletion; the base picker chooses which nucleotide to insert.
- **Mutagens** toggle photon bombardment and chemical adducts.
- In CRISPR mode, **Copy target** copies the current protospacer into the gRNA, **Clear** empties the spacer, **Run Cas9** starts the scan, and **Reset cut** repairs the locus.

## Responsive behaviour

The layout is tested at 1440 px, 1024 px, 768 px and 390 px. Below 760 px the canvas becomes a 760 × 380 stage that scrolls horizontally inside the page, with a visible swipe hint. Page-level horizontal overflow is prevented at phone widths.

## Local preview

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Deploy

This is a static site with no build step. Vercel serves `index.html` from the repository root. `vercel.json` adds clean URLs, long-lived asset caching and basic security headers.

## Science notes

- The model uses the first twelve coding codons of human *HBB*: `GTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACT`.
- Sickle-cell *HBB* replaces codon 6 `GAG` with `GTG` on the coding strand, so mRNA becomes `GUG` and glutamic acid becomes valine.
- The CRISPR locus appends the PAM `AGG` to the sickle-cell sequence. Only the target starting at base 16 (0-based) has a valid NGG PAM in this fragment, which keeps the exercise focused on one correct design.
- The cut is modelled three base pairs upstream of the PAM. NHEJ indels are simplified to +1, −1 or −4; HDR uses a single-stranded donor template.
- Real CRISPR editing also depends on chromatin accessibility, delivery, off-target analysis and cell repair competition. The simulation is a teaching model, not a clinical tool.

## Credits

- Syllabus framing: IB Biology Guide, first assessment 2025, D1.3.
- Design template: [biology-JH/dna-replication](https://github.com/biology-JH/dna-replication), separate project, unchanged.
- Lesson design and creator credit: Ms. Joyce Ho.
- Header artwork: [Nicola Narracci on Pexels](https://www.pexels.com/photo/abstract-visual-representation-of-dna-helix-35967917/), Pexels license, colour-treated.
- CRISPR-Cas9 schematic: [Ye, Yang & Rao, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_schematic_diagram_of_CRISPR-Cas9.webp), CC BY 4.0.
- Sickle-cell blood smear: [Dr Graham Beards, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sickle_cells_in_blood.jpg), CC BY-SA 4.0.
- Mutation types diagram: [Jonsta247, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Deletion_Insertion_Substitution-en.svg), CC BY-SA 4.0.
- All simulation graphics are drawn at runtime with the Canvas 2D API.
