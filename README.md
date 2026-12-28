# Quantum OSIRIS — Verifiable Artifacts, Hardware Benchmarks & Governed Runtime Portfolio

**Devin Phillip Davis · Agile Defense Systems LLC (`CAGE 9HUP5` · `UEI QZ9VB2FJZ5D3`)**

> **Core Principle:** *Models propose. Deterministic code decides, measures, and records. Governance authorizes.*

This repository is the website at [quantumosiris.com](https://www.quantumosiris.com). Merging to `main` deploys it.

| Page | Content | Source |
| :--- | :--- | :--- |
| `/` | Chip map: the physical qubits each experiment used | `lib/chip.ts`, `lib/results.ts` |
| `/results` | Results ledger with verdicts, and the publication list | `lib/results.ts`, `lib/portfolio-data.ts` |
| `/corrections` | Claims that were withdrawn or corrected | `lib/corrections.ts` |
| `/software` | The tools, and the live repository list | `lib/software.ts`, `lib/oss/` |
| `/dna-lang` | DNA-Lang compiler and simulator that run in the browser | `lib/dnalang/` |
| `/android` | The HORUS app, read from its latest GitHub release | `lib/android.ts` |
| `/notes`, `/systems` | CMS content | `.v0-cms/` |
| `/research`, `/mission-control` | Planned work | `lib/research-data.ts`, `lib/mission-control-data.ts` |
| `/workbench` | Browser-local operator console, not indexed | `components/mission/`, `components/start/` |

The browser compiler is a port of `dnalang-core`. After a compiler release, regenerate its test vectors with
`scripts/make-dnalang-vectors.py` and update `UPSTREAM` in `lib/dnalang/compile.ts`.

The rest of this file is the technical index for evaluators.

---

## Quick Navigation by Evaluator Focus

- **[1. Verified Hardware & Benchmark Artifacts](#1-verified-hardware--benchmark-artifacts)** — Preregistered 156Q IBM Heron r2 runs (`ibm_fez`, `ibm_marrakesh`, `ibm_kingston`), 133Q Heron r1 wire provenance (`ibm_torino`), `OSIRIS v5.3.0` multi-qubit DD, and Zenodo/RFC 8785 verification.
- **[2. Scoped Nulls & Forensic Audits](#2-scoped-nulls--forensic-audits)** — `AETERNA-PORTA` simulator falsification (`C-000124`), 50-payload IBM `BitArray` `.npy` forensic recovery (`624,640` shots), and the `L0–L8` / `SYS-024` / `SYS-025` governance pipeline.
- **[3. Core Software & Runtime Pillars](#3-core-software--runtime-pillars)** — Separation of `osiris-cli` / `osiris-governance` and `osiris-cybercontext` from `NCLM` (`<= 2.0 bpb` speaking gate), the `dna::}{::lang` compiler pipeline, and the Canonical Repo Map.
- **[4. Systems Engineering & Research Context](#4-systems-engineering--research-context)** — Agile Defense Systems LLC (`CAGE 9HUP5`), CSEP/DAU systems engineering alignment, trapped-ion QCCD & `[[72,12,6]]` Bivariate-Bicycle decoding, NSF X-Labs Topic 5 staging, and applied engineering separation.

---

## 1. Verified Hardware & Benchmark Artifacts

### 1.1 IBM Quantum Processor Inventory
Hardware campaigns strictly distinguish 156-qubit **IBM Heron r2** heavy-hex processors (`dt = 4.0 ns`) from 133-qubit **IBM Heron r1** wire-provenance runs:

| Backend | Qubits | Processor Family | Basis ISA | Portfolio Campaigns |
| :--- | :---: | :--- | :--- | :--- |
| `ibm_fez` | **156** | IBM Heron r2 | `{cz, id, rz, sx, x}` | `OSIRIS-QEC-001` (`393,216` shots), `OSIRIS-HP-004B` (`292,864` shots), `v5.3.0` E3 (`82,944` shots), `BT2T` / `XTOP` / `REP5` |
| `ibm_marrakesh` | **156** | IBM Heron r2 | `{cz, id, rz, sx, x}` | `Heron R2 Staggered XY8` (`663,552` shots), `OSIRIS-HP-004` (`292,864` shots), `TESSERACT-MAP-02` (`184,320` shots), `v5.3.0` E4 (`73,728` shots) & ZZ-Ramsey |
| `ibm_kingston` | **156** | IBM Heron r2 | `{cz, id, rz, sx, x}` | 100k-shot `Executor v0.2` wire-provenance & 40Q adversarial replication/errata ([`10.5281/zenodo.22870279`](https://doi.org/10.5281/zenodo.22870279)) |
| `ibm_torino` | **133** | IBM Heron r1 | `{cz, id, rz, sx, x}` | 100k-shot `PrimitiveResult` wire-deserialization reference in the 59-job `qdecode` provenance corpus |

### 1.2 Preregistered Heron r2 Headline Campaigns (`routing_method="none"`, `resilience_level=0`, Zero Postselection)

| Campaign | Backends & Jobs | Raw Shots | Verified Result | Scope & Un-Doctored Verdict | DOI & QPY SHA-256 |
| :--- | :--- | ---: | :--- | :--- | :--- |
| **`OSIRIS-QEC-001`** | `ibm_fez`<br>`dbtl2vb2kf8s73c9a0d0` | **393,216**<br>*(192 MCMR circuits × 2,048)* | **3.75× Z-sector** ($\epsilon_L: 0.731\% \to 0.195\%$) & **8.69× X-sector** ($\epsilon_L: 2.301\% \to 0.265\%$) logical-error suppression ($d: 3\to 7$ at $R=7$) via Blossom MWPM; suppressed live $q_{107}$ $T_2=18.17\,\mu\text{s}$ hotspot | **PARTIAL**: `QEC-H1` & `QEC-H2` PASS; `QEC-H3` FAIL/PARTIAL (`phase_flip_x` $R=7$ defect density `0.1265–0.1284 > 0.1200` ceiling). 1D repetition code per sector. | [`10.5281/zenodo.24293756`](https://doi.org/10.5281/zenodo.24293756)<br>`357a29ad2746e2be…` |
| **`OSIRIS-HP-004` / `HP-004B`** | `ibm_marrakesh` (`dbti1fbsbsbs73cb2vu0`),<br>`ibm_fez` (`dbtj61bnlcms73ajc380`) | **585,728**<br>*(572 circuits × 1,024; 8Q, 9 Pauli bases)* | `HP-004B` (`ibm_fez`, 32-CZ Arm B): $F_{\text{joint}} = \mathbf{0.7307 \pm 0.0027}$, certifying $\mathrm{SN}(\rho) \ge 3$ (`+84.45σ`) and Terhal–Vollbrecht $E_F \ge \mathbf{1.1465 \pm 0.0086\text{ ebits}} > 1\text{ ebit}$ (`+17.13σ`). `HP-004` (`ibm_marrakesh`): $F_{\text{joint}} = \mathbf{0.6334 \pm 0.0026}$ (`+50.64σ`) | **SUPPORTED**: Intra-processor entanglement replicated across two independent processors. $E_F > 1\text{ ebit}$ certified on `ibm_fez` only (`ibm_marrakesh` bounds $E_F \ge 0.8451\text{ ebits}$). | [`10.5281/zenodo.24486953`](https://doi.org/10.5281/zenodo.24486953) *(v2.1)*<br>[`10.5281/zenodo.24285576`](https://doi.org/10.5281/zenodo.24285576) *(concept)* |
| **`Heron R2 Staggered XY8`** | `ibm_marrakesh`<br>4 jobs (`dblrpnt8…`, `dblsnal8…`, `dblt471k…`, `dbltkdd8…`) | **663,552**<br>*(648 ISA circuits, 8Q chain)* | Benchmark high-$ZZ$ edge `(14,15)`: $\Delta\langle XX\rangle = \mathbf{+0.0186}$ ($p < 0.0001$, `80–240 ns` stagger window); `+0.4360` over IDLE at $4.0\,\mu\text{s}$; non-inferior across 42 paired observations ($p < 0.0001$) | **PARTIAL**: Gain seen on one coupler. The follow-up ([`23986321`](https://doi.org/10.5281/zenodo.23986321)) measured `1.03–1.11 pp` drift between identical arms, found no transfer to `ibm_fez` (E3), and withdrew the 3.170 kHz coupling given as the reason. | [`10.5281/zenodo.23967473`](https://doi.org/10.5281/zenodo.23967473) |
| **`TESSERACT-MAP-02`** | `ibm_marrakesh`<br>`dbto408n26qs739tnrj0` | **184,320**<br>*(90 PUBs × 2,048, 40Q fan-out)* | Commuting CX rewrite + chain embedding cuts two-qubit gates **4.18× from `163` to `39` CZs** (`0` SWAPs, depth `213 → 66`, $F_{\text{cl}}: 0.0160 \to \mathbf{0.2150}$); `+14.27 pp` over 79-CZ opt-3 ($p_{\text{Holm}}=4.6\times 10^{-11}$) and `+5.70 pp` over stock `VF2Layout` | **SUPPORTED (Compilation / Layout)**: Routing & layout benchmark only; follow-up `TMAP-03` (`24406525`) exposed live $q_{46}$ readout drift (`35.0% vs 1.1%`). | [`10.5281/zenodo.24406426`](https://doi.org/10.5281/zenodo.24406426)<br>`409dc7365405ed20…` |

### 1.3 Dedicated Dataset Entry: `OSIRIS v5.3.0` & Multi-Qubit Dynamical Decoupling
- **Dataset DOI:** [`10.5281/zenodo.23983003`](https://doi.org/10.5281/zenodo.23983003) (*OSIRIS v5.3.0: Multi-Qubit Dynamical Decoupling and Mechanistic Discrimination of Staggered Pulse Timing on Superconducting Transmon Arrays*)
- **Paired Calibration-Drift Erratum:** [`10.5281/zenodo.23986321`](https://doi.org/10.5281/zenodo.23986321) (*OSIRIS v5.3.1*, establishing the empirical `1.03–1.11 pp RMS` A/A hardware noise floor)
- **Experimental Breakdown (`ibm_fez` & `ibm_marrakesh`):**
  - **Experiment E4 (Pulse-Overlap Mechanistic Discrimination — `ibm_marrakesh`):** Job `dbm9ctu74qds73drs9j0`, **`72` ISA circuits, `73,728` shots** (QPY `sha256:c28187c3378c4118df10b78a64ed3f8d307471b64d1a796f43bcf441d942643e`). Both couplers fit a flat line ($\chi^2$ $p = 0.866$, $0.854$), so the run is **inconclusive**. v5.3.0 read a `9.5%` step fraction as falsifying Pulse Collision Avoidance; v5.3.1 withdrew that, because the fraction divides one noise-sized value by another.
  - **Experiment E3 (Cross-Chip Transfer — `ibm_fez`):** Job `dbm86158ft8s738ucqi0`, **`81` ISA circuits, `82,944` shots** (plus `216`-circuit / `221,184`-shot `ibm_marrakesh` pilot `dbm00gd8mdtc73d6vjcg`). Result: $\Delta\mathcal{F}_{\text{transfer}} = -0.803 \pm 0.601\text{ pp}$ ($p = 0.218$, **SCOPED NULL**). Timing tuned on one chip showed no advantage on another.
  - **ZZ-Ramsey Crosstalk Characterizations (`ibm_marrakesh`):** Jobs `dbm8ni674qds73drr68g` and `dbm8q31kbkrc73cp2bng`. Eliminated an artificial `1,166 kHz` nonlinear-fit alias. On `(14,15)`, $\Delta f = 6.34 \pm 6.93\text{ kHz}$, which bounds $\zeta \le 10\text{ kHz}$ (95%) and resolves no coupling. The $3.170\text{ kHz}$ value in v5.3.0 was withdrawn in v5.3.1.
  - **Bundle SHA-256 (`osiris_research_evidence_v5.3.0.zip`):** `76e474b8ee215a2ec616a165dfb75287ac2d5226d9947481ab32f70f02f49419`

### 1.4 Zenodo & Deterministic Provenance Index
Selected software, dataset, hardware, and errata DOIs:
- **Runtime & Compiler Releases:** [`10.5281/zenodo.24082031`](https://doi.org/10.5281/zenodo.24082031) (`osiris-cli`), [`10.5281/zenodo.23991499`](https://doi.org/10.5281/zenodo.23991499) (`OSIRIS v6.0`), [`10.5281/zenodo.23257201`](https://doi.org/10.5281/zenodo.23257201) (`OSIRIS v4.5.3` @ `36d9948f`), [`10.5281/zenodo.23237123`](https://doi.org/10.5281/zenodo.23237123) (`OSIRIS v4.5.0` @ `de42676e`), [`10.5281/zenodo.23254242`](https://doi.org/10.5281/zenodo.23254242) (`dnalang-core v0.4.0`), [`10.5281/zenodo.22980007`](https://doi.org/10.5281/zenodo.22980007) (`osiris-governance v0.2.0`), [`10.5281/zenodo.23305204`](https://doi.org/10.5281/zenodo.23305204) (`osiris-cybercontext`), [`10.5281/zenodo.22862567`](https://doi.org/10.5281/zenodo.22862567) (`dnalang-core` + `organism_sim` + `bridge`).
- **Calibration, Wire-Provenance & qLDPC Syntheses:** [`10.5281/zenodo.24486962`](https://doi.org/10.5281/zenodo.24486962) (59-job `BitArray` wire-deserialization audit), [`10.5281/zenodo.24486928`](https://doi.org/10.5281/zenodo.24486928) (42-job / `1,851,392`-shot Heron r2 calibration-staleness synthesis), [`10.5281/zenodo.24486938`](https://doi.org/10.5281/zenodo.24486938) (16 non-abelian odd-$k$ 2BGA qLDPC codes), [`10.5281/zenodo.24424726`](https://doi.org/10.5281/zenodo.24424726) (`OSIRIS-QEC-002` `[[16,2,4]]` offline H2-1 compilation).

**Deterministic SHA-256 & RFC 8785 (JCS) Audit Commands:**
All receipts and circuit identities (`LCID` / `PCID` under `SYS-021`) follow **`OSIRIS-CANONICAL-JSON-V1`** (RFC 8785 JCS strict subset: UTF-8, lexicographically sorted ASCII keys, zero whitespace, IEEE-754 floats forbidden in favor of scaled safe integers or decimal strings):
```bash
# 1. Verify published Zenodo / manuscript bundle checksums
sha256sum -c SHA256SUMS.txt

# 2. Verify DNA-Lang RFC 8785 JCS v3 hash-chained ledger & LCID golden vectors
dnalang verify-ledger runs.jsonl && python scripts/verify_lcid_golden.py

# 3. Verify Ed25519 signed claim closure packs (osiris-governance)
python scripts/closure_pack.py verify <PACK_DIR> --public-key <KEY.pub.pem>

# 4. Reproduce wire-level IBM BitArray deserialization parity
python -m osiris_cli.qdecode --compare-legacy data/raw_jobs/
```

---

## 2. Scoped Nulls & Forensic Audits

### 2.1 Errata & Falsification Records
- **`AETERNA-PORTA` Simulator & Fabrication Falsification Audit (`C-000124` / `NB-09 · NB-12`, `COR-2026-10-27-PCRB-001`):**
  Audited and permanently quarantined three legacy `aeterna-porta-v2` scripts:
  1. `aeterna_porta_v2_ibm_nighthawk_circuit.py` (`sha256:bc1c4cdc…`): sampled a `1.0 GHz` drive at integer `1 ns` steps ($\text{phase}=2\pi\cdot\text{step}$, $|\theta| \le 2.57\times 10^{-15}\text{ rad}$), causing Qiskit `opt_level=3` to compile all 100 Floquet `rz` gates to **`0` instructions** alongside `int(1.25)==1` floor truncation and `130 > 120` qubit overflow.
  2. `deploy_aeterna_porta_v2_IGNITION.py` (`sha256:5700a3fb…`): imported **no quantum SDK**, called `time.sleep(5.5)`, and emitted hardcoded `phi_estimation = 0.782`.
  3. `deploy_aeterna_porta_v2_SWEEP.py` (`sha256:eb1174ba…`): normalized Shannon entropy by $\log_2(\text{unique shots})$, mathematically forcing $\hat{\Phi} = 1.000$ on pure noise.
  Synthetic PCRB telemetry rows were reclassified from `MEASURED` to `SIMULATED` (`COR-2026-10-27-PCRB-001 @ 352e1cc`, validated against closure fixture `C-000125`).
- **50-Payload IBM Quantum `BitArray` Forensic Audit (`624,640` Shots · DOI [`10.5281/zenodo.24486962`](https://doi.org/10.5281/zenodo.24486962)):**
  Resolved a wire-level deserialization bug in legacy parsers that applied `np.frombuffer` directly to `zlib`-decompressed `SamplerV2` `BitArray` payloads without stripping the **128-byte `\x93NUMPY` `.npy` header** (shifting bit alignments across multi-byte registers with median TVD `0.0664`, alongside `Executor v0.2` little-endian bit-reversal with median TVD `0.3544`). Across the **50 archived `SamplerV2` payloads (`624,640` shots; `1,524,640` shots across the full 59-job corpus)**, `osiris_cli/qdecode.py` achieved **`0.0000` TVD parity** with Qiskit `RuntimeDecoder`, recovering **`93.03%` mean 5-qubit GHZ population** across 6 runs (`24,576` shots) and separating genuine 4-qubit GHZ 81-basis tomography entanglement ($F_{\text{GHZ}} = \mathbf{0.6650 > 0.50}$, job `d45iqsen7jjs73bsml20`) from dephased classical population states ($F_{\text{GHZ}} = 0.3726\text{–}0.4189 < 0.50$).
- **Published Retractions & Split Windows:** Retracted early 2026 uncontrolled claims via permanent Zenodo errata ([`22855102`](https://doi.org/10.5281/zenodo.22855102), [`22870279`](https://doi.org/10.5281/zenodo.22870279) `10^6x` 40Q null on `ibm_kingston`, [`23213023`](https://doi.org/10.5281/zenodo.23213023) 136-bit sampling-ceiling artifact, [`23977105`](https://doi.org/10.5281/zenodo.23977105)), and logged `OSIRIS-ECHO` pilot windows 1–2 ($\Delta\rho = -0.061$ vs. $+0.494$) as **`UNRESOLVED`**. The preregistered six-session test that followed ([`24988612`](https://doi.org/10.5281/zenodo.24988612)) met its locked rule with a mean lead of $+0.141$, though a $t$ interval includes zero.

### 2.2 Explicit `L0–L8` Governance, Claims Firewall (`SYS-024`) & AST Firewall (`SYS-025`)
Untrusted proposals traverse nine deterministic stages before any state change or claim assertion:
1. **`L0` Intake** — Bounded capture & automatic credential/env redaction.
2. **`L1` Intent** — Deterministic risk routing (`LOW | MEDIUM | HIGH | CRITICAL`); zero LLM authority.
3. **`L2` Orchestrate** — Token/QPU quota gates (`usage_remaining_seconds >= 25`) & operator confirmation.
4. **`L3` Evidence (`SYS-024` Claims Firewall)** — Pre-generation check blocking `REFUTED`, `ARTIFACT`, or `NOT_MEASURED` constants ($\theta_{\text{lock}}$, $\Phi$, $\tau_0=46\,\mu\text{s}$, 12Q XEB advantage) from positive assertion.
5. **`L4` Propose** — Untrusted model/evolutionary candidate synthesis.
6. **`L5` Verify (`SYS-025` AST Firewall)** — Fail-closed static `ast.parse` gate rejecting `exec`/`eval`/`compile`/`__import__`/`subprocess`/`os.system` and stub bodies (*documented honestly as a static AST policy gate, not an OS kernel sandbox*).
7. **`L6` Benchmark** — Deterministic harness evaluation against pre-registered pass/fail criteria and A/A controls.
8. **`L7` Promote** — Distillation eligibility gate excluding held-out slices from training updates.
9. **`L8` Ledger** — Append-only RFC 8785 SHA-256 hash-chained receipts recording `SUPPORTED`, `PARTIAL`, `NULL`, `REFUTED`, and `ARTIFACT` verdicts as first-class records.

---

## 3. Core Software & Runtime Pillars

### 3.1 OSIRIS Governed Runtime, `osiris-cybercontext` & `NCLM` Separation
- **Governed Agent Runtime (`osiris-cli`, `osiris-governance`):**
  Local-first capability-governed console (`osiris-cli`), standalone RFC 8785 & Ed25519 grant/closure verifier (`osiris-governance`, `316+` tests). The Android app and keyboard now ship from [`quantum-osiris/horus`](https://github.com/quantum-osiris/horus).
- **`osiris-cybercontext` (`v0.4.0`, DOI [`10.5281/zenodo.23305204`](https://doi.org/10.5281/zenodo.23305204)):**
  BEIR retrieval & context evaluation workbench supporting multi-corpus acquisition (`SciFact`, `NFCorpus`, `CQADupStack`), deterministic replay capsules (`VERIFICATION_REPORT.json -> EXACT_MATCH`), and pure-Python SSH Ed25519 (`SSHSIG`) evidence signing. On real BEIR `SciFact` (`300` judged test queries via `workbench.cli run-real`), stdlib Okapi BM25 ($k_1=0.9, b=0.4$) reaches **`NDCG@10 = 0.6789`, `MRR@10 = 0.6457`** (`--analyzer lucene-english`, exact 300/300 query parity with Pyserini 2.4.0), explicitly separated via `ERRATA.md` from simulated default harness runs (`0.2658`) and binary-qrel constraints.
- **`NCLM` Byte-Level Model & Speaking Gate (`SYS-026`):**
  Architecturally separated from runtime governance: `SovereignTransformerV2` (~4.08M-parameter CPU byte-level model) trains online from exchanges while a local **Ollama mentor (`:11434`)** answers the user. Its autonomous **Speaking Gate** opens only at **`<= 2.0` bits/byte** across 30 consecutive held-out exchanges while beating a byte-unigram baseline — and remains **CLOSED** across all published evaluations (`NCLM-ARCH-1` FAIL; `NCLM-SCALE-1` best held-out `3.51 bpb`).

### 3.2 `dna::}{::lang` Compiler & Hybrid Post-Quantum Provenance Pipeline
1. **Declarative Source (`.dna`)** $\to$ `organism` / `gene` / `genome` circuit families (`quantum-osiris/dnalang-core`).
2. **Canonical IR (`SYS-021`)** $\to$ Semantic digest `LCID = SHA256(RFC8785(A_L))` & physical execution digest `PCID = SHA256(RFC8785(A_P))`.
3. **OpenQASM 3.0 & Qiskit Lowering** $\to$ Verified across `20,000` differential conformance programs (`< 0.015%` failure bound at 95% CL; unsupported mid-circuit constructs fail closed).
4. **TKET & Guppy/Selene Targets** $\to$ Offline Quantinuum `H2-1` `pytket` `CustomPass` compilation (`osiris-qec`, `quantinuum-qccd-showcase`) and `@guppy` HUGR / `selene-sim` ion-transport workflows (reducing `HP-004` two-qubit gates by `37.5%–42.1%`).
5. **Hybrid PQC Provenance Envelopes** $\to$ Dual-signed **Ed25519 (64B) + NIST FIPS 204 `ML-DSA-65` (3,309B)** receipts (`osiris_cli/pqc_enclave.py`), with **NIST FIPS 205 `SLH-DSA`** specified as the stateless hash-based backup profile.

### 3.3 Canonical Repository Map
Core repositories migrated with intact commit hashes to [`github.com/quantum-osiris`](https://github.com/quantum-osiris) in November 2026:

| Repository | Status | Verified Tip | Role & Evaluator Guidance |
| :--- | :---: | :---: | :--- |
| [`quantum-osiris/osiris-cli`](https://github.com/quantum-osiris/osiris-cli) | **CANONICAL** | `main @ 2439d8ab` | Primary L0–L8 runtime, firewalls, NCLM, `qdecode`/`qscore`, and 38 experiment suites. *(Ignore local worktrees `osiris-cli-echo`, `osiris-cli-qpe`.)* |
| [`quantum-osiris/osiris-governance`](https://github.com/quantum-osiris/osiris-governance) | **CANONICAL** | `main @ c38db72` | RFC 8785 JCS, Ed25519 capability grants, closure packs, and `MEASURED`/`SIMULATED` verifier. |
| [`quantum-osiris/dnalang-core`](https://github.com/quantum-osiris/dnalang-core) | **CANONICAL** | `main @ 7a0e543` | `dna::}{::lang` v0.4.0 compiler, OpenQASM 3 / Qiskit lowering, `SYS-021` `LCID`/`PCID`, `JCSLedger` v3. |
| [`quantum-osiris/osiris-qec`](https://github.com/quantum-osiris/osiris-qec) | **CANONICAL** | `main @ df4308f` | `OSIRIS-QEC-002` `[[16,2,4]]` `pytket` H2-1 pass & Shor $N=15,21$ benchmarks. |
| [`quantum-osiris/quantinuum-qccd-showcase`](https://github.com/quantum-osiris/quantinuum-qccd-showcase) | **CANONICAL** | `main @ 6bcfcf2` | QCCD `pytket` passes, Guppy/Selene `HP-004` port, and `[[72,12,6]]` Bivariate-Bicycle `BP+OSD-CS` decoder. |
| [`quantum-osiris/bridge`](https://github.com/quantum-osiris/bridge) · [`organism_sim`](https://github.com/quantum-osiris/organism_sim) | **CANONICAL** | `d4a66b8` / `7db7cb8` | Adaptive DD search controller & XCS artificial-life benchmark suite. |
| [`quantum-osiris/horus`](https://github.com/quantum-osiris/horus) | **CANONICAL** | `main` | HORUS agent, terminal workspace, Android app and keyboard. |
| [`quantum-osiris/quantum-ide`](https://github.com/quantum-osiris/quantum-ide) | **CANONICAL** | `main` | Quantum Agent Lab ([quantumagentlab.com](https://quantumagentlab.com)). |
| [`quantum-osiris/osiris-edge-bridge`](https://github.com/quantum-osiris/osiris-edge-bridge) | **CANONICAL** | `3e7dc68` | Loopback Ktor pairing bridge. |
| [`quantum-osiris/osiris-android`](https://github.com/quantum-osiris/osiris-android) | **ARCHIVE** | `c6ffe6a` | Frozen. The app and keyboard moved into `horus`. |
| [`quantum-osiris/quantum-osiris-portfolio`](https://github.com/quantum-osiris/quantum-osiris-portfolio) | **CANONICAL** | `main` | This website. |
| [`devinphillipdavis/osiris-cybercontext`](https://github.com/devinphillipdavis/osiris-cybercontext) | **ACTIVE** | `main @ 00ce21f` | Canonical v0.4.0 BEIR retrieval & SSHSIG replay capsule workbench. |
| [`devinphillipdavis/qldpc-challenge`](https://github.com/devinphillipdavis/qldpc-challenge) · [`osiris-mobile-termux`](https://github.com/devinphillipdavis/osiris-mobile-termux) | **ACTIVE** | `0d9808ed3` / `d46364a` | Active specialized qLDPC challenge fork & foldable Termux companion harness. |
| [`quantum-osiris/osiris-research-archive`](https://github.com/quantum-osiris/osiris-research-archive) · [`osiris-dnalang/flywheel-2026`](https://github.com/osiris-dnalang/flywheel-2026) | **ARCHIVE** | `252bcab8` / `6878f58` | Read-only Zenodo deposit bundles, preprints, and historical 60-DOI audit manifests. |
| `osiris-dnalang/copilot-sdk-dnalang` · `osiris-prototype` | **SUPERSEDED** | `archived` | Pre-migration repositories — **do not target for evaluation**. |

---

## 4. Systems Engineering & Research Context

- **Entity & Systems Engineering Alignment:** Operated under **Agile Defense Systems LLC** (`861 Corporate Dr., Lexington, KY 40503` · SAM Active **`CAGE 9HUP5`** · `UEI QZ9VB2FJZ5D3`), grounding software and experimental governance in INCOSE CSEP-aligned ISO/IEC/IEEE 15288 lifecycle rigor and verified **Defense Acquisition University (DAU)** credentials (`ENG 101/201` Systems Engineering, `CYB 5610` Weapon/Control Systems Cybersecurity, `WSA 002` DevSecOps, `ACQ 0150` Section 804 MTA, `CLC 066` OTAs, `CLM 094` Integrated Master Scheduling). *(`CAGE 9HUP5` is cited strictly as a factual entity registration without implying DoD or agency endorsement.)*
- **Trapped-Ion QCCD & `[[72,12,6]]` Bivariate-Bicycle Decoding:** Co-designs all-to-all ion-transport compilation (`quantinuum-qccd-showcase`, `osiris-qec` `[[16,2,4]]` offline H2-1 compilation) with GF(2) CSS constructors and Sum-Product **`BP+OSD-CS`** decoding for Bravyi *et al.* **`[[72,12,6]]`** (`72/72` weight-1 and `2,556/2,556` weight-2 fault recovery; `96/98` physical ions on Helios-1) and 16 non-abelian odd-$k$ 2BGA qLDPC codes ([`10.5281/zenodo.24486938`](https://doi.org/10.5281/zenodo.24486938)).
- **Federal R&D Staging:** Structured preparation for **NSF X-Labs Topic 5** (`NSF-Topic5-FY27-XLabsComputation`, *Computation at the Limit of Physics*, due March 15, 2027) and **NSF 26-506 (PESOSE Track 3)** (due March 2, 2027), maintaining strict firewalling between non-commercial open-science deliverables and commercial IDE services (`quantumagentlab.com`).
- **Applied Engineering Separation:** Cyberphysical ground-station gates (`XT505` 7-gate `A0 -> A1` progression with flight/autonomy forbidden), Android hardware-keystore bridges, and manifold CAD geometry gates (`osiris-3d`) are tracked as independent engineering case studies separate from quantum physics benchmarks.

---

## Local Development & Verification

```bash
pnpm install --frozen-lockfile
pnpm test        # Runs Node native TypeScript test suite (RFC 8785, ledger, governance, live gates, artifact catalog)
pnpm typecheck   # Strict TypeScript verification (tsc --noEmit)
pnpm build       # Production Next.js build
pnpm check:home  # Builds, then fails unless / returns 200 from only the files a deployment gets
```
