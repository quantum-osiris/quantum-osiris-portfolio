// Exact rationals and Python-compatible float text, so a circuit hashed here has the same
// SHA-256 as the same circuit hashed by dnalang-core.

export interface Rational {
  readonly num: bigint
  readonly den: bigint // always positive, lowest terms
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y) [x, y] = [y, x % y]
  return x
}

export function rational(num: bigint, den: bigint = 1n): Rational {
  if (den === 0n) throw new RangeError('zero denominator')
  const sign = den < 0n ? -1n : 1n
  const divisor = gcd(num, den) || 1n
  return { num: (sign * num) / divisor, den: (sign * den) / divisor }
}

export const add = (a: Rational, b: Rational) => rational(a.num * b.den + b.num * a.den, a.den * b.den)
export const sub = (a: Rational, b: Rational) => rational(a.num * b.den - b.num * a.den, a.den * b.den)
export const mul = (a: Rational, b: Rational) => rational(a.num * b.num, a.den * b.den)
export const div = (a: Rational, b: Rational) => rational(a.num * b.den, a.den * b.num)

const bitLength = (value: bigint) => value.toString(2).length

/** Nearest 64-bit float, ties to even, like Python's `float(Fraction)`. */
export function toFloat({ num, den }: Rational): number {
  if (num === 0n) return 0
  const magnitude = num < 0n ? -num : num
  // Keep at least 64 significant bits and fold the remainder into a sticky bit, so the single
  // rounding done by Number() is the correct one.
  const shift = Math.max(0, 66 - (bitLength(magnitude) - bitLength(den)))
  const scaled = magnitude << BigInt(shift)
  let quotient = scaled / den
  if (quotient * den !== scaled) quotient |= 1n
  let value = Number(quotient)
  for (let left = shift; left > 0; left -= 1000) value *= 2 ** -Math.min(left, 1000)
  return num < 0n ? -value : value
}

const DECIMAL = /^(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/
/** Numbers past this exponent cannot be a 64-bit float and would only burn memory. */
const MAX_EXPONENT = 400

/** Exact value of an unsigned decimal numeral, or null when the text is not one. */
export function parseDecimal(text: string): Rational | null {
  const match = DECIMAL.exec(text)
  if (!match || !(match[1] || match[2])) return null
  const fraction = match[2] ?? ''
  const exponent = Number(match[3] ?? 0) - fraction.length
  if (Math.abs(exponent) > MAX_EXPONENT) return null
  const digits = BigInt(`${match[1]}${fraction}`)
  return exponent >= 0 ? rational(digits * 10n ** BigInt(exponent)) : rational(digits, 10n ** BigInt(-exponent))
}

/** Python's `repr(float)`: shortest round-trip digits, exponent form outside 1e-4 to 1e16. */
export function pyFloatRepr(value: number): string {
  if (Number.isNaN(value)) return 'nan'
  if (!Number.isFinite(value)) return value > 0 ? 'inf' : '-inf'
  const sign = value < 0 || Object.is(value, -0) ? '-' : ''
  if (value === 0) return `${sign}0.0`
  const [mantissa, exponentText] = Math.abs(value).toExponential().split('e')
  const digits = mantissa.replace('.', '')
  const exponent = Number(exponentText)
  if (exponent < -4 || exponent >= 16) {
    const tail = digits.length > 1 ? `.${digits.slice(1)}` : ''
    const power = String(Math.abs(exponent)).padStart(2, '0')
    return `${sign}${digits[0]}${tail}e${exponent < 0 ? '-' : '+'}${power}`
  }
  if (exponent < 0) return `${sign}0.${'0'.repeat(-exponent - 1)}${digits}`
  const whole = digits.slice(0, exponent + 1).padEnd(exponent + 1, '0')
  return `${sign}${whole}.${digits.slice(exponent + 1) || '0'}`
}

/** Exact value of a finite float. */
function exactFloat(value: number): Rational {
  let mantissa = Math.abs(value)
  let exponent = 0
  while (!Number.isInteger(mantissa)) {
    mantissa *= 2
    exponent += 1
  }
  return rational(BigInt(mantissa) * (value < 0 ? -1n : 1n), 1n << BigInt(exponent))
}

/** Python's `round(value, 12)`: exact, ties to even. */
export function roundTo12(value: number): number {
  if (value === 0 || Number.isInteger(value)) return value
  const scale = 10n ** 12n
  const exact = exactFloat(Math.abs(value))
  const numerator = exact.num * scale
  let nearest = numerator / exact.den
  const twiceRemainder = 2n * (numerator % exact.den)
  if (twiceRemainder > exact.den || (twiceRemainder === exact.den && nearest % 2n === 1n)) nearest += 1n
  const rounded = toFloat(rational(nearest, scale))
  return value < 0 ? -rounded : rounded
}

/** Fixed-point when the decimal terminates, otherwise the reduced fraction. */
export function durationText({ num, den }: Rational): string {
  if (num === 0n) return '0'
  const sign = num < 0n ? '-' : ''
  const magnitude = num < 0n ? -num : num
  let rest = den
  let twos = 0
  let fives = 0
  while (rest % 2n === 0n) [rest, twos] = [rest / 2n, twos + 1]
  while (rest % 5n === 0n) [rest, fives] = [rest / 5n, fives + 1]
  if (rest !== 1n) return `${sign}${magnitude}/${den}`

  const places = Math.max(twos, fives)
  const scaled = magnitude * 2n ** BigInt(places - twos) * 5n ** BigInt(places - fives)
  if (places === 0) return `${sign}${scaled}`
  const digits = scaled.toString().padStart(places + 1, '0')
  const fraction = digits.slice(-places).replace(/0+$/, '')
  return `${sign}${digits.slice(0, -places)}${fraction ? `.${fraction}` : ''}`
}
