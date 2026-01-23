import json
import os
from datetime import datetime
from typing import Dict, Optional

from config import logger
from movie_analysis import normalize_title

CACHE_FILE = "cache/movie_metadata.json"


def _ensure_cache_dir() -> None:
    os.makedirs(os.path.dirname(CACHE_FILE), exist_ok=True)


def _load_cache() -> Dict[str, Dict]:
    if not os.path.exists(CACHE_FILE):
        return {}
    try:
        with open(CACHE_FILE, "r", encoding="utf-8") as handle:
            return json.load(handle)
    except Exception as exc:
        logger.error(f"Failed to load metadata cache: {exc}")
        return {}


def _save_cache(cache: Dict[str, Dict]) -> None:
    _ensure_cache_dir()
    try:
        with open(CACHE_FILE, "w", encoding="utf-8") as handle:
            json.dump(cache, handle, indent=2)
    except Exception as exc:
        logger.error(f"Failed to save metadata cache: {exc}")


def get_cached_metadata(title: str) -> Optional[Dict]:
    cache = _load_cache()
    key = normalize_title(title)
    entry = cache.get(key)
    if entry:
        return entry.get("data")
    return None


def store_metadata(metadata: Dict) -> None:
    title = metadata.get("title")
    if not title:
        return
    cache = _load_cache()
    key = normalize_title(title)
    cache[key] = {
        "title": title,
        "updated_at": datetime.utcnow().isoformat() + "Z",
        "data": metadata,
    }
    _save_cache(cache)
