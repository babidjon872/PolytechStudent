from uuid import UUID
from datetime import datetime as dt
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class UserRead(BaseModel):
    id: UUID
    group_number: str
    email: str | None
    telegram_id: int | None
    is_guest: bool
    username: str | None
    created_at: dt
    last_active_at: dt

    model_config = ConfigDict(from_attributes=True)
