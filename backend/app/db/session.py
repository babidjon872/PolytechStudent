import asyncio

from collections.abc import AsyncIterator
from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    create_async_engine,
    async_sessionmaker,
    AsyncSession,
)

from app.core.config import settings


async_engine = create_async_engine(
    url=settings.database_url, 
    echo=True,
    pool_pre_ping=True,
    )

session_factory = async_sessionmaker(
    bind=async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    )

async def get_session() -> AsyncIterator[AsyncSession]:
    async with session_factory() as session:
        yield session


async def check_connection() -> None:
    try:
        async with session_factory() as session:
            result = await session.execute(text("SELECT 1"))
            print("Результат:", result.scalar())
    finally:
        await async_engine.dispose()

if __name__ == "__main__":
    asyncio.run(check_connection())
