import asyncio
import httpx
import time

from datetime import datetime, timezone

from app.integrations.mospoly.storage import save_json
from app.integrations.mospoly.rate_limiter import RateLimiter
from app.integrations.mospoly.updater import update_groups, update_all_schedules
from app.integrations.mospoly.constants import (
    REQUESTS_PER_SECOND,
    REQUEST_TIMEOUT,
    SYNC_STATE_PATH
)


async def sync_schedules() -> None:
    rate_limiter = RateLimiter(REQUESTS_PER_SECOND)

    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        await rate_limiter.acquire()
        start_groups = time.perf_counter()
        print(f"Начало обновления groups: {start_groups}")
        await update_groups(client)
        end_groups = time.perf_counter()
        print(f"Обновление groups.json завершено: {end_groups}")
        print(f"Длительность обновления groups.json: {end_groups - start_groups} сек.")

        start_regular = time.perf_counter()
        print(f"Начало обновления расписания всех групп: {datetime.now()}")
        await update_all_schedules(client, rate_limiter, session=False)
        end_regular = time.perf_counter()
        print(f"Обновление regular расписания всех групп завершено в {datetime.now()}")
        print(f"Длительность обновления session: {end_regular - start_regular} сек.")

        start_session = time.perf_counter()
        
        print(f"Начало обновления расписания всех групп: {datetime.now()}")
        await update_all_schedules(client, rate_limiter, session=True)
        
        end_session = time.perf_counter()

        print(f"Обновление regular расписания всех групп завершено в {datetime.now()}")
        print(f"Длительность обновления session: {end_session - start_session} сек.")

        print(f"Общее время обновления: {time.perf_counter() - start_groups}")

        save_json(
            SYNC_STATE_PATH,
            {
                "last_completed_at": datetime.now(timezone.utc).isoformat()
            }
        )


if __name__ == "__main__":
    asyncio.run(sync_schedules())
