import httpx
import asyncio
import json
from app.integrations.mospoly.client import fetch_group_schedule, fetch_groups
from app.integrations.mospoly.storage import load_schedule, calculate_hash, save_schedule, load_groups, save_groups
from app.integrations.mospoly.parser import parse_schedule, get_groups, parse_groups
from app.integrations.mospoly.constants import MAX_CONCURRENT_REQUESTS, REQUEST_TIMEOUT, REQUESTS_PER_SECOND
from app.integrations.mospoly.rate_limiter import RateLimiter


async def update_group_schedule(
    client: httpx.AsyncClient,
    group: str,
    session: bool = False,
) -> bool | None:
    
    new_schedule = await fetch_group_schedule(client, group, int(session))
    if new_schedule.get("status") == "error":
        if new_schedule.get("message") == "Не нашлось расписание для группы":
            return None
        raise ValueError(new_schedule.get("message", "Неизвестная ошибка"))
    
    old_schedule = load_schedule(group, session)

    normalized_schedule = parse_schedule(new_schedule)
    
    if old_schedule is not None:
        new_hash = calculate_hash(normalized_schedule)
        old_hash = calculate_hash(old_schedule)

        if new_hash == old_hash:
            return False
        
    save_schedule(group, normalized_schedule, session)
    return True

async def update_groups(
    client: httpx.AsyncClient
) -> bool:
    new_groups = await fetch_groups(client)
    old_groups = load_groups()
    
    parsed_groups = parse_groups(new_groups)
    groups_list = get_groups(parsed_groups)

    if old_groups is not None:
        new_hash = calculate_hash(groups_list)
        old_hash = calculate_hash(old_groups)

        if new_hash == old_hash:
            return False
    
    save_groups(groups_list)
    return True

async def update_all_schedules(
    client: httpx.AsyncClient,
    rate_limiter: RateLimiter,
    session: bool = False,
    groups: list[str] | None = None,
) -> None:
    semaphore = asyncio.Semaphore(MAX_CONCURRENT_REQUESTS)

    async def worker(group: str) -> None:
        async with semaphore:
            await rate_limiter.acquire()

            try:
                updated = await update_group_schedule(
                    client, group, session
                )

            except httpx.HTTPStatusError as e:
                print(f"{group}: HTTP ошибка {e.response.status_code}")

            except httpx.TimeoutException as e:
                print(f"{group}: Таймаут запроса: {e}")

            except httpx.RequestError as e:
                print(f"{group}: Сетевая ошибка: {e}")

            except json.JSONDecodeError as e:
                print(f"{group}: Ошибка декодирования JSON: {e}")

            except KeyError as e:
                print(f"{group}: Отсутствует ключ {e}")

            except ValueError as e:
                print(f"{group}: Некорректные данные: {e}")

            else:
                if updated is None:
                    print(f"{group}: Расписание недоступно")
                elif updated:
                    print(f"{group}: Обновлено")
                else:
                    print(f"{group}: Без изменений")

    if groups is None:
        groups = load_groups()
    if groups is None:
        print("Список групп не найден, обновляю...")
        
        await rate_limiter.acquire()
        await update_groups(client)

        groups = load_groups()

    if groups is None:
        raise RuntimeError("Не удалось обновить список групп groups.json")
    
    tasks = [
        worker(group)
        for group in groups
    ]

    await asyncio.gather(*tasks)

async def main():
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        rate_limiter = RateLimiter(REQUESTS_PER_SECOND)
        await update_all_schedules(client, rate_limiter, session=True)

if __name__ == "__main__":
    asyncio.run(main())
