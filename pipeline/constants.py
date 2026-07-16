"""Shared constants: tiers, regions, platform routing."""

TIERS = [
    "IRON", "BRONZE", "SILVER", "GOLD", "PLATINUM",
    "EMERALD", "DIAMOND", "MASTER", "GRANDMASTER", "CHALLENGER",
]
TIER_INDEX = {t: i for i, t in enumerate(TIERS)}
TIER_NAMES = [
    "Iron", "Bronze", "Silver", "Gold", "Platinum",
    "Emerald", "Diamond", "Master", "Grandmaster", "Challenger",
]
APEX_TIERS = {"MASTER", "GRANDMASTER", "CHALLENGER"}
DIVISIONS = ["IV", "III", "II", "I"]

# Super-regions the player guesses among (see spec §2.3).
SUPER_REGIONS = ["KR", "EU", "NA", "SEA", "BR_LATAM", "JP_OCE"]
SUPER_REGION_LABELS = {
    "KR": "Korea",
    "EU": "Europe",
    "NA": "North America",
    "SEA": "SEA",
    "BR_LATAM": "Brazil / LATAM",
    "JP_OCE": "Japan / OCE",
}

# platform -> (super_region, match-v5 routing host)
PLATFORMS = {
    "KR":   ("KR", "asia"),
    "EUW1": ("EU", "europe"),
    "EUN1": ("EU", "europe"),
    "NA1":  ("NA", "americas"),
    "SG2":  ("SEA", "sea"),
    "VN2":  ("SEA", "sea"),
    "TW2":  ("SEA", "sea"),
    "BR1":  ("BR_LATAM", "americas"),
    "LA1":  ("BR_LATAM", "americas"),
    "LA2":  ("BR_LATAM", "americas"),
    "JP1":  ("JP_OCE", "asia"),
    "OC1":  ("JP_OCE", "sea"),
}

RANKED_SOLO_QUEUE = 420
RANKED_SOLO = "RANKED_SOLO_5x5"

SUMMONER_SPELLS = {
    1: "Cleanse", 3: "Exhaust", 4: "Flash", 6: "Ghost", 7: "Heal",
    11: "Smite", 12: "Teleport", 13: "Clarity", 14: "Ignite", 21: "Barrier",
    32: "Mark",
}

CARRY_ROLES = {"TOP", "MIDDLE", "BOTTOM"}

FEATURES = [
    "duration_min",
    "kills_total",
    "kills_per_min",
    "cs_per_min_mean",
    "cs_per_min_spread",
    "vision_per_min_mean",
    "control_wards_per_player",
    "kp_spread",
    "deaths_pre10_total",
    "gold_diff_at14_abs",
    "obj_rate",
    "kda_mean",
    "kda_spread",
    "surrender",
]
# Features that require the timeline endpoint; degrade gracefully without it.
TIMELINE_FEATURES = {"deaths_pre10_total", "gold_diff_at14_abs"}
