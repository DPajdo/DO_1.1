import { orderLeadersForFilter } from '@/lib/discovery/leader-order'

it('places fra Josip first when present, including diacritic variant', () => {
  const ordered = orderLeadersForFilter([
    { id: 'l1', name: 'fra Ivan Matic' },
    { id: 'l2', name: 'fra Josip Ikic' },
    { id: 'l3', name: 'dr. Zrinka Jelaska' },
    { id: 'l4', name: 'fra Josip Ikić' }
  ])

  expect(ordered[0]?.name.toLowerCase()).toContain('fra josip')
  expect(ordered[1]?.name.toLowerCase()).toContain('fra josip')
})

it('keeps alphabetical order for non-prioritized leaders', () => {
  const ordered = orderLeadersForFilter([
    { id: 'a', name: 'p. Ike Manduric' },
    { id: 'b', name: 'fra Ivan Matic' },
    { id: 'c', name: 'dr. Zrinka Jelaska' }
  ])

  expect(ordered.map((leader) => leader.name)).toEqual([
    'dr. Zrinka Jelaska',
    'fra Ivan Matic',
    'p. Ike Manduric'
  ])
})
