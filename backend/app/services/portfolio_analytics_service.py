from decimal import Decimal

from sqlalchemy.orm import Session

from app.schemas.portfolio import (
    PortfolioAnalyticsResponse,
    PortfolioHoldingAnalyticsResponse,
)
from app.services.portfolio_service import get_holdings
from app.services.quote_service import get_stock_quote


def get_portfolio_analytics(user_id: int, db: Session) -> PortfolioAnalyticsResponse:
    holdings = get_holdings(user_id, db)
    holding_analytics = []

    for holding in holdings:
        quote = get_stock_quote(holding.symbol)
        current_value = holding.quantity * quote.price
        unrealized_gain_loss = current_value - holding.total_cost_basis
        unrealized_gain_loss_percent = (
            (unrealized_gain_loss / holding.total_cost_basis) * Decimal("100")
            if holding.total_cost_basis
            else Decimal("0")
        )
        holding_analytics.append(
            PortfolioHoldingAnalyticsResponse(
                **holding.model_dump(),
                current_price=quote.price,
                latest_trading_day=quote.latest_trading_day,
                current_value=current_value,
                unrealized_gain_loss=unrealized_gain_loss,
                unrealized_gain_loss_percent=unrealized_gain_loss_percent,
            )
        )

    total_cost_basis = sum(
        (holding.total_cost_basis for holding in holding_analytics),
        start=Decimal("0"),
    )
    total_current_value = sum(
        (holding.current_value for holding in holding_analytics),
        start=Decimal("0"),
    )
    total_unrealized_gain_loss = total_current_value - total_cost_basis
    total_unrealized_gain_loss_percent = (
        (total_unrealized_gain_loss / total_cost_basis) * Decimal("100")
        if total_cost_basis
        else Decimal("0")
    )

    return PortfolioAnalyticsResponse(
        total_cost_basis=total_cost_basis,
        total_current_value=total_current_value,
        total_unrealized_gain_loss=total_unrealized_gain_loss,
        total_unrealized_gain_loss_percent=total_unrealized_gain_loss_percent,
        holdings=holding_analytics,
    )
