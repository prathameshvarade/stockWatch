from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.watchlist import (
    WatchlistCreate,
    WatchlistItemCreate,
    WatchlistItemResponse,
    WatchlistResponse,
    WatchlistUpdate,
)
from app.services.watchlist_service import (
    add_watchlist_item,
    create_watchlist,
    delete_watchlist,
    get_watchlist,
    list_watchlists,
    remove_watchlist_item,
    update_watchlist,
)

router = APIRouter(prefix="/watchlists", tags=["Watchlists"])


@router.post("", response_model=WatchlistResponse, status_code=status.HTTP_201_CREATED)
def create_user_watchlist(
    watchlist_data: WatchlistCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WatchlistResponse:
    return create_watchlist(watchlist_data, current_user.id, db)


@router.get("", response_model=list[WatchlistResponse])
def get_user_watchlists(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WatchlistResponse]:
    return list_watchlists(current_user.id, db)


@router.get("/{watchlist_id}", response_model=WatchlistResponse)
def get_user_watchlist(
    watchlist_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WatchlistResponse:
    return get_watchlist(watchlist_id, current_user.id, db)


@router.patch("/{watchlist_id}", response_model=WatchlistResponse)
def update_user_watchlist(
    watchlist_id: int,
    watchlist_data: WatchlistUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WatchlistResponse:
    return update_watchlist(watchlist_id, watchlist_data, current_user.id, db)


@router.delete("/{watchlist_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_watchlist(
    watchlist_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    delete_watchlist(watchlist_id, current_user.id, db)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/{watchlist_id}/items",
    response_model=WatchlistItemResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_user_watchlist_item(
    watchlist_id: int,
    item_data: WatchlistItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WatchlistItemResponse:
    return add_watchlist_item(watchlist_id, item_data, current_user.id, db)


@router.delete("/{watchlist_id}/items/{symbol}", status_code=status.HTTP_204_NO_CONTENT)
def remove_user_watchlist_item(
    watchlist_id: int,
    symbol: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    remove_watchlist_item(watchlist_id, symbol, current_user.id, db)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
