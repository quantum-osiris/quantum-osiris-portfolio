export interface Example {
  id: string
  label: string
  about: string
  source: string
}

export const EXAMPLES: readonly [Example, ...Example[]] = [
  {
    id: 'bell',
    label: 'Bell pair',
    about: 'Two qubits that always agree. Expect only 00 and 11, about half each.',
    source: `// Two qubits, entangled, then measured.
organism Bell {
  gene bell_pair() on a, b {
    helix a;          // Hadamard gate
    bond a, b;        // controlled NOT
    cleave a -> ca;   // measure
    cleave b -> cb;
  }

  genome {
    bell_pair() @ [0, 1];
  }
}
`,
  },
  {
    id: 'ghz',
    label: 'Four entangled qubits',
    about: 'A GHZ state read out along a tilted axis. Every outcome with an even number of ones appears equally often.',
    source: `// A GHZ chain, measured along a tilted axis on every qubit.
organism GHZ4 {
  gene prep() on q0, q1, q2, q3 {
    helix q0;
    bond q0, q1;
    bond q1, q2;
    bond q2, q3;
  }

  gene readout(phi: angle) on q {
    twist(-phi) q;
    helix q;
    cleave q -> c;
  }

  genome {
    prep() @ [0, 1, 2, 3];
    readout(pi()/2) @ [0];
    readout(pi()/2) @ [1];
    readout(pi()/2) @ [2];
    readout(pi()/2) @ [3];
  }
}
`,
  },
  {
    id: 'staggered',
    label: 'Staggered protection pulses',
    about:
      'One cycle of the pulse pattern from the September runs on ibm_fez. A perfect simulator has no noise to cancel, so it returns 0000 every time. Look at the timing instead.',
    source: `// Pulses that protect idle qubits. Odd qubits are shifted by half
// a slot, so neighbouring pulses never land together.
organism StaggeredXY4 {
  gene even(T: duration) on q {
    helix q;
    wait(T/8) q;  echo(X) q;
    wait(T/4) q;  echo(Y) q;
    wait(T/4) q;  echo(X) q;
    wait(T/4) q;  echo(Y) q;
    wait(T/8) q;
    helix q;
    cleave q -> c;
  }

  gene odd(T: duration) on q {
    helix q;
    wait(T/4) q;  echo(X) q;
    wait(T/4) q;  echo(Y) q;
    wait(T/4) q;  echo(X) q;
    wait(T/4) q;  echo(Y) q;
    helix q;
    cleave q -> c;
  }

  genome {
    even(8us) @ [0];
    odd(8us)  @ [1];
    even(8us) @ [2];
    odd(8us)  @ [3];
  }
}
`,
  },
  {
    id: 'missing-unit',
    label: 'A missing unit',
    about: 'The wait has no unit, so the compiler refuses the program. Change 16 to 16us and run it again.',
    source: `// 16 what? The compiler will not guess.
organism MissingUnit {
  gene idle() on q {
    helix q;
    wait(16) q;
    helix q;
    cleave q -> c;
  }

  genome {
    idle() @ [0];
  }
}
`,
  },
]
