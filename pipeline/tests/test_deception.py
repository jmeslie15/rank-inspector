import copy

from conftest import make_match
from deception import compose_daily, score_candidates, score_deception
from features import extract_features
from models import Candidate

# Two synthetic tier baselines: tier 0 (low elo: long bloody games, low cs) and
# tier 6 (high elo: short clean games, high cs).
BASELINES = {
    "tiers": {
        "0": {
            "kills_per_min": {"mu": 1.6, "sigma": 0.3},
            "cs_per_min_mean": {"mu": 4.5, "sigma": 0.6},
            "vision_per_min_mean": {"mu": 0.6, "sigma": 0.2},
        },
        "6": {
            "kills_per_min": {"mu": 0.9, "sigma": 0.2},
            "cs_per_min_mean": {"mu": 8.0, "sigma": 0.5},
            "vision_per_min_mean": {"mu": 1.2, "sigma": 0.3},
        },
    },
    "regions": {
        "KR": {"kills_per_min": {"mu": 0.9, "sigma": 0.2}},
        "NA": {"kills_per_min": {"mu": 1.4, "sigma": 0.3}},
    },
}


def _match_with(cs_per_min: float, kills_each: int, vision: int):
    over = {}
    for i in range(10):
        over[i] = {
            "totalMinionsKilled": int(cs_per_min * 30),
            "neutralMinionsKilled": 0,
            "kills": kills_each,
            "visionScore": vision,
        }
    return make_match(overrides_by_slot=over)


def test_honest_low_elo_game_is_not_deceptive():
    m = _match_with(cs_per_min=4.5, kills_each=5, vision=18)  # 50 kills/30min ≈ 1.67
    f = extract_features(m)
    score, rank = score_deception(f, true_tier=0, baselines=BASELINES)
    assert rank == 0


def test_low_elo_game_that_stats_like_diamond_is_deceptive():
    m = _match_with(cs_per_min=8.0, kills_each=3, vision=36)  # diamond profile
    f = extract_features(m)
    score, rank = score_deception(f, true_tier=0, baselines=BASELINES)
    assert rank >= 1
    assert score > 1.0


def _candidates(n=30):
    out = []
    for i in range(n):
        out.append(
            Candidate(
                match_id=f"m{i}",
                platform=["KR", "NA1", "EUW1", "SG2", "BR1"][i % 5],
                super_region=["KR", "NA", "EU", "SEA", "BR_LATAM"][i % 5],
                routing="asia",
                tier_idx=i % 10,
                division="II",
                features={
                    "kills_per_min": 0.9 + (i % 7) * 0.15,
                    "cs_per_min_mean": 4.5 + (i % 8) * 0.5,
                    "vision_per_min_mean": 0.6 + (i % 5) * 0.15,
                },
            )
        )
    return out


def test_compose_daily_constraints_and_determinism():
    cands = _candidates()
    score_candidates(cands, BASELINES)
    champs = {c.match_id: f"Champ{int(c.match_id[1:]) % 9}" for c in cands}

    chosen = compose_daily(cands, "2026-07-16", champs)
    assert len(chosen) == 5
    tiers = [c.tier_idx for c in chosen]
    assert len(set(tiers)) == 5, "all 5 tiers distinct"
    assert len({c.super_region for c in chosen}) >= 3, ">=3 distinct regions"
    heads = [champs[c.match_id] for c in chosen]
    assert len(set(heads)) == 5, "no duplicate headline champion"

    # deterministic given same date + candidates
    again = compose_daily(copy.deepcopy(cands), "2026-07-16", champs)
    assert [c.match_id for c in again] == [c.match_id for c in chosen]

    # different date -> (very likely) different draw, but always valid
    other = compose_daily(cands, "2026-07-17", champs)
    assert len(other) == 5
