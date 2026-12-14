import asyncio
import hashlib
import math
from typing import List, Optional

from config import settings
from utils.logger import logger


class EmbeddingService:
    """Generate embeddings for code chunks using local SentenceTransformer (with deterministic fallback)."""

    _shared_model = None
    _load_attempted = False

    def __init__(self):
        self.model_name = settings.EMBEDDING_MODEL

    def _get_model(self):
        if not EmbeddingService._load_attempted:
            EmbeddingService._load_attempted = True
            try:
                from sentence_transformers import SentenceTransformer
                logger.info(f"Loading embedding model: {self.model_name}")
                EmbeddingService._shared_model = SentenceTransformer(self.model_name)
                logger.info(f"Loaded embedding model: {self.model_name}")
            except Exception as e:
                logger.warning(
                    f"Could not load SentenceTransformer '{self.model_name}' ({e}). "
                    "Falling back to deterministic hash embeddings."
                )
                EmbeddingService._shared_model = None
        return EmbeddingService._shared_model

    @staticmethod
    def _hash_embed(text: str, dim: int = 384) -> List[float]:
        """Deterministic lightweight fallback embedding if model download is unavailable."""
        vec = [0.0] * dim
        tokens = text.lower().split()
        if not tokens:
            return vec
        for token in tokens:
            digest = hashlib.sha256(token.encode("utf-8")).digest()
            idx = int.from_bytes(digest[:4], "little") % dim
            sign = 1.0 if (digest[4] & 1) == 0 else -1.0
            vec[idx] += sign
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]

    def embed_text_sync(self, text: str) -> List[float]:
        """Synchronous embedding for a single text"""
        if not text or not text.strip():
            logger.warning("Empty text provided for embedding, returning empty list")
            return []

        if len(text) > 8000:
            logger.warning(f"Text too long ({len(text)} chars), truncating to 8000 chars for embedding")
            text = text[:8000]

        model = self._get_model()
        if model is not None:
            embedding = model.encode(text, normalize_embeddings=True)
            return embedding.tolist()
        return self._hash_embed(text)

    async def embed_text(self, text: str) -> List[float]:
        """Generate embedding for a single text"""
        return await asyncio.to_thread(self.embed_text_sync, text)

    def _embed_batch_sync(self, texts: List[str]) -> List[List[float]]:
        cleaned = [t[:8000] if t else "" for t in texts]
        model = self._get_model()
        if model is not None:
            embeddings = model.encode(cleaned, normalize_embeddings=True)
            return [emb.tolist() for emb in embeddings]
        return [self._hash_embed(t) for t in cleaned]

    async def embed_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for multiple texts"""
        if not texts:
            return []
        return await asyncio.to_thread(self._embed_batch_sync, texts)

    async def is_available(self) -> bool:
        """Verify embedding service is ready (SentenceTransformer or fallback)"""
        await asyncio.to_thread(self._get_model)
        return True
