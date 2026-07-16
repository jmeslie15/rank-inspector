"""Weekly baseline harvest: sample matches per tier per super-region and write
per-tier / per-region feature distributions to data/baselines.json (spec §3.1).

Usage:
  python harvest_baselines.py --platforms KR,SG2 --players-per-tier 3 \
      --matches-per-player 2 [--no-timeline] [--out ../data/baselines.json]
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import statistics
from pathlib import Path

from constants import FEATURES, TIERS
from features import extract_features, is_valid_match
from riot.client import RiotClient
from sampling import collect_matches

ROOT = Path(__file__).resolve().parents[1]


def aggregate(records: list[dict]) -> dict:
    """records: {tier_idx, super_region, features} -> baselines dict."""
    by_tier: dict[int, list[dict]] = {}
    by_region: dict[str, list[dict]] = {}
    for r in records:
        by_tier.setdefault(r["tier_idx"], []).append(r["features"])
        by_region.setdefault(r["super_region"], []).append(r["features"])

    def stats_for(groups: dict) -> dict:
        out = {}
        for key, feats_list in groups.items():
            entry = {}
            for f in FEATURES:
                vals = [fe[f] for fe in feats_list if f in fe]
                if len(vals) < 2:
                    continue
                entry[f] = {
                    "mu": statistics.fmean(vals),
                    "sigma": statistics.pstdev(vals) or 1e-6,
                    "n": len(vals),
                }
            if entry:
                out[str(key)] = entry
        return out

    return {"tiers": stats_for(by_tier), "regions": stats_for(by_region)}


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    ap = argparse.ArgumentParser()
    ap.add_argument("--platforms", default="KR,SG2")
    ap.add_argument("--tiers", default=",".join(TIERS))
    ap.add_argument("--players-per-tier", type=int, default=3)
    ap.add_argument("--matches-per-player", type=int, default=2)
    ap.add_argument("--no-timeline", action="store_true")
    ap.add_argument("--out", default=str(ROOT / "data" / "baselines.json"))
    args = ap.parse_args()

    api_key = os.environ.get("RIOT_API_KEY")
    if not api_key:
        raise SystemExit("RIOT_API_KEY not set")
    client = RiotClient(api_key)

    tiers = [t.strip().upper() for t in args.tiers.split(",") if t.strip()]
    seen: set[str] = set()
    records = []
    for platform in [p.strip().upper() for p in args.platforms.split(",")]:
        got = collect_matches(
            client,
            platform,
            tiers,
            args.players_per_tier,
            args.matches_per_player,
            seen,
            with_timeline=not args.no_timeline,
        )
        for rec in got:
            if not is_valid_match(rec["match"]):
                continue
            rec["features"] = extract_features(rec["match"], rec["timeline"])
            records.append(rec)
        logging.info("%s: %d valid matches so far", platform, len(records))

    baselines = aggregate(records)
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(baselines, indent=2))
    print(
        f"wrote {out_path} — tiers: {sorted(baselines['tiers'])}, "
        f"regions: {sorted(baselines['regions'])}, "
        f"from {len(records)} matches "
        f"({client.requests_made} API calls, {client.cache_hits} cache hits)"
    )


if __name__ == "__main__":
    main()
