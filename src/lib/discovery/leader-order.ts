type LeaderLike = {
  id: string
  name: string
}

function normalizeForCompare(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function isFraJosip(name: string) {
  return normalizeForCompare(name).startsWith('fra josip')
}

export function orderLeadersForFilter<T extends LeaderLike>(leaders: T[]) {
  return [...leaders].sort((left, right) => {
    const leftPriority = isFraJosip(left.name) ? 0 : 1
    const rightPriority = isFraJosip(right.name) ? 0 : 1

    if (leftPriority !== rightPriority) {
      return leftPriority - rightPriority
    }

    const byName = left.name.localeCompare(right.name, 'hr', { sensitivity: 'base' })

    if (byName !== 0) {
      return byName
    }

    return left.id.localeCompare(right.id)
  })
}
