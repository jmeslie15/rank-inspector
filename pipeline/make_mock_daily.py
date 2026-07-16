"""Generate a synthetic-but-plausible daily puzzle for frontend dev (M3).
Reuses the real publish path so the JSON shape is identical to production.

  python make_mock_daily.py [--date YYYY-MM-DD] [--out ../web/public/daily]
"""
from __future__ import annotations

import argparse
import random
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / "tests"))
from conftest import make_match, make_timeline  # noqa: E402

from build_daily import puzzle_id_for  # noqa: E402
from models import AnswerFile, PublicPuzzle  # noqa: E402
from publish import build_public_game, make_answer  # noqa: E402

CHAMPS = [
    ["Aatrox", "LeeSin", "Ahri", "Jinx", "Thresh", "Garen", "Vi", "Orianna", "Caitlyn", "Lulu"],
    ["Riven", "Graves", "Yasuo", "Kaisa", "Nautilus", "Malphite", "Hecarim", "Viktor", "Ezreal", "Karma"],
    ["Camille", "Nidalee", "Sylas", "Aphelios", "Rakan", "Ornn", "JarvanIV", "Azir", "Xayah", "Alistar"],
    ["Darius", "Warwick", "Annie", "MissFortune", "Blitzcrank", "Teemo", "Amumu", "Veigar", "Ashe", "Soraka"],
    ["Fiora", "Khazix", "Akali", "Draven", "Pyke", "Gwen", "Nocturne", "Leblanc", "Samira", "Renata"],
]
# (tier_idx, division, region, platform, duration, kills_each, cs/min, vision, surrender)
SPECS = [
    (3, "II", "NA", "NA1", 1974, 5, 5.6, 22, False),   # honest Gold
    (5, "I", "SEA", "SG2", 2210, 4, 6.5, 26, False),   # Emerald
    (1, "III", "BR_LATAM", "BR1", 2450, 7, 4.2, 15, False),  # bloody Bronze
    (8, "", "KR", "KR", 1580, 3, 8.7, 34, True),       # clean GM, ends in ff
    (6, "IV", "EU", "EUW1", 2050, 6, 7.1, 28, False),  # Diamond that looks mid
]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", default=datetime.now(timezone.utc).date().isoformat())
    ap.add_argument("--out", default=str(Path(__file__).parents[1] / "web" / "public" / "daily"))
    args = ap.parse_args()

    rng = random.Random(args.date)
    from datetime import date as date_cls

    pid = puzzle_id_for(date_cls.fromisoformat(args.date))
    games, answers = [], []
    for i, (tier, div, region, platform, dur, kills, cspm, vision, ff) in enumerate(SPECS, 1):
        overrides = {}
        for slot in range(10):
            overrides[slot] = {
                "championName": CHAMPS[i - 1][slot],
                "championId": 1 + (hash(CHAMPS[i - 1][slot]) % 800),
                "kills": max(0, kills + rng.randint(-2, 3)),
                "deaths": max(1, kills + rng.randint(-2, 2)),
                "assists": kills + rng.randint(0, 6),
                "totalMinionsKilled": int(cspm * dur / 60 * rng.uniform(0.55, 1.1)),
                "neutralMinionsKilled": rng.randint(0, 40),
                "visionScore": int(vision * rng.uniform(0.5, 1.5)),
                "goldEarned": int(dur / 60 * rng.uniform(320, 460)),
                "totalDamageDealtToChampions": int(dur / 60 * rng.uniform(500, 1100)),
                "totalDamageTaken": int(dur / 60 * rng.uniform(600, 1200)),
                "wardsPlaced": rng.randint(4, 22),
                "wardsKilled": rng.randint(0, 8),
                "visionWardsBoughtInGame": rng.randint(0, 6),
                "timePlayed": dur,
                "gameEndedInSurrender": ff,
            }
        match = make_match(duration=dur, overrides_by_slot=overrides)
        timeline = make_timeline(
            n_frames=dur // 60 + 1,
            kills_pre10=rng.randint(2, 12),
            gold_diff_at14=rng.randint(-3000, 3000),
        )
        key = f"{pid}-{i}"
        games.append(build_public_game(match, timeline, key))
        answers.append(make_answer(key, tier, div, region, platform))

    puzzle = PublicPuzzle(puzzleId=pid, date=args.date, games=games)
    answer_file = AnswerFile(puzzleId=pid, date=args.date, answers=answers)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / f"{args.date}.json").write_text(puzzle.model_dump_json(indent=2))
    (out / f"answers-{args.date}.json").write_text(answer_file.model_dump_json(indent=2))
    print(f"mock puzzle #{pid} written to {out}")


if __name__ == "__main__":
    main()
