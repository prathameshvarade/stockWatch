from datetime import date
from decimal import Decimal

from pydantic import BaseModel


class StockSearchResult(BaseModel):
    symbol: str
    name: str
    asset_type: str
    region: str
    currency: str
    market_open: str
    market_close: str
    timezone: str
    match_score: float | None = None


class HistoricalPricePoint(BaseModel):
    date: date
    open: float
    high: float
    low: float
    close: float
    volume: int


class HistoricalStockPrices(BaseModel):
    symbol: str
    last_refreshed: str
    timezone: str
    prices: list[HistoricalPricePoint]


class StockQuote(BaseModel):
    symbol: str
    price: Decimal
    latest_trading_day: str
