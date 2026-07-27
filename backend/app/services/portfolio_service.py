from collections import defaultdict
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.portfolio_transaction import PortfolioTransaction
from app.schemas.portfolio import (
    PortfolioHoldingResponse,
    PortfolioTransactionCreate,
)


def create_transaction(
    transaction_data: PortfolioTransactionCreate,
    user_id: int,
    db: Session,
) -> PortfolioTransaction:
    transactions = _get_transactions_for_user(user_id, db)
    _validate_transaction(transactions, transaction_data)
    transaction = PortfolioTransaction(user_id=user_id, **transaction_data.model_dump())

    try:
        db.add(transaction)
        db.commit()
        db.refresh(transaction)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to record portfolio transaction",
        )

    return transaction


def list_transactions(user_id: int, db: Session) -> list[PortfolioTransaction]:
    return (
        db.query(PortfolioTransaction)
        .filter(PortfolioTransaction.user_id == user_id)
        .order_by(PortfolioTransaction.transaction_date.desc(), PortfolioTransaction.id.desc())
        .all()
    )


def get_holdings(user_id: int, db: Session) -> list[PortfolioHoldingResponse]:
    transactions = _get_transactions_for_user(user_id, db)
    return _calculate_holdings(transactions)


def delete_transaction(transaction_id: int, user_id: int, db: Session) -> None:
    transaction = (
        db.query(PortfolioTransaction)
        .filter(
            PortfolioTransaction.id == transaction_id,
            PortfolioTransaction.user_id == user_id,
        )
        .first()
    )

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio transaction not found",
        )

    remaining_transactions = [
        existing_transaction
        for existing_transaction in _get_transactions_for_user(user_id, db)
        if existing_transaction.id != transaction_id
    ]
    _calculate_holdings(remaining_transactions)

    try:
        db.delete(transaction)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete portfolio transaction",
        )


def _get_transactions_for_user(user_id: int, db: Session) -> list[PortfolioTransaction]:
    return (
        db.query(PortfolioTransaction)
        .filter(PortfolioTransaction.user_id == user_id)
        .order_by(PortfolioTransaction.transaction_date.asc(), PortfolioTransaction.id.asc())
        .all()
    )


def _validate_transaction(
    transactions: list[PortfolioTransaction],
    transaction_data: PortfolioTransactionCreate,
) -> None:
    if transaction_data.transaction_type != "sell":
        return

    holdings = _calculate_holdings(transactions)
    quantity_owned = next(
        (holding.quantity for holding in holdings if holding.symbol == transaction_data.symbol),
        Decimal("0"),
    )

    if transaction_data.quantity > quantity_owned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot sell more shares than the current portfolio holding",
        )


def _calculate_holdings(
    transactions: list[PortfolioTransaction],
) -> list[PortfolioHoldingResponse]:
    positions: dict[str, dict[str, Decimal]] = defaultdict(
        lambda: {"quantity": Decimal("0"), "total_cost_basis": Decimal("0")}
    )

    for transaction in transactions:
        position = positions[transaction.symbol]
        quantity = Decimal(transaction.quantity)
        price = Decimal(transaction.price)

        if transaction.transaction_type == "buy":
            position["quantity"] += quantity
            position["total_cost_basis"] += quantity * price
            continue

        if quantity > position["quantity"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Portfolio transaction history contains a sell without enough shares",
            )

        average_purchase_price = position["total_cost_basis"] / position["quantity"]
        position["quantity"] -= quantity
        position["total_cost_basis"] -= quantity * average_purchase_price

        if position["quantity"] == 0:
            position["total_cost_basis"] = Decimal("0")

    return [
        PortfolioHoldingResponse(
            symbol=symbol,
            quantity=position["quantity"],
            average_purchase_price=(
                position["total_cost_basis"] / position["quantity"]
            ),
            total_cost_basis=position["total_cost_basis"],
        )
        for symbol, position in sorted(positions.items())
        if position["quantity"] > 0
    ]
