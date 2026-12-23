const DAY_MS = 86_400_000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const utcMidnight = (date: string) => Date.parse(`${date}T00:00:00Z`)

export function daysLeft(today: string, target: string): number {
  return (utcMidnight(target) - utcMidnight(today)) / DAY_MS
}

export function progressPct(today: string, target: string, windowDays: number): number {
  const pct = ((windowDays - daysLeft(today, target)) / windowDays) * 100
  return Math.min(100, Math.max(0, Math.round(pct)))
}

export function sortItems<T extends { date: string }>(items: T[], today: string): T[] {
  const passed = (item: T) => Number(daysLeft(today, item.date) < 0)
  return [...items].sort((a, b) => passed(a) - passed(b) || daysLeft(b.date, a.date))
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split('-')
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`
}
