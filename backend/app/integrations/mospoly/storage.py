import json
from pathlib import Path
import hashlib

from app.integrations.mospoly.constants import (SEMESTER_PATH, TEMP_PATH)

def load_semester(path: Path = SEMESTER_PATH) -> dict:
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)

def save_semester() -> None:
    TEMP_PATH.replace(SEMESTER_PATH)

def calculate_hash(path: Path) -> str:
    sha256 = hashlib.sha256()
    
    with path.open("rb") as file:
        while chunk := file.read(65536):
            sha256.update(chunk)

    return sha256.hexdigest()
