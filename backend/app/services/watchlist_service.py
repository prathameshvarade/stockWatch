from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.models.watchlist import Watchlist, WatchlistItem
from app.schemas.watchlist import WatchlistCreate, WatchlistItemCreate, WatchlistUpdate


def create_watchlist(
    watchlist_data: WatchlistCreate,
    user_id: int,
    db: Session,
) -> Watchlist:
    watchlist = Watchlist(user_id=user_id, **watchlist_data.model_dump())

    try:
        db.add(watchlist)
        db.commit()
        db.refresh(watchlist)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A watchlist with this name already exists",
        )
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create watchlist",
        )

    return watchlist


def list_watchlists(user_id: int, db: Session) -> list[Watchlist]:
    return (
        db.query(Watchlist)
        .options(selectinload(Watchlist.items))
        .filter(Watchlist.user_id == user_id)
        .order_by(Watchlist.created_at.desc())
        .all()
    )


def get_watchlist(watchlist_id: int, user_id: int, db: Session) -> Watchlist:
    watchlist = (
        db.query(Watchlist)
        .options(selectinload(Watchlist.items))
        .filter(Watchlist.id == watchlist_id, Watchlist.user_id == user_id)
        .first()
    )

    if watchlist is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Watchlist not found",
        )

    return watchlist


def update_watchlist(
    watchlist_id: int,
    watchlist_data: WatchlistUpdate,
    user_id: int,
    db: Session,
) -> Watchlist:
    watchlist = get_watchlist(watchlist_id, user_id, db)

    for field, value in watchlist_data.model_dump(exclude_unset=True).items():
        setattr(watchlist, field, value)

    try:
        db.commit()
        db.refresh(watchlist)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A watchlist with this name already exists",
        )
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update watchlist",
        )

    return get_watchlist(watchlist_id, user_id, db)


def delete_watchlist(watchlist_id: int, user_id: int, db: Session) -> None:
    watchlist = get_watchlist(watchlist_id, user_id, db)

    try:
        db.delete(watchlist)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete watchlist",
        )


def add_watchlist_item(
    watchlist_id: int,
    item_data: WatchlistItemCreate,
    user_id: int,
    db: Session,
) -> WatchlistItem:
    get_watchlist(watchlist_id, user_id, db)
    item = WatchlistItem(watchlist_id=watchlist_id, symbol=item_data.symbol)

    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Stock symbol already exists in this watchlist",
        )
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to add stock symbol to watchlist",
        )

    return item


def remove_watchlist_item(
    watchlist_id: int,
    symbol: str,
    user_id: int,
    db: Session,
) -> None:
    get_watchlist(watchlist_id, user_id, db)
    normalized_symbol = symbol.strip().upper()
    item = (
        db.query(WatchlistItem)
        .filter(
            WatchlistItem.watchlist_id == watchlist_id,
            WatchlistItem.symbol == normalized_symbol,
        )
        .first()
    )

    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Stock symbol not found in watchlist",
        )

    try:
        db.delete(item)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to remove stock symbol from watchlist",
        )
