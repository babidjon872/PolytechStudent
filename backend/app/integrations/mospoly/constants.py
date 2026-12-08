from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[3]

DATA_DIR = BASE_DIR / "data"

GROUPS_PATH = DATA_DIR / "groups.json"

SCHEDULES_DIR = DATA_DIR / "schedules"

SESSION_DIR = SCHEDULES_DIR / "session"

REGULAR_DIR = SCHEDULES_DIR / "regular"

SYNC_STATE_PATH = DATA_DIR / "sync_state.json"

BASE_URL = "https://rasp.dmami.ru"

GROUPS_URL = f"{BASE_URL}/site/"

SCHEDULE_URL = f"{BASE_URL}/site/group"

HEADERS = {
    "Referer": GROUPS_URL
}

# Настройки сетевых запросов
REQUEST_TIMEOUT = 30.0

MAX_CONCURRENT_REQUESTS = 3

REQUESTS_PER_SECOND = 1

SYNC_INTERVAL = 24 * 60 * 60
SYNC_RETRY_INTERVAL = 5 * 60
