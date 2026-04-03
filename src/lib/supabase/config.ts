export type SupabaseReadConfig = {
  url: string
  apiKey: string
}

function firstNonEmpty(values: Array<string | undefined>) {
  for (const value of values) {
    if (typeof value !== 'string') {
      continue
    }

    const trimmed = value.trim()

    if (trimmed.length > 0) {
      return trimmed
    }
  }

  return null
}

export function resolveSupabaseReadConfig(): SupabaseReadConfig {
  const url = firstNonEmpty([process.env.SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_URL])
  const apiKey = firstNonEmpty([process.env.SUPABASE_SERVICE_ROLE_KEY, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY])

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
