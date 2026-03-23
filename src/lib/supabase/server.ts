type SupabaseServerConfig = {
  url: string
  apiKey: string
}

export type SupabaseServerClient = {
  fetchRows: <T>(resource: string) => Promise<T[]>
  fetchRowsWithCount: <T>(resource: string) => Promise<{ rows: T[]; total: number }>
}

function parseTotalFromContentRange(contentRange: string | null): number | null {
  if (!contentRange) {
    return null
  }

  const separatorIndex = contentRange.lastIndexOf('/')

  if (separatorIndex < 0) {
    return null
  }

  const totalPart = contentRange.slice(separatorIndex + 1)
  const parsed = Number.parseInt(totalPart, 10)

  if (!Number.isFinite(parsed) || parsed < 0) {
    return null
  }

  return parsed
}

async function fetchSupabaseRows<T>(
  url: string,
  apiKey: string,
  resource: string,
  options: { includeExactCount?: boolean } = {}
): Promise<{ rows: T[]; total: number }> {
  const response = await fetch(`${url}/rest/v1/${resource}`, {
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      ...(options.includeExactCount ? { Prefer: 'count=exact' } : {})
    }
  })

  if (!response.ok) {
    throw new Error(`Supabase read failed for ${resource}: ${await response.text()}`)
  }

  const rows = (await response.json()) as T[]
  const parsedTotal = options.includeExactCount ? parseTotalFromContentRange(response.headers.get('content-range')) : null
  const total = parsedTotal ?? rows.length

  return { rows, total }
}

function getSupabaseServerConfig(): SupabaseServerConfig {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url) {
    throw new Error('Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL')
  }

  if (!apiKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }

  return {
    url: url.replace(/\/$/, ''),
    apiKey
  }
}

export function createSupabaseServerClient(): SupabaseServerClient {
  const config = getSupabaseServerConfig()

  return {
    async fetchRows<T>(resource: string): Promise<T[]> {
      const result = await fetchSupabaseRows<T>(config.url, config.apiKey, resource)
      return result.rows
    },
    async fetchRowsWithCount<T>(resource: string): Promise<{ rows: T[]; total: number }> {
      return fetchSupabaseRows<T>(config.url, config.apiKey, resource, { includeExactCount: true })
    }
  }
}
