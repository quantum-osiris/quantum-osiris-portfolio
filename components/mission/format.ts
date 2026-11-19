const instantFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const dayFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export function formatInstant(iso: string): string {
  return instantFormat.format(new Date(iso))
}

/** Formats a calendar day (YYYY-MM-DD) without shifting it across time zones. */
export function formatDay(day: string): string {
  const [year, month, date] = day.split('-').map(Number)
  return dayFormat.format(new Date(year, month - 1, date))
}

export function shortHash(digest: string): string {
  return digest.replace(/^sha256:/, '').slice(0, 12)
}

export function plural(amount: number, singular: string, many = `${singular}s`): string {
  return `${amount} ${amount === 1 ? singular : many}`
}

/** The value a datetime-local input expects for the given moment, in local time. */
export function localDateTimeValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function downloadText(filename: string, text: string, type = 'application/json'): void {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
