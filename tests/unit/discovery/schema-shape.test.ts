import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

function getCreateTableBlock(sql: string, tableName: string) {
  const pattern = new RegExp(`create table ${tableName} \\(([\\s\\S]*?)\\n\\);`, 'i')
  const match = sql.match(pattern)

  expect(match, `missing create table block for ${tableName}`).not.toBeNull()

  return match![1]
}

it('defines core discovery tables and required event columns', () => {
  const testDir = dirname(fileURLToPath(import.meta.url))
  const migrationPath = resolve(
    testDir,
    '../../../supabase/migrations/20260320_000001_create_discovery_mvp.sql'
  )
  const sql = readFileSync(migrationPath, 'utf8')
  const placesBlock = getCreateTableBlock(sql, 'places')
  const eventsBlock = getCreateTableBlock(sql, 'events')
  const leadersBlock = getCreateTableBlock(sql, 'leaders')
  const eventLeadersBlock = getCreateTableBlock(sql, 'event_leaders')

  expect(placesBlock).toMatch(/name text not null unique/i)
  expect(placesBlock).toMatch(/slug text not null unique/i)

  expect(eventsBlock).toMatch(/place_id uuid not null references places\(id\)/i)
  expect(eventsBlock).toMatch(/title text not null/i)
  expect(eventsBlock).toMatch(/type text not null/i)
  expect(eventsBlock).toMatch(/venue text not null/i)
  expect(eventsBlock).toMatch(/start_date date not null/i)
  expect(eventsBlock).toMatch(/end_date date not null/i)
  expect(eventsBlock).toMatch(/date_label text not null/i)
  expect(eventsBlock).toMatch(/description text not null/i)
  expect(eventsBlock).toMatch(/check \(end_date >= start_date\)/i)
  expect(eventsBlock).not.toMatch(/is_weekend/i)
  expect(eventsBlock).not.toMatch(/is_nearby/i)

  expect(leadersBlock).toMatch(/name text not null unique/i)
  expect(leadersBlock).not.toMatch(/slug text/i)

  expect(eventLeadersBlock).toMatch(/event_id uuid not null references events\(id\)/i)
  expect(eventLeadersBlock).toMatch(/leader_id uuid not null references leaders\(id\)/i)
  expect(eventLeadersBlock).toMatch(/primary key \(event_id, leader_id\)/i)

  expect(sql).toMatch(/create index .* on events \(place_id\)/i)
  expect(sql).toMatch(/create index .* on event_leaders \(leader_id\)/i)
  expect(sql).toMatch(/create index .* on event_leaders \(event_id\)/i)
})
