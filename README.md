# 🕵️ Rank Inspector

A daily "guess the rank" game for League of Legends. Inspect the anonymized
scoreboards of **5 real ranked games**, guess each one's **rank tier** and
**region**, and share your emoji verdict. The daily set is chosen by a
**Deception Engine** that deliberately picks games whose stats mislead.

Runs on **$0/month**: static frontend + GitHub Actions cron + Supabase free tier.

## Architecture

```
┌────────────────────────── GitHub Actions (cron) ──────────────────────────┐
│  weekly: harvest_baselines.py ──► data/baselines.json                     │
│  daily 00:30 UTC: build_daily.py                                          │
│    Riot API ─► candidates ─► features ─► deception scoring ─► pick 5      │
│    ├─► puzzles table (Supabase)  [answers live ONLY here]                 │
│    └─► public-data/daily/YYYY-MM-DD.json  [public: stats, no answers]     │
└───────────────────────────────────────────────────────────────────────────┘
┌── Frontend (Cloudflare Pages, static) ───────────┐   ┌── Supabase ────────┐
│  React + Vite + TS + Tailwind + Framer Motion    │   │ Postgres + Edge Fn │
│  fetch daily JSON ─► play ─► POST guess ─────────┼──►│ submit-guess:      │
│  ◄── answer + points + community distribution ───┼───│ score + aggregate  │
└──────────────────────────────────────────────────┘   └────────────────────┘
```

Answers never ship in the static JSON — the client learns them one guess at a
time from the edge function, which also stores every (anonymous) guess. That's
the community flywheel: "34% of inspectors got this exact."

## The Deception Engine

For each candidate match we compute a feature vector (kills/min, carry CS/min,
vision/min, kill-participation spread, early deaths, gold swing at 14, …) and
compare it against per-tier baselines harvested weekly. A game whose features
z-score closer to a *different* tier than its own scores high on deception.
The daily 5 are composed deterministically from the date: 5 distinct tiers,
≥3 regions, no duplicate headline champion, paced easy → expert.

```
pipeline/features.py    §feature extraction (match + timeline)
pipeline/deception.py   §pseudo-likelihood scoring + set composition
pipeline/build_daily.py §the daily cron entrypoint (--report prints why each
                         game was chosen)
```

## Repo layout

```
pipeline/        Python 3.11 · httpx · pydantic — harvest, score, publish
web/             Vite + React + TS + Tailwind + Framer Motion + Zustand
supabase/        migrations + submit-guess edge function
data/            baselines.json (committed weekly by CI)
public-data/     daily public puzzles (committed daily by CI; answers gitignored)
.github/         daily / weekly / ci-and-deploy workflows
```

## Local development

```bash
# pipeline
cd pipeline
python3.11 -m venv .venv && .venv/bin/pip install httpx pydantic pytest
.venv/bin/pytest                              # no network needed
export RIOT_API_KEY=RGAPI-...                 # dev key from developer.riotgames.com
.venv/bin/python harvest_baselines.py --platforms KR,SG2
.venv/bin/python build_daily.py --report
.venv/bin/python make_mock_daily.py           # or: synthetic data, no API key

# web (Node 18+)
cd web
npm install
cp ../public-data/daily/*.json public/daily/  # answers file enables local mode
npm run dev
```

Without `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` the client runs in
**local mode**: answers are read from the co-published answers file and scored
client-side. Set both env vars to switch to the edge function.

## Deploying

1. **Riot production key** — register the app at
   [developer.riotgames.com](https://developer.riotgames.com) (dev keys expire
   every 24h; apply early, approval takes days–weeks).
2. **Supabase** — create a project, run `supabase/migrations/0001_init.sql`,
   deploy `supabase/functions/submit-guess`.
3. **GitHub secrets** — `RIOT_API_KEY`, `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY`.
4. **Cloudflare Pages** — connect the repo, build command
   `npm run build` in `web/`, output `web/dist` (CI copies the daily JSON in
   before building).

---

*Rank Inspector isn't endorsed by Riot Games and doesn't reflect the views or
opinions of Riot Games or anyone officially involved in producing or managing
Riot Games properties.*
