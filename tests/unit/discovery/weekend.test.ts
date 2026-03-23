import { getWeekendRange } from '@/lib/discovery/weekend'

it('returns saturday and sunday boundaries for a friday timestamp', () => {
  const range = getWeekendRange(new Date('2026-03-20T12:00:00Z'))

  expect(range.start).toBe('2026-03-21')
  expect(range.end).toBe('2026-03-22')
})

it('keeps the same weekend when called on saturday', () => {
  const range = getWeekendRange(new Date('2026-03-21T08:30:00Z'))

  expect(range.start).toBe('2026-03-21')
  expect(range.end).toBe('2026-03-22')
})
