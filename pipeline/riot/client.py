"""Riot API client with token-bucket throttling and a disk cache.

Every GET is cached to disk keyed by the URL, so harvests are re-runnable
without burning rate limit. Dev-key limits are 20 req/s and 100 req/2min per
routing host; we throttle well under that (~45 req/min) and honor Retry-After
on 429s.
"""
from __future__ import annotations

import hashlib
import json
import logging
import time
from pathlib import Path

import httpx

log = logging.getLogger("riot")

DEFAULT_CACHE_DIR = Path(__file__).resolve().parents[2] / "cache"


class TokenBucket:
    def __init__(self, rate_per_min: float = 45.0):
        self.interval = 60.0 / rate_per_min
        self._next_at = 0.0

    def acquire(self) -> None:
        now = time.monotonic()
        if now < self._next_at:
            time.sleep(self._next_at - now)
        self._next_at = max(now, self._next_at) + self.interval


class RiotClient:
    def __init__(
        self,
        api_key: str,
        cache_dir: Path | str = DEFAULT_CACHE_DIR,
        rate_per_min: float = 45.0,
        use_cache: bool = True,
    ):
        self.api_key = api_key
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.use_cache = use_cache
        self._bucket = TokenBucket(rate_per_min)
        self._http = httpx.Client(timeout=30.0)
        self.requests_made = 0
        self.cache_hits = 0

    # -- caching ------------------------------------------------------------

    def _cache_path(self, url: str) -> Path:
        h = hashlib.sha1(url.encode()).hexdigest()
        return self.cache_dir / f"{h}.json"

    def get(self, url: str):
        """GET a Riot API URL, returning parsed JSON. Cached on disk."""
        path = self._cache_path(url)
        if self.use_cache and path.exists():
            self.cache_hits += 1
            return json.loads(path.read_text())

        for attempt in range(5):
            self._bucket.acquire()
            resp = self._http.get(url, headers={"X-Riot-Token": self.api_key})
            self.requests_made += 1
            if resp.status_code == 429:
                wait = int(resp.headers.get("Retry-After", "10"))
                log.warning("429 on %s — sleeping %ss", url, wait)
                time.sleep(wait + 1)
                continue
            if resp.status_code in (500, 502, 503, 504):
                time.sleep(2 * (attempt + 1))
                continue
            resp.raise_for_status()
            data = resp.json()
            if self.use_cache:
                path.write_text(json.dumps(data))
            return data
        raise RuntimeError(f"giving up after retries: {url}")

    # -- league enumeration ---------------------------------------------------

    def league_entries(self, platform: str, tier: str, division: str, page: int = 1):
        """Players in a tier+division on a platform (league-exp supports apex tiers too)."""
        url = (
            f"https://{platform.lower()}.api.riotgames.com"
            f"/lol/league-exp/v4/entries/RANKED_SOLO_5x5/{tier}/{division}?page={page}"
        )
        return self.get(url)

    def league_by_puuid(self, platform: str, puuid: str):
        url = (
            f"https://{platform.lower()}.api.riotgames.com"
            f"/lol/league/v4/entries/by-puuid/{puuid}"
        )
        return self.get(url)

    # -- matches --------------------------------------------------------------

    def match_ids(self, routing: str, puuid: str, queue: int = 420, count: int = 5):
        url = (
            f"https://{routing}.api.riotgames.com"
            f"/lol/match/v5/matches/by-puuid/{puuid}/ids?queue={queue}&count={count}"
        )
        return self.get(url)

    def match(self, routing: str, match_id: str):
        url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/{match_id}"
        return self.get(url)

    def timeline(self, routing: str, match_id: str):
        url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/{match_id}/timeline"
        return self.get(url)
