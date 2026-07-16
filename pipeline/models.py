"""Pydantic schemas for pipeline artifacts."""
from __future__ import annotations

from pydantic import BaseModel


class PublicPlayer(BaseModel):
    slot: str                 # B1..B5 / R1..R5
    role: str
    championId: int
    champion: str
    kills: int
    deaths: int
    assists: int
    cs: int
    csPerMin: float
    gold: int
    dmgToChamps: int
    dmgTaken: int
    visionScore: int
    wardsPlaced: int
    wardsKilled: int
    controlWards: int
    kpPct: int
    items: list[int]
    spells: list[str]


class PublicObjectives(BaseModel):
    drakes: list[str]
    heralds: int
    barons: int
    towers: int


class PublicTeam(BaseModel):
    side: str                 # blue | red
    win: bool
    objectives: PublicObjectives
    goldDiffAt14: int | None = None
    players: list[PublicPlayer]


class PublicGame(BaseModel):
    gameKey: str
    patch: str
    durationSec: int
    teams: list[PublicTeam]


class PublicPuzzle(BaseModel):
    puzzleId: int
    date: str
    games: list[PublicGame]


class Answer(BaseModel):
    gameKey: str
    tier: int                 # 0..9 tier index (median of participants)
    tierName: str
    division: str             # flavor only, e.g. "II" ("" for apex tiers)
    superRegion: str          # one of SUPER_REGIONS
    platform: str
    medianTierIdx: int


class AnswerFile(BaseModel):
    puzzleId: int
    date: str
    answers: list[Answer]


class Candidate(BaseModel):
    """A harvested match plus everything scoring/composition needs."""
    match_id: str
    platform: str
    super_region: str
    routing: str
    tier_idx: int             # tier of the sampled player (median refined later)
    division: str
    features: dict[str, float]
    deception_score: float = 0.0
    deception_rank: int = 0
    region_ambiguity: float = 0.0
    difficulty: float = 0.0
