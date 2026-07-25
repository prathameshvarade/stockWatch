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
