from uuid import UUID, uuid4
from datetime import datetime as dt

from sqlalchemy import String, BigInteger, DateTime, Boolean, func, true
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[UUID] = mapped_column(
        primary_key=True, 
        default=uuid4
        )

    group_number: Mapped[str] = mapped_column(
        String(32), 
        nullable=False
        )

    email: Mapped[str | None] = mapped_column(
        String(254), 
        unique=True
        )

    telegram_id: Mapped[int | None] = mapped_column(
        BigInteger, 
        unique=True
        )

    is_guest: Mapped[bool] = mapped_column(
        Boolean, 
        default=True, 
        server_default=true()
        )

    username: Mapped[str | None] = mapped_column(String(254))

    created_at: Mapped[dt] = mapped_column(
        DateTime(timezone=True), 
        server_default=func.now())

    last_active_at: Mapped[dt] = mapped_column(
        DateTime(timezone=True), 
        server_default=func.now()
        )
