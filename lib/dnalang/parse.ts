// Lexer and parser for DNA-Lang circuits. This follows dnalang-core's `lexer.py` and `parser.py`
// rule for rule, including the wording and position of every error.
import { mul, parseDecimal, rational, toFloat } from './numbers.ts'
import type { Rational } from './numbers.ts'

export class DnaError extends Error {
  readonly stage: 'lexer' | 'parser' | 'timing' | 'check' | 'unsupported'
  constructor(stage: DnaError['stage'], message: string) {
    super(message)
    this.name = 'DnaError'
    this.stage = stage
  }
}

export interface Pos {
  line: number
  col: number
}
export const at = (pos: Pos) => `${pos.line}:${pos.col}`

export type Dimension = 'scalar' | 'duration' | 'zero'
export type Expr =
  | { kind: 'const'; value: number; exact: Rational; dim: Dimension; pos: Pos }
  | { kind: 'param'; name: string; pos: Pos }
  | { kind: 'binary'; op: '+' | '-' | '*' | '/'; left: Expr; right: Expr; pos: Pos }
  | { kind: 'call'; name: string; args: Expr[]; pos: Pos }

export type Stmt =
  | { kind: 'gate'; op: string; args: Expr[]; qubits: string[]; pos: Pos }
  | { kind: 'wait'; duration: Expr; qubits: string[]; pos: Pos }
  | { kind: 'echo'; pauli: 'X' | 'Y'; qubits: string[]; pos: Pos }
  | { kind: 'barrier'; qubits: string[]; pos: Pos }
  | { kind: 'measure'; qubit: string; cbit: string; pos: Pos }

export interface Param {
  name: string
  type: 'angle' | 'duration' | 'int'
}
export interface Gene {
  name: string
  params: Param[]
  ports: string[]
  body: Stmt[]
  pos: Pos
}
export interface Instance {
  gene: string
  args: Expr[]
  qubits: number[]
  pos: Pos
}
export interface Organism {
  name: string
  genes: Gene[]
  genome: Instance[]
  fitness: string | null
  pos: Pos
  warnings: string[]
  version: string
}

const KEYWORDS = new Set(
  'organism meta gene on genome fitness wait echo cleave barrier angle duration int dna metrics true false'.split(' '),
)
const GATE_ALIASES: Readonly<Record<string, string>> = {
  helix: 'h', bond: 'cx', twist: 'rz', fold: 'ry', splice: 'rx',
  h: 'h', x: 'x', y: 'y', z: 'z', s: 's', t: 't', sx: 'sx',
  rx: 'rx', ry: 'ry', rz: 'rz', cx: 'cx', cz: 'cz', swap: 'swap',
}
const gateFor = (word: string) => (Object.hasOwn(GATE_ALIASES, word) ? GATE_ALIASES[word] : undefined)
const SYMBOLS = new Set('{}()[],:;@+-*/='.split(''))
const UNITS: Readonly<Record<string, Rational>> = {
  ns: rational(1n, 1_000_000_000n),
  us: rational(1n, 1_000_000n),
  ms: rational(1n, 1_000n),
  s: rational(1n),
}
const SUPPORTED_VERSIONS = ['0.4', '0.5']
const STRICT_VERSIONS = ['0.5']

interface Token {
  kind: 'IDENT' | 'NUMBER' | 'STRING' | 'KEYWORD' | 'SYM' | 'ARROW' | 'EOF'
  text: string
  pos: Pos
}

const isLetter = (ch: string) => /^\p{L}$/u.test(ch)
const isWordChar = (ch: string) => ch === '_' || /^[\p{L}\p{N}]$/u.test(ch)
const isDigit = (ch: string | undefined) => ch !== undefined && ch >= '0' && ch <= '9'
const isAscii = (text: string) => /^[\x00-\x7f]*$/.test(text)
const codePoint = (ch: string) => `U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`

/** Python's `repr(str)` for the text that can appear in an error message. */
export function quote(text: string): string {
  const mark = text.includes("'") && !text.includes('"') ? '"' : "'"
  const body = text
    .replaceAll('\\', '\\\\')
    .replaceAll('\n', '\\n')
    .replaceAll('\r', '\\r')
    .replaceAll('\t', '\\t')
  return `${mark}${mark === "'" ? body.replaceAll("'", "\\'") : body}${mark}`
}

const ESCAPES: Readonly<Record<string, string>> = { '"': '"', '\\': '\\', n: '\n', r: '\r', t: '\t' }

function tokenize(source: string, strict = false, maxTokens = Infinity): Token[] {
  const src = Array.from(source)
  const n = src.length
  const tokens: Token[] = []
  let i = 0
  let line = 1
  let col = 1
  const push = (kind: Token['kind'], text: string) => tokens.push({ kind, text, pos: { line, col } })
  const fail = (message: string, column = col): never => {
    throw new DnaError('lexer', `${line}:${column}: ${message}`)
  }
  const strictFail = (message: string, column: number) =>
    fail(`${message} (an error under a strict language version)`, column)

  while (i < n) {
    if (tokens.length >= maxTokens) return tokens
    const ch = src[i]
    if (ch === '\n') {
      i += 1
      line += 1
      col = 1
    } else if (ch === ' ' || ch === '\t' || ch === '\r') {
      i += 1
      col += 1
    } else if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i += 1
    } else if (ch === '/' && src[i + 1] === '*') {
      let end = i + 2
      while (end < n && !(src[end] === '*' && src[end + 1] === '/')) end += 1
      if (end >= n) fail('unterminated block comment')
      const chunk = src.slice(i, end + 2)
      const lastBreak = chunk.lastIndexOf('\n')
      line += chunk.filter((c) => c === '\n').length
      col = lastBreak >= 0 ? chunk.length - lastBreak : col + chunk.length
      i = end + 2
    } else if (ch === '-' && src[i + 1] === '>') {
      push('ARROW', '->')
      i += 2
      col += 2
    } else if (SYMBOLS.has(ch)) {
      push('SYM', ch)
      i += 1
      col += 1
    } else if (ch === '"') {
      let j = i + 1
      let text = ''
      while (j < n && src[j] !== '"') {
        if (src[j] === '\n') fail('newline in string')
        if (strict && src[j] === '\\') {
          const escape = src[j + 1] ?? ''
          if (Object.hasOwn(ESCAPES, escape)) {
            text += ESCAPES[escape]
            j += 2
            continue
          }
          if (escape === 'u') {
            const hex = src.slice(j + 2, j + 6).join('')
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) strictFail('\\u needs exactly four hex digits', col + (j - i))
            text += String.fromCharCode(parseInt(hex, 16))
            j += 6
            continue
          }
          strictFail(escape ? `unknown escape \\${escape}` : 'unterminated string', col + (j - i))
        }
        text += src[j]
        j += 1
      }
      if (j >= n) fail('unterminated string')
      push('STRING', text)
      col += j + 1 - i
      i = j + 1
    } else if (strict && isWordChar(ch) && !isAscii(ch)) {
      strictFail(`non-ASCII character ${quote(ch)} (${codePoint(ch)}) in an identifier or number`, col)
    } else if (isDigit(ch) || (ch === '.' && isDigit(src[i + 1]))) {
      let j = i
      while (
        j < n &&
        (isDigit(src[j]) || '.eE'.includes(src[j]) || ('+-'.includes(src[j]) && 'eE'.includes(src[j - 1])))
      ) {
        j += 1
      }
      let end = j
      while (end < n && isLetter(src[end])) end += 1
      if (strict) {
        for (let m = i; m < end; m++) {
          if (!isAscii(src[m])) {
            strictFail(`non-ASCII character ${quote(src[m])} (${codePoint(src[m])}) in a number`, col + (m - i))
          }
        }
      }
      const unit = src.slice(j, end).join('')
      if (unit && !Object.hasOwn(UNITS, unit)) fail(`unknown unit '${unit}'`)
      push('NUMBER', src.slice(i, end).join(''))
      col += end - i
      i = end
    } else if (isLetter(ch) || ch === '_') {
      let j = i
      while (j < n && isWordChar(src[j])) j += 1
      const word = src.slice(i, j).join('')
      if (strict) {
        for (let m = i; m < j; m++) {
          if (!isAscii(src[m])) {
            strictFail(
              `non-ASCII character ${quote(src[m])} (${codePoint(src[m])}) in identifier ${quote(word)}`,
              col + (m - i),
            )
          }
        }
      }
      const lower = word.toLowerCase()
      if (KEYWORDS.has(lower)) push('KEYWORD', lower)
      else push('IDENT', word)
      col += j - i
      i = j
    } else {
      fail(`unexpected character ${quote(ch)}`)
    }
  }
  push('EOF', '')
  return tokens
}

class Parser {
  private i = 0
  private readonly tokens: Token[]
  private readonly warnings: string[] = []
  private version = '0.4'

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  private get cur(): Token {
    return this.tokens[this.i]
  }

  private err(message: string, token = this.cur): never {
    throw new DnaError('parser', `${at(token.pos)}: ${message} (got ${token.kind} ${quote(token.text)})`)
  }

  private warn(token: Token, code: string, message: string) {
    if (STRICT_VERSIONS.includes(this.version)) {
      throw new DnaError(
        'parser',
        `${at(token.pos)}: ${code}: ${message} (an error under 'lang dna ${this.version}')`,
      )
    }
    this.warnings.push(`${at(token.pos)}: ${code}: ${message}`)
  }

  private is(kind: Token['kind'], text?: string): boolean {
    return this.cur.kind === kind && (text === undefined || this.cur.text === text)
  }

  private accept(kind: Token['kind'], text?: string): Token | null {
    if (!this.is(kind, text)) return null
    this.i += 1
    return this.tokens[this.i - 1]
  }

  private expect(kind: Token['kind'], text?: string): Token {
    return this.accept(kind, text) ?? this.err(`expected ${text ?? kind}`)
  }

  private pragma() {
    if (!(this.cur.kind === 'IDENT' && this.cur.text.toLowerCase() === 'lang')) return
    this.i += 1
    if (!this.accept('KEYWORD', 'dna')) this.err("expected 'dna' after 'lang'")
    const version = this.cur
    if (version.kind !== 'NUMBER' || !/^\d+\.\d+$/.test(version.text)) {
      this.err('expected a language version such as 0.5')
    }
    if (!SUPPORTED_VERSIONS.includes(version.text)) {
      this.err(`unsupported language version ${version.text}; supported: ${SUPPORTED_VERSIONS.join(', ')}`, version)
    }
    this.i += 1
    this.expect('SYM', ';')
    this.version = version.text
  }

  organism(): Organism {
    this.pragma()
    const start = this.cur
    if (!this.accept('KEYWORD', 'organism')) this.err("expected 'organism'")
    const name = this.expect('IDENT').text
    this.expect('SYM', '{')

    const genes: Gene[] = []
    const sections = new Set<string>()
    let genome: Instance[] | null = null
    let fitness: Token | null = null
    while (!this.accept('SYM', '}')) {
      const token = this.cur
      if (token.kind === 'KEYWORD' && ['meta', 'dna', 'metrics'].includes(token.text)) {
        this.i += 1
        if (sections.has(token.text)) {
          this.warn(
            token,
            token.text === 'meta' ? 'duplicate-meta' : 'duplicate-section',
            `a second '${token.text}' block replaces the first; merge them into one block`,
          )
        }
        sections.add(token.text)
        this.block(`'${token.text}' block`)
      } else if (this.accept('KEYWORD', 'gene')) {
        const next = this.tokens[Math.min(this.i + 1, this.tokens.length - 1)]
        if (next.kind === 'SYM' && next.text === '{') this.keyValueGene()
        genes.push(this.gene())
      } else if (this.accept('KEYWORD', 'genome')) {
        if (genome) this.err('duplicate genome block')
        genome = this.genome()
      } else if (this.accept('KEYWORD', 'fitness')) {
        const next = this.expect('IDENT')
        if (fitness) {
          this.warn(
            next,
            'duplicate-fitness',
            `'fitness ${next.text}' replaces 'fitness ${fitness.text}' declared at ${at(fitness.pos)}`,
          )
        }
        fitness = next
        this.accept('SYM', ';')
      } else {
        this.err('expected meta, gene, genome or fitness')
      }
    }
    if (!genome) {
      throw new DnaError('parser', `${at(start.pos)}: organism '${name}' has no genome block`)
    }
    this.expect('EOF')
    return {
      name,
      genes,
      genome,
      fitness: fitness?.text ?? null,
      pos: start.pos,
      warnings: this.warnings,
      version: this.version,
    }
  }

  private keyValueGene(): never {
    throw new DnaError(
      'unsupported',
      `${at(this.cur.pos)}: gene '${this.cur.text}' is a rule or regulator gene. This page compiles circuit genes only; use dnalang-core for the others.`,
    )
  }

  /** A key-value block. Its contents never reach the circuit, but its syntax is still checked. */
  private block(where: string) {
    this.expect('SYM', '{')
    const seen = new Map<string, Pos>()
    while (!this.accept('SYM', '}')) {
      const token = this.cur
      const key = (this.accept('IDENT') ?? this.accept('KEYWORD') ?? this.err('expected a key')).text
      this.expect('SYM', ':')
      const first = seen.get(key)
      if (first) {
        this.warn(
          token,
          'duplicate-key',
          `key '${key}' repeated in ${where} (first at ${at(first)}); the last value is kept`,
        )
      } else {
        seen.set(key, token.pos)
      }
      this.value()
      this.accept('SYM', ',')
    }
  }

  private value() {
    if (this.accept('STRING')) return
    const number = this.accept('NUMBER')
    if (number) {
      this.exact(number)
      return
    }
    if (this.accept('KEYWORD', 'true') || this.accept('KEYWORD', 'false')) return
    if (this.accept('SYM', '[')) {
      while (!this.accept('SYM', ']')) {
        this.value()
        if (!this.accept('SYM', ',') && !this.is('SYM', ']')) {
          this.warn(
            this.cur,
            'list-missing-comma',
            "list elements are not separated by ','; write a comma between them",
          )
        }
      }
      return
    }
    if (this.accept('IDENT')) return
    this.err('expected a value (string, number, true/false, [list])')
  }

  private gene(): Gene {
    const pos = this.cur.pos
    const name = this.expect('IDENT').text
    const params: Param[] = []
    this.expect('SYM', '(')
    if (!this.accept('SYM', ')')) {
      for (;;) {
        const param = this.expect('IDENT')
        this.expect('SYM', ':')
        const type = this.cur
        if (type.kind !== 'KEYWORD' || !['angle', 'duration', 'int'].includes(type.text)) {
          this.err('parameter type must be angle, duration or int')
        }
        this.i += 1
        params.push({ name: param.text, type: type.text as Param['type'] })
        if (this.accept('SYM', ')')) break
        this.expect('SYM', ',')
      }
    }
    if (!this.accept('KEYWORD', 'on')) this.err("expected 'on' <ports>")
    const ports = this.names()
    this.expect('SYM', '{')
    const body: Stmt[] = []
    while (!this.accept('SYM', '}')) body.push(this.statement())
    return { name, params, ports, body, pos }
  }

  private names(): string[] {
    const out = [this.expect('IDENT').text]
    while (this.accept('SYM', ',')) out.push(this.expect('IDENT').text)
    return out
  }

  private args(): Expr[] {
    const out: Expr[] = []
    if (!this.accept('SYM', '(') || this.accept('SYM', ')')) return out
    for (;;) {
      out.push(this.expr())
      if (this.accept('SYM', ')')) return out
      this.expect('SYM', ',')
    }
  }

  private statement(): Stmt {
    const token = this.cur
    const { pos } = token
    if (this.accept('KEYWORD', 'wait')) {
      this.expect('SYM', '(')
      const duration = this.expr()
      this.expect('SYM', ')')
      const qubits = this.names()
      this.expect('SYM', ';')
      return { kind: 'wait', duration, qubits, pos }
    }
    if (this.accept('KEYWORD', 'echo')) {
      this.expect('SYM', '(')
      const pauli = this.expect('IDENT').text.toUpperCase()
      if (pauli !== 'X' && pauli !== 'Y') return this.err('echo pulse must be X or Y', token)
      this.expect('SYM', ')')
      const qubits = this.names()
      this.expect('SYM', ';')
      return { kind: 'echo', pauli, qubits, pos }
    }
    if (this.accept('KEYWORD', 'cleave')) {
      const qubit = this.expect('IDENT').text
      this.expect('ARROW')
      const cbit = this.expect('IDENT').text
      this.expect('SYM', ';')
      return { kind: 'measure', qubit, cbit, pos }
    }
    if (this.accept('KEYWORD', 'barrier')) {
      const qubits = this.names()
      this.expect('SYM', ';')
      return { kind: 'barrier', qubits, pos }
    }
    const op = token.kind === 'IDENT' ? gateFor(token.text) : undefined
    if (!op) this.err('expected a statement')
    this.i += 1
    const args = this.args()
    const qubits = this.names()
    this.expect('SYM', ';')
    return { kind: 'gate', op, args, qubits, pos }
  }

  private genome(): Instance[] {
    this.expect('SYM', '{')
    const out: Instance[] = []
    while (!this.accept('SYM', '}')) {
      if (this.accept('KEYWORD', 'gene')) this.keyValueGene()
      const token = this.expect('IDENT')
      const args = this.args()
      this.expect('SYM', '@')
      this.expect('SYM', '[')
      const qubits = [this.qubitIndex()]
      while (this.accept('SYM', ',')) qubits.push(this.qubitIndex())
      this.expect('SYM', ']')
      this.expect('SYM', ';')
      out.push({ gene: token.text, args, qubits, pos: token.pos })
    }
    return out
  }

  private expr(): Expr {
    let left = this.term()
    while (this.is('SYM', '+') || this.is('SYM', '-')) {
      const op = this.cur
      this.i += 1
      left = { kind: 'binary', op: op.text as '+' | '-', left, right: this.term(), pos: op.pos }
    }
    return left
  }

  private term(): Expr {
    let left = this.unary()
    while (this.is('SYM', '*') || this.is('SYM', '/')) {
      const op = this.cur
      this.i += 1
      left = { kind: 'binary', op: op.text as '*' | '/', left, right: this.unary(), pos: op.pos }
    }
    return left
  }

  private unary(): Expr {
    const { pos } = this.cur
    if (this.accept('SYM', '-')) {
      const zero: Expr = { kind: 'const', value: 0, exact: rational(0n), dim: 'zero', pos }
      return { kind: 'binary', op: '-', left: zero, right: this.unary(), pos }
    }
    return this.primary()
  }

  private primary(): Expr {
    const token = this.cur
    const number = this.accept('NUMBER')
    if (number) {
      const { exact, dim } = this.exact(number)
      return { kind: 'const', value: toFloat(exact), exact, dim, pos: token.pos }
    }
    if (this.accept('IDENT')) {
      if (this.is('SYM', '(')) return { kind: 'call', name: token.text, args: this.args(), pos: token.pos }
      return { kind: 'param', name: token.text, pos: token.pos }
    }
    if (this.accept('SYM', '(')) {
      const inner = this.expr()
      this.expect('SYM', ')')
      return inner
    }
    return this.err('expected an expression')
  }

  private exact(token: Token): { exact: Rational; dim: Dimension } {
    const match = /^(.*?)(ns|us|ms|s)?$/s.exec(token.text)!
    const value = parseDecimal(match[1])
    if (!value) {
      throw new DnaError('timing', `${at(token.pos)}: Invalid numeric literal ${quote(token.text)}`)
    }
    const exact = match[2] ? mul(value, UNITS[match[2]]) : value
    if (!Number.isFinite(toFloat(exact))) {
      throw new DnaError('timing', `${at(token.pos)}: ${token.text} is outside the range of a 64-bit float`)
    }
    return { exact, dim: match[2] ? 'duration' : exact.num === 0n ? 'zero' : 'scalar' }
  }

  private qubitIndex(): number {
    const negative = this.accept('SYM', '-') !== null
    const token = this.expect('NUMBER')
    if (STRICT_VERSIONS.includes(this.version) && !/^[0-9]+$/.test(token.text)) {
      this.err(`qubit index must be a plain integer under 'lang dna ${this.version}'`, token)
    }
    const { exact, dim } = this.exact(token)
    if (dim === 'duration' || exact.den !== 1n) this.err('expected an integer', token)
    const value = Number(exact.num)
    if (!Number.isSafeInteger(value)) this.err('qubit index is too large', token)
    return negative && value ? -value : value
  }
}

/** Reads the `lang dna X.Y;` pragma, if any, because it decides how the rest is tokenized. */
function declaredVersion(source: string): string | null {
  try {
    const [lang, dna, version, end] = tokenize(source, false, 4)
    const declared =
      lang?.kind === 'IDENT' && lang.text.toLowerCase() === 'lang' &&
      dna?.kind === 'KEYWORD' && dna.text === 'dna' &&
      version?.kind === 'NUMBER' && end?.kind === 'SYM' && end.text === ';'
    return declared ? version.text : null
  } catch (error) {
    if (error instanceof DnaError) return null
    throw error
  }
}

export function parse(source: string): Organism {
  const strict = STRICT_VERSIONS.includes(declaredVersion(source) ?? '')
  return new Parser(tokenize(source, strict)).organism()
}
