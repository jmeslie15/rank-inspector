"""Shared player/match sampling used by both the weekly baseline harvest and
the daily candidate pull."""
from __future__ import annotations

import logging
import statistics

from constants import APEX_TIERS, PLATFORMS, RANKED_SOLO, TIER_INDEX, TIERS
from riot.client import RiotClient

log = logging.getLogger("sampling")


def sample_entries(client: RiotClient, platform: str, tier: str, n: int) -> list[dict]:
    """Sample up to n league entries (each has puuid + division) for a tier."""
    division = "I" if tier in APEX_TIERS else "II"
    try:
        entries = client.league_entries(platform, tier, division, page=1)
    except Exception as e:  # a tier can be empty early in a split
        log.warning("league entries failed %s %s: %s", platform, tier, e)
        return []
    for e in entries:
        e["_division"] = division
    return entries[:n]


def collect_matches(
    client: RiotClient,
    platform: str,
    tiers: list[str],
    players_per_tier: int,
    matches_per_player: int,
    seen: set[str],
    with_timeline: bool = True,
) -> list[dict]:
    """Returns records: {match_id, platform, tier, division, match, timeline}."""
    super_region, routing = PLATFORMS[platform]
    out = []
    for tier in tiers:
        for entry in sample_entries(client, platform, tier, players_per_tier):
            puuid = entry.get("puuid")
            if not puuid:
                continue
            try:
                ids = client.match_ids(routing, puuid, count=matches_per_player)
            except Exception as e:
                log.warning("match ids failed for %s: %s", platform, e)
                continue
            for mid in ids:
                if mid in seen:
                    continue
                seen.add(mid)
                try:
                    match = client.match(routing, mid)
                    timeline = client.timeline(routing, mid) if with_timeline else None
                except Exception as e:
                    log.warning("match fetch failed %s: %s", mid, e)
                    continue
                out.append(
                    {
                        "match_id": mid,
                        "platform": platform,
                        "super_region": super_region,
                        "routing": routing,
                        "tier": tier,
                        "tier_idx": TIER_INDEX[tier],
                        "division": entry.get("_division", ""),
                        "match": match,
                        "timeline": timeline,
                    }
                )
    return out


def resolve_median_tier(client: RiotClient, platform: str, match: dict) -> int | None:
    """Median current solo-queue tier index of the 10 participants.
    Costs 10 API calls per match — only run on daily finalists."""
    tiers: list[int] = []
    for p in match["info"]["participants"]:
        puuid = p.get("puuid")
        if not puuid:
            continue
        try:
            entries = client.league_by_puuid(platform, puuid)
        except Exception:
            continue
        solo = next((e for e in entries if e.get("queueType") == RANKED_SOLO), None)
        if solo and solo.get("tier") in TIER_INDEX:
            tiers.append(TIER_INDEX[solo["tier"]])
    if len(tiers) < 6:
        return None
    return int(statistics.median_low(tiers))


def participant_tier_span(client_tiers: list[int]) -> int:
    return max(client_tiers) - min(client_tiers) if client_tiers else 0
