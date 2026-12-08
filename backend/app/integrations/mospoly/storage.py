import json
import hashlib

from pathlib import Path
from app.integrations.mospoly.constants import (SESSION_DIR, REGULAR_DIR, GROUPS_PATH)


def get_schedule_path(group: str, session: bool = False) -> Path:
    group += ".json"
    return SESSION_DIR / group if session else REGULAR_DIR / group

def calculate_hash(data: dict | list) -> str:
    content = json.dumps(
        data,
        sort_keys=True,
        ensure_ascii=False,
        separators=(",", ":")
        )
    
    return hashlib.sha256(content.encode("utf-8")).hexdigest()

'''
loading json files functions

load_groups() -> load_json()
load_schedule() -> load_json()

'''
def load_json(path: Path) -> dict | list | None:
    try:
        with path.open("r", encoding="utf-8") as file:
            data = json.load(file)
        return data
    except FileNotFoundError:
        print(f"Файл {path} не найден")

def load_schedule(group, session) -> list[dict] | None:
    return load_json(get_schedule_path(group, session))

def load_groups() -> list[str] | None:
    return load_json(GROUPS_PATH)

'''
saving json files functions

save_groups() -> save_json()
save_schedule() -> save_json()
'''

def save_json(path: Path, data: dict | list) -> None:
    tmp_path = path.with_suffix(".tmp")
    tmp_path.parent.mkdir(parents=True, exist_ok=True)
    
    try:
        with tmp_path.open("w", encoding="utf-8") as file:
            json.dump(data, file, ensure_ascii=False, indent=2)

        tmp_path.replace(path)
    
    finally:
        tmp_path.unlink(missing_ok=True)

def save_groups(data: list[str]) -> None:
    save_json(GROUPS_PATH, data)

def save_schedule(group: str, data: dict | None, session: bool = False) -> None:
    path = get_schedule_path(group, session=session)
    save_json(path, data)
