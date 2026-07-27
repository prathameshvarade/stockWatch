from decimal import Decimal, InvalidOperation
from typing import Any

from fastapi import HTTPException, status

from app.schemas.stock import StockQuote
from app.services.market_data_service import fetch_alpha_vantage_data


def get_stock_quote(symbol: str) -> StockQuote:
    payload = fetch_alpha_vantage_data("GLOBAL_QUOTE", symbol=symbol)
    quote = payload.get("Global Quote")

    if not isinstance(quote, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an invalid quote response",
        )

    try:
        return StockQuote(
            symbol=str(quote["01. symbol"]),
            price=Decimal(str(quote["05. price"])),
            latest_trading_day=str(quote["07. latest trading day"]),
        )
    except (KeyError, InvalidOperation, ValueError):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an invalid quote response",
        )
