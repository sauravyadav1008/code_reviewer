import json
import logging
import re
from typing import Optional, Any, Dict

logger = logging.getLogger(__name__)


def safe_parse_json(raw_text: str) -> Optional[Dict[str, Any]]:
    """
    Attempts to parse JSON from LLM output safely.
    Handles <think> blocks, markdown code blocks, and leading/trailing text.
    Returns None if parsing fails.
    """
    if not raw_text:
        return None

    # Strip reasoning blocks (e.g., <think>...</think>) if present
    cleaned = re.sub(r"<think>.*?</think>", "", raw_text, flags=re.DOTALL).strip()

    try:
        # Try direct parse first
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try extracting fenced ```json ... ``` or ``` ... ``` block
        fenced = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, flags=re.DOTALL)
        if fenced:
            try:
                return json.loads(fenced.group(1))
            except json.JSONDecodeError:
                pass

        try:
            # Try to extract JSON object from surrounding text
            start = cleaned.find("{")
            end = cleaned.rfind("}") + 1

            if start >= 0 and end > start:
                return json.loads(cleaned[start:end])
        except json.JSONDecodeError as e:
            logger.warning(f"JSON parse failed even after extraction: {e}")

    return None


async def repair_and_parse(raw_text: str, llm_service) -> Optional[Dict[str, Any]]:
    """
    Attempts to parse JSON, and if it fails, asks the LLM to repair it.
    Returns None if repair also fails.
    """
    if not raw_text or not raw_text.strip():
        return None

    parsed = safe_parse_json(raw_text)
    if parsed is not None:
        return parsed

    logger.info("LLM output is malformed. Attempting repair...")
    
    repair_prompt = f"""
The following text was intended to be valid JSON but is malformed.

Fix it so that:
- The output is VALID JSON
- No explanation
- No markdown
- No extra text

Text:
{raw_text}
"""

    try:
        repaired = await llm_service.generate(
            system_prompt="You are a JSON repair tool. Output ONLY valid JSON.",
            user_prompt=repair_prompt,
            temperature=0.0  # Use 0.0 for deterministic output during repair
        )
        
        return safe_parse_json(repaired)
    except Exception as e:
        logger.error(f"Repair attempt failed: {e}")
        return None
