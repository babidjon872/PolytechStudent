import httpx
import json
from app.integrations.mospoly.constants import (
    GROUPS_URL,
    SCHEDULE_URL,
    HEADERS,
    REQUEST_TIMEOUT
)


async def fetch_groups(client: httpx.AsyncClient) -> str:
    response = await client.get(GROUPS_URL)
    response.raise_for_status()
    return response.text


async def fetch_group_schedule(
    client: httpx.AsyncClient,
    group: str,
    session: int = 0
) -> dict:

    response = await client.get(
        SCHEDULE_URL,
        headers=HEADERS,
        params={
            "group": group,
            "session": session
        }
    )

    response.raise_for_status()

    return response.json()

import asyncio

from pprint import pprint


async def main():
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        schedule = await fetch_group_schedule(client, "253-011", 1)
        with open("253-011_sample.json", "w", encoding="utf-8") as file:
            json.dump(schedule, file, ensure_ascii=False, indent=2)
        pprint(schedule)


if __name__ == "__main__":
    asyncio.run(main())
