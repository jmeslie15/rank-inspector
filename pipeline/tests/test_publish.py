import json

from publish import build_public_game, make_answer


def test_public_game_schema_and_privacy(match, timeline):
    game = build_public_game(match, timeline, "42-1")
    payload = game.model_dump_json()

    # never leak identity or the riot match id
    assert "puuid" not in payload
    assert "riotId" not in payload
    assert "Player1" not in payload
    assert "KR_1234567890" not in payload

    data = json.loads(payload)
    assert data["gameKey"] == "42-1"
    assert data["patch"] == "16.13"
    assert len(data["teams"]) == 2
    blue, red = data["teams"]
    assert blue["side"] == "blue" and red["side"] == "red"
    assert len(blue["players"]) == 5
    p = blue["players"][0]
    assert p["slot"] == "B1"
    assert p["spells"] == ["Flash", "Teleport"]
    assert len(p["items"]) == 6
    assert blue["goldDiffAt14"] == -red["goldDiffAt14"]
    assert blue["objectives"]["drakes"] == ["infernal"]  # from timeline event


def test_public_game_without_timeline(match):
    game = build_public_game(match, None, "42-2")
    blue = game.teams[0]
    assert blue.goldDiffAt14 is None
    assert blue.objectives.drakes == ["drake", "drake", "drake"]  # count fallback


def test_answer_shape():
    a = make_answer("42-1", 5, "II", "SEA", "SG2")
    assert a.tierName == "Emerald"
    assert a.superRegion == "SEA"
