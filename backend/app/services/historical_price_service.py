from datetime import date
from typing import Any

from fastapi import HTTPException, status

from app.schemas.stock import HistoricalPricePoint, HistoricalStockPrices
from app.services.market_data_service import fetch_alpha_vantage_data


def get_daily_price_history(
    symbol: str,
) -> HistoricalStockPrices:
    payload = fetch_alpha_vantage_data(
        "TIME_SERIES_DAILY",
        symbol=symbol,
        outputsize="compact",
    )
    metadata = payload.get("Meta Data")
    time_series = payload.get("Time Series (Daily)")

    if not isinstance(metadata, dict) or not isinstance(time_series, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an invalid historical price response",
        )

    prices = [_to_historical_price_point(day, values) for day, values in time_series.items()]
    prices.sort(key=lambda price: price.date)

    return HistoricalStockPrices(
        symbol=str(metadata.get("2. Symbol", symbol)),
        last_refreshed=str(metadata.get("3. Last Refreshed", "")),
        timezone=str(metadata.get("5. Time Zone", "")),
        prices=prices,
    )


def _to_historical_price_point(
    day: str,
    values: Any,
) -> HistoricalPricePoint:
    if not isinstance(values, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an invalid historical price response",
        )

    try:
        return HistoricalPricePoint(
            date=date.fromisoformat(day),
            open=float(values["1. open"]),
            high=float(values["2. high"]),
            low=float(values["3. low"]),
            close=float(values["4. close"]),
            volume=int(values["5. volume"]),
        )
    except (KeyError, TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an invalid historical price response",
        )
