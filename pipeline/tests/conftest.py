"""Synthetic-but-realistic match-v5 fixtures. No network in tests."""
from __future__ import annotations

import pytest

ROLES = ["TOP", "JUNGLE", "MIDDLE", "BOTTOM", "UTILITY"]
CHAMPS_BLUE = ["Aatrox", "LeeSin", "Ahri", "Jinx", "Thresh"]
CHAMPS_RED = ["Garen", "Vi", "Orianna", "Caitlyn", "Lulu"]


def make_participant(i: int, team_id: int, **over) -> dict:
    side = 0 if team_id == 100 else 1
    p = {
        "puuid": f"puuid-{i}",
        "riotIdGameName": f"Player{i}",
        "riotIdTagline": "TEST",
        "teamId": team_id,
        "teamPosition": ROLES[i % 5],
        "championId": 100 + i,
        "championName": (CHAMPS_BLUE if side == 0 else CHAMPS_RED)[i % 5],
        "kills": 4, "deaths": 4, "assists": 6,
        "totalMinionsKilled": 180, "neutralMinionsKilled": 20,
        "goldEarned": 11000,
        "totalDamageDealtToChampions": 18000, "totalDamageTaken": 22000,
        "visionScore": 25, "wardsPlaced": 10, "wardsKilled": 3,
        "visionWardsBoughtInGame": 2,
        "item0": 3078, "item1": 3053, "item2": 0, "item3": 3111, "item4": 0, "item5": 0,
        "summoner1Id": 4, "summoner2Id": 12,
        "timePlayed": 1800,
        "win": team_id == 100,
        "gameEndedInSurrender": False,
        "gameEndedInEarlySurrender": False,
    }
    p.update(over)
    return p


def make_match(duration: int = 1800, overrides_by_slot: dict[int, dict] | None = None) -> dict:
    parts = []
    for i in range(10):
        team = 100 if i < 5 else 200
        over = (overrides_by_slot or {}).get(i, {})
        parts.append(make_participant(i, team, **over))
    return {
        "metadata": {"matchId": "KR_1234567890"},
        "info": {
            "gameVersion": "16.13.512.42",
            "gameDuration": duration,
            "queueId": 420,
            "participants": parts,
            "teams": [
                {
                    "teamId": 100, "win": True,
                    "objectives": {
                        "dragon": {"kills": 3}, "riftHerald": {"kills": 1},
                        "baron": {"kills": 1}, "tower": {"kills": 8},
                        "champion": {"kills": sum(p["kills"] for p in parts[:5])},
                    },
                },
                {
                    "teamId": 200, "win": False,
                    "objectives": {
                        "dragon": {"kills": 1}, "riftHerald": {"kills": 0},
                        "baron": {"kills": 0}, "tower": {"kills": 2},
                        "champion": {"kills": sum(p["kills"] for p in parts[5:])},
                    },
                },
            ],
        },
    }


def make_timeline(n_frames: int = 31, kills_pre10: int = 6, gold_diff_at14: int = 1500) -> dict:
    frames = []
    for minute in range(n_frames):
        pframes = {}
        for pid in range(1, 11):
            base = 500 + minute * 400
            bonus = gold_diff_at14 // 5 if pid <= 5 and minute >= 14 else 0
            pframes[str(pid)] = {"totalGold": base + bonus}
        events = []
        if minute == 5:
            events = [
                {"type": "CHAMPION_KILL", "timestamp": 300_000 + k * 1000}
                for k in range(kills_pre10)
            ]
        if minute == 20:
            events.append(
                {
                    "type": "ELITE_MONSTER_KILL",
                    "monsterType": "DRAGON",
                    "monsterSubType": "FIRE_DRAGON",
                    "killerTeamId": 100,
                    "timestamp": 1_200_000,
                }
            )
        frames.append({"participantFrames": pframes, "events": events})
    return {"info": {"frames": frames}}


@pytest.fixture
def match():
    return make_match()


@pytest.fixture
def timeline():
    return make_timeline()
