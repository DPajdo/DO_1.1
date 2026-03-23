# Discovery MVP Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Izgraditi prvi stvarni `Next.js + Supabase` discovery-first MVP za duhovne događaje, s bazom podataka, seedanjem iz odobrenih HTML prototipa i javnim UX-om koji prati `produkt_v2.html`.

**Architecture:** Aplikacija koristi `Next.js` App Router za javni UI i route handler za dohvat filtriranih događaja iz baze. `Supabase` drži normalizirani model (`places`, `events`, `leaders`, `event_leaders`), dok se početni seed payload generira jednokratno AI-vođenom ekstrakcijom iz odobrenih HTML prototipa i zatim upisuje kroz seed skriptu. Interakcije ostaju na istoj stranici: filteri i paginacija mijenjaju rezultate, a klik na događaj puni detail panel bez nove rute.

**Tech Stack:** Next.js, React, TypeScript, Supabase, PostgreSQL, Vitest, React Testing Library, Playwright

---

## Struktura fajlova

### Konfiguracija i runtime

- Create: `package.json` — dependencije i skripte
- Create: `tsconfig.json` — TypeScript konfiguracija
- Create: `next.config.ts` — Next.js konfiguracija
- Create: `.env.example` — Supabase env varijable
- Create: `vitest.config.ts` — Vitest konfiguracija
- Create: `tests/setup.ts` — RTL i globalni test setup
- Create: `playwright.config.ts` — Playwright konfiguracija
- Create: `src/app/layout.tsx` — root layout
- Create: `src/app/page.tsx` — server entry za homepage
- Create: `src/app/globals.css` — globalni i responsive stilovi
- Create: `src/app/api/events/route.ts` — route handler za grid podatke

### Supabase i discovery domena

- Create: `supabase/migrations/20260320_000001_create_discovery_mvp.sql` — schema za `places`, `events`, `leaders`, `event_leaders`
- Create: `src/lib/supabase/server.ts` — server Supabase client
- Create: `src/lib/types/discovery.ts` — tipovi za payload, filtere i evente
- Create: `src/lib/discovery/weekend.ts` — izračun granica “ovaj vikend”
- Create: `src/lib/discovery/query-params.ts` — parsiranje URL/filter parametara
- Create: `src/lib/discovery/queries.ts` — query funkcije za dohvat događaja i detail podataka
- Create: `src/lib/discovery/load-initial-payload.ts` — server helper za inicijalni homepage payload

### Seedanje i AI ekstrakcija

- Create: `generated/discovery-seed.json` — AI-generirani seed artifact dobiven iz odobrenih HTML prototipa
- Create: `src/lib/discovery/seed-artifact.ts` — validacija i učitavanje generated seed artefakta
- Create: `scripts/seed-discovery-data.ts` — upisuje generated seed u Supabase

### UI komponente

- Create: `src/components/discovery/discovery-page-client.tsx` — client shell sa stateom filtera, paginacije, search panela i detaila
- Create: `src/components/discovery/hero.tsx` — hero i top-level kontrole
- Create: `src/components/discovery/search-panel.tsx` — inline search/filter panel
- Create: `src/components/discovery/events-grid.tsx` — grid i empty state
- Create: `src/components/discovery/event-card.tsx` — kartica događaja
- Create: `src/components/discovery/event-detail.tsx` — detail panel s thumbnail placeholderom i CTA gumbima
- Create: `src/components/discovery/pagination.tsx` — `Nazad`, `Vidi još`, indikator stranice

### Testovi

- Create: `tests/fixtures/seed-test-database.ts` — reproducibilno seedanje test baze za integration/e2e scenarije
- Create: `tests/integration/load-initial-payload.test.ts`
- Create: `tests/integration/discovery-queries.test.ts`
- Create: `tests/unit/discovery/weekend.test.ts`
- Create: `tests/unit/discovery/query-params.test.ts`
- Create: `tests/unit/discovery/seed-artifact.test.ts`
- Create: `tests/integration/api/events-route.test.ts`
- Create: `tests/components/discovery-page.test.tsx`
- Create: `tests/e2e/discovery-mvp.spec.ts`

## Arhitektonske odluke koje se ne smiju mijenjati tijekom implementacije

- `produkt_v2.html` je vizualni izvor istine za implementaciju
- `spec_v2.html` služi samo za razumijevanje logike i rasporeda
- `places` je zaseban entitet
- `events.place_id` referencira mjesto
- `events.start_date` i `events.end_date` služe za pravo filtriranje po vikendu
- `events.date_label` služi za prikaz
- `is_weekend` i `is_nearby` se ne spremaju u bazu
- `U blizini` u MVP-u uvijek pretpostavlja Zagreb
- detail ostaje na istoj stranici; nema detail rute
- desktop detail ide desno od grida; mobile detail ide ispod grida
- oba CTA gumba prikazuju samo: `Uskoro - radimo na projektu. Božiji blagoslov`

## AI seed workflow

- AI worker čita sljedeće izvore prije generiranja seed artefakta:
  - `docs/20260320_brainstorm/html/produkt_v2.html`
  - `docs/20260320_brainstorm/html/spec_v2.html`
  - `docs/20260320_brainstorm/docs/summary.md`
  - `docs/20260320_brainstorm/docs/roadmap.md`
  - `docs/20260320_brainstorm/docs/transcript.md`
- AI worker generira `generated/discovery-seed.json` kao normalizirani artifact koji sadrži `places`, `leaders`, `events` i `event_leaders`.
- Taj artifact se commit-a u repo i postaje ulaz za seed skriptu.
- Runtime aplikacija ne koristi AI; AI se koristi samo jednom za izradu početnog seed artefakta.
- Artifact koristi join-table model: veze između događaja i duhovnika zapisane su u `eventLeaders`, a ne kao ugniježđeni leader ID-jevi unutar eventa.

## Task 1: Scaffoldati projekt i testnu infrastrukturu

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `.env.example`
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `playwright.config.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Create: `tests/components/smoke.test.tsx`

- [ ] **Step 1: Napisati failing smoke test**

```tsx
import { render, screen } from '@testing-library/react'
import Page from '@/app/page'

it('renders app shell heading', async () => {
  render(await Page())
  expect(screen.getByText(/Duhovne obnove i hodočašća/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Pokrenuti test i potvrditi da pada**

Run: `npm test -- tests/components/smoke.test.tsx`
Expected: FAIL

- [ ] **Step 3: Postaviti minimalni Next.js app i test konfiguraciju**

```ts
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
})
```

```tsx
// src/app/page.tsx
export default function Page() {
  return <main><h1>Duhovne obnove i hodočašća</h1></main>
}
```

- [ ] **Step 4: Pokrenuti test i potvrditi da prolazi**

Run: `npm test -- tests/components/smoke.test.tsx`
Expected: PASS

- [ ] **Step 5: Snapshot progress**

```bash
git add package.json tsconfig.json next.config.ts .env.example vitest.config.ts playwright.config.ts tests/setup.ts src/app tests/components/smoke.test.tsx
git commit -m "chore: scaffold discovery mvp app and test setup"
```

## Task 2: Uvesti Supabase schemu

**Files:**
- Create: `supabase/migrations/20260320_000001_create_discovery_mvp.sql`
- Create: `tests/unit/discovery/schema-shape.test.ts`

- [ ] **Step 1: Napisati failing schema shape test**

```ts
import { readFileSync } from 'node:fs'

it('defines core discovery tables and required event columns', () => {
  const sql = readFileSync('supabase/migrations/20260320_000001_create_discovery_mvp.sql', 'utf8')
  expect(sql).toContain('create table places')
  expect(sql).toContain('create table events')
  expect(sql).toContain('create table leaders')
  expect(sql).toContain('create table event_leaders')
  expect(sql).toContain('place_id')
  expect(sql).toContain('start_date')
  expect(sql).toContain('date_label')
  expect(sql).toContain('leader_id')
})
```

- [ ] **Step 2: Pokrenuti test i potvrditi da pada ili da migration ne postoji**

Run: `npm test -- tests/unit/discovery/schema-shape.test.ts`
Expected: FAIL ili missing file

- [ ] **Step 3: Napisati migration**

```sql
create table places (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null,
  place_id uuid not null references places(id),
  venue text not null,
  start_date date not null,
  end_date date not null,
  date_label text not null,
  description text not null
);
```

- [ ] **Step 4: Pokrenuti test i provjeriti migraciju lokalno**

Run: `npm test -- tests/unit/discovery/schema-shape.test.ts`
Expected: PASS

Run: `supabase db reset`
Expected: migration prolazi

- [ ] **Step 5: Snapshot progress**

```bash
git add supabase/migrations/20260320_000001_create_discovery_mvp.sql tests/unit/discovery/schema-shape.test.ts
git commit -m "feat: add discovery mvp database schema"
```

## Task 3: Generirati i validirati AI seed artifact

**Files:**
- Create: `generated/discovery-seed.json`
- Create: `src/lib/discovery/seed-artifact.ts`
- Create: `tests/unit/discovery/seed-artifact.test.ts`

- [ ] **Step 1: Napisati failing test za shape generated seed artefakta**

```ts
import { loadSeedArtifact } from '@/lib/discovery/seed-artifact'

it('loads generated discovery seed with places, leaders and events', async () => {
  const seed = await loadSeedArtifact()
  expect(seed.places.length).toBeGreaterThan(0)
  expect(seed.events.length).toBeGreaterThan(0)
  expect(seed.leaders.length).toBeGreaterThan(0)
})
```

- [ ] **Step 2: Napisati failing test za dodatni događaj s dva duhovnika**

```ts
import { loadSeedArtifact } from '@/lib/discovery/seed-artifact'

it('contains at least one event linked to two leaders', async () => {
  const seed = await loadSeedArtifact()
  const counts = new Map<string, number>()
  seed.eventLeaders.forEach((link) => counts.set(link.eventId, (counts.get(link.eventId) ?? 0) + 1))
  expect([...counts.values()].some((count) => count === 2)).toBe(true)
})
```

- [ ] **Step 3: Pokrenuti testove i potvrditi da padaju**

Run: `npm test -- tests/unit/discovery/seed-artifact.test.ts`
Expected: FAIL

- [ ] **Step 4: AI-jem generirati `generated/discovery-seed.json` iz svih odobrenih izvora istine**

Ulaz:
- `docs/20260320_brainstorm/html/produkt_v2.html`
- `docs/20260320_brainstorm/html/spec_v2.html`
- `docs/20260320_brainstorm/docs/summary.md`
- `docs/20260320_brainstorm/docs/roadmap.md`
- `docs/20260320_brainstorm/docs/transcript.md`

Izlaz:

```json
{
  "places": [],
  "leaders": [],
  "events": [],
  "eventLeaders": []
}
```

Napomena:
- artifact mora sadržavati i jedan dodatni događaj s dva duhovnika
- artifact mora koristiti `place_id` reference, stvarne `start_date` / `end_date` vrijednosti i `date_label`
- artifact mora koristiti `eventLeaders` join-table niz za veze događaj-duhovnik

- [ ] **Step 5: Implementirati loader/validator za generated seed artifact**

```ts
export async function loadSeedArtifact() {
  // učitaj generated/discovery-seed.json
  // validiraj shape
  // vrati typed seed payload
}
```

- [ ] **Step 6: Pokrenuti testove i potvrditi da prolaze**

Run: `npm test -- tests/unit/discovery/seed-artifact.test.ts`
Expected: PASS

- [ ] **Step 7: Snapshot progress**

```bash
git add generated/discovery-seed.json src/lib/discovery/seed-artifact.ts tests/unit/discovery/seed-artifact.test.ts
git commit -m "feat: add ai-generated discovery seed artifact"
```

## Task 4: Napraviti seed upis u Supabase

**Files:**
- Create: `scripts/seed-discovery-data.ts`
- Modify: `package.json`
- Create: `tests/unit/discovery/seed-write.test.ts`

- [ ] **Step 1: Napisati failing test za seed writer**

```ts
it('writes places, leaders, events and event_leaders from generated artifact', async () => {
  const seed = await loadSeedArtifact()
  expect(seed.places.length).toBeGreaterThan(0)
  expect(seed.events.length).toBeGreaterThan(0)
  expect(seed.eventLeaders.length).toBeGreaterThan(0)
})

it('links at least one seeded event to two leaders after database write', async () => {
  const result = await seedDiscoveryData()
  expect(result.multiLeaderEventCount).toBeGreaterThanOrEqual(1)
  expect(result.insertedPlaces).toBeGreaterThan(0)
  expect(result.insertedLeaders).toBeGreaterThan(0)
  expect(result.insertedEvents).toBeGreaterThan(0)
})
```

- [ ] **Step 2: Pokrenuti test i potvrditi da pada**

Run: `npm test -- tests/unit/discovery/seed-write.test.ts`
Expected: FAIL

- [ ] **Step 3: Implementirati seed skriptu**

```ts
async function main() {
  // učitaj generated/discovery-seed.json
  // upiši places
  // upiši leaders
  // upiši events
  // upiši event_leaders
}

export async function seedDiscoveryData() {
  // upsertaj places -> leaders -> events -> event_leaders tim redom
  // vrati row count summary i multiLeaderEventCount radi test verifikacije
}
```

- [ ] **Step 4: Pokrenuti lokalni seed**

Run: `npm run seed`
Expected: seed upisan bez grešaka

- [ ] **Step 5: Pokrenuti test i potvrditi da prolazi**

Run: `npm test -- tests/unit/discovery/seed-write.test.ts`
Expected: PASS

- [ ] **Step 6: Snapshot progress**

```bash
git add scripts/seed-discovery-data.ts package.json tests/unit/discovery/seed-write.test.ts
git commit -m "feat: add discovery seed writer"
```

## Task 5: Implementirati helper logiku za filtere i inicijalni payload

**Files:**
- Create: `src/lib/types/discovery.ts`
- Create: `src/lib/discovery/weekend.ts`
- Create: `src/lib/discovery/query-params.ts`
- Create: `src/lib/discovery/load-initial-payload.ts`
- Create: `tests/fixtures/seed-test-database.ts`
- Create: `tests/integration/load-initial-payload.test.ts`
- Create: `tests/unit/discovery/weekend.test.ts`
- Create: `tests/unit/discovery/query-params.test.ts`

- [ ] **Step 1: Napisati failing test za granice "ovog vikenda"**

```ts
import { getWeekendRange } from '@/lib/discovery/weekend'

it('returns saturday and sunday boundaries', () => {
  const range = getWeekendRange(new Date('2026-03-20T12:00:00Z'))
  expect(range.start).toBe('2026-03-21')
  expect(range.end).toBe('2026-03-22')
})
```

- [ ] **Step 2: Napisati failing test za parsiranje filter parametara**

```ts
import { parseDiscoveryParams } from '@/lib/discovery/query-params'

it('parses type, multiple leaders, one place and page', () => {
  const parsed = parseDiscoveryParams(new URLSearchParams('type=Seminar&leaders=leader-1,leader-2&place=zagreb&page=2&weekend=true'))
  expect(parsed.type).toBe('Seminar')
  expect(parsed.leaders).toEqual(['leader-1', 'leader-2'])
  expect(parsed.place).toBe('zagreb')
  expect(parsed.weekend).toBe(true)
})
```

- [ ] **Step 3: Pokrenuti testove i potvrditi da padaju**

Run: `npm test -- tests/unit/discovery/weekend.test.ts tests/unit/discovery/query-params.test.ts`
Expected: FAIL

- [ ] **Step 4: Implementirati helper logiku**

```ts
export function getWeekendRange(now: Date) {
  // vrati ISO raspon subota-nedjelja
}

export function parseDiscoveryParams(params: URLSearchParams) {
  return {
    type: null,
    leaders: [], // leader IDs
    place: 'all',
    weekend: false,
    nearby: false,
    page: 1,
  }
}

export async function loadInitialDiscoveryPayload() {
  // dohvatiti prvu stranicu iz baze bez aktivnih filtera
  // vratiti initial events, pagination meta i filter option datasets (types, leaders, places)
}
```

- [ ] **Step 4A: Dodati reproducibilno test seedanje baze**

```ts
export async function seedTestDatabase() {
  // reset tablica
  // pokreni seedDiscoveryData()
}
```

- [ ] **Step 4B: Napisati failing integration test za DB-backed initial payload**

```ts
it('loads first homepage payload from seeded database records', async () => {
  await seedTestDatabase()
  const payload = await loadInitialDiscoveryPayload()
  expect(payload.items.length).toBeGreaterThan(0)
  expect(payload.filterOptions.places.length).toBeGreaterThan(0)
})
```

- [ ] **Step 5: Pokrenuti testove i potvrditi da prolaze**

Run: `npm test -- tests/unit/discovery/weekend.test.ts tests/unit/discovery/query-params.test.ts tests/integration/load-initial-payload.test.ts`
Expected: PASS

- [ ] **Step 6: Snapshot progress**

```bash
git add src/lib/types/discovery.ts src/lib/discovery/weekend.ts src/lib/discovery/query-params.ts src/lib/discovery/load-initial-payload.ts tests/fixtures/seed-test-database.ts tests/integration/load-initial-payload.test.ts tests/unit/discovery/weekend.test.ts tests/unit/discovery/query-params.test.ts
git commit -m "feat: add discovery filter helpers"
```

## Task 6: Implementirati query layer

**Files:**
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/discovery/queries.ts`
- Create: `tests/integration/discovery-queries.test.ts`
- Modify: `tests/fixtures/seed-test-database.ts`

- [ ] **Step 1: Napisati failing integration test za query filtriranje i paginaciju**

```ts
it('returns page payload filtered by weekend and place', async () => {
  const payload = await fetchDiscoveryEvents({ weekend: true, nearby: false, place: 'zagreb', leaders: [], type: null, page: 1 })
  expect(payload.page).toBe(1)
  expect(Array.isArray(payload.items)).toBe(true)
})
```

- [ ] **Step 2: Napisati failing integration test za oba quick filtera zajedno**

```ts
it('supports weekend and nearby filters at the same time', async () => {
  const payload = await fetchDiscoveryEvents({ weekend: true, nearby: true, place: 'all', leaders: [], type: null, page: 1 })
  expect(payload.items).toBeDefined()
})
```

- [ ] **Step 3: Pokrenuti testove i potvrditi da padaju**

Run: `npm test -- tests/integration/discovery-queries.test.ts`
Expected: FAIL

- [ ] **Step 4: Implementirati query layer**

```ts
export async function fetchDiscoveryEvents(filters: DiscoveryFilters) {
  // join events -> places
  // join event_leaders -> leaders
  // filtriraj type, leaders, place
  // weekend = getWeekendRange(now)
  // nearby = pretpostavka place = zagreb
  // page size = 9
  // vrati detail-ready polja: type, title, leaders, dateLabel, placeName, venue, description
}
```

Return contract:
- `items`: grid i detail-ready događaji
- `page`: trenutna stranica
- `pageCount`: ukupan broj stranica
- `total`: ukupan broj rezultata
- `filterOptions`: `types`, `leaders`, `places` iz seedanih DB podataka

- [ ] **Step 5: Pokrenuti integration testove i potvrditi da prolaze**

Run: `npm test -- tests/integration/discovery-queries.test.ts`
Expected: PASS


- [ ] **Step 6: Snapshot progress**

```bash
git add src/lib/supabase/server.ts src/lib/discovery/queries.ts tests/integration/discovery-queries.test.ts tests/fixtures/seed-test-database.ts
git commit -m "feat: add discovery query layer"
```

## Task 7: Implementirati API route

**Files:**
- Create: `src/app/api/events/route.ts`
- Modify: `tests/integration/api/events-route.test.ts`

- [ ] **Step 1: Napisati failing test za route handler output**

```ts
it('returns json payload from /api/events', async () => {
  const response = await GET(new Request('http://localhost/api/events?page=1'))
  const json = await response.json()
  expect(json.items).toBeDefined()
  expect(json.page).toBe(1)
})
```

- [ ] **Step 2: Pokrenuti test i potvrditi da pada**

Run: `npm test -- tests/integration/api/events-route.test.ts`
Expected: FAIL

- [ ] **Step 3: Implementirati route handler**

```ts
export async function GET(request: Request) {
  const filters = parseDiscoveryParams(new URL(request.url).searchParams)
  const payload = await fetchDiscoveryEvents(filters)
  return Response.json(payload)
}
```

- [ ] **Step 4: Pokrenuti test i potvrditi da prolazi**

Run: `npm test -- tests/integration/api/events-route.test.ts`
Expected: PASS

- [ ] **Step 5: Ručno provjeriti API output**

Run: `npm run dev`
Expected: `/api/events?page=1` vraća `items`, `page`, `pageCount`, `total`

- [ ] **Step 6: Snapshot progress**

```bash
git add src/app/api/events/route.ts tests/integration/api/events-route.test.ts
git commit -m "feat: add discovery events api route"
```

## Task 8: Izgraditi homepage shell, hero copy i search panel toggle

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`
- Create: `src/components/discovery/discovery-page-client.tsx`
- Create: `src/components/discovery/hero.tsx`
- Create: `src/components/discovery/search-panel.tsx`
- Modify: `tests/components/discovery-page.test.tsx`

- [ ] **Step 1: Napisati failing komponentni test za hero copy i početno stanje**

```tsx
it('renders product hero copy and keeps search panel closed by default', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  expect(screen.getByText('Što ima za tebe, za tvoj duhovni rast')).toBeInTheDocument()
  expect(screen.getByText('Ovaj vikend')).toBeInTheDocument()
  expect(screen.queryByText('Kategorije')).not.toBeInTheDocument()
})
```

- [ ] **Step 2: Napisati failing test za toggle `Pretraži` i inicijalni DB-backed render**

```tsx
it('opens search panel on trigger click and shows seeded events on first render', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByRole('button', { name: 'Pretraži' }))
  expect(screen.getByText('Kategorije')).toBeInTheDocument()
  expect(screen.getAllByRole('button', { name: 'Detalji' }).length).toBeGreaterThan(0)
})

it('renders public homepage without login controls', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  expect(screen.queryByText(/Prijava|Login/i)).not.toBeInTheDocument()
})

it('renders filter option datasets from payload, not hardcoded arrays', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByRole('button', { name: 'Pretraži' }))
  expect(screen.getByText('Kategorije')).toBeInTheDocument()
})
```

- [ ] **Step 3: Pokrenuti testove i potvrditi da padaju**

Run: `npm test -- tests/components/discovery-page.test.tsx`
Expected: FAIL

- [ ] **Step 4: Implementirati SSR homepage učitavanje iz baze i panel toggle**

```tsx
export default async function Page() {
  const initialData = await loadInitialDiscoveryPayload()
  return <DiscoveryPageClient initialData={initialData} />
}
```

- [ ] **Step 5: Pokrenuti testove i potvrditi da prolaze**

Run: `npm test -- tests/components/discovery-page.test.tsx`
Expected: PASS

- [ ] **Step 6: Snapshot progress**

```bash
git add src/app/page.tsx src/app/globals.css src/components/discovery/discovery-page-client.tsx src/components/discovery/hero.tsx src/components/discovery/search-panel.tsx tests/components/discovery-page.test.tsx
git commit -m "feat: add db-backed homepage shell hero and search toggle"
```

## Task 9: Implementirati client fetch i filter UI semantiku

**Files:**
- Modify: `src/components/discovery/discovery-page-client.tsx`
- Modify: `tests/components/discovery-page.test.tsx`

- [ ] **Step 1: Napisati failing test za category single-select**

```tsx
it('allows only one active category at a time', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByRole('button', { name: 'Pretraži' }))
  await user.click(screen.getByText('Seminar'))
  await user.click(screen.getByText('Hodočašće'))
  expect(screen.getByText('Hodočašće')).toHaveAttribute('data-selected', 'true')
})
```

- [ ] **Step 2: Napisati failing test za category reset, leader reset i `Sve` reset**

```tsx
it('clears filters on repeated category click, repeated leader click and selecting Sve', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByRole('button', { name: 'Pretraži' }))
  await user.click(screen.getByText('Seminar'))
  await user.click(screen.getByText('Seminar'))
  await user.click(screen.getByText('fra Ivan Matić'))
  await user.click(screen.getByText('fra Ivan Matić'))
  await user.click(screen.getByText('Zagreb'))
  await user.click(screen.getByText('Sve'))
  expect(screen.getByText('Sve')).toHaveAttribute('data-selected', 'true')
})
```

- [ ] **Step 3: Napisati failing test za leader multi-select i place single-select sa `Sve`**

```tsx
it('allows multiple leaders and one place selection', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByRole('button', { name: 'Pretraži' }))
  await user.click(screen.getByText('fra Ivan Matić'))
  await user.click(screen.getByText('p. Ike Mandurić'))
  await user.click(screen.getByText('Zagreb'))
  expect(screen.getByText('Zagreb')).toHaveAttribute('data-selected', 'true')
})
```

- [ ] **Step 4: Napisati failing test za client fetch na promjenu filtera**

```tsx
it('calls /api/events when quick filters or pagination change', async () => {
  const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(mockResponse as any)
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByText('Ovaj vikend'))
  expect(fetchSpy).toHaveBeenCalled()
})
```

- [ ] **Step 5: Napisati failing test za client fetch i reset stranice na promjenu filtera**

```tsx
it('resets pagination to page 1 and refetches results after filter change', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByRole('button', { name: 'Pretraži' }))
  await user.click(screen.getByText('Seminar'))
  expect(global.fetch).toHaveBeenCalled()
})
```

- [ ] **Step 6: Pokrenuti testove i potvrditi da padaju**

Run: `npm test -- tests/components/discovery-page.test.tsx`
Expected: FAIL

- [ ] **Step 7: Implementirati client fetch i filter semantiku**

```tsx
// category = single select
// leaders = multi select
// place = single select with `Sve`
// filter changes reset page = 1
// filter/pagination changes -> fetch('/api/events?...')
// filter optioni (types, leaders, places) dolaze iz initial payload / API podataka, ne iz hardcoded front arrays
```

- [ ] **Step 8: Pokrenuti testove i potvrditi da prolaze**

Run: `npm test -- tests/components/discovery-page.test.tsx`
Expected: PASS

- [ ] **Step 9: Snapshot progress**

```bash
git add src/components/discovery/discovery-page-client.tsx tests/components/discovery-page.test.tsx
git commit -m "feat: add db-backed filter semantics and client fetch"
```

## Task 10: Implementirati grid, empty state, pagination i mobile layout

**Files:**
- Create: `src/components/discovery/events-grid.tsx`
- Create: `src/components/discovery/event-card.tsx`
- Modify: `src/components/discovery/pagination.tsx`
- Modify: `src/app/globals.css`
- Modify: `tests/components/discovery-page.test.tsx`
- Create: `tests/e2e/discovery-mvp.spec.ts`

- [ ] **Step 1: Napisati failing test za grid card sadržaj, empty state i paginacijska rubna stanja**

```tsx
it('renders grid cards with required summary fields and full page indicator', () => {
  render(<DiscoveryPageClient initialData={mockPayloadMany} />)
  expect(screen.getAllByRole('button', { name: 'Detalji' }).length).toBeLessThanOrEqual(9)
  expect(screen.getByText(/Stranica 1 \/ /i)).toBeInTheDocument()
  expect(screen.getByText(/Zagreb|Međugorje/i)).toBeInTheDocument()
})

it('renders empty state when no results match filters', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getByRole('button', { name: 'Pretraži' }))
  await user.click(screen.getByText('Tribina'))
  expect(screen.getByText(/Nema događaja/i)).toBeInTheDocument()
})

it('does not imply extra pages when only one page exists', () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  expect(screen.getByText(/Stranica 1 \/ 1/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Napisati failing e2e provjeru za mobile 2-column grid**

```ts
test('mobile viewport keeps two-column grid', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const cards = page.locator('[data-testid="event-card"]')
  const first = await cards.nth(0).boundingBox()
  const second = await cards.nth(1).boundingBox()
  const third = await cards.nth(2).boundingBox()
  expect(first?.y).toBe(second?.y)
  expect(third && first && third.y).toBeGreaterThan(first.y)
})
```

Napomena:
- `src/components/discovery/event-card.tsx` mora izložiti `data-testid="event-card"`
- `src/components/discovery/events-grid.tsx` mora izložiti `data-testid="events-grid"`

- [ ] **Step 3: Pokrenuti testove i potvrditi da padaju**

Run: `npm test -- tests/components/discovery-page.test.tsx && npm run test:e2e`
Expected: FAIL

- [ ] **Step 4: Implementirati rubna stanja paginacije i mobile grid pravila**

Responsibility:
- `src/components/discovery/pagination.tsx` upravlja vidljivošću/disabled stanjem `Nazad` i `Vidi još`
- `src/app/globals.css` definira 3-column desktop i 2-column mobile grid

- [ ] **Step 5: Pokrenuti testove i potvrditi da prolaze**

Run: `npm test -- tests/components/discovery-page.test.tsx && npm run test:e2e`
Expected: PASS

- [ ] **Step 6: Snapshot progress**

```bash
git add src/components/discovery/pagination.tsx src/app/globals.css tests/components/discovery-page.test.tsx tests/e2e/discovery-mvp.spec.ts
git commit -m "feat: add pagination edge states and mobile grid layout"
```

## Task 11: Implementirati same-page detail, thumbnail i oba CTA placeholdera

**Files:**
- Modify: `src/components/discovery/discovery-page-client.tsx`
- Create: `src/components/discovery/event-detail.tsx`
- Modify: `src/app/globals.css`
- Modify: `tests/components/discovery-page.test.tsx`

- [ ] **Step 1: Napisati failing test za same-page detail i thumbnail placeholder**

```tsx
it('opens detail in place and shows a visual placeholder thumbnail', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getAllByRole('button', { name: 'Detalji' })[0])
  expect(screen.getByTestId('event-detail-thumbnail')).toBeInTheDocument()
})
```

- [ ] **Step 2: Napisati failing test za puni detail sadržaj**

```tsx
it('renders type, leaders, date, place, venue and description in detail', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getAllByRole('button', { name: 'Detalji' })[0])
  expect(screen.getByText(/Duhovna obnova|Hodočašće/i)).toBeInTheDocument()
  expect(screen.getByText(/fra|don|p\./i)).toBeInTheDocument()
  expect(screen.getByText(/Zagreb|Međugorje/i)).toBeInTheDocument()
})
```

- [ ] **Step 3: Napisati failing test za oba CTA gumba**

```tsx
it('shows the same placeholder message for both CTA buttons without navigation', async () => {
  render(<DiscoveryPageClient initialData={mockPayload} />)
  await user.click(screen.getAllByRole('button', { name: 'Detalji' })[0])
  await user.click(screen.getByRole('button', { name: 'Polasci i dolasci' }))
  expect(screen.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Obavijestite me' }))
  expect(screen.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()
})
```

- [ ] **Step 4: Pokrenuti testove i potvrditi da padaju**

Run: `npm test -- tests/components/discovery-page.test.tsx`
Expected: FAIL

- [ ] **Step 5: Implementirati detail komponentu i layout odgovornost**

```tsx
export function EventDetail({ event, placeholderMessage }: Props) {
  return (
    <aside>
      <div data-testid="event-detail-thumbnail" />
      <div>{event.type}</div>
      <h2>{event.title}</h2>
      <div>{event.leaders.join(', ')}</div>
      <div>{event.dateLabel}</div>
      <div>{event.placeName}</div>
      <div>{event.venue}</div>
      <p>{event.description}</p>
      <button>Polasci i dolasci</button>
      <button>Obavijestite me</button>
    </aside>
  )
}
```

- [ ] **Step 6: Dodati responsive layout pravila za detail placement**

Responsibility:
- `src/app/globals.css` definira desktop i mobile grid/detail raspored
- `src/components/discovery/discovery-page-client.tsx` definira strukturni raspored komponenti
- `src/components/discovery/event-detail.tsx` posjeduje render detail sadržaja i placeholder poruku za oba CTA gumba

- [ ] **Step 7: Pokrenuti testove i potvrditi da prolaze**

Run: `npm test -- tests/components/discovery-page.test.tsx`
Expected: PASS

- [ ] **Step 8: Dodati i pokrenuti e2e osnovnog toka**

```ts
test('visitor can open detail and both CTA buttons show the placeholder message', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Detalji' }).first().click()
  await page.getByRole('button', { name: 'Polasci i dolasci' }).click()
  await expect(page.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()
  await page.getByRole('button', { name: 'Obavijestite me' }).click()
  await expect(page.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()
})
```

Run: `npm run test:e2e`
Expected: PASS

- [ ] **Step 9: Snapshot progress**

```bash
git add src/components/discovery/discovery-page-client.tsx src/components/discovery/event-detail.tsx src/app/globals.css tests/components/discovery-page.test.tsx tests/e2e/discovery-mvp.spec.ts
git commit -m "feat: add same-page detail and placeholder ctas"
```

## Test data responsibility

- `tests/fixtures/seed-test-database.ts` priprema reproducibilno seedano stanje baze za integration i e2e testove.
- Svi integration i e2e testovi koji ovise o bazi moraju koristiti taj helper umjesto ručnih lokalnih pretpostavki.

## Task 12: Završna verifikacija MVP-a

**Files:**
- Verify only: cijeli workspace

- [ ] **Step 1: Pokrenuti sve unit, integration i komponentne testove**

Run: `npm test`
Expected: svi testovi prolaze

- [ ] **Step 2: Pokrenuti build**

Run: `npm run build`
Expected: Next.js build prolazi bez greške

- [ ] **Step 3: Pokrenuti e2e**

Run: `npm run test:e2e`
Expected: osnovni discovery tok prolazi

- [ ] **Step 4: Ručno provjeriti ključne acceptance kriterije iz speca**

Provjeri:
- quick filteri nisu aktivni po defaultu
- `Pretraži` otvara i zatvara panel
- kategorije su single-select
- duhovnici su multi-select
- mjesto je single-select s `Sve`
- `Ovaj vikend` koristi stvarne datume iz baze
- `U blizini` pretpostavlja Zagreb
- page size je 9 na desktopu
- detail je desno na desktopu i ispod na mobitelu
- oba CTA-a prikazuju točnu poruku placeholdera

- [ ] **Step 5: Snapshot progress**

```bash
git add .
git commit -m "feat: deliver discovery mvp"
```

## Napomene za izvođenje

- Ne uvoditi login, admin panel ili supply-side flow u ovoj iteraciji.
- Ne uvoditi posebni `calendar` entitet.
- Ne spremati `is_weekend` ili `is_nearby` u bazu.
- Ne uvoditi detail route.
- Ako HTML prototip sadrži display-only datum, seed normalizacija ga mora mapirati na stvarne `start_date` / `end_date` vrijednosti koje omogućuju filtriranje.
- AI ekstrakcija je jednokratna izrada seed artefakta iz odobrenih HTML prototipa; runtime aplikacija ne koristi AI.
