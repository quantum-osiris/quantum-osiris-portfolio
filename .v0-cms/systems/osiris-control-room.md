---
title: Systems Engineering & Governed Advancement
description: A source-aware map of the OSIRIS dual-substrate engineering platform, evidence doctrine, L0–L8 pipeline, and current capability gates.
date: '2026-12-10'
status: published
tags:
  - systems-engineering
  - osiris
  - roadmap
eyebrow: Systems engineering · dual substrate · evidence-led
heroTitle: Build across substrates. Prove before promotion.
heroCopy: A governed engineering system connecting a Predator workstation to a Galaxy Z Fold 8—carrying evidence, authorization, and execution class through each capability.
baselineDate: Baseline source report · 2026-12-10
labTitle: A digital lab for governed engineering
labSummary: Projects, field notes, and active work packages from the OSIRIS engineering program. Source status stays visible; no device or backend is implied to be connected.
sourceNote: This page reconciles the supplied DEV-ENVIRONMENT-AND-ROADMAP, OSIRIS design/dev logs, and S117/S118 acceptance report. Reported evidence is labeled AUDIT-REPORTED unless the underlying commit, CI run, device test, or artifact was independently checked for this page. This page does not probe either node or submit quantum jobs.
beta:
  label: Node Beta · x86_64
  name: Predator workstation
  description: Windows 11 host with WSL2 / Ubuntu, intended for local orchestration, compilation, tests, and model inference.
  specs:
    - Intel Core Ultra 9 290HX Plus · 24 cores
    - 16 GB installed · about 15.4 GB usable RAM
    - NVIDIA RTX 5070 Ti Laptop GPU · 12 GB VRAM
    - WSL2 memory cap reported as 10 GB in the latest source snapshot
  evidence: AUDIT-REPORTED
alpha:
  label: Node Alpha · ARM64
  name: Samsung Galaxy Z Fold 8
  description: Android edge substrate for the OSIRIS app, NEXUS keyboard, Termux runtime, and loopback Edge Bridge.
  specs:
    - Model SM-F971U1 · Snapdragon 8 Elite
    - Android 17 · API 37 · One UI 9
    - 12 GB LPDDR5X reported · SELinux enforcing
    - ADB transport must always pin one explicit device serial
  evidence: AUDIT-REPORTED
pairingLabel: Pairing is designed, not connected in this page
pipeline:
  - code: L0
    title: Intake
    detail: Exchange ingestion and hash-chain intake.
    state: PROOF
  - code: L1
    title: Intent
    detail: Deterministic code rules route the request.
    state: PROOF
  - code: L2
    title: Orchestration
    detail: Select and execute the next bounded step.
    state: PROOF
  - code: L3
    title: Evidence
    detail: Claim register and evidence ledger; source image reports 57 registered claims.
    state: REPORTED
  - code: L4
    title: Proposal
    detail: Model-generated code and unpromoted drafts only.
    state: GATE
  - code: L5
    title: Verification
    detail: AST contract gate, tests, and critic review.
    state: GATE
  - code: L6
    title: Benchmark
    detail: Scorecard and preregistered evaluation.
    state: GATE
  - code: L7
    title: Promotion
    detail: Gate threshold evaluation; human authorization for release actions.
    state: HUMAN GATE
  - code: L8
    title: Ledger
    detail: Genome ledger storage and provenance.
    state: PROOF
goals:
  - id: G1 · SUBSTRATES
    title: Dual-substrate engineering
    summary: Provision clean Beta and Alpha nodes, capture their actual baselines, and run reproducible health and test gates without bypasses.
    owner: osiris-cli · osiris-mobile-termux
    status: AUDIT-REPORTED
    evidenceNote: The supplied reports describe hardware, environment, and mobile validation. Their underlying terminal records were not independently re-run in this page build.
    acceptance: Fresh-node provisioning completes; baseline output and hashes are retained; every ADB call is serial-pinned.
  - id: G2 · MOBILE
    title: Signed mobile release lane
    summary: Deliver the Edge Bridge, Android app, NEXUS keyboard, and Termux as one loopback-only, upgrade-safe mobile suite.
    owner: osiris-android · osiris-edge-bridge · osiris-mobile-termux
    status: AUDIT-REPORTED
    evidenceNote: The S117/S118 report cites green CI run IDs and Fold 8 instrumentation. No APK was built, signed, or installed in this page build.
    acceptance: Reproducible signed APKs, SHA-256 and signer checks, in-place upgrade, and device tests with retained receipts.
  - id: G3 · QPU GATE
    title: Provider-neutral quantum execution
    summary: Bring IonQ, BlueQubit, and IBM behind a common simulator-first contract with explicit PHYSICAL_QPU authorization and budget gates.
    owner: osiris-cli · osiris-governance · quantum-ide
    status: TODO
    evidenceNote: The provided acceptance report states that no physical QPU job was submitted under S117/S118. Provider hardware runs remain unperformed here.
    acceptance: Contract and denial-path tests pass for each adapter; any hardware run requires per-run operator approval, target, shot cap, cost cap, and receipt.
  - id: G4 · WORKBENCH
    title: Notebook and multi-runtime terminal
    summary: Pair Quantum Agent Lab with local WSL2, Fold 8 / Termux, and a governed cloud executor using the same policy and receipt contract.
    owner: quantum-ide · osiris-cli
    status: AUDIT-REPORTED
    evidenceNote: The source roadmap reports a live web workbench; browser-to-local pairing and equivalent multi-runtime execution remain open acceptance gates.
    acceptance: The same bounded workload runs across each approved runtime with consistent checks, error recovery, execution labels, and receipts.
  - id: G5 · GOVERNED OPERATIONS
    title: Scoped GitHub, Vercel, Supabase, and Zenodo operations
    summary: Read-only inventory and dry-run workflows first; keep push, merge, production deploy, migration, and credential rotation behind human approval.
    owner: osiris-cli · quantum-ide · osiris-governance
    status: AUDIT-REPORTED
    evidenceNote: Source reports describe OAuth and vault work; the acceptance report still lists publication and key-rotation actions as awaiting authorization.
    acceptance: Read, branch, test, preview, and migration-test paths pass with scoped credentials; privileged operations fail closed without explicit approval.
evidenceModel:
  - tier: VERIFIED
    meaning: Directly supported within the exact stated scope by a terminal result, inspected commit, CI run, HTTP probe, or hashed artifact.
  - tier: AUDIT-REPORTED
    meaning: A report cites evidence, but raw proof was not independently checked in this page build.
  - tier: CLAIMED
    meaning: Stated in chat, notes, or UI copy without independently reproduced evidence.
  - tier: TODO
    meaning: Proposed, missing, blocked, or not run; do not present it as complete.
executionClasses:
  - name: EDGE_MOBILE
    meaning: Workload ran on a mobile edge device such as Android or Termux.
  - name: CLASSICAL_SIMULATOR
    meaning: Workload ran on classical hardware or a classical quantum simulator.
  - name: HARDWARE_EMULATOR
    meaning: Target-specific compilation or emulation; this is not physical device execution.
  - name: PHYSICAL_QPU
    meaning: Workload measured on a physical quantum processor with job and dataset provenance.
guardrails:
  - title: Loopback services
    detail: Local services bind to 127.0.0.1 unless a reviewed exception is explicitly authorized.
  - title: Device targeting
    detail: Every ADB command must include -s SERIAL. Never automatically uninstall an OSIRIS app.
  - title: Artifact integrity
    detail: Verify APK SHA-256 and signing-certificate identity before an in-place install.
  - title: Secret isolation
    detail: Credentials stay server-side or on their local host; never enter browser bundles, logs, receipts, or commits.
  - title: Release authority
    detail: Push, merge, production deploy, schema promotion, credential rotation, and physical QPU execution require explicit operator authorization.
relatedLinks:
  - label: osiris-cli
    url: https://github.com/quantum-osiris/osiris-cli
  - label: quantum-ide / Quantum Agent Lab
    url: https://github.com/quantum-osiris/quantum-ide
  - label: osiris-android
    url: https://github.com/quantum-osiris/osiris-android
  - label: osiris-edge-bridge
    url: https://github.com/quantum-osiris/osiris-edge-bridge
  - label: quantumagentlab.com
    url: https://www.quantumagentlab.com
---

The operating doctrine is **models propose; deterministic code decides; evidence establishes truth; operator authorization defines execution boundaries**.

This systems page is a compact portfolio view, not a control surface. It has no access to device tunnels, local services, model providers, credentials, or quantum backends.
