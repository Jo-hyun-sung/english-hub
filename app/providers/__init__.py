from app.providers.base import Provider, strict_schema
from app.providers.chatgpt import ChatGPT
from app.providers.claude import Claude
from app.providers.gemini import Gemini
from app.providers.openrouter import OpenRouter

PROVIDERS: dict[str, Provider] = {p.id: p for p in (Gemini(), Claude(), ChatGPT(), OpenRouter())}

__all__ = ["PROVIDERS", "Provider", "strict_schema"]
