from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.models.portfolio_transaction import PortfolioTransaction
from app.models.user import User
from app.models.watchlist import Watchlist, WatchlistItem
from app.routers.auth import router as auth_router
from app.routers.portfolio import router as portfolio_router
from app.routers.stocks import router as stocks_router
from app.routers.users import router as users_router
from app.routers.watchlists import router as watchlists_router

app = FastAPI(
    title="StockWatch API",
    version="1.0.0",
    description="Backend API for StockWatch"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(portfolio_router)
app.include_router(stocks_router)
app.include_router(users_router)
app.include_router(watchlists_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to StockWatch API 🚀"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
