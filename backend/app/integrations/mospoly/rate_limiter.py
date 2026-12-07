import asyncio


class RateLimiter:
    def __init__(self, rps: float) -> None:
        if rps <= 0:
            raise ValueError("Количество запросов должно быть положительным")

        self.interval = 1 / rps
        self.lock = asyncio.Lock()
        self.next_request_at = 0.0

    async def acquire(self) -> None:
        loop = asyncio.get_running_loop()

        async with self.lock:
            delay = self.next_request_at - loop.time()

            if delay > 0:
                await asyncio.sleep(delay)

            self.next_request_at = loop.time() + self.interval
