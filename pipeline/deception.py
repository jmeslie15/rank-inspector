"""Deception Engine: scoring (spec §3.3) and daily set composition (spec §3.4).

Baselines shape (data/baselines.json):
{
  "tiers":   { "0": { "<feature>": {"mu": .., "sigma": ..}, ... }, ... },
  "regions": { "KR": { "<feature>": {"mu": .., "sigma": ..}, ... }, ... }
}
"""
from __future__ import annotations

import math
import random

from constants import FEATURES, SUPER_REGIONS
from models import Candidate

# Difficulty pattern for slots 1..5 (spec §3.4.4: expert at slot 4).
SLOT_PATTERN = ["easy", "med", "med", "expert", "hard"]


def _similarity(features: dict[str, float], baseline: dict[str, dict]) -> float:
    """Negative mean squared z-score of the match's features vs a baseline."""
    zs = []
    for f in FEATURES:
        if f not in features or f not in baseline:
            continue
        sigma = baseline[f]["sigma"] or 1.0
        zs.append((features[f] - baseline[f]["mu"]) / sigma)
    if not zs:
        return -1e9
    return -sum(z * z for z in zs) / len(zs)


def _softmax(xs: list[float]) -> list[float]:
    m = max(xs)
    exps = [math.exp(x - m) for x in xs]
    total = sum(exps)
    return [e / total for e in exps]


def _entropy(ps: list[float]) -> float:
    return -sum(p * math.log(p) for p in ps if p > 0)


def score_deception(features: dict[str, float], true_tier: int, baselines: dict) -> tuple[float, int]:
    """Returns (deception_score, deception_rank) for the tier dimension."""
    tier_keys = sorted(baselines["tiers"], key=int)
    sims = [_similarity(features, baselines["tiers"][k]) for k in tier_keys]
    probs = _softmax(sims)
    order = sorted(range(len(tier_keys)), key=lambda i: probs[i], reverse=True)
    try:
        true_pos = next(
            rank for rank, i in enumerate(order) if int(tier_keys[i]) == true_tier
        )
    except StopIteration:
        true_pos = 0  # true tier not in baselines; treat as non-deceptive
    score = true_pos + _entropy(probs) * 0.5
    return score, true_pos


def score_region_ambiguity(features: dict[str, float], true_region: str, baselines: dict) -> float:
    regions = [r for r in SUPER_REGIONS if r in baselines.get("regions", {})]
    if true_region not in regions or len(regions) < 2:
        return 0.0
    sims = [_similarity(features, baselines["regions"][r]) for r in regions]
    probs = _softmax(sims)
    order = sorted(range(len(regions)), key=lambda i: probs[i], reverse=True)
    true_pos = next(rank for rank, i in enumerate(order) if regions[i] == true_region)
    return true_pos + _entropy(probs) * 0.5


def score_candidates(candidates: list[Candidate], baselines: dict) -> None:
    for c in candidates:
        c.deception_score, c.deception_rank = score_deception(
            c.features, c.tier_idx, baselines
        )
        c.region_ambiguity = score_region_ambiguity(
            c.features, c.super_region, baselines
        )
        c.difficulty = c.deception_score + 0.5 * c.region_ambiguity


def _difficulty_buckets(candidates: list[Candidate]) -> dict[str, list[Candidate]]:
    """Quartile-ish split by difficulty into easy/med/hard/expert."""
    ordered = sorted(candidates, key=lambda c: c.difficulty)
    n = len(ordered)
    q = max(1, n // 4)
    return {
        "easy": ordered[:q],
        "med": ordered[q : 2 * q],
        "hard": ordered[2 * q : 3 * q],
        "expert": ordered[3 * q :],
    }


def headline_champion(match: dict) -> str:
    """Highest damage-to-champions pick — used to avoid duplicate 'stars'."""
    parts = match["info"]["participants"]
    return max(parts, key=lambda p: p.get("totalDamageDealtToChampions", 0))["championName"]


def compose_daily(
    candidates: list[Candidate],
    date_str: str,
    headline_champs: dict[str, str],
) -> list[Candidate]:
    """Pick 5 games satisfying spec §3.4: distinct tiers, ≥3 regions, no
    duplicate headline champion, difficulty pattern per slot. Deterministic
    for a given date + candidate set."""
    rng = random.Random(f"rank-inspector:{date_str}")
    buckets = _difficulty_buckets(candidates)

    def ok(c: Candidate, chosen: list[Candidate]) -> bool:
        if any(c.tier_idx == x.tier_idx for x in chosen):
            return False
        champ = headline_champs.get(c.match_id, "")
        if champ and any(headline_champs.get(x.match_id) == champ for x in chosen):
            return False
        return True

    def region_count(chosen: list[Candidate]) -> int:
        return len({c.super_region for c in chosen})

    best: list[Candidate] | None = None
    for _ in range(500):  # randomized restarts; cheap and deterministic via rng
        chosen: list[Candidate] = []
        for slot, want in enumerate(SLOT_PATTERN):
            # fall back to neighboring buckets if the wanted one is exhausted
            pool_order = {
                "easy": ["easy", "med", "hard", "expert"],
                "med": ["med", "easy", "hard", "expert"],
                "hard": ["hard", "med", "expert", "easy"],
                "expert": ["expert", "hard", "med", "easy"],
            }[want]
            picked = None
            for b in pool_order:
                options = [c for c in buckets[b] if c not in chosen and ok(c, chosen)]
                # last two slots: steer toward the ≥3 distinct regions constraint
                if slot >= 3 and region_count(chosen) < 3:
                    fresh = [c for c in options if c.super_region not in {x.super_region for x in chosen}]
                    if fresh:
                        options = fresh
                if options:
                    picked = rng.choice(options)
                    break
            if picked is None:
                break
            chosen.append(picked)
        if len(chosen) == 5 and region_count(chosen) >= 3:
            return chosen
        if best is None or len(chosen) > len(best):
            best = chosen

    if best and len(best) == 5:
        return best  # relaxed: gave up on the region constraint
    raise RuntimeError(
        f"could not compose a daily set from {len(candidates)} candidates"
    )
