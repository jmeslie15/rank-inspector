from conftest import make_match, make_timeline
from features import extract_features, is_valid_match, patch_of


def test_basic_features(match, timeline):
    f = extract_features(match, timeline)
    assert f["duration_min"] == 30.0
    assert f["kills_total"] == 40.0            # 10 players * 4 kills
    assert abs(f["kills_per_min"] - 40 / 30) < 1e-9
    # every carry has 200 cs over 30 min
    assert abs(f["cs_per_min_mean"] - 200 / 30) < 1e-9
    assert f["cs_per_min_spread"] == 0.0
    assert f["control_wards_per_player"] == 2.0
    assert f["surrender"] == 0.0
    assert f["obj_rate"] == (3 + 1 + 1 + 1) / 30  # drakes+heralds+barons both teams
    assert f["deaths_pre10_total"] == 6.0
    assert f["gold_diff_at14_abs"] > 0


def test_features_without_timeline(match):
    f = extract_features(match, None)
    assert "gold_diff_at14_abs" not in f
    assert "deaths_pre10_total" not in f
    assert f["kda_mean"] == (4 + 6) / 4


def test_surrender_flag():
    m = make_match(overrides_by_slot={7: {"gameEndedInSurrender": True}})
    assert extract_features(m)["surrender"] == 1.0


def test_patch_of(match):
    assert patch_of(match) == "16.13"


def test_valid_match_filters():
    assert is_valid_match(make_match())
    assert not is_valid_match(make_match(duration=600))            # too short
    assert not is_valid_match(
        make_match(overrides_by_slot={3: {"timePlayed": 200}})     # AFK
    )
    assert not is_valid_match(
        make_match(overrides_by_slot={0: {"gameEndedInEarlySurrender": True}})  # remake
    )


def test_gold_diff_sign():
    from features import gold_diff_at_14

    tl = make_timeline(gold_diff_at14=2000)
    assert gold_diff_at_14(tl) == 2000
    tl_short = make_timeline(n_frames=10)
    assert gold_diff_at_14(tl_short) is None
