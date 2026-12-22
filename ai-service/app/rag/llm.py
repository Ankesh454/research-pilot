import logging
import time

from langchain_openrouter import ChatOpenRouter
from langchain_core.messages import (
    SystemMessage,
    HumanMessage
)

from app.config import config

logger = logging.getLogger(__name__)

# Free reasoning models routed by openrouter/free commonly spend 500-1500+
# tokens on internal reasoning_content before writing assistant content.
DEFAULT_MAX_TOKENS = config.LLM_MAX_TOKENS
# NOTE: langchain-openrouter 0.3.0 forwards `timeout` directly as OpenRouter SDK
# `timeout_ms` (MILLISECONDS, NOT seconds!). Always pass milliseconds here.
REQUEST_TIMEOUT_SECONDS = config.LLM_TIMEOUT_SECONDS
REQUEST_TIMEOUT_MS = REQUEST_TIMEOUT_SECONDS * 1000
OVERALL_DEADLINE_SECONDS = config.LLM_OVERALL_DEADLINE_SECONDS
MAX_RETRIES = 1
RETRY_DELAY_SECONDS = 1.0


def _extract_assistant_content(content) -> str:
    """Extract text strictly from assistant message content, never reasoning fields."""
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, str):
                parts.append(item)
            elif (
                isinstance(item, dict)
                and item.get("type") in (None, "text", "output_text")
                and isinstance(item.get("text"), str)
            ):
                parts.append(item["text"])
        return "".join(parts).strip()
    return ""


class EmptyLLMResponseError(RuntimeError):
    """Raised when the LLM returns empty assistant content."""

    def __init__(self, message: str, finish_reason: str | None = None, model: str | None = None):
        super().__init__(message)
        self.finish_reason = finish_reason
        self.model = model


class LLMManager:

    def __init__(self):

        if not config.OPENROUTER_API_KEY:
            raise ValueError("OPENROUTER_API_KEY is missing")

        # Disable hidden SDK retries so application-level retry & overall
        # deadline bounds are predictable and observable in logs.
        # Pass REQUEST_TIMEOUT_MS because langchain-openrouter 0.3.0 expects ms.
        self.llm = ChatOpenRouter(
            openrouter_api_key=config.OPENROUTER_API_KEY,
            model=config.LLM_MODEL,
            temperature=0.1,
            max_tokens=DEFAULT_MAX_TOKENS,
            max_retries=0,
            timeout=REQUEST_TIMEOUT_MS
        )

        # Separate lightweight client cache keyed by max_tokens (e.g. query rewriting)
        self._budget_clients = {DEFAULT_MAX_TOKENS: self.llm}

        logger.info(
            "LLM initialized: model=%s max_tokens=%d timeout_ms=%d deadline_s=%d max_retries=0",
            config.LLM_MODEL,
            DEFAULT_MAX_TOKENS,
            REQUEST_TIMEOUT_MS,
            OVERALL_DEADLINE_SECONDS
        )

    def _get_client(self, max_tokens: int | None):
        target_tokens = max_tokens if max_tokens and max_tokens > 0 else DEFAULT_MAX_TOKENS
        if target_tokens not in self._budget_clients:
            self._budget_clients[target_tokens] = ChatOpenRouter(
                openrouter_api_key=config.OPENROUTER_API_KEY,
                model=config.LLM_MODEL,
                temperature=0.0,
                max_tokens=target_tokens,
                max_retries=0,
                timeout=REQUEST_TIMEOUT_MS
            )
        return self._budget_clients[target_tokens]

    def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        request_id: str = "unknown",
        max_tokens: int | None = None
    ) -> dict:

        messages = [
            SystemMessage(content=system_prompt),
            HumanMessage(content=user_prompt)
        ]

        client = self._get_client(max_tokens)
        deadline = time.perf_counter() + OVERALL_DEADLINE_SECONDS
        last_error = None
        prompt_chars = len(system_prompt) + len(user_prompt)

        for attempt in range(1, MAX_RETRIES + 2):
            remaining_s = deadline - time.perf_counter()
            if remaining_s <= 1.0:
                raise TimeoutError(
                    f"LLM overall generation deadline ({OVERALL_DEADLINE_SECONDS}s) exceeded"
                )

            start_time = time.perf_counter()
            try:
                logger.info(
                    "LLM request start (req=%s, attempt=%d/%d, model=%s, prompt_chars=%d, remaining_s=%.1f)",
                    request_id,
                    attempt,
                    MAX_RETRIES + 1,
                    config.LLM_MODEL,
                    prompt_chars,
                    remaining_s
                )

                response = client.invoke(messages)
                elapsed_ms = (time.perf_counter() - start_time) * 1000

                meta = getattr(response, "response_metadata", None) or {}
                token_usage = (
                    meta.get("token_usage")
                    or getattr(response, "usage_metadata", None)
                    or {}
                )
                output_details = token_usage.get("output_token_details") or {}
                finish_reason = meta.get("finish_reason")
                model_used = meta.get("model_name") or meta.get("model") or config.LLM_MODEL

                text = _extract_assistant_content(getattr(response, "content", None))

                logger.info(
                    "LLM response (req=%s, attempt=%d, configured=%s, model=%s, finish_reason=%s, "
                    "in_tok=%s, out_tok=%s, reasoning_tok=%s, content_len=%d, llm_ms=%.0f)",
                    request_id,
                    attempt,
                    config.LLM_MODEL,
                    model_used,
                    finish_reason,
                    token_usage.get("input_tokens"),
                    token_usage.get("output_tokens"),
                    output_details.get("reasoning"),
                    len(text),
                    elapsed_ms
                )

                if not text:
                    raise EmptyLLMResponseError(
                        f"LLM returned empty assistant content (finish_reason={finish_reason})",
                        finish_reason=finish_reason,
                        model=model_used
                    )

                return {
                    "text": text,
                    "llm_ms": round(elapsed_ms, 1),
                    "model": model_used,
                    "finish_reason": finish_reason,
                    "input_tokens": token_usage.get("input_tokens"),
                    "output_tokens": token_usage.get("output_tokens"),
                    "reasoning_tokens": output_details.get("reasoning"),
                    "retries": attempt - 1
                }

            except Exception as error:
                elapsed_ms = (time.perf_counter() - start_time) * 1000
                last_error = error
                status_code = getattr(error, "status_code", None)

                logger.warning(
                    "LLM attempt failed (req=%s, attempt=%d/%d, error=%s, status=%s, llm_ms=%.0f): %s",
                    request_id,
                    attempt,
                    MAX_RETRIES + 1,
                    type(error).__name__,
                    status_code,
                    elapsed_ms,
                    str(error)[:240]
                )

                is_timeout = (
                    "timeout" in type(error).__name__.lower()
                    or "timed out" in str(error).lower()
                )
                is_retryable = (
                    isinstance(error, EmptyLLMResponseError)
                    or is_timeout
                    or status_code in (429, 500, 502, 503, 504)
                )
                remaining_after = deadline - time.perf_counter()
                if attempt <= MAX_RETRIES and is_retryable and remaining_after > RETRY_DELAY_SECONDS + 5.0:
                    time.sleep(RETRY_DELAY_SECONDS)
                    continue

                break

        raise last_error
