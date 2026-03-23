function formatIsoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

function addUtcDays(date: Date, days: number) {
  const next = new Date(date)
  next.setUTCDate(next.getUTCDate() + days)

  return next
}

export function getWeekendRange(now: Date) {
  const day = now.getUTCDay()
  const saturdayOffset = day === 0 ? -1 : day === 6 ? 0 : 6 - day
  const saturday = addUtcDays(now, saturdayOffset)
  const sunday = addUtcDays(saturday, 1)

  return {
    start: formatIsoDate(saturday),
    end: formatIsoDate(sunday)
  }
}
