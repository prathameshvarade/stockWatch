from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PortfolioTransactionCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=20)
    transaction_type: Literal["buy", "sell"]
    quantity: Decimal = Field(gt=0, max_digits=18, decimal_places=6)
    price: Decimal = Field(gt=0, max_digits=18, decimal_places=4)

    @field_validator("symbol")
    @classmethod
    def normalize_symbol(cls, value: str) -> str:
        normalized_value = value.strip().upper()
        if not normalized_value:
            raise ValueError("Stock symbol cannot be blank")
        return normalized_value


class PortfolioTransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    symbol: str
    transaction_type: Literal["buy", "sell"]
    quantity: Decimal
    price: Decimal
    transaction_date: datetime
    created_at: datetime


class PortfolioHoldingResponse(BaseModel):
    symbol: str
    quantity: Decimal
    average_purchase_price: Decimal
    total_cost_basis: Decimal


class PortfolioHoldingAnalyticsResponse(PortfolioHoldingResponse):
    current_price: Decimal
    latest_trading_day: str
    current_value: Decimal
    unrealized_gain_loss: Decimal
    unrealized_gain_loss_percent: Decimal


class PortfolioAnalyticsResponse(BaseModel):
    total_cost_basis: Decimal
    total_current_value: Decimal
    total_unrealized_gain_loss: Decimal
    total_unrealized_gain_loss_percent: Decimal
    holdings: list[PortfolioHoldingAnalyticsResponse]
