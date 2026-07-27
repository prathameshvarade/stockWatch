from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.portfolio import (
    PortfolioAnalyticsResponse,
    PortfolioHoldingResponse,
    PortfolioTransactionCreate,
    PortfolioTransactionResponse,
)
from app.services.portfolio_analytics_service import get_portfolio_analytics
from app.services.portfolio_service import (
    create_transaction,
    delete_transaction,
    get_holdings,
    list_transactions,
)

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])


@router.post(
    "/transactions",
    response_model=PortfolioTransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_portfolio_transaction(
    transaction_data: PortfolioTransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioTransactionResponse:
    return create_transaction(transaction_data, current_user.id, db)


@router.get("/transactions", response_model=list[PortfolioTransactionResponse])
def get_portfolio_transactions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PortfolioTransactionResponse]:
    return list_transactions(current_user.id, db)


@router.get("/holdings", response_model=list[PortfolioHoldingResponse])
def get_portfolio_holdings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PortfolioHoldingResponse]:
    return get_holdings(current_user.id, db)


@router.get("/analytics", response_model=PortfolioAnalyticsResponse)
def get_user_portfolio_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PortfolioAnalyticsResponse:
    return get_portfolio_analytics(current_user.id, db)


@router.delete("/transactions/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_portfolio_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    delete_transaction(transaction_id, current_user.id, db)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
