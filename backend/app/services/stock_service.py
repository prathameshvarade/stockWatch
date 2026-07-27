from typing import Any

from fastapi import HTTPException, status

from app.schemas.stock import StockSearchResult
from app.services.market_data_service import fetch_alpha_vantage_data


def search_stocks(query: str) -> list[StockSearchResult]:
    payload = fetch_alpha_vantage_data("SYMBOL_SEARCH", keywords=query)

    matches = payload.get("bestMatches", [])
    if not isinstance(matches, list):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an invalid response",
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
