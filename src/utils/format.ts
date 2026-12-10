const short = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium' })
const long = new Intl.DateTimeFormat('th-TH', { dateStyle: 'long', timeStyle: 'short' })
const full = new Intl.DateTimeFormat('th-TH', { dateStyle: 'full' })
const relative = new Intl.RelativeTimeFormat('th', { numeric: 'auto' })

export function formatDate(iso: string, style: 'short' | 'long' = 'long') {
  return (style === 'short' ? short : long).format(new Date(iso))
}

export function todayLabel() {
  return full.format(new Date())
}

// "3 ชั่วโมงที่ผ่านมา" for recent news, plain date after a week
export function timeAgo(iso: string, now = Date.now()) {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000)
  if (minutes > -60) return relative.format(Math.min(minutes, -1), 'minute')
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), 'hour')
  if (minutes > -60 * 24 * 7) return relative.format(Math.round(minutes / 1440), 'day')
  return short.format(new Date(iso))
}
