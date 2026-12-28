// Claims that were published and later withdrawn or corrected. The original records stay online;
// each entry links the record that corrects them.
export interface Correction {
  slug: string
  date: string
  claimed: string
  now: string
  why: string
  original?: { label: string; href: string }
  correction?: { label: string; href: string }
}

const record = (id: string) => ({ label: `Zenodo ${id}`, href: `https://doi.org/10.5281/zenodo.${id}` })

export const CORRECTIONS: readonly Correction[] = [
  {
    slug: 'million-fold-suppression',
    date: '2026-09-21',
    claimed: 'A 40-qubit “tesseract resonance” suppressed errors a million times over, verified on hardware.',
    now: 'Withdrawn. There was no such measurement.',
    why: 'The values were placeholders typed into a telemetry file. Run properly on ibm_kingston with 20,000 shots per circuit, the fidelity was 0.050.',
    original: record('18209071'),
    correction: record('22870279'),
  },
  {
    slug: 'black-hole-metric',
    date: '2026-11-05',
    claimed: 'Quantum circuits gave statistical evidence that black holes preserve information.',
    now: 'Withdrawn. The analysis measured the wrong thing, backwards.',
    why: 'The formula was a Hellinger-type distance, not the Wasserstein distance it was named after, and a perfect match scored 0% “preserved”. An 8-qubit circuit cannot test black-hole physics.',
    original: record('18450505'),
    correction: record('23977106'),
  },
  {
    slug: 'entropy-gap',
    date: '2026-10-07',
    claimed: 'A 136-bit entropy gap on 156 qubits showed the machine creating order.',
    now: 'Withdrawn. It is what counting a limited number of shots looks like.',
    why: 'A million shots can show at most about 20 bits of entropy, so 156 minus 20 is 136 whatever the machine does. The raw data is published with the correction.',
    correction: record('23213023'),
  },
  {
    slug: 'tetrahedral-correction',
    date: '2026-09-20',
    claimed: 'A fixed “tetrahedral” phase correction improved fidelity by 3.1% and 7.9%.',
    now: 'Refuted. The effect is zero within error.',
    why: 'With equal-shot controls the changes were 0.4 ± 0.2 and 0.2 ± 0.6 points.',
    correction: record('22855102'),
  },
  {
    slug: 'result-file-reader',
    date: '2026-11-23',
    claimed: 'Fifty archived IBM result files had been read correctly.',
    now: 'Corrected. The old reader took part of each file’s header for measurements.',
    why: 'It counted 128 bytes of header as shots and dropped the last 128 bytes of data. Read properly, all 50 files match IBM’s own decoder exactly.',
    correction: record('24486962'),
  },
  {
    slug: 'aeterna-porta-scripts',
    date: '2026-10-27',
    claimed: 'Three “Aeterna-Porta” scripts produced measured results from a quantum processor.',
    now: 'Withdrawn. The records were relabelled from measured to simulated.',
    why: 'One script compiled to an empty set of drive gates, one waited 5.5 seconds and printed a number typed into the code, and one scored random noise as perfect.',
    correction: {
      label: 'methods audit',
      href: 'https://github.com/quantum-osiris/osiris-cli/blob/main/docs/phase2/AETERNA_METHODS_AUDIT_AND_REPAIR.md',
    },
  },
  {
    slug: 'pulse-overlap-test',
    date: '2026-11-05',
    claimed: 'Experiment E4 ruled out pulse collisions as the reason staggering helps, and a 3.170 kHz coupling explained it.',
    now: 'Withdrawn. The data cannot decide either way.',
    why: 'Both couplers fit a flat line, and the deciding ratio was one noise-sized number over another. The coupling is only bounded below about 10 kHz. The pilot gain of 0.651 points became 0.038 when scored by the rule set in advance.',
    original: record('23983003'),
    correction: record('23986321'),
  },
  {
    slug: 'console-misreports',
    date: '2026-10-09',
    claimed: 'The OSIRIS console reported its own routing, latency and evidence levels accurately.',
    now: 'Corrected in v4.5.1.',
    why: 'Six defects made the console describe its own behaviour wrongly. Each is documented with its fix.',
    correction: record('23247072'),
  },
]

/** Things this website itself said that were wrong, most recent first. */
export const SITE_CORRECTIONS: readonly { date: string; said: string; now: string }[] = [
  {
    date: '2026-12-28',
    said: 'The Android keyboard declares no internet permission.',
    now: 'That was true of an older, separate keyboard app. The keyboard now ships inside the HORUS app, which does have internet permission. The Android page lists what it is used for.',
  },
  {
    date: '2026-12-28',
    said: 'Experiment E4 falsified the pulse-collision explanation, and a 3.170 kHz coupling was measured.',
    now: 'Both claims had already been withdrawn in the v5.3.1 record. The text here now matches it.',
  },
  {
    date: '2026-12-28',
    said: 'NCLM passed its speaking gate online, on 30 of 30 held-out exchanges.',
    now: 'No record shows a pass. The best held-out chat score on file is 3.51 bits per byte, and the gate needs 2.0 or less.',
  },
  {
    date: '2026-12-28',
    said: 'Several entries on the research page were labelled as validated on IBM Heron r2 hardware.',
    now: 'The kicked Ising and toric runs used an unidentified BlueQubit device and found no effect. The dark port and echo pages, and one of the two tetrahedral-group deposits, are simulations. No record was found for the 10-qubit star and QByte entries, so they no longer count as results.',
  },
  {
    date: '2026-12-28',
    said: 'Zenodo records 25501448 and 25501458 audit Pauli-weight truncation and replicate circuits under HORUS.',
    now: 'They are simulation studies of a kicked Ising chain and a toric-code circuit. The research page now describes them that way.',
  },
  {
    date: '2026-12-28',
    said: 'The calibration study covered 2,174,976 shots on two processors.',
    now: 'The published record says 1,851,392 shots on three processors.',
  },
]
