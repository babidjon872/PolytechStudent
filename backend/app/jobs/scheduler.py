import asyncio
import httpx
from datetime import datetime, timezone
from app.integrations.mospoly.storage import load_json
from app.jobs.sync_schedule import sync_schedules
from app.integrations.mospoly.constants import (SYNC_INTERVAL, SYNC_STATE_PATH, SYNC_RETRY_INTERVAL)

def get_sync_delay() -> float:
    state = load_json(SYNC_STATE_PATH)

    if state is None:
        return 0.0

    last_completed = datetime.fromisoformat(
        state["last_completed_at"]
    )

    elapsed = (
        datetime.now(timezone.utc) - last_completed
    ).total_seconds()

    return max(0.0, SYNC_INTERVAL - max(0.0, elapsed))

async def scheduler() -> None:
    while True:
        delay = get_sync_delay()
        if delay > 0:
            print(f"Следующая синхронизация через {delay / 3600:.2f} ч.")
            await asyncio.sleep(delay)
            continue

        try:
            await sync_schedules()

        except (httpx.RequestError, httpx.HTTPStatusError) as e:
            print(f"Ошибка синхронизации: {e}")
            await asyncio.sleep(SYNC_RETRY_INTERVAL)

if __name__ == "__main__":
    asyncio.run(scheduler())
