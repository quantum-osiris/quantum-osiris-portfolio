---
title: Proof before promotion
description: The evidence rule that keeps engineering status proportional to what has actually been checked.
date: '2026-12-10'
status: published
tags:
  - governance
  - evidence
category: ENGINEERING
evidence: AUDIT-REPORTED
featured: true
excerpt: A design, generated implementation, passing unit test, or assistant summary is not automatically proof of production capability.
sourceNote: Derived from the supplied OSIRIS evidence model and S117/S118 acceptance report. This is an editorial summary, not a new test result.
---

## Keep the claim no stronger than its source

The OSIRIS roadmap uses four labels to make evidence quality visible:

- **VERIFIED** — direct evidence exists for the exact scope: a terminal result, inspected commit, CI run, HTTP probe, or hashed artifact.
- **AUDIT-REPORTED** — a source report cites evidence, but the raw evidence has not been checked again in this portfolio build.
- **CLAIMED** — a statement exists in chat, notes, or interface copy without independent reproduction.
- **TODO** — proposed, missing, blocked, or not run.

A skipped check is not a pass. If a provider, device, or network is unavailable, that limitation stays visible rather than being filled with a guess.
