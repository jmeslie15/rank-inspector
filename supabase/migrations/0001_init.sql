-- Rank Inspector schema (spec §5.2)

create table if not exists puzzles (
  puzzle_id     int primary key,
  puzzle_date   date unique not null,
  games         jsonb not null   -- answers: [{gameKey, tier, tierName, division, superRegion, platform, medianTierIdx}]
);

create table if not exists guesses (
  id             bigint generated always as identity primary key,
  puzzle_id      int not null,
  game_key       text not null,
  guessed_tier   smallint not null check (guessed_tier between 0 and 9),
  guessed_region text not null,
  created_at     timestamptz default now(),
  client_id      uuid            -- random per-browser id; no auth, no PII
);

create index if not exists guesses_puzzle_game_idx on guesses (puzzle_id, game_key);
create unique index if not exists guesses_dedupe_idx
  on guesses (client_id, puzzle_id, game_key)
  where client_id is not null;

-- Lock the tables down: only the service role (pipeline) and the edge
-- function (service key) touch them. Anonymous users go through the function.
alter table puzzles enable row level security;
alter table guesses enable row level security;
