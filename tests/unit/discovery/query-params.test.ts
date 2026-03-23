import { parseDiscoveryParams } from '@/lib/discovery/query-params'

it('parses type, multiple leaders, one place and page', () => {
  const parsed = parseDiscoveryParams(
    new URLSearchParams('type=Seminar&leaders=leader-1,leader-2&place=zagreb&page=2&weekend=true')
  )

  expect(parsed.type).toBe('Seminar')
  expect(parsed.leaders).toEqual(['leader-1', 'leader-2'])
  expect(parsed.place).toBe('zagreb')
  expect(parsed.weekend).toBe(true)
  expect(parsed.nearby).toBe(false)
  expect(parsed.page).toBe(2)
})

it('defaults invalid values and parses nearby flag', () => {
  const parsed = parseDiscoveryParams(
    new URLSearchParams('type=&leaders= leader-1 ,,leader-2 &place=&page=0&nearby=true')
  )

  expect(parsed.type).toBeNull()
  expect(parsed.leaders).toEqual(['leader-1', 'leader-2'])
  expect(parsed.place).toBe('all')
  expect(parsed.weekend).toBe(false)
  expect(parsed.nearby).toBe(true)
  expect(parsed.page).toBe(1)
})
