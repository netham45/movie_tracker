import hashlib
import json
import os
from typing import Dict, Optional

from config import logger

CACHE_DIR = "cache/ai_responses"


def _ensure_cache_dir() -> None:
    os.makedirs(CACHE_DIR, exist_ok=True)


def build_cache_key(payload: Dict) -> str:
    serialized = json.dumps(payload, sort_keys=True, ensure_ascii=True)
    return hashlib.sha256(serialized.encode("utf-8")).hexdigest()


def load_cached_response(cache_key: str) -> Optional[str]:
    path = os.path.join(CACHE_DIR, f"{cache_key}.json")
    if not os.path.exists(path):
        return None
    try:
        with open(path, "r", encoding="utf-8") as handle:
            cached = json.load(handle)
        return cached.get("response")
    except Exception as exc:
        logger.error(f"Failed to load AI cache entry {path}: {exc}")
        return None


def store_cached_response(cache_key: str, payload: Dict) -> None:
    _ensure_cache_dir()
    path = os.path.join(CACHE_DIR, f"{cache_key}.json")
    try:
        with open(path, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2)
    except Exception as exc:
        logger.error(f"Failed to store AI cache entry {path}: {exc}")
