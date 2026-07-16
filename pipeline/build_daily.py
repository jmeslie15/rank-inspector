"""Daily puzzle build: pull fresh candidates, score deception, compose the set
of 5, and publish artifacts (spec §3.4, §4).

Usage:
  python build_daily.py --date 2026-07-16 --platforms KR,SG2,EUW1 \
      --players-per-tier 1 --matches-per-player 2 [--report] [--no-timeline] \
      [--resolve-median] [--candidates-file cached.json]
"""
from __future__ import annotations

import argparse
import json
import logging
import os
from datetime import date as date_cls
from datetime import datetime, timezone
from pathlib import Path

from constants import SUPER_REGION_LABELS, TIER_NAMES, TIERS
from deception import compose_daily, headline_champion, score_candidates
from features import extract_features, is_valid_match
from models import AnswerFile, Candidate, PublicPuzzle
from publish import build_public_game, make_answer, upsert_supabase, write_artifacts
from riot.client import RiotClient
from sampling import collect_matches, resolve_median_tier

ROOT = Path(__file__).resolve().parents[1]
LAUNCH_DATE = date_cls(2026, 6, 5)  # puzzle #1


def puzzle_id_for(d: date_cls) -> int:
    return (d - LAUNCH_DATE).days + 1


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", default=datetime.now(timezone.utc).date().isoformat())
    ap.add_argument("--platforms", default="KR,EUW1,NA1,SG2,BR1,JP1")
    ap.add_argument("--tiers", default=",".join(TIERS))
    ap.add_argument("--players-per-tier", type=int, default=1)
    ap.add_argument("--matches-per-player", type=int, default=2)
    ap.add_argument("--baselines", default=str(ROOT / "data" / "baselines.json"))
    ap.add_argument("--no-timeline", action="store_true")
    ap.add_argument("--resolve-median", action="store_true",
                    help="look up all 10 participants' ranks for the 5 finalists (10 calls/game)")
    ap.add_argument("--report", action="store_true")
    args = ap.parse_args()

    api_key = os.environ.get("RIOT_API_KEY")
    if not api_key:
        raise SystemExit("RIOT_API_KEY not set")
    client = RiotClient(api_key)
    baselines = json.loads(Path(args.baselines).read_text())

    # 1. Pull candidates
    tiers = [t.strip().upper() for t in args.tiers.split(",") if t.strip()]
    seen: set[str] = set()
    records = []
    for platform in [p.strip().upper() for p in args.platforms.split(",")]:
        records += collect_matches(
            client, platform, tiers,
            args.players_per_tier, args.matches_per_player,
            seen, with_timeline=not args.no_timeline,
        )
    logging.info("pulled %d raw candidates (%d API calls)", len(records), client.requests_made)

    # 2. Filter + features (spec §3.4.1)
    records = [r for r in records if is_valid_match(r["match"])]
    patches = {}
    for r in records:
        v = r["match"]["info"].get("gameVersion", "")
        patches[".".join(v.split(".")[:2])] = patches.get(".".join(v.split(".")[:2]), 0) + 1
    allowed_patches = set(sorted(patches, key=patches.get, reverse=True)[:2])
    records = [
        r for r in records
        if ".".join(r["match"]["info"].get("gameVersion", "").split(".")[:2]) in allowed_patches
    ]

    by_id = {r["match_id"]: r for r in records}
    candidates = [
        Candidate(
            match_id=r["match_id"],
            platform=r["platform"],
            super_region=r["super_region"],
            routing=r["routing"],
            tier_idx=r["tier_idx"],
            division=r["division"],
            features=extract_features(r["match"], r["timeline"]),
        )
        for r in records
    ]
    if len(candidates) < 8:
        raise SystemExit(f"only {len(candidates)} valid candidates — increase sampling")

    # 3. Deception scoring + composition
    score_candidates(candidates, baselines)
    champs = {c.match_id: headline_champion(by_id[c.match_id]["match"]) for c in candidates}
    chosen = compose_daily(candidates, args.date, champs)

    # 4. Optionally refine tier answers via 10-player median (spec §2.2)
    for c in chosen:
        if args.resolve_median:
            median = resolve_median_tier(client, c.platform, by_id[c.match_id]["match"])
            if median is not None and median != c.tier_idx:
                c.tier_idx = median
                c.division = ""

    # 5. Publish
    pid = puzzle_id_for(date_cls.fromisoformat(args.date))
    games, answers = [], []
    for i, c in enumerate(chosen, start=1):
        key = f"{pid}-{i}"
        rec = by_id[c.match_id]
        games.append(build_public_game(rec["match"], rec["timeline"], key))
        answers.append(make_answer(key, c.tier_idx, c.division, c.super_region, c.platform))

    puzzle = PublicPuzzle(puzzleId=pid, date=args.date, games=games)
    answer_file = AnswerFile(puzzleId=pid, date=args.date, answers=answers)
    public_path, answers_path = write_artifacts(puzzle, answer_file)
    pushed = upsert_supabase(answer_file)

    print(f"puzzle #{pid} for {args.date}")
    print(f"  public:  {public_path}")
    print(f"  answers: {answers_path}" + (" (also upserted to Supabase)" if pushed else ""))

    if args.report:
        print("\n=== deception report ===")
        for i, c in enumerate(chosen, start=1):
            print(
                f"game {i}: {TIER_NAMES[c.tier_idx]} {c.division} "
                f"@ {SUPER_REGION_LABELS[c.super_region]} ({c.platform})  "
                f"deception={c.deception_score:.2f} (rank {c.deception_rank}) "
                f"region_ambig={c.region_ambiguity:.2f} difficulty={c.difficulty:.2f} "
                f"headline={champs[c.match_id]}"
            )
        print(f"\nAPI calls: {client.requests_made}, cache hits: {client.cache_hits}")


if __name__ == "__main__":
    main()
