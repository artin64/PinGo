"""Account-scoped semantic search using a local Ollama embeddings endpoint."""

from __future__ import annotations

import hashlib
import math

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import SEMANTIC_SEARCH_MODEL, SEMANTIC_SEARCH_PROVIDER, SEMANTIC_SEARCH_URL
from app.models import Capture, CaptureEmbedding, User


class SemanticSearchUnavailable(RuntimeError):
    pass


def _capture_text(capture: Capture) -> str:
    parts = (capture.title, capture.summary, capture.body, capture.extracted_text, capture.source_url or "")
    return "\n".join(part.strip() for part in parts if part and part.strip())[:24000]


def _content_hash(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _embed(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []
    if SEMANTIC_SEARCH_PROVIDER != "ollama":
        raise SemanticSearchUnavailable("Semantic search is not configured on this PINGO server.")
    try:
        response = httpx.post(
            f"{SEMANTIC_SEARCH_URL}/api/embed",
            json={"model": SEMANTIC_SEARCH_MODEL, "input": texts},
            timeout=httpx.Timeout(45.0, connect=4.0),
        )
        response.raise_for_status()
        payload = response.json()
        vectors = payload.get("embeddings")
        if not isinstance(vectors, list) or len(vectors) != len(texts):
            raise ValueError("Ollama returned an invalid embedding count")
        normalized = []
        for vector in vectors:
            if not isinstance(vector, list) or not vector:
                raise ValueError("Ollama returned an empty embedding")
            values = [float(item) for item in vector]
            if not all(math.isfinite(item) for item in values):
                raise ValueError("Ollama returned invalid embedding values")
            normalized.append(values)
        if len({len(vector) for vector in normalized}) != 1:
            raise ValueError("Ollama returned embedding vectors with different sizes")
        return normalized
    except (httpx.HTTPError, ValueError, TypeError, KeyError) as exc:
        raise SemanticSearchUnavailable("The local semantic search model is unavailable. Start Ollama and confirm its model is installed.") from exc


def _cosine(left: list[float], right: list[float]) -> float:
    if len(left) != len(right):
        return -1.0
    left_norm = math.sqrt(sum(value * value for value in left))
    right_norm = math.sqrt(sum(value * value for value in right))
    if not left_norm or not right_norm:
        return -1.0
    return sum(a * b for a, b in zip(left, right)) / (left_norm * right_norm)


def semantic_search(db: Session, user: User, query: str, top_k: int = 30) -> list[tuple[Capture, float]]:
    """Return the user's closest captures, lazily creating content-hash cached vectors."""
    if SEMANTIC_SEARCH_PROVIDER != "ollama":
        raise SemanticSearchUnavailable("Semantic search is not configured on this PINGO server.")
    rows = list(db.scalars(
        select(Capture).where(Capture.owner_id == user.id, Capture.status == "active").order_by(Capture.created_at.desc()).limit(5000)
    ))
    if not rows:
        return []

    indexed = {
        row.capture_id: row
        for row in db.scalars(select(CaptureEmbedding).where(CaptureEmbedding.owner_id == user.id))
    }
    texts: dict[str, str] = {}
    missing: list[Capture] = []
    for capture in rows:
        value = _capture_text(capture)
        if not value:
            continue
        texts[capture.id] = value
        cached = indexed.get(capture.id)
        if cached is None or cached.content_hash != _content_hash(value) or cached.model != SEMANTIC_SEARCH_MODEL:
            missing.append(capture)

    query_vector = _embed([query.strip()])[0]
    for start in range(0, len(missing), 24):
        batch = missing[start:start + 24]
        vectors = _embed([texts[capture.id] for capture in batch])
        for capture, vector in zip(batch, vectors):
            cached = indexed.get(capture.id)
            if cached is None:
                cached = CaptureEmbedding(owner_id=user.id, capture_id=capture.id)
                db.add(cached)
                indexed[capture.id] = cached
            cached.content_hash = _content_hash(texts[capture.id])
            cached.model = SEMANTIC_SEARCH_MODEL
            cached.vector = vector
    if missing:
        db.flush()

    ranked = [
        (capture, _cosine(query_vector, indexed[capture.id].vector))
        for capture in rows
        if capture.id in indexed and capture.id in texts
    ]
    ranked.sort(key=lambda item: (item[1], item[0].created_at), reverse=True)
    return [(capture, float(score)) for capture, score in ranked[:max(1, min(top_k, 50))]]
