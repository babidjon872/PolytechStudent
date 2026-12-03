from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[3]

DATA_DIR = BASE_DIR / "data"

SEMESTER_URL = "https://rasp.dmami.ru/semester.json"

SEMESTER_PATH = DATA_DIR / "semester.json"

TEMP_PATH = DATA_DIR / "semester.tmp"
