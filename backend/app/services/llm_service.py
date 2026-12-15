import asyncio
import os
import time
from typing import Optional
from groq import AsyncGroq, Groq, RateLimitError, APITimeoutError, APIConnectionError, APIStatusError

from config import settings
from utils.logger import logger


class LLMService:
    """Service for interacting with Groq LLM API"""

    PREFERRED_MODELS = [
        "openai/gpt-oss-120b",
        "llama-3.3-70b-versatile",
        "meta-llama/llama-4-maverick-17b-128e-instruct",
        "meta-llama/llama-4-scout-17b-16e-instruct",
        "llama-3.1-8b-instant",
        "openai/gpt-oss-20b",
        "qwen/qwen3-32b",
    ]

    EXCLUDED_MODEL_KEYWORDS = (
        "whisper",
        "tts",
        "guard",
        "safeguard",
        "orpheus",
        "playai",
        "compound",
    )

    def __init__(self):
        self.api_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY", "")
        self.model = settings.LLM_MODEL
        self.last_error: Optional[str] = None
        self._async_client: Optional[AsyncGroq] = None
        self._sync_client: Optional[Groq] = None

    def _get_api_key(self) -> str:
        return self.api_key or settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY", "")

    @property
    def async_client(self) -> AsyncGroq:
        api_key = self._get_api_key()
        if not api_key:
            raise ValueError("GROQ_API_KEY is not configured")
        if self._async_client is None:
            self._async_client = AsyncGroq(api_key=api_key, timeout=60.0)
        return self._async_client

    @property
    def sync_client(self) -> Groq:
        api_key = self._get_api_key()
        if not api_key:
            raise ValueError("GROQ_API_KEY is not configured")
        if self._sync_client is None:
            self._sync_client = Groq(api_key=api_key, timeout=60.0)
        return self._sync_client

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: Optional[float] = None,
        max_tokens: int = 2048
    ) -> str:
        """Generate a response from Groq"""
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        return await self.chat(messages, temperature=temperature, max_tokens=max_tokens)

    async def chat(
        self,
        messages: list,
        temperature: Optional[float] = None,
        max_tokens: int = 2048
    ) -> str:
        """Chat completion with message history via Groq"""
        if temperature is None:
            temperature = settings.LLM_TEMPERATURE

        await self._ensure_active_model()

        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = await self.async_client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                self.last_error = None
                return response.choices[0].message.content or ""
            except RateLimitError as e:
                wait_time = 2 ** (attempt + 1)
                self.last_error = f"Groq rate limit exceeded: {e}"
                logger.warning(f"Groq rate limit hit (attempt {attempt + 1}/{max_retries}), retrying in {wait_time}s: {e}")
                if attempt < max_retries - 1:
                    await asyncio.sleep(wait_time)
                    continue
                logger.error("Groq rate limit exceeded after retries")
                return ""
            except (APITimeoutError, APIConnectionError) as e:
                self.last_error = f"Groq connection/timeout error: {e}"
                logger.warning(f"Groq transient error (attempt {attempt + 1}/{max_retries}): {e}")
                if attempt < max_retries - 1:
                    await asyncio.sleep(1.5 * (attempt + 1))
                    continue
                return ""
            except APIStatusError as e:
                self.last_error = f"Groq API error {e.status_code} ({self.model}): {e.message}"
                logger.error(self.last_error)
                if e.status_code in (400, 404) and attempt == 0:
                    # Model might have been retired; refresh from /models once and retry
                    switched = await self._ensure_active_model(force_refresh=True)
                    if switched:
                        continue
                return ""
            except Exception as e:
                self.last_error = f"Groq LLM request failed: {e}"
                logger.exception("Groq LLM request failed")
                return ""
        return ""

    def generate_sync(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: Optional[float] = None,
        max_tokens: int = 2048
    ) -> str:
        """Synchronous version of generate"""
        if temperature is None:
            temperature = settings.LLM_TEMPERATURE

        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = self.sync_client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                self.last_error = None
                return response.choices[0].message.content or ""
            except RateLimitError as e:
                wait_time = 2 ** (attempt + 1)
                self.last_error = f"Groq sync rate limit exceeded: {e}"
                logger.warning(f"Groq sync rate limit hit, retrying in {wait_time}s: {e}")
                if attempt < max_retries - 1:
                    time.sleep(wait_time)
                    continue
                return ""
            except APIStatusError as e:
                self.last_error = f"Groq sync API error {e.status_code}: {e.message}"
                logger.error(self.last_error)
                return ""
            except Exception as e:
                self.last_error = f"Groq sync LLM request failed: {e}"
                logger.exception("Groq sync LLM request failed")
                return ""
        return ""

    async def _ensure_active_model(self, force_refresh: bool = False) -> bool:
        """Verify self.model exists in Groq's active models, or switch to a live one."""
        if not force_refresh and getattr(self, "_model_verified", False):
            return False

        try:
            models_resp = await self.async_client.models.list()
            model_ids = [m.id for m in getattr(models_resp, "data", [])]
            if not model_ids:
                return False

            if self.model in model_ids and not force_refresh:
                self._model_verified = True
                return False

            if self.model in model_ids and force_refresh:
                self._model_verified = True
                return False

            # Pick best available text chat model
            candidate = None
            for preferred in self.PREFERRED_MODELS:
                if preferred in model_ids:
                    candidate = preferred
                    break

            if not candidate:
                for mid in model_ids:
                    lower = mid.lower()
                    if not any(kw in lower for kw in self.EXCLUDED_MODEL_KEYWORDS):
                        candidate = mid
                        break

            if candidate and candidate != self.model:
                logger.warning(
                    f"Configured Groq model '{self.model}' is unavailable; switching to active model '{candidate}'"
                )
                self.model = candidate
                self._model_verified = True
                return True
        except Exception as e:
            logger.warning(f"Could not verify Groq models list: {e}")
        return False

    async def is_available(self) -> bool:
        """Check if GROQ_API_KEY is configured and Groq API is reachable"""
        if not self._get_api_key():
            self.last_error = "GROQ_API_KEY is not set. Add it to your environment variables."
            logger.warning(self.last_error)
            return False

        try:
            models_resp = await self.async_client.models.list()
            model_ids = [m.id for m in getattr(models_resp, "data", [])]
            if model_ids and self.model not in model_ids:
                await self._ensure_active_model(force_refresh=True)
            else:
                self._model_verified = True
            return True
        except Exception as e:
            self.last_error = f"Groq availability check failed: {e}"
            logger.warning(self.last_error)
            return False
