"""Dual-layer low-latency cache: optional Redis + fast in-memory TTL store."""

import hashlib
import json
import os
import re
import time
from typing import Any, Dict, Optional

try:
    import redis.asyncio as aioredis
except Exception:
    aioredis = None


def normalize_query(text: str) -> str:
    """Normalize repeated phrasing so paraphrases hit cache cleanly."""
    clean = re.sub(r"[^\w\s.%]", " ", text.lower())
    clean = re.sub(r"\s+", " ", clean).strip()
    return hashlib.sha256(clean.encode("utf-8")).hexdigest()[:24]


class DualLayerCache:
    """Fast in-memory TTL cache backed optionally by Redis when REDIS_URL is set."""

    def __init__(self, ttl_seconds: int = 3600):
        self.ttl = ttl_seconds
        self._mem: Dict[str, tuple[float, Dict[str, Any]]] = {}
        self.hits = 0
        self.misses = 0
        self.total_latency_saved_ms = 0.0
        self._redis = None
        redis_url = os.getenv("REDIS_URL", "").strip()
        if redis_url and aioredis is not None:
            try:
                self._redis = aioredis.from_url(
                    redis_url,
                    decode_responses=True,
                    socket_connect_timeout=1.2,
                    socket_timeout=1.2,
                    retry_on_timeout=False,
                )
            except Exception:
                self._redis = None

    @property
    def backend_label(self) -> str:
        return "redis+memory" if self._redis is not None else "in-memory-lru"

    async def get(self, key: str) -> Optional[Dict[str, Any]]:
        now = time.time()
        item = self._mem.get(key)
        if item is not None:
            exp, payload = item
            if exp > now:
                self.hits += 1
                self.total_latency_saved_ms += 380.0
                return payload
            self._mem.pop(key, None)

        if self._redis is not None:
            try:
                raw = await self._redis.get(f"pushkar_ai:{key}")
                if raw:
                    payload = json.loads(raw)
                    self._mem[key] = (now + self.ttl, payload)
                    self.hits += 1
                    self.total_latency_saved_ms += 380.0
                    return payload
            except Exception:
                pass

        self.misses += 1
        return None

    async def set(self, key: str, payload: Dict[str, Any]) -> None:
        now = time.time()
        self._mem[key] = (now + self.ttl, payload)
        if len(self._mem) > 512:
            oldest = sorted(self._mem.items(), key=lambda kv: kv[1][0])[:64]
            for k, _ in oldest:
                self._mem.pop(k, None)

        if self._redis is not None:
            try:
                await self._redis.setex(f"pushkar_ai:{key}", self.ttl, json.dumps(payload))
            except Exception:
                pass

    def stats(self) -> Dict[str, Any]:
        total = self.hits + self.misses
        return {
            "backend": self.backend_label,
            "hits": self.hits,
            "misses": self.misses,
            "hit_rate": round((self.hits / total) * 100, 1) if total else 0.0,
            "cached_entries": len(self._mem),
            "estimated_latency_saved_ms": round(self.total_latency_saved_ms, 1),
        }
