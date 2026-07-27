from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query

from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.stock import HistoricalStockPrices, StockSearchResult
from app.services.historical_price_service import get_daily_price_history
from app.services.stock_service import search_stocks

router = APIRouter(prefix="/stocks", tags=["Stocks"])


@router.get("/search", response_model=list[StockSearchResult])
def search_stock_symbols(
    query: Annotated[
        str,
        Query(
            min_length=1,
            max_length=100,
            pattern=r".*\S.*",
            description="Company name or stock symbol",
        ),
    ],
    _: User = Depends(get_current_user),
) -> list[StockSearchResult]:
    return search_stocks(query.strip())


@router.get("/{symbol}/history", response_model=HistoricalStockPrices)
def get_stock_price_history(
    symbol: Annotated[
        str,
        Path(min_length=1, max_length=20, pattern=r".*\S.*"),
    ],
    _: User = Depends(get_current_user),
) -> HistoricalStockPrices:
    return get_daily_price_history(symbol.strip().upper())
