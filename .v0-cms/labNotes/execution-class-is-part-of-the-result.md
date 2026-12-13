---
title: Execution class is part of the result
description: Why a simulator trace, target emulator, mobile run, and physical quantum job are distinct evidence.
date: '2026-12-10'
status: published
tags:
  - execution
  - quantum
category: RESEARCH
evidence: AUDIT-REPORTED
execution: CLASSICAL_SIMULATOR
featured: true
excerpt: 'Results carry their substrate with them: EDGE_MOBILE, CLASSICAL_SIMULATOR, HARDWARE_EMULATOR, or PHYSICAL_QPU.'
sourceNote: The supplied roadmap defines the four execution labels. S117/S118 acceptance notes state no physical QPU job was submitted in that workstream.
---

A result without an execution label is easy to over-read. The roadmap distinguishes mobile edge execution, classical simulation, hardware-specific emulation, and a physical quantum processor.

A compiler pass against a device ISA is not a device run. A classical simulator can test an algorithmic hypothesis but cannot establish physical-QPU performance. The supplied S117/S118 acceptance report explicitly records **no physical QPU submission** for that workstream.

Keep a label and provenance on every workload. Physical execution remains gated by an explicit operator decision, a target, shot and cost limits, and a retained receipt.
