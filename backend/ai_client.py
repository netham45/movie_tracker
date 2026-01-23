import os
from typing import Optional

from anthropic import Anthropic
from openai import OpenAI

from ai_cache import build_cache_key, load_cached_response, store_cached_response
from config import logger

AI_PROVIDER = os.getenv("AI_PROVIDER", "openai")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4-turbo-preview")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
ANTHROPIC_MODEL = os.getenv("ANTHROPIC_MODEL", "claude-3-7-sonnet-20250219")
AI_CACHE_ENABLED = os.getenv("AI_CACHE_ENABLED", "true").lower() in {"1", "true", "yes", "on"}

_openai_client: Optional[OpenAI] = None
_anthropic_client: Optional[Anthropic] = None


def _get_openai_client() -> OpenAI:
    global _openai_client
    if _openai_client is None:
        if not OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY environment variable is required for OpenAI providers")
        _openai_client = OpenAI(api_key=OPENAI_API_KEY, base_url=OPENAI_BASE_URL)
    return _openai_client


def _get_anthropic_client() -> Anthropic:
    global _anthropic_client
    if _anthropic_client is None:
        if not ANTHROPIC_API_KEY:
            raise ValueError("ANTHROPIC_API_KEY environment variable is required for Anthropic")
        _anthropic_client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _anthropic_client


def _resolve_model(provider: str) -> str:
    if provider == "anthropic":
        return ANTHROPIC_MODEL
    return OPENAI_MODEL


def generate_text(prompt: str, *, provider: str = AI_PROVIDER, model: Optional[str] = None,
                  temperature: float = 0.7, max_tokens: int = 500) -> str:
    resolved_model = model or _resolve_model(provider)
    cache_payload = {
        "provider": provider,
        "model": resolved_model,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "prompt": prompt,
    }
    cache_key = build_cache_key(cache_payload)
    if AI_CACHE_ENABLED:
        cached = load_cached_response(cache_key)
        if cached is not None:
            logger.info("Using cached AI response")
            return cached

    if provider == "anthropic":
        message = _get_anthropic_client().messages.create(
            model=resolved_model,
            max_tokens=max_tokens,
            temperature=temperature,
            messages=[{"role": "user", "content": prompt}],
        )
        response_text = message.content[0].text.strip()
    else:
        message = _get_openai_client().chat.completions.create(
            model=resolved_model,
            temperature=temperature,
            messages=[{"role": "user", "content": prompt}],
        )
        response_text = message.choices[0].message.content.strip()

    if AI_CACHE_ENABLED:
        store_cached_response(cache_key, {**cache_payload, "response": response_text})

    return response_text
