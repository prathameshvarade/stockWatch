from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    username = Column(String(100), unique=True, nullable=False)

    email = Column(String(255), unique=True, nullable=False)

    password = Column(String(255), nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    watchlists = relationship(
        "Watchlist",
        back_populates="owner",
        cascade="all, delete-orphan",
    )

    portfolio_transactions = relationship(
        "PortfolioTransaction",
        back_populates="owner",
        cascade="all, delete-orphan",
    )
