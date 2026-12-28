#!/usr/bin/env python3
"""Regenerate tests/fixtures/dnalang-vectors.json from a dnalang-core checkout.

    python3 scripts/make-dnalang-vectors.py /path/to/dnalang-core <commit>

The vectors are produced by the real compiler. tests/dnalang-compiler.test.mjs checks that the
TypeScript port on this site gives the same circuits, hashes, OpenQASM and error messages.
"""
import hashlib
import json
import random
import sys
from pathlib import Path

core, commit = Path(sys.argv[1]).resolve(), sys.argv[2]
sys.path.insert(0, str(core))

from dnalang import lower, parse  # noqa: E402
from dnalang.qc_ir import Circuit  # noqa: E402


def one(body, genome="g() @ [0];", params="", ports="q", head=""):
    return f"{head}organism T {{ gene g({params}) on {ports} {{ {body} }} genome {{ {genome} }} }}"


def wait(expr, arg=None):
    if arg is None:
        return one(f"wait({expr}) q; cleave q -> c;")
    return one(f"wait({expr}) q; cleave q -> c;", f"g({arg}) @ [0];", "T: duration")


def angle(expr):
    return one(f"rz({expr}) q; cleave q -> c;")


random.seed(20261228)
FLOATS = [
    "0", "0.0", "-0", "1", "1e-5", "0.0001", "0.00001234", "1e15", "1e16", "123456789012345678", "1e22", "1.5e300",
    "5e-324", "2.2250738585072014e-308", "0.1+0.2", "1/3", "2/3", "pi()", "-pi()", "pi()/4", "phi()", "sqrt(2)",
    "sqrt(phi())*pi()", "0.0001220703125", "0.0003662109375", "-0.0001220703125", "1e-13", "-1e-13", "4.9e-13",
    "5.1e-13", "3.1415926535897932384626433832795", "9007199254740993", "0.30000000000000004", "1.", ".5", "2*(3-1)/7",
] + [repr(random.uniform(-10, 10)) for _ in range(40)] + [f"{random.uniform(0, 1):.3e}" for _ in range(20)]
DURATIONS = [
    "0", "0ns", "16us", "1000ns", "0.001ms", "1.5us/4", "16us/16", "100ns*3", "3*100ns", "2ms-1us", "1us+500ns",
    "1e-3s", "pi()*1us", "1us*pi()/3", "sqrt(2)*20ns", "1us/sqrt(2)", "0+5ns", "5ns-0", "1us/7*7", "0.1ns",
    "1us/0.3*0.3", "(1us/1ns)*1ns", "0/1us*3ns",
]
INPUTS = [("angle", angle(e)) for e in FLOATS] + [("wait", wait(e)) for e in DURATIONS] + [
    ("wait-arg", wait(e, a)) for e, a in [
        ("T/16", "16us"), ("T/8", "1ms"), ("T-20us", "10us"), ("T-20us", "20us"), ("T", "5"), ("T", "0"), ("T", "-5us"),
        ("T*pi()", "1us"), ("T/3*3", "1us"), ("T/T*1us", "2us"), ("T+1", "2us")]
] + [("source", s) for s in [
    # accepted
    one("helix q; cleave q -> a; helix q; cleave q -> b;"),
    one("swap a, b; cz a, b; sx a; t b; s a; z a; fold(1) a; splice(2) b;", "g() @ [3, 1];", ports="a, b"),
    one("echo(X) q; echo(y) q;"), one("echo(X) q;"), one("barrier a, b;", "g() @ [0, 5];", ports="a, b"),
    one("rz(k) q;", "g(3) @ [0];", "k: int"), one("rz(k) q;", "g(0) @ [0];", "k: int"),
    "ORGANISM Up { GENE g() ON q { HELIX q; } GENOME { g() @ [0]; } }",
    "organism Up { GENE g() ON q { helix q; } GENOME { g() @ [0]; } } // end",
    "/* multi\nline */ organism C { meta { a: 1, a: 2 b: [1 2, 3] c: true d: bare }\n meta { x: \"y\" } dna { k: 1 } dna { k: 2 }\n"
    "gene g() on q { helix q; } genome { g() @ [0]; } fitness a; fitness b; }",
    one("helix q;", head="lang dna 0.4; "), one("helix q;", head="lang dna 0.5; "),
    "organism \u00d6sterreich { gene g() on q\u00e9 { helix q\u00e9; } genome { g() @ [0]; } }",
    one("helix q;", "g() @ [1e1];"), one("helix q;", "g() @ [2.0];"), one("helix q;", "g() @ [-0];"),
    # rejected
    "", "gene", "organism", "organism T", "organism T {", "organism T { }", "organism T { genome { } }",
    "organism T { gene g() on q { helix q; } genome { } }", "organism T { gene g() on q { helix q; } }",
    one("helix q"), one("toffoli q;"), one("helix r;"), one("bond q;"), one("rz q;"), one("helix(1) q;"), one("bond q, q;"),
    one("rz(1us) q;"), one("rz(x) q;"), one("rz(sin(1)) q;"), one("rz(sqrt(1us)) q;"), one("rz(1/0) q;"), one("rz(1+1us) q;"),
    one("rz(1us*1us) q;"), one("rz(1/1us) q;"), one("wait(5) q;"), one("wait(-5ns) q;"), one("wait(1us) q, q;"),
    one("echo(Z) q;"), one("cleave q -> q;"), one("cleave q -> a; cleave q -> a;"), one("cleave q a;"), one("barrier q, q;"),
    one("helix q;", "h() @ [0];"), one("helix q;", "g(1) @ [0];"), one("helix q;", "g() @ [0, 1];"),
    one("helix q;", "g() @ [-1];"), one("helix q;", "g() @ [0.5];"), one("helix q;", "g() @ [1us];"), one("helix q;", "g() [0];"),
    one("bond a, b;", "g() @ [1, 1];", ports="a, b"), one("helix a;", ports="a, a"), one("helix q;", "g(1, 2) @ [0];", "a: angle, a: angle"),
    one("helix q;", "g(1) @ [0];", "a: float"), one("rz(k) q;", "g(1.5) @ [0];", "k: int"), one("rz(k) q;", "g(1us) @ [0];", "k: angle"),
    one("rz(k) q;", "g(1us) @ [0];", "k: int"), one("rz(1e) q;"), one("rz(1.2.3) q;"), one("rz(1px) q;"), one("helix q; $"),
    "organism T { meta { a: \"open } }", "organism T { meta { a: \"line\nbreak\" } }", "/* open", "organism T { meta { : 1 } }",
    "organism T { meta { a: } }", "organism T { gene g() on q { helix q; } genome { g() @ [0]; } genome { g() @ [0]; } }",
    "organism T { gene g() on q { helix q; } gene g() on q { helix q; } genome { g() @ [0]; } }",
    "organism T { gene g() on q { helix q; } genome { g() @ [0]; } } extra", "organism T { 'x' }", "organism T { gene g( on q { } }",
    one("helix q;", head="lang dna 0.9; "), one("helix q;", head="lang dna 1; "), one("helix q;", head="lang rna 0.5; "),
    one("helix q;", "g() @ [1e1];", head="lang dna 0.5; "), "lang dna 0.5; organism T { meta { a: 1 a: 2 } genome { } }",
    "lang dna 0.5; organism T { meta { a: [1 2] } genome { } }", "lang dna 0.5; organism T { meta { a: \"\\q\" } genome { } }",
    "lang dna 0.5; organism \u00d6 { genome { } }", "lang dna 0.5; organism T\u00d6 { genome { } }",
    "lang dna 0.5; organism T { meta { a: \"\\u12\" } genome { } }", "lang dna 0.5; organism T { meta { a: \"\\u0041\\n\" } gene g() on q { helix q; } genome { g() @ [0]; } }",
]]


def run(source):
    try:
        organism = parse(source)
        circuit: Circuit = lower(organism)
    except Exception as error:  # noqa: BLE001 - every rejection is part of the contract
        return {"error": str(error), "type": type(error).__name__}
    out = {"qubits": circuit.n_qubits, "cbits": list(organism.cbits), "depth": circuit.depth(),
           "sha256": circuit.sha256()}
    from dnalang.sema import check
    out["warnings"] = check(parse(source)).warnings
    try:
        qasm = circuit.to_qasm3()
        out["qasm3_sha256"] = hashlib.sha256(qasm.encode()).hexdigest()
    except Exception as error:  # noqa: BLE001
        out["qasm3_error"] = str(error)
    return out


library = core / "research_library"
references = {r["path"]: r for r in json.loads((library / "evidence/ideal_results.json").read_text())}
corpus = []
for path in sorted([*core.glob("examples/*.dna"), *library.rglob("*.dna")]):
    source = path.read_text()
    entry = {"path": str(path.relative_to(core)), "source": source, "expect": run(source)}
    reference = references.get(str(path.relative_to(library))) if library in path.parents else None
    if reference and reference["qubits"] <= 8:
        # The library's own interpreter, which shares no code with the compiler.
        entry["distribution"] = {k: round(v, 12) for k, v in reference["distribution"].items() if v > 1e-12}
    corpus.append(entry)

vectors = {
    "generator": "scripts/make-dnalang-vectors.py",
    "source": {"repository": "https://github.com/quantum-osiris/dnalang-core", "commit": commit, "license": "Apache-2.0"},
    "corpus": corpus,
    "cases": [{"kind": k, "source": s, "expect": run(s)} for k, s in INPUTS],
}
out = Path(__file__).resolve().parent.parent / "tests/fixtures/dnalang-vectors.json"
out.write_text(json.dumps(vectors, ensure_ascii=False, separators=(",", ":")) + "\n")
print(f"{len(corpus)} programs, {len(vectors['cases'])} cases, {out.stat().st_size} bytes")
