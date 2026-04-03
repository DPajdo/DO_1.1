import { resolveSupabaseReadConfig } from '@/lib/supabase/config'

const ORIGINAL_ENV = {
  SUPABASE_URL: process.env.SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
}

afterEach(() => {
  process.env.SUPABASE_URL = ORIGINAL_ENV.SUPABASE_URL
  process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_ENV.NEXT_PUBLIC_SUPABASE_URL
  process.env.SUPABASE_SERVICE_ROLE_KEY = ORIGINAL_ENV.SUPABASE_SERVICE_ROLE_KEY
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ORIGINAL_ENV.NEXT_PUBLIC_SUPABASE_ANON_KEY
})

it('prefers private Supabase vars when present', () => {
  process.env.SUPABASE_URL = 'https://private.supabase.co/'
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://public.supabase.co/'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'private-key'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'public-key'

  expect(resolveSupabaseReadConfig()).toEqual({
    url: 'https://private.supabase.co',
    apiKey: 'private-key'
  })
})

it('falls back to NEXT_PUBLIC vars when private vars are empty strings', () => {
  process.env.SUPABASE_URL = ''
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://public.supabase.co/'
  process.env.SUPABASE_SERVICE_ROLE_KEY = '   '
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'public-key'

  expect(resolveSupabaseReadConfig()).toEqual({
    url: 'https://public.supabase.co',
    apiKey: 'public-key'
  })
})

it('throws when url is missing from both private and NEXT_PUBLIC env vars', () => {
  process.env.SUPABASE_URL = ''
  process.env.NEXT_PUBLIC_SUPABASE_URL = ''
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'private-key'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'public-key'

  expect(() => resolveSupabaseReadConfig()).toThrow('Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL')
})

it('throws when api key is missing from both private and NEXT_PUBLIC env vars', () => {
  process.env.SUPABASE_URL = 'https://private.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://public.supabase.co'
  process.env.SUPABASE_SERVICE_ROLE_KEY = ''
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ''

  expect(() => resolveSupabaseReadConfig()).toThrow(
    'Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY'
  )
})
