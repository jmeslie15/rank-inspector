"""Feature extraction from match-v5 match + timeline payloads (spec §3.2).

All features are computed per match, aggregated over the 10 participants.
Timeline-derived features (gold@14, deaths pre-10) are optional: if the
timeline is missing they are omitted and deception scoring skips them.
"""
from __future__ import annotations

import statistics

from constants import CARRY_ROLES


def _mean(xs):
    return statistics.fmean(xs) if xs else 0.0


def _spread(xs):
    return statistics.pstdev(xs) if len(xs) > 1 else 0.0


def _kda(p) -> float:
    return (p["kills"] + p["assists"]) / max(1, p["deaths"])


def _cs(p) -> int:
    return p.get("totalMinionsKilled", 0) + p.get("neutralMinionsKilled", 0)


def is_valid_match(match: dict, min_duration_sec: int = 960) -> bool:
    """Filter remakes, ultra-short games, and AFK-tainted games (spec §3.4.1)."""
    info = match["info"]
    duration = info.get("gameDuration", 0)
    if duration < min_duration_sec:
        return False
    if info.get("queueId") != 420:
        return False
    for p in info["participants"]:
        if p.get("gameEndedInEarlySurrender"):
            return False
        # AFK heuristics: barely played, or effectively zero income
        if p.get("timePlayed", duration) < duration * 0.7:
            return False
        if p.get("goldEarned", 0) / max(1, duration / 60) < 100:
            return False
    return True


def gold_diff_at_14(timeline: dict) -> int | None:
    """Blue-minus-red total gold at the 14-minute frame (frames are 60s apart)."""
    frames = timeline.get("info", {}).get("frames", [])
    if len(frames) <= 14:
        return None
    frame = frames[14]
    blue = red = 0
    for pid_str, pf in frame.get("participantFrames", {}).items():
        gold = pf.get("totalGold", 0)
        if int(pid_str) <= 5:
            blue += gold
        else:
            red += gold
    return blue - red


def deaths_pre_10(timeline: dict) -> int:
    n = 0
    for frame in timeline.get("info", {}).get("frames", []):
        for ev in frame.get("events", []):
            if ev.get("type") == "CHAMPION_KILL" and ev.get("timestamp", 0) < 600_000:
                n += 1
    return n


def extract_features(match: dict, timeline: dict | None = None) -> dict[str, float]:
    info = match["info"]
    parts = info["participants"]
    duration_min = info["gameDuration"] / 60.0

    kills_total = sum(p["kills"] for p in parts)
    team_kills = {
        100: sum(p["kills"] for p in parts if p["teamId"] == 100),
        200: sum(p["kills"] for p in parts if p["teamId"] == 200),
    }
    kp = [
        (p["kills"] + p["assists"]) / max(1, team_kills[p["teamId"]])
        for p in parts
    ]
    carry_cs = [
        _cs(p) / duration_min
        for p in parts
        if p.get("teamPosition") in CARRY_ROLES
    ]
    vision = [p.get("visionScore", 0) / duration_min for p in parts]
    control_wards = [p.get("visionWardsBoughtInGame", 0) for p in parts]
    kdas = [_kda(p) for p in parts]

    objectives = 0
    for team in info.get("teams", []):
        obj = team.get("objectives", {})
        objectives += obj.get("dragon", {}).get("kills", 0)
        objectives += obj.get("riftHerald", {}).get("kills", 0)
        objectives += obj.get("baron", {}).get("kills", 0)

    surrendered = any(p.get("gameEndedInSurrender") for p in parts)

    feats: dict[str, float] = {
        "duration_min": duration_min,
        "kills_total": float(kills_total),
        "kills_per_min": kills_total / duration_min,
        "cs_per_min_mean": _mean(carry_cs),
        "cs_per_min_spread": _spread(carry_cs),
        "vision_per_min_mean": _mean(vision),
        "control_wards_per_player": _mean(control_wards),
        "kp_spread": _spread(kp),
        "obj_rate": objectives / duration_min,
        "kda_mean": _mean(kdas),
        "kda_spread": _spread(kdas),
        "surrender": 1.0 if surrendered else 0.0,
    }

    if timeline is not None:
        gd14 = gold_diff_at_14(timeline)
        if gd14 is not None:
            feats["gold_diff_at14_abs"] = float(abs(gd14))
        feats["deaths_pre10_total"] = float(deaths_pre_10(timeline))

    return feats


def patch_of(match: dict) -> str:
    """'16.13.512.42' -> '16.13'"""
    v = match["info"].get("gameVersion", "0.0")
    return ".".join(v.split(".")[:2])
