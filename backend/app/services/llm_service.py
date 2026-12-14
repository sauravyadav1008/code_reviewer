import asyncio
import os
import time
from typing import Optional
from groq import AsyncGroq, Groq, RateLimitError, APITimeoutError, APIConnectionError, APIStatusError

from config import settings
from utils.logger import logger


class LLMService:
    """Service for interacting with Groq LLM API"""

    def __init__(self):
        self.api_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY", "")
        self.model = settings.LLM_MODEL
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
        max_tokens: int = 1024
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
        max_tokens: int = 1024
    ) -> str:
        """Chat completion with message history via Groq"""
        if temperature is None:
            temperature = settings.LLM_TEMPERATURE

        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = await self.async_client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                return response.choices[0].message.content or ""
            except RateLimitError as e:
                wait_time = 2 ** (attempt + 1)
                logger.warning(f"Groq rate limit hit (attempt {attempt + 1}/{max_retries}), retrying in {wait_time}s: {e}")
                if attempt < max_retries - 1:
                    await asyncio.sleep(wait_time)
                    continue
                logger.error("Groq rate limit exceeded after retries")
                return ""
            except (APITimeoutError, APIConnectionError) as e:
                logger.warning(f"Groq transient error (attempt {attempt + 1}/{max_retries}): {e}")
                if attempt < max_retries - 1:
                    await asyncio.sleep(1.5 * (attempt + 1))
                    continue
                return ""
            except APIStatusError as e:
                logger.error(f"Groq API error {e.status_code}: {e.message}")
                return ""
            except Exception:
                logger.exception("Groq LLM request failed")
                return ""
        return ""

    def generate_sync(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: Optional[float] = None,
        max_tokens: int = 1024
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
                return response.choices[0].message.content or ""
            except RateLimitError as e:
                wait_time = 2 ** (attempt + 1)
                logger.warning(f"Groq sync rate limit hit, retrying in {wait_time}s: {e}")
                if attempt < max_retries - 1:
                    time.sleep(wait_time)
                    continue
                return ""
            except APIStatusError as e:
                logger.error(f"Groq sync API error {e.status_code}: {e.message}")
                return ""
            except Exception:
                logger.exception("Groq sync LLM request failed")
                return ""
        return ""

    async def is_available(self) -> bool:
        """Check if GROQ_API_KEY is configured and Groq API is reachable"""
        if not self._get_api_key():
            logger.warning("GROQ_API_KEY is not set. Add it to your environment or Hugging Face Space secrets.")
            return False

        try:
            models_resp = await self.async_client.models.list()
            model_ids = [m.id for m in getattr(models_resp, "data", [])]
            if model_ids and self.model not in model_ids:
                logger.warning(f"Configured model '{self.model}' not in Groq model list: {model_ids}")
            return True
        except Exception as e:
            logger.warning(f"Groq availability check failed: {e}")
            return False
