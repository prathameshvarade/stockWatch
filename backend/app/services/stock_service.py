import json
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from fastapi import HTTPException, status

from app.config import settings
from app.schemas.stock import StockSearchResult

ALPHA_VANTAGE_URL = "https://www.alphavantage.co/query"
REQUEST_TIMEOUT_SECONDS = 10


def search_stocks(query: str) -> list[StockSearchResult]:
    if not settings.ALPHA_VANTAGE_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Stock search is not configured",
        )

    parameters = urlencode(
        {
            "function": "SYMBOL_SEARCH",
            "keywords": query,
            "apikey": settings.ALPHA_VANTAGE_API_KEY,
        }
    )
    request = Request(
        f"{ALPHA_VANTAGE_URL}?{parameters}",
        headers={"User-Agent": "StockWatch/1.0"},
    )

    try:
        with urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as response:
            payload: dict[str, Any] = json.load(response)
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to retrieve stock search results",
        )

    if "Note" in payload:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Stock search rate limit reached. Please try again later",
        )

    if "Information" in payload or "Error Message" in payload:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Stock search provider returned an error",
        )

    matches = payload.get("bestMatches", [])
    if not isinstance(matches, list):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Stock search provider returned an invalid response",
        )

    return [_to_stock_search_result(match) for match in matches if isinstance(match, dict)]


def _to_stock_search_result(match: dict[str, Any]) -> StockSearchResult:
    raw_match_score = match.get("9. matchScore")

    try:
        match_score = float(raw_match_score) if raw_match_score is not None else None
    except (TypeError, ValueError):
        match_score = None

    return StockSearchResult(
        symbol=str(match.get("1. symbol", "")),
        name=str(match.get("2. name", "")),
        asset_type=str(match.get("3. type", "")),
        region=str(match.get("4. region", "")),
        market_open=str(match.get("5. marketOpen", "")),
        market_close=str(match.get("6. marketClose", "")),
        timezone=str(match.get("7. timezone", "")),
        currency=str(match.get("8. currency", "")),
        match_score=match_score,
    )
