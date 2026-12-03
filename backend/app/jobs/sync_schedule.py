import asyncio

from app.integrations.mospoly.client import download_semester
from app.integrations.mospoly.storage import (
    load_semester,
    save_semester,
    calculate_hash,
)
from app.integrations.mospoly.constants import (
    SEMESTER_PATH,
    TEMP_PATH,
)


async def sync_schedule() -> None:
    try:
        await download_semester()

        new_hash = calculate_hash(TEMP_PATH)

        if SEMESTER_PATH.exists():
            old_hash = calculate_hash(SEMESTER_PATH)

            if old_hash == new_hash:
                print("Расписание не изменилось")
                return

        data = load_semester(TEMP_PATH)

        if not isinstance(data, dict):
            raise ValueError("Некорректный формат JSON")

        if not isinstance(data.get("contents"), dict):
            raise ValueError("Некорректная структура расписания")

        if not data["contents"]:
            raise ValueError("Расписание пустое")

        save_semester()

        print("Расписание успешно обновлено")

    finally:
        TEMP_PATH.unlink(missing_ok=True)


if __name__ == "__main__":
    asyncio.run(sync_schedule())