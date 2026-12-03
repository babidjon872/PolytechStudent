import httpx
from pathlib import Path

from app.integrations.mospoly.constants import (
    SEMESTER_URL,
    TEMP_PATH,
    DATA_DIR,
)


async def download_semester() -> Path:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream(
            "GET", SEMESTER_URL
        ) as response:
            response.raise_for_status()

            with TEMP_PATH.open("wb") as file:
                async for chunk in response.aiter_bytes():
                    file.write(chunk)

    return TEMP_PATH
