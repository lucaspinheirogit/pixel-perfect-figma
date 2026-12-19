/** "example.com/pricing" from a full URL, for compact display. */
export function shortUrl(url: string): string {
  try {
    const { host, pathname } = new URL(url)
    return `${host}${pathname === '/' ? '' : pathname}` || url
  } catch {
    return url
  }
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/** "just now", "5 minutes ago", "yesterday"… */
export function timeAgo(timestamp: number, now = Date.now()): string {
  const seconds = (timestamp - now) / 1000
  if (Math.abs(seconds) < 45) return 'just now'
  // Each unit is used while the value is below its limit, then converted to the next unit.
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['minute', 60],
    ['hour', 24],
    ['day', 7],
    ['week', Infinity],
  ]
  let value = seconds / 60
  for (const [unit, limit] of steps) {
    if (Math.abs(value) < limit) return relative.format(Math.round(value), unit)
    value /= limit
  }
  return ''
}
