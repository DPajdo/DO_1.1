import { createSupabaseServerClient } from '@/lib/supabase/server'

const ORIGINAL_ENV = {
  SUPABASE_URL: process.env.SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
}

function makeJsonResponse(body: unknown, contentRange?: string) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'content-type': 'application/json',
      ...(contentRange ? { 'content-range': contentRange } : {})
    }
  })
}

beforeEach(() => {
  process.env.SUPABASE_URL = 'https://example.supabase.co'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key'
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
})

afterEach(() => {
  vi.restoreAllMocks()
  process.env.SUPABASE_URL = ORIGINAL_ENV.SUPABASE_URL
  process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_ENV.NEXT_PUBLIC_SUPABASE_URL
  process.env.SUPABASE_SERVICE_ROLE_KEY = ORIGINAL_ENV.SUPABASE_SERVICE_ROLE_KEY
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ORIGINAL_ENV.NEXT_PUBLIC_SUPABASE_ANON_KEY
})

it('parses total from content-range when present', async () => {
  vi.spyOn(global, 'fetch').mockResolvedValue(makeJsonResponse([{ id: 'a' }], '0-0/13'))

  const client = createSupabaseServerClient()
  const result = await client.fetchRowsWithCount<{ id: string }>('events?select=id')

  expect(result.total).toBe(13)
  expect(result.rows).toEqual([{ id: 'a' }])
})

it('falls back to row count when content-range header is missing', async () => {
  vi.spyOn(global, 'fetch').mockResolvedValue(makeJsonResponse([{ id: 'a' }, { id: 'b' }]))

  const client = createSupabaseServerClient()
  const result = await client.fetchRowsWithCount<{ id: string }>('events?select=id')

  expect(result.total).toBe(2)
})

it('falls back to row count when content-range header is malformed', async () => {
  vi.spyOn(global, 'fetch').mockResolvedValue(makeJsonResponse([{ id: 'a' }, { id: 'b' }], '0-1/not-a-number'))

  const client = createSupabaseServerClient()
  const result = await client.fetchRowsWithCount<{ id: string }>('events?select=id')

  expect(result.total).toBe(2)
})
