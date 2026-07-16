"""Build the public puzzle JSON (no answers) + the answers artifact, and
optionally upsert answers to Supabase (spec §5.1–5.2)."""
from __future__ import annotations

import json
import os
from pathlib import Path

import httpx

from constants import SUMMONER_SPELLS, TIER_NAMES
from features import gold_diff_at_14, patch_of
from models import (
    Answer,
    AnswerFile,
    PublicGame,
    PublicObjectives,
    PublicPlayer,
    PublicPuzzle,
    PublicTeam,
)

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_DAILY_DIR = ROOT / "public-data" / "daily"

DRAKE_NAMES = {
    "FIRE_DRAGON": "infernal",
    "AIR_DRAGON": "cloud",
    "WATER_DRAGON": "ocean",
    "EARTH_DRAGON": "mountain",
    "HEXTECH_DRAGON": "hextech",
    "CHEMTECH_DRAGON": "chemtech",
    "ELDER_DRAGON": "elder",
}


def _drakes_by_team(timeline: dict | None) -> dict[int, list[str]]:
    out: dict[int, list[str]] = {100: [], 200: []}
    if not timeline:
        return out
    for frame in timeline.get("info", {}).get("frames", []):
        for ev in frame.get("events", []):
            if ev.get("type") == "ELITE_MONSTER_KILL" and ev.get("monsterType") == "DRAGON":
                team = ev.get("killerTeamId")
                if team in out:
                    out[team].append(DRAKE_NAMES.get(ev.get("monsterSubType", ""), "drake"))
    return out


def build_public_game(match: dict, timeline: dict | None, game_key: str) -> PublicGame:
    info = match["info"]
    duration_min = info["gameDuration"] / 60.0
    gd14 = gold_diff_at_14(timeline) if timeline else None
    drakes = _drakes_by_team(timeline)

    teams: list[PublicTeam] = []
    for team in sorted(info["teams"], key=lambda t: t["teamId"]):
        tid = team["teamId"]
        side = "blue" if tid == 100 else "red"
        parts = [p for p in info["participants"] if p["teamId"] == tid]
        team_kills = max(1, sum(p["kills"] for p in parts))
        obj = team.get("objectives", {})

        players = []
        for i, p in enumerate(parts):
            cs = p.get("totalMinionsKilled", 0) + p.get("neutralMinionsKilled", 0)
            players.append(
                PublicPlayer(
                    slot=f"{'B' if side == 'blue' else 'R'}{i + 1}",
                    role=p.get("teamPosition") or "UNKNOWN",
                    championId=p.get("championId", 0),
                    champion=p.get("championName", "Unknown"),
                    kills=p["kills"],
                    deaths=p["deaths"],
                    assists=p["assists"],
                    cs=cs,
                    csPerMin=round(cs / duration_min, 1),
                    gold=p.get("goldEarned", 0),
                    dmgToChamps=p.get("totalDamageDealtToChampions", 0),
                    dmgTaken=p.get("totalDamageTaken", 0),
                    visionScore=p.get("visionScore", 0),
                    wardsPlaced=p.get("wardsPlaced", 0),
                    wardsKilled=p.get("wardsKilled", 0),
                    controlWards=p.get("visionWardsBoughtInGame", 0),
                    kpPct=round(100 * (p["kills"] + p["assists"]) / team_kills),
                    items=[p.get(f"item{j}", 0) for j in range(6)],
                    spells=[
                        SUMMONER_SPELLS.get(p.get("summoner1Id", 0), "?"),
                        SUMMONER_SPELLS.get(p.get("summoner2Id", 0), "?"),
                    ],
                )
            )

        teams.append(
            PublicTeam(
                side=side,
                win=team.get("win", False),
                objectives=PublicObjectives(
                    drakes=drakes[tid]
                    or ["drake"] * obj.get("dragon", {}).get("kills", 0),
                    heralds=obj.get("riftHerald", {}).get("kills", 0),
                    barons=obj.get("baron", {}).get("kills", 0),
                    towers=obj.get("tower", {}).get("kills", 0),
                ),
                goldDiffAt14=(gd14 if side == "blue" else -gd14) if gd14 is not None else None,
                players=players,
            )
        )

    return PublicGame(
        gameKey=game_key,
        patch=patch_of(match),
        durationSec=info["gameDuration"],
        teams=teams,
    )


def make_answer(game_key: str, tier_idx: int, division: str, super_region: str, platform: str) -> Answer:
    return Answer(
        gameKey=game_key,
        tier=tier_idx,
        tierName=TIER_NAMES[tier_idx],
        division=division,
        superRegion=super_region,
        platform=platform,
        medianTierIdx=tier_idx,
    )


def write_artifacts(puzzle: PublicPuzzle, answers: AnswerFile, out_dir: Path = PUBLIC_DAILY_DIR) -> tuple[Path, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    public_path = out_dir / f"{puzzle.date}.json"
    answers_path = out_dir / f"answers-{puzzle.date}.json"
    public_path.write_text(puzzle.model_dump_json(indent=2))
    answers_path.write_text(answers.model_dump_json(indent=2))
    return public_path, answers_path


def upsert_supabase(answers: AnswerFile) -> bool:
    """Upsert the answers row into the puzzles table. No-op unless
    SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set."""
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        return False
    resp = httpx.post(
        f"{url}/rest/v1/puzzles?on_conflict=puzzle_id",
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "Prefer": "resolution=merge-duplicates",
        },
        content=json.dumps(
            [
                {
                    "puzzle_id": answers.puzzleId,
                    "puzzle_date": answers.date,
                    "games": [a.model_dump() for a in answers.answers],
                }
            ]
        ),
        timeout=30,
    )
    resp.raise_for_status()
    return True
