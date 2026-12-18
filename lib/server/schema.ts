export const SCHEMA = [
  `create table if not exists rooms (
    id text primary key,
    host_hash text not null,
    promised boolean not null,
    registered boolean not null,
    pledge jsonb not null,
    started_at double precision,
    game integer not null default 1,
    again boolean not null default false,
    history jsonb not null default '[]',
    updated_at timestamptz not null default now()
  )`,
  // 응원 팀만 필수. 나머지 프로필은 본인이 적은 경우에만 값이 있다
  `create table if not exists fans (
    id text primary key,
    key_hash text not null,
    team text not null,
    look jsonb not null,
    name text,
    gender text,
    line text,
    temp double precision not null,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists entries (
    room_id text not null references rooms(id) on delete cascade,
    game integer not null,
    fan_id text not null references fans(id) on delete cascade,
    shop text not null,
    status text not null check (status in ('joined', 'confirmed', 'visited', 'noshow')),
    joined_at timestamptz not null default now(),
    confirmed_at timestamptz,
    visited_at timestamptz,
    primary key (room_id, game, fan_id, shop)
  )`,
  `create index if not exists entries_fan on entries (fan_id)`,
  `create index if not exists rooms_updated on rooms (updated_at)`,
];
