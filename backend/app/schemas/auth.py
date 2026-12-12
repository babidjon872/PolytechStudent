from typing import Literal

from pydantic import BaseModel, Field
from app.schemas.user import UserRead


class GuestCreate(BaseModel):
    group_number: str = Field(
        min_length=2,
        max_length=32
    )

class AuthResponse(BaseModel):
    acess_token: str
    token_type: Literal["bearer"] = "bearer"
    user: UserRead