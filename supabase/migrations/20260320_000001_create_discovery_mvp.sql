create extension if not exists pgcrypto;

create table places (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null,
  place_id uuid not null references places(id) on delete restrict,
  venue text not null,
  start_date date not null,
  end_date date not null,
  date_label text not null,
  description text not null,
  check (end_date >= start_date)
);

create table leaders (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table event_leaders (
  event_id uuid not null references events(id) on delete cascade,
  leader_id uuid not null references leaders(id) on delete cascade,
  primary key (event_id, leader_id)
);

create index events_place_id_idx on events (place_id);
create index event_leaders_event_id_idx on event_leaders (event_id);
create index event_leaders_leader_id_idx on event_leaders (leader_id);
